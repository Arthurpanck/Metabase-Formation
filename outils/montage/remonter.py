#!/usr/bin/env python3
"""Remonter une vidéo à partir de morceaux : passages de vidéos DÉJÀ RENDUES (avec ou sans leur son), nouvelles prises
(raw.mkv d'une scène, capture d'un autre logiciel), cartes fixes (PNG) et nouvelles répliques de voix posées où l'on veut.
Sert aux refontes : couper une partie entière, en insérer une autre, réordonner, sans refaire toute la vidéo.

Usage : python3 remonter.py montage.json [--essai]      (--essai : affiche le minutage de sortie sans encoder)

montage.json = {
  "sortie": "videos_fr_entreprise/_refontes/x/video.mp4",
  "fin_apres_voix": 0.5,               # facultatif : la vidéo s'arrête 0,5 s après la fin de la dernière réplique
  "segments": [
    {"id": "a", "source": "videos_fr_entreprise/.../X.mp4", "debut": 5.7, "fin": 37.85,
     "son": true,                      # garder le son du passage (défaut : false)
     "muet": [[0, 1.2]],               # plages locales (s, depuis le début du segment) dont le son d'origine est retiré
     "gain": 0.9,                      # facultatif : gain du son conservé (après la mesure qui cale les nouvelles répliques)
     "fondu": 0.4,                     # fondu enchaîné avec le segment précédent (s) ; 0 ou absent = coupe franche
     "geler_avant": 0.12, "geler_apres": 0.5,   # tenir la première / la dernière image (s)
     "son_gel": true,                  # le son d'origine continue pendant geler_apres (fin de phrase sur l'image figée)
     "son_avant": 0.3,                 # le son du passage commence 0,3 s AVANT sa première image (pris dans la source
                                       # avant `debut`, posé sur la fin du segment précédent) : quand la parole démarre
                                       # pendant un fondu qu'on ne veut pas montrer (diapositive d'origine qui s'efface)
     "zooms": [[2.0, 2.4, 5.0, 5.4, 1275, 750, 1.6]],  # [entrée début, fin, sortie début, fin, cx, cy (px 1920x1080), facteur]
     "recadrage": [x, y, w, h],        # facultatif : partie de la source à garder (px de la source) avant mise à 1920x1080
     "masques": [{"debut": 0, "fin": 1.5, "rect": [238, 893, 176, 50], "ref_y": 890}],   # notification effacée (fond uni)
     "bulle_url": {"rect": [232, 939, 520, 24], "ref_y": 936}   # bulle d'URL de Chrome effacée quand elle est détectée
    },
    {"id": "plan", "image": "projets/x/plan.png", "duree": 10.8, "fondu": 0.4}
  ],
  "voix": [ {"clip": "travail/x/clips/01.mp3", "segment": "plan", "t": 0.3} ],   # t local au segment
  "superpositions": [ {"image": "p.png", "segment": "a", "debut": 1.0, "fin": 3.0, "fondu": 0.3} ]  # PNG RGBA 1920x1080
                                       # (debut ≤ 0 sur le 1er segment : opaque dès la 1re image, sans fondu d'entrée)
}
Niveau des nouvelles répliques : calé sur la parole conservée (moyenne des fenêtres de 20 ms les plus fortes), sinon -16 LUFS.
Sortie : 1920x1080, 30 i/s, libx264 crf 17 (comme composer.py), AAC 192 k.
"""
import json, os, subprocess, sys, tempfile
import numpy as np

SR, FPS, W, H = 48000, 30, 1920, 1080
# conversions YUV <-> BGR exactes : avec les drapeaux swscale par défaut, l'aller-retour du prérendu assombrissait
# l'image d'≈ 2 niveaux (fond 239 -> 237) par rapport aux passages non retouchés (RETEX, ajout de 4 démos de filtres)
SWS = ['-sws_flags', 'accurate_rnd+full_chroma_int']
RACINE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))


def chemin(p):
    return p if os.path.isabs(p) else os.path.join(RACINE, p)


def sh(*a, **k):
    return subprocess.run(a, check=True, capture_output=True, **k)


def duree(p):
    return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p).stdout)


def audio(p, t0=0.0, d=None):
    a = ['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-i', p]
    if d is not None: a += ['-t', f'{d:.3f}']
    raw = sh(*a, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-').stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def niveau_parole(x):
    """moyenne RMS des 20 % de fenêtres de 20 ms les plus fortes (parole), en dB"""
    m = x.mean(axis=1); n = int(SR * 0.02); k = len(m) // n
    if k < 5: return None
    r = np.sqrt((m[:k * n].reshape(k, n) ** 2).mean(axis=1) + 1e-12)
    r = np.sort(r)[-max(1, k // 5):]
    return 20 * np.log10(r.mean())


def ease(u):
    u = np.clip(u, 0, 1); return 0.5 - 0.5 * np.cos(np.pi * u)


def zoom_facteur(z, t):
    a, b, c, d, cx, cy, f = z
    if t < a or t >= d: return 1.0
    if t < b: return 1 + (f - 1) * ease((t - a) / (b - a))
    if t < c: return f
    return f - (f - 1) * ease((t - c) / (d - c))


def masquer(seg, img, t, etat=None):
    """masques (coordonnées de la sortie 1920x1080) : chaque colonne du rectangle reprend le pixel de la ligne ref_y
    (fond uni sous une notification…). bulle_url : rectangle rempli avec la dernière image SANS bulle, sur les images
    marquées par detecter_bulles (détection ±4 images : la bulle apparaît et disparaît en fondu)."""
    ms = [m for m in seg.get('masques', []) if m['debut'] <= t < m['fin']]
    b = seg.get('bulle_url')
    if not ms and not b: return img
    img = img.copy()
    for m in ms:
        x, y, w, h = m['rect']
        img[y:y + h, x:x + w] = img[m['ref_y'], x:x + w][None, :, :]
    if b and etat is not None:
        x, y, w, h = b['rect']; mq, dec = etat['masque'], etat['decoupes']; i = min(etat['i'], len(mq) - 1)
        if mq[i]:
            # image propre la plus proche AVANT et APRÈS la bulle ; on garde celle dont les 24 lignes au-dessus du
            # rectangle ressemblent le plus à l'image courante (la vue a pu changer pendant la bulle)
            p_, q_ = i, i
            while p_ >= 0 and mq[p_]: p_ -= 1
            while q_ < len(mq) and mq[q_]: q_ += 1
            dessus = img[y - 24:y, x:x + w].astype(int)
            cands = [k for k in (p_, q_) if 0 <= k < len(dec)]
            if cands:
                k = min(cands, key=lambda k: np.abs(dec[k][:24].astype(int) - dessus).mean())
                img[y:y + h, x:x + w] = dec[k][24:24 + h]
            else:
                img[y:y + h, x:x + w] = img[b['ref_y'], x:x + w][None, :, :]
    return img


def detecter_bulles(seg, src, vf, sw, sh_):
    """1re passe : images où la bulle d'URL de Chrome est visible, élargies de ±4 images (fondus d'apparition).
    Signature de la bulle (fenêtre non zoomée) : bande gauche x+2..x+12 bleutée (B - R > 15, 170 < R < 235) et, juste
    sous le rectangle, le fond du cadre (bleu foncé : B > 170, R < 130) ; les boutons et pastilles bleu clair des
    tableaux, les voiles gris et les vues zoomées ne la remplissent pas (QA refonte CSV : 1 238 images à tort sinon)."""
    b = seg['bulle_url']; x, y, w, h = b['rect']
    H2 = h + 14 + 24; y0 = y - 24
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f"{seg['debut']:.3f}", '-i', src, '-t', f"{seg['fin'] - seg['debut']:.3f}", '-an',
                          '-vf', ','.join(vf + [f'crop={w}:{H2}:{x}:{y0}']), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    det = []; n = w * H2 * 3; decoupes = []
    while True:
        r = p.stdout.read(n)
        if len(r) < n: break
        z8 = np.frombuffer(r, np.uint8).reshape(H2, w, 3); decoupes.append(z8[:24 + h].copy())
        z = z8[24:].astype(int)[..., ::-1]          # RVB pour les tests de couleur
        bande = z[5:h - 5, 2:12]
        bleute = ((bande[..., 2] - bande[..., 0]) > 15) & (bande[..., 0] > 170) & (bande[..., 0] < 235)
        sous = z[h + 6:h + 12, 100:140]
        cadre = ((sous[..., 2] > 170) & (sous[..., 0] < 130)).mean() > 0.8
        det.append(bool(bleute.mean() > 0.5 and cadre))
    p.wait()
    det = np.array(det, bool); m = det.copy()
    for k in range(1, 5):
        m[k:] |= det[:-k]; m[:-k] |= det[k:]
    return m, decoupes


def prerendre(seg, dst):
    """passage de vidéo -> fichier intermédiaire 1920x1080/30 i/s (recadrage, zooms par image avec cv2, gels)"""
    import cv2
    src = chemin(seg['source']); d0, d1 = seg['debut'], seg['fin']
    vf = [f'fps={FPS}']
    if 'recadrage' in seg:
        x, y, w, h = seg['recadrage']; vf.append(f'crop={w}:{h}:{x}:{y}')
    # source décodée en 2x la sortie quand elle est plus grande (zoom net), sinon 1920x1080
    iw, ih = map(int, sh('ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of',
                         'csv=p=0', src).stdout.decode().strip().split(','))
    if 'recadrage' in seg: iw, ih = seg['recadrage'][2], seg['recadrage'][3]
    sw, sh_ = (iw, ih) if (seg.get('zooms') and iw > W) else (W, H)
    vf.append(f'scale={sw}:{sh_}:flags=lanczos+accurate_rnd+full_chroma_int')
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{d0:.3f}', '-i', src, '-t', f'{d1 - d0:.3f}', '-an', '-vf', ','.join(vf),
                            *SWS, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            *SWS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', dst], stdin=subprocess.PIPE)
    n = sw * sh_ * 3; i = 0; der = None
    etat = None
    if seg.get('bulle_url'):
        if sw != W: raise SystemExit('bulle_url : source en 1920x1080 seulement')
        mq, decoupes = detecter_bulles(seg, src, vf, sw, sh_)
        etat = {'masque': mq, 'decoupes': decoupes, 'i': 0}
        print('  bulle d\'URL masquée sur', int(etat['masque'].sum()), 'images', flush=True)
    ech = W / sw
    def ecrire(img, k=1):
        for _ in range(k): enc.stdin.write(img.tobytes())
    premiere = True
    while True:
        b = dec.stdout.read(n)
        if len(b) < n: break
        img = np.frombuffer(b, np.uint8).reshape(sh_, sw, 3)
        t = i / FPS; i += 1
        f = 1.0; cx, cy = W / 2, H / 2
        for z in seg.get('zooms', []):
            fz = zoom_facteur(z, t)
            if fz != 1.0: f, cx, cy = fz, z[4], z[5]
        if f == 1.0 and sw == W:
            out = img
        else:
            # point (cx, cy) de la sortie 1920x1080 ; échelle totale = f * W/sw ; le centre est borné pour rester dans l'image
            s = f * ech
            ox = min(max(cx * f - W / 2, 0), W * f - W); oy = min(max(cy * f - H / 2, 0), H * f - H)
            M = np.array([[s, 0, -ox], [0, s, -oy]], np.float32)
            out = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
        if etat is not None: etat['i'] = i - 1
        out = masquer(seg, out, t, etat)
        if premiere:
            ecrire(out, int(round(seg.get('geler_avant', 0) * FPS))); premiere = False
        ecrire(out); der = out
    if der is not None: ecrire(der, int(round(seg.get('geler_apres', 0) * FPS)))
    enc.stdin.close(); enc.wait(); dec.wait()
    return (i + int(round(seg.get('geler_avant', 0) * FPS)) + int(round(seg.get('geler_apres', 0) * FPS))) / FPS


def main():
    spec_p = sys.argv[1]; essai = '--essai' in sys.argv
    S = json.load(open(spec_p))
    segs = S['segments']
    # durées et instants de sortie
    t = 0.0; ids = {}
    for k, s in enumerate(segs):
        s.setdefault('id', str(k))
        if 'image' in s: D = s['duree']
        else: D = (s['fin'] - s['debut']) + s.get('geler_avant', 0) + s.get('geler_apres', 0)
        D = round(D * FPS) / FPS
        fo = s.get('fondu', 0) if k else 0
        fo = max(fo, 1 / FPS) if k else 0          # coupe franche = recouvrement d'une image (xfade)
        s['_fo'] = fo; s['_D'] = D; s['_t'] = t - fo if k else 0.0
        t = s['_t'] + D; ids[s['id']] = s
    total = t
    voix = []
    for v in S.get('voix', []):
        p = chemin(v['clip']); d = duree(p)
        to = ids[v['segment']]['_t'] + v['t']
        voix.append((to, d, p, v))
    if 'fin_apres_voix' in S and voix:
        total = min(total, max(a + d for a, d, _, _ in voix) + S['fin_apres_voix'])
    total = round(total * FPS) / FPS
    print(f'{"segment":<12}{"début":>8}{"durée":>8}  source')
    for s in segs:
        print(f'{s["id"]:<12}{s["_t"]:8.2f}{s["_D"]:8.2f}  {s.get("image") or s["source"]} {"" if "image" in s else (s["debut"], s["fin"])}')
    for to, d, p, v in voix:
        print(f'  voix {os.path.basename(p):<12} {to:7.2f} → {to + d:7.2f}  (segment {v["segment"]} + {v["t"]})')
    print(f'durée de sortie : {total:.2f} s')
    if essai: return

    tmp = tempfile.mkdtemp(prefix='remonter_')
    # ---- vidéo : segments préparés, puis enchaînement xfade
    entrees, filtres = [], []
    for k, s in enumerate(segs):
        if 'image' in s:
            entrees += ['-loop', '1', '-framerate', str(FPS), '-t', f'{s["_D"]:.4f}', '-i', chemin(s['image'])]
            filtres.append(f'[{k}:v]scale={W}:{H},format=yuv420p,setsar=1,fps={FPS},settb=1/{FPS}[s{k}]')
        else:
            p = os.path.join(tmp, f'seg{k:02d}.mp4')
            print('prérendu', s['id'], '…', flush=True)
            d = prerendre(s, p)
            s['_D'] = round(d * FPS) / FPS
            entrees += ['-i', p]
            filtres.append(f'[{k}:v]format=yuv420p,setsar=1,fps={FPS},settb=1/{FPS}[s{k}]')
    # recalcul des instants avec les durées réelles des prérendus
    t = 0.0
    for k, s in enumerate(segs):
        s['_t'] = t - s['_fo'] if k else 0.0; t = s['_t'] + s['_D']
    courant = 's0'
    for k in range(1, len(segs)):
        s = segs[k]
        filtres.append(f'[{courant}][s{k}]xfade=transition=fade:duration={s["_fo"]:.4f}:offset={s["_t"]:.4f}[x{k}]')
        courant = f'x{k}'
    # superpositions
    n_in = len(segs)
    for j, o in enumerate(S.get('superpositions', [])):
        a = ids[o['segment']]['_t'] + o['debut']; b = ids[o['segment']]['_t'] + o['fin']; fo = o.get('fondu', 0.3)
        entrees += ['-loop', '1', '-framerate', str(FPS), '-t', f'{total + 1:.3f}', '-i', chemin(o['image'])]
        # superposition qui commence à 0 (ou avant) : opaque dès la 1re image, sans fondu d'entrée ; sinon l'image 0
        # (celle que habiller.py fige pendant le fondu de la miniature) montrerait encore ce qu'elle doit cacher (RETEX §111)
        a = max(a, 0.0)
        entree = f'fade=t=in:st={a:.3f}:d={fo}:alpha=1,' if a > 0 else ''
        fl = f'[{n_in + j}:v]format=rgba,{entree}fade=t=out:st={b - fo:.3f}:d={fo}:alpha=1[o{j}]'
        filtres += [fl, f'[{courant}][o{j}]overlay=0:0:enable=\'between(t,{a:.3f},{b:.3f})\'[y{j}]']
        courant = f'y{j}'
    filtres.append(f'[{courant}]trim=duration={total:.4f},format=yuv420p[v]')
    # recalage des voix sur les instants définitifs
    voix = [(ids[v['segment']]['_t'] + v['t'], d, p, v) for _, d, p, v in voix]

    # ---- son : passages conservés + nouvelles répliques
    N = int(total * SR) + SR
    mix = np.zeros((N, 2), np.float32)
    ref = []
    for s in segs:
        if 'image' in s or not s.get('son'): continue
        av = s.get('son_avant', 0)
        x = audio(chemin(s['source']), s['debut'] - av, s['fin'] - s['debut'] + av + (s.get('geler_apres', 0) if s.get('son_gel') else 0))
        for a, b in s.get('muet', []):
            x[int((a + av) * SR):int((b + av) * SR)] = 0
        lv = niveau_parole(x)
        if lv is not None: ref.append(lv)
        x *= s.get('gain', 1.0)       # gain du son conservé, appliqué APRÈS la mesure du niveau de référence
        r = int(0.015 * SR); env = np.ones(len(x), np.float32)
        env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        x *= env[:, None]
        i0 = int((s['_t'] + s.get('geler_avant', 0) - av) * SR)
        if i0 < 0: x = x[-i0:]; i0 = 0
        x = x[:max(0, min(len(x), N - i0))]
        mix[i0:i0 + len(x)] += x
    cible = float(np.median(ref)) if ref else None
    for to, d, p, v in voix:
        x = audio(p)
        lv = niveau_parole(x)
        if cible is not None and lv is not None:
            x *= 10 ** ((cible - lv) / 20)
        elif lv is not None:
            x *= 10 ** ((-16 - 3 - lv) / 20)     # approximativement -16 LUFS intégrés
        i0 = int(to * SR); x = x[:max(0, min(len(x), N - i0))]
        mix[i0:i0 + len(x)] += x * v.get('gain', 1.0)
    mix = mix[:int(total * SR)]
    seuil = 0.89                      # limiteur doux : au-delà de -1 dBFS, compression tanh (pas d'écrêtage dur)
    fort = np.abs(mix) > seuil
    mix[fort] = np.sign(mix[fort]) * (seuil + (1 - seuil) * np.tanh((np.abs(mix[fort]) - seuil) / (1 - seuil)))
    wav = os.path.join(tmp, 'son.wav')
    import wave
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())

    sortie = chemin(S['sortie']); os.makedirs(os.path.dirname(sortie), exist_ok=True)
    cmd = ['ffmpeg', '-v', 'error', '-y', *entrees, '-i', wav, *SWS, '-filter_complex', ';'.join(filtres),
           '-map', '[v]', '-map', f'{len(entrees) // 2 if False else n_in + len(S.get("superpositions", []))}:a',
           '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k', '-shortest',
           '-movflags', '+faststart', sortie]
    print('encodage…', flush=True)
    subprocess.run(cmd, check=True)
    print('terminé', sortie, f'{duree(sortie):.2f} s')


if __name__ == '__main__':
    main()
