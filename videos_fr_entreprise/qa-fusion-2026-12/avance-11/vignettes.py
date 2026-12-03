#!/usr/bin/env python3
"""Une ligne de vignettes par trajet recomposé (lignes « trajet (ax, ay) -> (bx, by) : sortie s0-s1 » du journal de
figer_ralentir.py) : 1 image avant, 8 pendant, 1 après, recadrées sur a→b (+ marge), pleine résolution.
Usage : python3 vignettes.py video.mp4 journal.txt dossier_sortie"""
import re, subprocess, sys, os, numpy as np, cv2
v, j, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
def img(t):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, t - 1):.3f}', '-i', v, '-ss', f'{min(1, t):.3f}',
                        '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1080, 1920, 3).copy()
for k, l in enumerate(open(j)):
    m = re.search(r'\((\d+), (\d+)\) -> \((\d+), (\d+)\) : sortie ([\d.]+)-([\d.]+)', l)
    if not m: continue
    ax, ay, bx, by = map(int, m.groups()[:4]); s0, s1 = map(float, m.groups()[4:])
    x0, x1 = max(0, min(ax, bx) - 140), min(1920, max(ax, bx) + 140)
    y0, y1 = max(0, min(ay, by) - 110), min(1080, max(ay, by) + 110)
    ts = [s0 - 0.07] + list(np.linspace(s0, s1, 8)) + [s1 + 0.07, s1 + 0.3]
    cells = []
    for t in ts:
        c = img(t)[y0:y1, x0:x1]
        h = 260; w = int(c.shape[1] * h / c.shape[0]); c = cv2.resize(c, (min(w, 600), h))
        cv2.putText(c, f'{t:.2f}', (4, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 255), 2)
        cells.append(c)
    W = max(c.shape[1] for c in cells)
    cells = [cv2.copyMakeBorder(c, 0, 0, 0, W - c.shape[1] + 4, cv2.BORDER_CONSTANT, value=(40, 40, 40)) for c in cells]
    rows = [np.hstack(cells[i:i + 5]) for i in (0, 5)]
    cv2.imwrite(f'{out}/trajet_{k:02d}_{s0:.2f}.jpg', np.vstack(rows))
    print(f'{out}/trajet_{k:02d}_{s0:.2f}.jpg')
