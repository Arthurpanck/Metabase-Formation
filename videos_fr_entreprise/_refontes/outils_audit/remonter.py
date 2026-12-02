#!/usr/bin/env python3
"""Remontage d'une vidéo DÉJÀ RENDUE (audit A2) : coupes, déplacement d'un bloc, images figées, patchs de cartes,
faux logo -> vrai, nouvelle réplique. Une seule passe d'encodage (libx264 -preset medium -crf 17, AAC 48 kHz mono).

Usage : python3 remonter.py spec.json [--essai]

spec = {
 "entree": "video.mp4", "sortie": "out.mp4",
 "video": [ {"de": 0, "a": 43.10},                 # segment d'image (instants d'entrée, a exclu)
            {"fige": 43.07, "duree": 0.3},         # image d'entrée t tenue (silence)
            ... ],
 "audio": [ {"seg": 0, "de": 0, "a": 42.6},       # son d'entrée [de, a] posé en phase avec le segment d'image n° seg
            {"clip": "x.mp3", "seg": 5, "t": 215.6, "gain_db": 0},   # réplique posée à l'instant d'entrée t du segment
            ... ],                                 # (le son est mixé sur un fond de silence ; contrôle des chevauchements)
 "patchs": [ {"ancien": "a.png", "nouveau": "b.png", "boite": [x0, y0, x1, y1],
              "alpha": [[t, a], ...]} ],          # image += alpha(t) × (nouveau − ancien) dans la boîte (calques RGBA
                                                   # identiques hors texte, panneau opaque) ; instants d'entrée
 "logos": [ ... ],                                 # format de maj_debutant/audit-a/monter.py (logo_points.py)
 "remplacer": [ {"de": 111.8, "a": 112.4, "par": 112.43} ],   # images [de, a] remplacées par l'image « par »
 "fondu_audio_fin": 0.05
}
En phase : un son {seg: k, de: a} commence à l'instant de sortie debut_sortie(k) + (a − de(k)).
"""
import json, os, subprocess, sys
import numpy as np, cv2
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '../../maj_debutant/audit-a'))
W, H, FPS, SR = 1920, 1080, 30, 48000
SWS = 'accurate_rnd+full_chroma_int+bitexact'   # sans ces options, l'aller-retour YUV -> RGB -> YUV assombrit de ≈ 2 niveaux


def sh(*a):
    return subprocess.run(a, check=True, capture_output=True).stdout


def lire_audio(p):
    return np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'),
                         np.int16).astype(np.float32) / 32768


def main():
    sp = json.load(open(sys.argv[1])); essai = '--essai' in sys.argv
    base = os.path.dirname(os.path.abspath(sys.argv[1]))
    P = lambda p: p if os.path.isabs(p) else os.path.join(base, p)
    src, dst = P(sp['entree']), P(sp['sortie'])
    # ---- plan de l'image
    plan, deb, t = [], [], 0.0   # plan = liste d'indices d'images d'entrée
    for s in sp['video']:
        deb.append(t)
        if 'fige' in s:
            n = int(round(s['duree'] * FPS)); plan += [int(round(s['fige'] * FPS))] * n
        else:
            a, b = int(round(s['de'] * FPS)), int(round(s['a'] * FPS)); plan += list(range(a, b)); n = b - a
        t += n / FPS
    tot = len(plan) / FPS
    # ---- son
    ain = lire_audio(src); out = np.zeros(int(round(tot * SR)) + SR, np.float32); occ = np.zeros(len(out), np.int8)
    rapport = []
    for s in sp['audio']:
        k = s['seg']; seg = sp['video'][k]; v0 = seg.get('de', seg.get('fige'))
        if 'clip' in s:
            x = lire_audio(P(s['clip'])) * 10 ** (s.get('gain_db', 0) / 20); t0 = deb[k] + (s['t'] - v0)
        else:
            x = ain[int(round(s['de'] * SR)):int(round(s['a'] * SR))]; t0 = deb[k] + (s['de'] - v0)
        i0 = int(round(t0 * SR)); x = x[:max(0, len(out) - i0)]
        fort = np.abs(x) > 10 ** (-50 / 20)
        conflit = (occ[i0:i0 + len(x)] & fort).sum()
        out[i0:i0 + len(x)] += x; occ[i0:i0 + len(x)] |= fort.astype(np.int8)
        rapport.append(f"son {s.get('clip', '')} [{s.get('de', s.get('t'))}] -> sortie {t0:7.2f}-{t0 + len(x) / SR:7.2f}"
                       + (f'  CHEVAUCHEMENT {conflit / SR:.3f} s' if conflit else ''))
    for k, s in enumerate(sp['video']):
        print(f"image seg {k}: {s} -> sortie {deb[k]:.2f}")
    print('\n'.join(rapport)); print(f'durée {tot:.3f} s')
    if essai: return
    out = out[:int(round(tot * SR))]
    fo = sp.get('fondu_audio_fin', 0.05); nf = int(fo * SR)
    if nf: out[-nf:] *= np.linspace(1, 0, nf)
    wav = dst + '.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', wav],
                   input=np.clip(out, -1, 1).astype(np.float32).tobytes(), check=True)
    # ---- patchs et logos (instants d'entrée)
    patchs = []
    for p in sp.get('patchs', []):
        x0, y0, x1, y1 = p['boite']
        o = np.asarray(Image.open(P(p['ancien'])).convert('RGB')).astype(np.float32)[y0:y1, x0:x1, ::-1]
        n = np.asarray(Image.open(P(p['nouveau'])).convert('RGB')).astype(np.float32)[y0:y1, x0:x1, ::-1]
        patchs.append((p, n - o))
    logos = []
    if sp.get('logos'):
        import logo_points as LP
        for lg in sp['logos']:
            ref = sh('ffmpeg', '-v', 'error', '-ss', str(lg['ref']), '-i', src, '-sws_flags', SWS, '-frames:v', '1', '-f', 'rawvideo',
                     '-pix_fmt', 'bgr24', '-')
            logos.append((lg, LP.Zone(lg, np.frombuffer(ref, np.uint8).reshape(H, W, 3).copy())))
    rempl = {}
    for r in sp.get('remplacer', []):
        for i in range(int(round(r['de'] * FPS)), int(round(r['a'] * FPS)) + 1): rempl[i] = int(round(r['par'] * FPS))
    # ---- image : décodage séquentiel, on garde les images nécessaires
    besoin = {}
    for j, i in enumerate(plan): besoin.setdefault(rempl.get(i, i), []).append(j)
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-sws_flags', SWS, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    tmpd = dst + '.d'; os.makedirs(tmpd, exist_ok=True)
    # on écrit les images utiles sur disque dans l'ordre de sortie via un cache (les blocs déplacés sont lus avant)
    cache, i = {}, 0
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-i', wav, '-map', '0:v', '-map', '1:a', '-sws_flags', SWS, '-c:v', 'libx264', '-preset', 'medium',
                            '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', str(SR), '-ac', '1', '-b:a', '192k',
                            '-movflags', '+faststart', '-shortest', dst], stdin=subprocess.PIPE)
    taille = W * H * 3; j_emis = 0; fin_dec = False
    def traiter(f, idx):
        tt = idx / FPS
        for p, d in patchs:
            al = p['alpha']; a = float(np.interp(tt, [q[0] for q in al], [q[1] for q in al], left=0, right=0))
            if a > 0.001:
                x0, y0, x1, y1 = p['boite']
                f[y0:y1, x0:x1] = np.clip(f[y0:y1, x0:x1].astype(np.float32) + a * d, 0, 255).astype(np.uint8)
        for lg, z in logos:
            if lg['debut'] <= tt <= lg['fin']:
                al = lg.get('alpha'); a_ = float(np.interp(tt, [q[0] for q in al], [q[1] for q in al])) if al else None
                z.corriger(f, a_)
        return f
    while j_emis < len(plan):
        idx = rempl.get(plan[j_emis], plan[j_emis])
        while idx not in cache and not fin_dec:
            b = dec.stdout.read(taille)
            if len(b) < taille: fin_dec = True; break
            if i in besoin:
                f = traiter(np.frombuffer(b, np.uint8).reshape(H, W, 3).copy(), i)
                p = os.path.join(tmpd, f'{i}.png') if (max(besoin[i]) - j_emis) > 60 else None
                if p: cv2.imwrite(p, f); cache[i] = p
                else: cache[i] = f
            i += 1
        f = cache[idx]
        if isinstance(f, str): f = cv2.imread(f)
        enc.stdin.write(f.tobytes())
        if besoin[idx][-1] == j_emis:
            c = cache.pop(idx)
            if isinstance(c, str): os.remove(c)
        j_emis += 1
    enc.stdin.close(); enc.wait(); dec.kill()
    os.remove(wav); os.rmdir(tmpd) if not os.listdir(tmpd) else None
    print('écrit', dst)


main()
