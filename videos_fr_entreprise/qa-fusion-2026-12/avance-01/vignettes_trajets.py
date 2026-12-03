#!/usr/bin/env python3
"""Une ligne de vignettes pleine résolution (180 px) par trajet recomposé : départ, 8 images du trajet centrées sur la
position interpolée du curseur, arrivée. Usage : python3 vignettes_trajets.py video.mp4 sortie.png "t0:t1:ax:ay:bx:by" ..."""
import subprocess, sys
import numpy as np, cv2
V, out = sys.argv[1:3]; L = []
def img(t):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, t - 1):.3f}', '-i', V, '-ss', f'{min(1, t):.3f}', '-frames:v', '1',
                        '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1080, 1920, 3)
def vig(F, x, y, t):
    x0 = int(min(max(0, x - 90), 1920 - 180)); y0 = int(min(max(0, y - 90), 1080 - 180))
    c = F[y0:y0 + 180, x0:x0 + 180].copy(); cv2.putText(c, f'{t:.2f}', (2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 0, 255), 1); return c
for s in sys.argv[3:]:
    t0, t1, ax, ay, bx, by = map(float, s.split(':'))
    row = [vig(img(t0 - 0.05), ax, ay, t0 - 0.05)]
    for k in range(10):
        u = (k + 0.5) / 10; e = u * u * (3 - 2 * u); t = t0 + u * (t1 - t0)
        row.append(vig(img(t), ax + e * (bx - ax), ay + e * (by - ay), t))
    row.append(vig(img(t1 + 0.05), bx, by, t1 + 0.05))
    L.append(np.hstack(row))
cv2.imwrite(out, np.vstack(L)); print(out)
