#!/usr/bin/env python3
"""Détection automatique des zooms « caméra » d'une vidéo de démo (fenêtre d'appli centrée sur fond clair).

Principe :
  1. décodage ffmpeg (OpenCV ne lit pas l'AV1) à --fps images/s, 480 px de large ;
  2. couleur de fond = médiane des coins ; masque « non-fond » (face cam en bas à droite ignorée) ;
  3. bords de la fenêtre par image (gauche, droite, haut) ; au repos ils sont stables (fenetre_ref) ;
     un zoom = une plage où le bord gauche quitte sa valeur de repos ;
  4. dans chaque plage : entrée = du dernier image au repos à la première image stable (bords figés),
     sortie = de la dernière image stable au retour au repos ;
  5. facteur et centre : appariement ORB + cv2.estimateAffinePartial2D entre une image zoomée stable et
     la dernière image au repos (pleine résolution), face cam masquée.

Usage : python3 detecter_zooms.py video.mp4 zooms.json [--fps 10] [--debug dossier]
Sortie : {"zooms": [[debut_entree, fin_entree, debut_sortie, fin_sortie, facteur], ...],
          "centres": [[cx, cy], ...]          # point fixe du zoom, en px de la vidéo d'origine
          "centres_fenetre": [[u, v], ...]    # même point, normalisé dans la fenêtre au repos (0..1)
          "fenetre_ref": [x, y, w, h], "taille_video": [W, H], "fond": [r, g, b]}
"""
import json, subprocess, sys, os
import numpy as np
import cv2

args = sys.argv[1:]
if len(args) < 2:
    sys.exit(__doc__)
VIDEO, OUT = args[0], args[1]
FPS = float(args[args.index('--fps') + 1]) if '--fps' in args else 10.0
DBG = args[args.index('--debug') + 1] if '--debug' in args else None
W = 480


def probe(v):
    o = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                 'stream=width,height', '-of', 'csv=p=0', v]).decode().strip().split(',')
    return int(o[0]), int(o[1])


VW, VH = probe(VIDEO)
H = int(round(W * VH / VW / 2) * 2)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VIDEO, '-vf', f'fps={FPS},scale={W}:{H}',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
N = len(fr)
t_of = lambda i: round(i / FPS, 2)

# --- couleur de fond : médiane des 4 coins sur les 30 premières images
c = 6
corners = np.concatenate([fr[:30, :c, :c], fr[:30, :c, -c:], fr[:30, H // 2 - c:H // 2 + c, :c]], axis=1).reshape(-1, 3)
bg = np.median(corners, axis=0).astype(np.int16)

# --- masque non-fond, face cam ignorée (quart bas-droit extrême)
fx0, fy0 = int(W * 0.82), int(H * 0.70)
nb = np.empty((N, H, W), bool)
for k in range(0, N, 200):
    blk = fr[k:k + 200].astype(np.int16)
    nb[k:k + 200] = np.abs(blk - bg).max(-1) >= 10
nb[:, fy0:, fx0:] = False
ys0, ys1 = int(H * 0.15), int(H * 0.67)
xs0, xs1 = int(W * 0.21), int(W * 0.79)
colfrac = nb[:, ys0:ys1, :].mean(1)
rowfrac = nb[:, :, xs0:xs1].mean(2)


def first_above(x, th=0.5):
    m = x > th
    idx = np.argmax(m, axis=-1)
    idx[~m.any(-1)] = -1
    return idx


L = first_above(colfrac)
R = (W - 1) - first_above(colfrac[:, ::-1])
T = first_above(rowfrac)

# --- état au repos : valeur la plus fréquente des bords
def mode(v):
    vals, cnt = np.unique(v[v >= 0], return_counts=True)
    return int(vals[np.argmax(cnt)])

L0, R0, T0 = mode(L), mode(R), mode(T)
HB = int(H * 0.88)   # au-dessus d'éventuels sous-titres incrustés
B0 = (HB - 1) - mode(first_above(nb[:, :HB, xs0:xs1].mean(2)[:, ::-1]))
rest = (np.abs(L - L0) <= 3) & (np.abs(R - R0) <= 4) & (np.abs(T - T0) <= 3)
moved = L < L0 - 6          # le bord gauche quitte sa position de repos

# --- plages de zoom
runs, i = [], 0
while i < N:
    if moved[i]:
        j = i
        while j + 1 < N and not rest[j + 1]:
            j += 1
        runs.append((i, j))
        i = j + 1
    else:
        i += 1
runs = [r for r in runs if (r[1] - r[0] + 1) / FPS >= 0.6]   # ignore les glitchs
# une plage où la fenêtre disparaît complètement (aucun bord) = fondu / fin, pas un zoom
fondus = [[t_of(r[0]), t_of(r[1])] for r in runs if not ((L[r[0]:r[1] + 1] >= 0) & (L[r[0]:r[1] + 1] <= 2)).any()]
runs = [r for r in runs if ((L[r[0]:r[1] + 1] >= 0) & (L[r[0]:r[1] + 1] <= 2)).any()]


def full_frame(t):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', VIDEO, '-frames:v', '1',
                        '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(p, np.uint8).reshape(VH, VW)


def estimate(t_rest, t_zoom):
    a, b = full_frame(t_rest), full_frame(t_zoom)
    mask = np.full(a.shape, 255, np.uint8)
    mask[int(VH * 0.70):, int(VW * 0.82):] = 0           # face cam
    mask[int(VH * 0.88):, :] = 0                          # sous-titres incrustés éventuels
    orb = cv2.ORB_create(4000)
    ka, da = orb.detectAndCompute(a, mask)
    kb, db = orb.detectAndCompute(b, mask)
    if da is None or db is None:
        return None
    m = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db)
    if len(m) < 12:
        return None
    pa = np.float32([ka[x.queryIdx].pt for x in m]); pb = np.float32([kb[x.trainIdx].pt for x in m])
    M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=4.0)
    if M is None or inl.sum() < 10:
        return None
    s = float(np.hypot(M[0, 0], M[1, 0]))
    if abs(s - 1) < 1e-3:
        return s, None
    # point fixe x = M x  ->  (I - A) x = t
    A, tt = M[:, :2], M[:, 2]
    try:
        cx, cy = np.linalg.solve(np.eye(2) - A, tt)
    except np.linalg.LinAlgError:
        cx, cy = None, None
    return s, (float(cx), float(cy)) if cx is not None else None


def stable(k):
    return k + 1 < N and L[k] == L[k + 1] and abs(int(R[k]) - int(R[k + 1])) <= 1 and abs(int(T[k]) - int(T[k + 1])) <= 1


sx = VW / W
fen = [L0 * sx, T0 * sx, (R0 - L0 + 1) * sx, (B0 - T0 + 1) * sx]
zooms, centres, centres_n = [], [], []
for i0, i1 in runs:
    a_i = i0 - 1                                   # dernière image au repos
    b_i = next((k for k in range(i0, i1 + 1) if stable(k) and (L[k] <= 1 or T[k] <= 1)), i0 + 1)
    c_i = next((k for k in range(i1, b_i, -1) if stable(k - 1)), b_i)   # dernière image avant que les bords bougent
    d_i = i1 + 1                                   # première image revenue au repos
    mid = (b_i + c_i) / 2 / FPS
    est = estimate(t_of(max(a_i, 0)) - 0.05, mid)
    s, ctr = (est if est else (None, None))
    zooms.append([t_of(a_i), t_of(b_i), t_of(c_i), t_of(d_i), round(s, 3) if s else None])
    if ctr:
        centres.append([round(ctr[0], 1), round(ctr[1], 1)])
        centres_n.append([round((ctr[0] - fen[0]) / fen[2], 3), round((ctr[1] - fen[1]) / fen[3], 3)])
    else:
        centres.append(None); centres_n.append(None)

res = {"zooms": zooms, "centres": centres, "centres_fenetre": centres_n,
       "fondus": fondus, "fenetre_ref": [round(v) for v in fen], "taille_video": [VW, VH], "fond": [int(v) for v in bg],
       "_format": "zooms[] = [debut_entree, fin_entree, debut_sortie, fin_sortie, facteur] (secondes)"}
json.dump(res, open(OUT, 'w'), indent=1)
for z, c in zip(zooms, centres_n):
    print(f'zoom {z[0]:6.2f}→{z[1]:6.2f} … {z[2]:6.2f}→{z[3]:6.2f}  ×{z[4]}  centre fenêtre {c}')
if DBG:
    os.makedirs(DBG, exist_ok=True)
    np.savetxt(os.path.join(DBG, 'bords.csv'), np.stack([np.arange(N) / FPS, L, R, T], 1), fmt='%.2f', delimiter=',',
               header='t,gauche,droite,haut')
