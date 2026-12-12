#!/usr/bin/env python3
"""Carte récapitulative à 5 lignes, image par image (30 i/s, 1920x1080), depuis les couches PNG de rendre.js.

Apparition de chaque couche comme dans anim/anim.html (.entre) : opacité 0 -> 1 en 0,45 s (ease), montée de 16 px CSS
en 0,55 s (cubic-bezier(.2,.8,.2,1)). Cadrage et couleur calés sur la vidéo livrée (carte d'origine à 4 lignes, 443 s) :
image = rendu à dpr 1,3875 rogné [1:1081, 19:1939] ; correction par canal (BGR) a*x+b mesurée sur les aplats et le texte.

Usage : python3 composer_recap.py dossier_couches sortie.mp4 duree titre=0.15 c_colonne=6.1 ... c_in=41.7
"""
import sys, subprocess
import numpy as np, cv2

COUL = [(0.99137, -0.7565), (0.99428, -0.9664), (1.00396, -4.0378)]   # B, G, R
DPR, X0, Y0, W, H, FPS = 1.3875, 19, 1, 1920, 1080, 30
src, out, D = sys.argv[1], sys.argv[2], float(sys.argv[3])
T = {k: float(v) for k, v in (a.split('=') for a in sys.argv[4:])}


def lire(nom):
    im = cv2.imread(f'{src}/{nom}.png', cv2.IMREAD_UNCHANGED).astype(np.float32)
    if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.float32)])
    return im


def bezier(x, p1=(.2, .8), p2=(.2, 1)):
    """cubic-bezier CSS : y pour x dans [0, 1] (recherche par dichotomie sur t)"""
    lo, hi = 0.0, 1.0
    for _ in range(40):
        t = (lo + hi) / 2
        xt = 3 * (1 - t) ** 2 * t * p1[0] + 3 * (1 - t) * t ** 2 * p2[0] + t ** 3
        lo, hi = (t, hi) if xt < x else (lo, t)
    t = (lo + hi) / 2
    return 3 * (1 - t) ** 2 * t * p1[1] + 3 * (1 - t) * t ** 2 * p2[1] + t ** 3


fond = lire('fond')[..., :3]
couches = [(T[k], lire(k)) for k in ['titre', 'c_colonne', 'c_val', 'c_subst', 'c_crochets', 'c_in'] if k in T]
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
dy_max = 16 * DPR
cache = {}
for i in range(int(round(D * FPS))):
    t = i / FPS
    cle = tuple(min(max(t - t0, 0), 0.56) > 0.55 or (t - t0 <= 0) for t0, _ in couches) + tuple(t - t0 > 0.55 for t0, _ in couches)
    if cle in cache:
        enc.stdin.write(cache[cle]); continue
    img = fond.copy()
    for t0, c in couches:
        u = t - t0
        if u <= 0: continue
        op = 0.5 - 0.5 * np.cos(np.pi * min(1.0, u / 0.45))          # ease
        dy = dy_max * (1 - bezier(min(1.0, u / 0.55)))
        M = np.float32([[1, 0, 0], [0, 1, dy]])
        cc = c if dy < 0.01 else cv2.warpAffine(c, M, (c.shape[1], c.shape[0]), flags=cv2.INTER_LINEAR)
        a = cc[..., 3:] / 255 * op
        img = img * (1 - a) + cc[..., :3] * a
    img = img[Y0:Y0 + H, X0:X0 + W]
    img = np.stack([img[..., k] * COUL[k][0] + COUL[k][1] for k in range(3)], -1)
    b = np.clip(img + 0.5, 0, 255).astype(np.uint8).tobytes()
    if all(x for x in cle[:len(couches)]): cache = {cle: b}      # aucune couche en mouvement : image réutilisable
    enc.stdin.write(b)
enc.stdin.close(); enc.wait()
print('terminé', out)
