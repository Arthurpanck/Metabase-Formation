#!/usr/bin/env python3
"""Remplace, dans une vidéo DÉJÀ RENDUE, un logo de points Metabase par un autre motif (même grille, mêmes points), en
suivant ses fondus : utile pour corriger le faux logo en damier sans refaire la prise ni le rendu.

Usage : python3 remplacer_logo.py spec.json [--essai]      (--essai : écrit seulement les images de contrôle)

spec.json = {
  "entree": "videos/X.mp4", "sortie": "videos/X_logo.mp4", "controle": "travail/controle_logo",   # dossier d'images
  "logos": [{
     "debut": 0.0, "fin": 8.2,          # intervalle où le logo est (même partiellement) visible
     "ref": 3.0,                        # instant où il est entièrement visible et immobile
     "x0": 104, "y0": 92, "pas": 20, "r": 7,      # centre du point en haut à gauche de la grille, pas, rayon (px de sortie)
     "ancien": ["..o..", "ooxoo", ...], "damier": true,   # motif rendu (damier : « o » plein quand (i+j) pair)
     "nouveau": ["..o..", "xooox", ...],
     "plein": [255, 255, 255],          # facultatif : couleur des points pleins (défaut : celle relevée sur l'image)
     "cible": {"x0": 793.3, "y0": 254.0, "pas": 8.1, "r": 2.8}   # facultatif : le nouveau motif est dessiné sur une
         # AUTRE grille (autre nombre de lignes / colonnes, pas fractionnaire admis) : l'ancien logo est effacé (fond médian
         # du bord de la zone, à réserver aux fonds unis) et le nouveau, anticrénelé, prend les couleurs plein / pâle relevées
  }],
  "images": [{"de": 984, "a": 985, "par": 983}]   # facultatif : images n° de..a (incluses) remplacées par l'image n° par
                                                 # (par < de) : retire un « flash » d'une ou deux images ; "logos" peut être vide
}
Principe : sur l'image de référence, on relève pour chaque point la couleur du fond (anneau autour du point) et la
forme exacte du point (opacité α, anticrénelage compris) ; les couleurs « plein » et « pâle » sont celles des points
rendus (après encodage). Le logo corrigé L' ne diffère de l'ancien L que sur les points qui changent de classe.
À chaque image de l'intervalle, l'opacité k du logo (fondu d'entrée, de sortie, enchaîné) est mesurée par le contraste
point / anneau rapporté à celui de la référence, et l'image devient image + k·(L' − L) : exact pour tout mélange linéaire.
Le son est copié tel quel ; la vidéo est réencodée comme composer.py (libx264 medium crf 17, yuv420p, 30 i/s).
"""
import json, os, subprocess, sys
import numpy as np

W, H = 1920, 1080
# conversions YUV <-> RGB exactes : sans accurate_rnd, chaque aller-retour assombrit l'image d'environ 2 niveaux (sur 255)
SWS = ['-sws_flags', 'accurate_rnd+full_chroma_int+bitexact']


def lire_image(video, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', video, *SWS, '-frames:v', '1', '-f', 'rawvideo',
                          '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float32)


def classes(motif, damier):
    out = {}
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                out[(i, j)] = 'plein' if (ch == 'x' or (damier and ch == 'o' and (i + j) % 2 == 0)) else 'pale'
    return out


def preparer(L, ref):
    """renvoie (zone, delta, points) : delta = L' − L sur la zone ; points = [(cy, cx, contraste_ref)] pour mesurer k"""
    if L.get('cible'):
        return preparer_cible(L, ref)
    x0, y0, p, r = L['x0'], L['y0'], L['pas'], L['r']
    ca, cn = classes(L['ancien'], L.get('damier', True)), classes(L['nouveau'], False)
    R = r + 6
    zx0, zy0 = x0 - R, y0 - R
    zx1 = x0 + p * (max(len(l) for l in L['ancien']) - 1) + R + 1
    zy1 = y0 + p * (len(L['ancien']) - 1) + R + 1
    yy, xx = np.mgrid[-R:R + 1, -R:R + 1]
    dist = np.hypot(yy, xx)
    anneau = (dist >= r + 2.5) & (dist <= r + 5.5)
    coeur = dist <= max(1.0, r - 2.5)
    def carre(img, i, j):
        cy, cx = y0 + i * p, x0 + j * p
        return img[cy - R:cy + R + 1, cx - R:cx + R + 1]
    # couleurs relevées des points, par classe
    coul = {}
    for k_ in ('plein', 'pale'):
        v = [carre(ref, i, j)[coeur].mean(0) for (i, j), c in ca.items() if c == k_]
        coul[k_] = np.mean(v, 0)
    if L.get('plein') is not None:
        coul_n = {'plein': np.array(L['plein'], np.float32), 'pale': coul['pale']}
    else:
        coul_n = dict(coul)
    # forme du point (α) : relevée sur le point de plus fort contraste
    meilleur, alpha = -1, None
    for (i, j), c in ca.items():
        q = carre(ref, i, j); fond = q[anneau].mean(0)
        e = coul[c] - fond
        if np.abs(e).max() > meilleur:
            meilleur = float(np.abs(e).max())
            a = ((q - fond) * e).sum(-1) / max(1e-6, float((e * e).sum()))
            alpha = np.clip(a, 0, 1) * (dist <= r + 2)
    delta = np.zeros((zy1 - zy0, zx1 - zx0, 3), np.float32)
    pts, change = [], []
    for (i, j), c in ca.items():
        q = carre(ref, i, j); fond = q[anneau].mean(0)
        contraste = float(np.abs(q[coeur].mean(0) - fond).max())
        cy, cx = y0 + i * p, x0 + j * p
        if contraste > 20:
            pts.append((cy, cx, q[coeur].mean(0) - fond))
        c2 = cn.get((i, j))
        if c2 is None:
            raise SystemExit(f'motifs incompatibles au point {(i, j)}')
        nouveau = fond + alpha[..., None] * (coul_n[c2] - fond)
        ancien = q
        if c2 != c or L.get('plein') is not None:
            d = (nouveau - ancien) * (dist <= r + 2)[..., None]
            delta[cy - R - zy0:cy + R + 1 - zy0, cx - R - zx0:cx + R + 1 - zx0] += d
            change.append((i, j, c, c2))
    return dict(zone=(zx0, zy0, zx1, zy1), delta=delta, pts=pts, R=R, coeur=coeur, anneau=anneau, change=change,
                couleurs={k: [round(float(x)) for x in v] for k, v in coul.items()},
                couleurs_nouvelles={k: [round(float(x)) for x in v] for k, v in coul_n.items()})


def preparer_cible(L, ref):
    """ancien motif (grille x0, y0, pas, r, pas fractionnaire admis) effacé, nouveau motif dessiné sur la grille « cible »"""
    x0, y0, p, r = L['x0'], L['y0'], L['pas'], L['r']
    C = L['cible']; ca, cn = classes(L['ancien'], L.get('damier', False)), classes(L['nouveau'], False)
    R = int(r) + 6
    yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; dist = np.hypot(yy, xx)
    anneau = (dist >= r + 2.5) & (dist <= r + 5.5); coeur = dist <= max(1.0, r - 1.5)
    cen = lambda i, j: (int(round(y0 + i * p)), int(round(x0 + j * p)))
    xs = [x0, x0 + p * (max(len(l) for l in L['ancien']) - 1), C['x0'], C['x0'] + C['pas'] * (max(len(l) for l in L['nouveau']) - 1)]
    ys = [y0, y0 + p * (len(L['ancien']) - 1), C['y0'], C['y0'] + C['pas'] * (len(L['nouveau']) - 1)]
    m = R + 4
    zx0, zy0, zx1, zy1 = int(min(xs)) - m, int(min(ys)) - m, int(max(xs)) + m + 1, int(max(ys)) + m + 1
    Z = ref[zy0:zy1, zx0:zx1].copy()
    bord = np.concatenate([Z[0], Z[-1], Z[:, 0], Z[:, -1]])
    fond = np.median(bord, 0)
    coul = {}
    for k_ in ('plein', 'pale'):
        v = [ref[cy - R:cy + R + 1, cx - R:cx + R + 1][coeur].mean(0) for (i, j), c in ca.items() if c == k_ for cy, cx in [cen(i, j)]]
        coul[k_] = np.mean(v, 0)
    if L.get('plein') is not None:
        coul['plein'] = np.array(L['plein'], np.float32)
    A = Z.copy(); pts = []
    gy, gx = np.mgrid[zy0:zy1, zx0:zx1]
    for (i, j), c in ca.items():
        cy, cx = cen(i, j)
        q = ref[cy - R:cy + R + 1, cx - R:cx + R + 1]
        e = q[coeur].mean(0) - q[anneau].mean(0)
        if np.abs(e).max() > 20:
            pts.append((cy, cx, e))
        A[np.hypot(gy - (y0 + i * p), gx - (x0 + j * p)) <= r + 2.2] = fond
    for (i, j), c in cn.items():
        d = np.hypot(gy - (C['y0'] + i * C['pas']), gx - (C['x0'] + j * C['pas']))
        a = np.clip(C['r'] + 0.5 - d, 0, 1)[..., None]
        A = A * (1 - a) + coul[c] * a
    return dict(zone=(zx0, zy0, zx1, zy1), delta=A - Z, pts=pts, R=R, coeur=coeur, anneau=anneau, change=list(cn.items()),
                couleurs={k: [round(float(x)) for x in v] for k, v in coul.items()}, couleurs_nouvelles={'fond': [round(float(x)) for x in fond]})


def opacite(img, P):
    R, coeur, anneau = P['R'], P['coeur'], P['anneau']
    ks = []
    for cy, cx, e in P['pts']:
        q = img[cy - R:cy + R + 1, cx - R:cx + R + 1]
        c = q[coeur].mean(0) - q[anneau].mean(0)
        ks.append(float((c * e).sum() / max(1e-6, float((e * e).sum()))))
    return float(np.clip(np.median(ks), 0, 1)) if ks else 0.0


def main():
    spec = json.load(open(sys.argv[1])); essai = '--essai' in sys.argv
    E, S = spec['entree'], spec['sortie']
    ctrl = spec.get('controle'); ctrl and os.makedirs(ctrl, exist_ok=True)
    preps = []
    for L in spec['logos']:
        ref = lire_image(E, L['ref'])
        P = preparer(L, ref)
        P.update(debut=L['debut'], fin=L['fin'])
        preps.append(P)
        print(f"logo {L['debut']}-{L['fin']} s : couleurs relevées {P['couleurs']} -> {P['couleurs_nouvelles']}, "
              f"{len(P['change'])} points modifiés, {len(P['pts'])} points de mesure")
        if ctrl:
            from PIL import Image
            zx0, zy0, zx1, zy1 = P['zone']
            a = ref[zy0:zy1, zx0:zx1]; b = np.clip(a + P['delta'], 0, 255)
            im = np.concatenate([a, np.full((a.shape[0], 6, 3), 255, np.float32), b], 1).astype(np.uint8)
            Image.fromarray(im).resize((im.shape[1] * 3, im.shape[0] * 3), Image.NEAREST).save(
                os.path.join(ctrl, f"logo_{L['debut']:.1f}_avant_apres.png"))
    if essai:
        return
    fps = 30
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', E, *SWS, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps),
                            '-i', '-', '-i', E, *SWS, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium',
                            '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(fps), '-c:a', 'copy', '-movflags', '+faststart', S],
                           stdin=subprocess.PIPE)
    n, journal = 0, []
    remp = {k: int(R['par']) for R in spec.get('images', []) for k in range(int(R['de']), int(R['a']) + 1)}
    gardees = {}
    while True:
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            break
        if n in set(remp.values()):
            gardees[n] = buf
        if n in remp:
            buf = gardees[remp[n]]
        t = n / fps; n += 1
        for P in preps:
            if P['debut'] <= t <= P['fin']:
                img = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32)
                k = opacite(img, P)
                if k > 0.003:
                    zx0, zy0, zx1, zy1 = P['zone']
                    img[zy0:zy1, zx0:zx1] = np.clip(img[zy0:zy1, zx0:zx1] + k * P['delta'], 0, 255)
                    buf = img.astype(np.uint8).tobytes()
                journal.append((round(t, 3), round(k, 3)))
        enc.stdin.write(buf)
    enc.stdin.close(); enc.wait(); dec.wait()
    if ctrl:
        json.dump(journal, open(os.path.join(ctrl, 'opacite.json'), 'w'))
    print(f'  -> {S} ({n} images)')


if __name__ == '__main__':
    main()
