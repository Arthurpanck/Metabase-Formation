#!/usr/bin/env python3
"""Retouche de lisibilité d'une vidéo DÉJÀ RENDUE (playlist Débutant, tâche V2-2 audit-a), sans refaire la prise.

Opérations (instants = vidéo d'ENTRÉE, en secondes) :
  "gels"     : [{"t": 66.5, "duree": 0.6}]   image tenue (curseur immobile) ; le son reçoit le même silence
  "ralentis" : [{"debut": 60.4, "fin": 61.1, "facteur": 2.0}]
               trajet du curseur rejoué plus lentement : l'image SANS curseur avance au ralenti (images répétées,
               la page est fixe pendant un trajet), et le curseur est redessiné à chaque image de sortie sur le
               trajet d'origine (positions relevées image par image, 30 i/s), donc un mouvement fluide.
  "audio_a"  : facultatif dans chaque gel / ralenti : instant (entrée) où le silence est inséré dans le son ; par défaut
               le milieu de la plus longue pause de voix dans [debut − 1,5 ; fin + 1,5] (la voix ne se coupe jamais
               au milieu d'un mot).
  "repliques": [{"t": 67.0, "clip": "clips/x.mp3", "gain_db": 0}]   nouvelle prise posée à l'instant t (entrée) :
               placée à la sortie à t + temps inséré avant t ; volume calé sur la parole voisine.
  "logos"    : [{"x":104,"y":92,"pas":20,"r":7,"debut":0,"fin":8.5,"ref":4.0,"alpha":[[7.0,1],[8.4,0]]}]
               faux logo à points remplacé par le vrai (logo_points.py) ; alpha = opacité du logo (interpolée).
  "trajets"  : [{"de": 136.3, "a": 136.633, "vers": [1250, 632], "duree": 0.8, "tenue": 0.4, "net": 136.6}]
               (audit A2b) le curseur n'atteint pas sa cible avant le clic (l'écran change à l'image « a ») : les images
               [de, a[ sont remplacées par l'image « de » sans curseur (zone du curseur prise dans l'image « net », où il
               est ailleurs), sur laquelle le curseur glisse jusqu'à « vers » (pointe, px de sortie) en « duree » s, avec
               accélération et freinage, puis y reste « tenue » s sous forme de main ; le son reçoit le temps ajouté
               (audio_a facultatif, comme pour un gel). Sans « vers » : la cible est la pointe du curseur de l'image
               « net » (curseur qui saute d'une image à l'autre : "de" = dernière image avant le saut, "a" = "net" =
               première image après), avec "tenue": 0.
  "intervalles": [[a, b]]  coupes image + son (comme retoucher.py), appliquées EN DERNIER sur la sortie (instants sortie)
Usage : monter.py spec.json [--essai]
Copie de maj_debutant/audit-a/monter.py (audit A2), avec trois corrections : options swscale exactes (SWS) au décodage et
à l'encodage ; silence inséré = durée exacte ajoutée par chaque ralenti (images comptées bornes comprises : l'original
décalait le son d'une image par ralenti) ; gel posé sur la dernière image d'un ralenti appliqué à l'image (il était ignoré
à l'image mais gardé au son).
"""
import json, os, subprocess, sys, bisect
import numpy as np, cv2

ICI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../maj_debutant/audit-a')   # copie de audit-a/monter.py (gabarits, logo_points)
sys.path.insert(0, ICI)
import logo_points as LP

W, H, FPS, SR = 1920, 1080, 30, 48000
SWS = 'accurate_rnd+full_chroma_int+bitexact'   # sans ces options, l'aller-retour YUV -> RGB -> YUV assombrit de ≈ 2 niveaux


def sh(*a):
    return subprocess.run(a, check=True, capture_output=True).stdout


def duree(p):
    return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p))


def lire_audio(p):
    raw = sh('ffmpeg', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-')
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def energie(a):
    n = len(a) // 960
    return 20 * np.log10(np.sqrt((a[:n * 960].reshape(n, 960) ** 2).mean(1)) + 1e-9)   # fenêtres de 20 ms


def pause(e, t0, t1, seuil):
    """milieu de la plus longue suite de fenêtres sous le seuil dans [t0, t1] -> (instant, longueur)"""
    i0, i1 = max(0, int(t0 / 0.02)), min(len(e), int(t1 / 0.02))
    best, run, deb = (None, 0), 0, None
    for i in range(i0, i1):
        if e[i] < seuil:
            if run == 0: deb = i
            run += 1
            if run > best[1]: best = ((deb + i + 1) / 2 * 0.02, run)
        else:
            run = 0
    return best[0], best[1] * 0.02


# ---------------------------------------------------------------- curseur
GAB = {}


def gabarits():
    if GAB: return GAB
    for nom in ('fleche', 'main'):
        im = cv2.imread(os.path.join(ICI, 'gabarits', nom + '.png'), -1)
        GAB[nom] = im
    return GAB


_TPL = {}


def _tpl(R):
    """gabarits (nom, s, gris, masque, alpha) à l'échelle R de l'image (1 = pleine résolution)"""
    if R in _TPL: return _TPL[R]
    L = []
    for nom, im in gabarits().items():
        for z in (0.9, 1.0, 1.1, 1.2, 1.3, 1.45, 1.6, 1.8, 2.0, 2.2):
            s = 0.934 * z / 4
            t = cv2.resize(im, None, fx=s * R, fy=s * R, interpolation=cv2.INTER_AREA)
            L.append((nom, s, cv2.cvtColor(t[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32),
                      (t[..., 3] > 100).astype(np.float32), t[..., 3].astype(np.float32) / 255))
    _TPL[R] = L
    return L


def _chercher(g, zone, R):
    x0, y0, x1, y1 = zone
    sub = g[y0:y1, x0:x1]; best = None
    for nom, s, tg, m, al in _tpl(R):
        if sub.shape[0] <= tg.shape[0] or sub.shape[1] <= tg.shape[1]: continue
        r = cv2.matchTemplate(sub, tg, cv2.TM_CCOEFF_NORMED, mask=m)
        r[~np.isfinite(r)] = -1
        _, mx, _, loc = cv2.minMaxLoc(r)
        if best is None or mx > best[0]: best = (mx, loc[0] + x0, loc[1] + y0, nom, s, al)
    return best


def trouver_curseur(f, prev=None):
    """f : image BGR 1920x1080 -> (score, x, y, nom, s, alpha) ; x, y = coin haut gauche du gabarit (pleine résolution).
    Recherche locale autour de prev ; sinon recherche grossière à mi-résolution puis affinage local."""
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).astype(np.float32)
    if prev:
        b = _chercher(g, (max(0, prev[0] - 200), max(0, prev[1] - 160), min(W, prev[0] + 240), min(H, prev[1] + 200)), 1)
        if b and b[0] > 0.8: return b
    h = cv2.resize(g, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    c = _chercher(h, (0, 0, W // 2, H // 2), 0.5)
    x, y = c[1] * 2, c[2] * 2
    b = _chercher(g, (max(0, x - 40), max(0, y - 40), min(W, x + 120), min(H, y + 120)), 1)
    return b


def ralentir(frames, k, seuil=0.72):
    """frames : liste d'images BGR (30 i/s) d'un trajet ; renvoie round(len*k) images, curseur redessiné.
    Seules les images où le curseur est bien détecté (score >= seuil) servent de fond et de modèle ; les positions
    sont interpolées dans le temps entre ces images. Sans assez d'images fiables : simple répétition d'images."""
    n = len(frames)
    det, prev = [], None
    for f in frames:
        d = trouver_curseur(f, prev)
        det.append(d); prev = (d[1], d[2]) if d[0] > 0.7 else None
    N = int(round(n * k))
    bons = [i for i in range(n) if det[i][0] >= seuil]
    if len(bons) < max(3, n // 2):
        print(f'   ralenti : curseur peu détecté ({len(bons)}/{n} images), répétition d\'images')
        return [frames[min(n - 1, int(u / k))].copy() for u in range(N)], det
    PT = {'fleche': (8, 4), 'main': (32, 8)}   # pointe dans le gabarit ×4 (cursor.js)
    def boite(d):
        h, w = d[5].shape; return d[1] - 3, d[2] - 3, d[1] + w + 3, d[2] + h + 3
    # image sans curseur : la zone du curseur est prise dans l'image fiable la plus proche où le curseur est ailleurs
    nets = {}
    for i in bons:
        g = frames[i].copy(); xa, ya, xb, yb = boite(det[i]); xa, ya = max(0, xa), max(0, ya)
        for j in sorted(bons, key=lambda j: abs(j - i)):
            if j == i: continue
            xc, yc, xd, yd = boite(det[j])
            if xd < xa or xc > xb or yd < ya or yc > yb:
                g[ya:yb, xa:xb] = frames[j][ya:yb, xa:xb]; break
        nets[i] = g
    tb = np.array(bons, float)
    xs = np.array([det[i][1] + PT[det[i][3]][0] * det[i][4] for i in bons]); ys = np.array([det[i][2] + PT[det[i][3]][1] * det[i][4] for i in bons])
    out = []
    for u in range(N):
        s_ = u / k
        i = min(bons, key=lambda j: abs(j - s_))          # fond et sprite : image fiable la plus proche
        x = float(np.interp(s_, tb, xs)); y = float(np.interp(s_, tb, ys))
        sc, xi, yi, nom, s, m = det[i]
        img = nets[i].copy()
        h, w = m.shape
        spr = frames[i][yi:yi + h, xi:xi + w].astype(np.float32)
        x -= PT[nom][0] * s; y -= PT[nom][1] * s
        xr, yr = int(np.floor(x)), int(np.floor(y)); dx, dy = x - xr, y - yr
        Mt = np.float32([[1, 0, dx], [0, 1, dy]])
        spr2 = cv2.warpAffine(spr, Mt, (w + 1, h + 1), borderMode=cv2.BORDER_REPLICATE)
        m2 = cv2.warpAffine(m, Mt, (w + 1, h + 1))[..., None]
        if yr >= 0 and xr >= 0:
            yb, xb = min(H, yr + h + 1), min(W, xr + w + 1)
            zone = img[yr:yb, xr:xb].astype(np.float32); hh, ww = zone.shape[:2]
            img[yr:yb, xr:xb] = np.clip(zone * (1 - m2[:hh, :ww]) + spr2[:hh, :ww] * m2[:hh, :ww], 0, 255).astype(np.uint8)
        out.append(img)
    return out, det


def trajet_vers(f, net, tj):
    """(A2b) images du trajet recomposé : fond = f sans curseur, curseur de f qui glisse vers tj['vers'], puis main tenue"""
    PT = {'fleche': (8, 4), 'main': (32, 8)}
    d = trouver_curseur(f)
    sc, xi, yi, nom, s_, m = d
    h, w = m.shape
    fond = f.copy()
    fond[max(0, yi - 3):yi + h + 3, max(0, xi - 3):xi + w + 3] = net[max(0, yi - 3):yi + h + 3, max(0, xi - 3):xi + w + 3]
    spr = f[yi:yi + h, xi:xi + w].astype(np.float32)
    x0, y0 = xi + PT[nom][0] * s_, yi + PT[nom][1] * s_
    if 'vers' in tj:
        x1, y1 = tj['vers']
    else:   # « cible » : la pointe du curseur de l'image « net » (curseur qui SAUTE de « de » à « a » : net = a)
        dn = trouver_curseur(net)
        x1, y1 = dn[1] + PT[dn[3]][0] * dn[4], dn[2] + PT[dn[3]][1] * dn[4]
    gm = gabarits()['main']
    gm = cv2.resize(gm, None, fx=s_, fy=s_, interpolation=cv2.INTER_AREA)
    sprm, mm = gm[..., :3].astype(np.float32), gm[..., 3].astype(np.float32) / 255

    def poser(img, sp, msk, x, y):
        hh, ww = msk.shape
        xr, yr = int(np.floor(x)), int(np.floor(y)); dx, dy = x - xr, y - yr
        Mt = np.float32([[1, 0, dx], [0, 1, dy]])
        sp2 = cv2.warpAffine(sp, Mt, (ww + 1, hh + 1), borderMode=cv2.BORDER_REPLICATE)
        m2 = cv2.warpAffine(msk, Mt, (ww + 1, hh + 1))[..., None]
        yb, xb = min(H, yr + hh + 1), min(W, xr + ww + 1)
        z = img[yr:yb, xr:xb].astype(np.float32); a, b = z.shape[:2]
        img[yr:yb, xr:xb] = np.clip(z * (1 - m2[:a, :b]) + sp2[:a, :b] * m2[:a, :b], 0, 255).astype(np.uint8)
        return img
    out = []
    nd, nt = int(round(tj['duree'] * FPS)), int(round(tj['tenue'] * FPS))
    for u in range(nd):
        q = (u + 1) / nd; q = q * q * (3 - 2 * q)
        x, y = x0 + (x1 - x0) * q, y0 + (y1 - y0) * q
        out.append(poser(fond.copy(), spr, m, x - PT[nom][0] * s_, y - PT[nom][1] * s_))
    for _ in range(nt):
        out.append(poser(fond.copy(), sprm, mm, x1 - PT['main'][0] * s_, y1 - PT['main'][1] * s_))
    print(f'trajet {tj["de"]}: curseur ({x0:.0f},{y0:.0f}) score {sc:.2f} -> ({x1:.0f},{y1:.0f}), {len(out)} images')
    return out


# ---------------------------------------------------------------- principal
def main():
    spec = json.load(open(sys.argv[1])); base = os.path.dirname(os.path.abspath(sys.argv[1]))
    P = lambda p: p if os.path.isabs(p) else os.path.join(base, p)
    essai = '--essai' in sys.argv
    src, dst = P(spec['entree']), P(spec['sortie'])
    D = duree(src); nf = int(round(D * FPS))
    a = lire_audio(src); e = energie(a)
    parole = np.percentile(e, 95)
    seuil = parole - 30

    ops = []   # (t_entree_video, type, dict)
    for g in spec.get('gels', []):
        ops.append(('gel', g['t'], g['t'], int(round(g['duree'] * FPS)) / FPS, g))
    for r in spec.get('ralentis', []):
        nb = int(round(r['fin'] * FPS)) - int(round(r['debut'] * FPS)) + 1   # images du ralenti (bornes comprises)
        ops.append(('ralenti', r['debut'], r['fin'], (int(round(nb * r['facteur'])) - nb) / FPS, r))   # durée ajoutée exacte (A2)
    for tj in spec.get('trajets', []):
        nb = int(round(tj['a'] * FPS)) - int(round(tj['de'] * FPS))
        ops.append(('trajet', tj['de'], tj['a'], (int(round((tj['duree'] + tj['tenue']) * FPS)) - nb) / FPS, tj))
    ops.sort(key=lambda o: o[1])
    # instants d'insertion du silence dans le son
    ins_audio = []
    for typ, t0, t1, dt, o in ops:
        ta = o.get('audio_a')
        if ta is None:
            ta, L = pause(e, t0 - 1.5, t1 + 1.5, seuil)
            if ta is None or L < 0.12:
                print(f'!! {typ} {t0}: aucune pause de voix autour, silence inséré à {t0}'); ta = t0
        ins_audio.append((ta, dt))
        print(f'{typ:8s} {t0:7.2f}-{t1:7.2f}  +{dt:.2f} s  silence au son à {ta:.2f}')
    ins_audio.sort()

    def sortie(t, ins):   # instant d'entrée -> instant de sortie
        return t + sum(dt for ta, dt in ins if ta <= t)

    # ---- son : silences insérés, puis nouvelles répliques
    morceaux, prec = [], 0
    for ta, dt in ins_audio:
        i = int(round(ta * SR)); morceaux += [a[prec:i], np.zeros(int(round(dt * SR)), np.float32)]; prec = i
    morceaux.append(a[prec:])
    son = np.concatenate(morceaux)
    for rp in spec.get('repliques', []):
        c = lire_audio(P(rp['clip']))
        ts = sortie(rp['t'], ins_audio) + rp.get('decalage', 0)
        # volume : parole voisine (moyenne des 20 % de fenêtres les plus fortes, ±8 s) vs prise
        w0, w1 = int(max(0, rp['t'] - 8) / 0.02), int((rp['t'] + 8) / 0.02)
        ev = np.sort(e[w0:w1])[::-1]; ev = ev[:max(1, len(ev) // 5)]
        ec = np.sort(energie(c))[::-1]; ec = ec[:max(1, len(ec) // 5)]
        g_db = float(np.mean(ev) - np.mean(ec)) + rp.get('gain_db', 0)
        i = int(round(ts * SR)); fin = i + len(c)
        if fin > len(son): son = np.concatenate([son, np.zeros(fin - len(son), np.float32)])
        voisin = son[i:fin]
        if np.sqrt((voisin ** 2).mean()) > 10 ** ((seuil + 10) / 20):
            print(f'!! réplique {rp["clip"]} à {ts:.2f} (sortie) recouvre de la voix')
        son[i:fin] += c * 10 ** (g_db / 20)
        print(f'réplique {os.path.basename(rp["clip"])} : entrée {rp["t"]:.2f} -> sortie {ts:.2f}-{ts + len(c) / SR:.2f}, gain {g_db:+.1f} dB')
    if essai: return

    # ---- image
    logos = []
    for lg in spec.get('logos', []):
        ref = sh('ffmpeg', '-v', 'error', '-ss', str(lg['ref']), '-i', src, '-sws_flags', SWS, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-')
        z = LP.Zone(lg, np.frombuffer(ref, np.uint8).reshape(H, W, 3).copy())
        logos.append((lg, z))

    def corriger_logo(img, t):
        for lg, z in logos:
            if lg['debut'] <= t <= lg['fin']:
                al = lg.get('alpha')
                a_ = float(np.interp(t, [p[0] for p in al], [p[1] for p in al])) if al else None
                z.corriger(img, a_)
        return img

    tmpv = dst + '.video.mp4'
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-sws_flags', SWS, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-sws_flags', SWS,
                            '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', tmpv], stdin=subprocess.PIPE)
    taille = W * H * 3
    gels = {int(round(o[1] * FPS)): o for o in ops if o[0] == 'gel'}
    rals = sorted([(int(round(o[1] * FPS)), int(round(o[2] * FPS)), o) for o in ops if o[0] == 'ralenti'])
    trajs = {}
    for o in ops:
        if o[0] != 'trajet': continue
        tj = o[4]
        rn = sh('ffmpeg', '-v', 'error', '-ss', str(tj['net']), '-i', src, '-sws_flags', SWS, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-')
        trajs[int(round(tj['de'] * FPS))] = (int(round(tj['a'] * FPS)), tj, np.frombuffer(rn, np.uint8).reshape(H, W, 3).copy())
    saute = -1
    n = 0; emis = 0; tampon = None; rapport = []
    while True:
        b = dec.stdout.read(taille)
        if len(b) < taille: break
        f = np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()
        t = n / FPS
        if n < saute:
            n += 1; continue
        if n in trajs:
            fin_, tj, net = trajs[n]
            for im in trajet_vers(f, net, tj):
                enc.stdin.write(corriger_logo(im, t).tobytes()); emis += 1
            saute = fin_; n += 1; continue
        r = next((x for x in rals if x[0] <= n <= x[1]), None)
        if r:
            tampon = (tampon or []) + [f]
            if n == r[1]:
                k = r[2][4]['facteur']
                imgs, det = ralentir(tampon, k)
                for j, im in enumerate(imgs):
                    enc.stdin.write(corriger_logo(im, t).tobytes()); emis += 1
                rapport.append((r[2][1], len(tampon), len(imgs), [(d[1], d[2], round(d[0], 2)) for d in det]))
                if n in gels:   # gel posé sur la dernière image d'un ralenti (A2 : il était ignoré à l'image)
                    for _ in range(int(round(gels[n][3] * FPS))):
                        enc.stdin.write(corriger_logo(imgs[-1], t).tobytes()); emis += 1
                tampon = None
            n += 1; continue
        f = corriger_logo(f, t)
        enc.stdin.write(f.tobytes()); emis += 1
        if n in gels:
            for _ in range(int(round(gels[n][3] * FPS))):
                enc.stdin.write(f.tobytes()); emis += 1
        n += 1
    enc.stdin.close(); enc.wait(); dec.wait()
    for t0, a_, b_, det in rapport:
        print(f'ralenti {t0}: {a_} -> {b_} images ; curseur détecté (score min {min(d[2] for d in det)})')
    # son à la durée exacte de l'image
    dv = emis / FPS
    son = son[:int(round(dv * SR))]
    if len(son) < int(round(dv * SR)): son = np.concatenate([son, np.zeros(int(round(dv * SR)) - len(son), np.float32)])
    tmpa = dst + '.son.wav'
    import wave
    with wave.open(tmpa, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(son, -1, 1) * 32767).astype(np.int16).tobytes())
    sh('ffmpeg', '-v', 'error', '-y', '-i', tmpv, '-i', tmpa, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR),
       '-movflags', '+faststart', '-shortest', dst)
    os.remove(tmpv); os.remove(tmpa)
    print(f'écrit {dst} : {duree(dst):.2f} s ({emis} images)')


if __name__ == '__main__':
    main()
