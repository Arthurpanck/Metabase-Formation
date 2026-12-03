"""Bande serrée : python3 bande.py video.mp4 debut fin fps sortie.png [x0,y0,x1,y1] [colonnes]
Images de [debut, fin] à fps, recadrées (pleine résolution) sur la zone, instant écrit sur chaque vignette."""
import sys, subprocess, numpy as np, cv2
f, t0, t1, fps, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
x0, y0, x1, y1 = (int(v) for v in sys.argv[6].split(',')) if len(sys.argv) > 6 else (0, 0, 1920, 1080)
C = int(sys.argv[7]) if len(sys.argv) > 7 else 6
w, h = x1 - x0, y1 - y0
sc = min(1.0, (1920 / C) / w); W, H = int(w * sc), int(h * sc)
r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0,t0-1):.3f}', '-i', f, '-ss', f'{min(1,t0):.3f}', '-t', f'{t1-t0:.3f}',
                    '-vf', f'fps={fps},crop={w}:{h}:{x0}:{y0},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
fr = np.frombuffer(r, np.uint8).reshape(-1, H, W, 3).copy()
cells = []
for i, im in enumerate(fr):
    cv2.rectangle(im, (0, 0), (70, 16), (0, 0, 0), -1)
    cv2.putText(im, f'{t0 + i / fps:.2f}', (2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 255, 255), 1); cells.append(im)
while len(cells) % C: cells.append(np.zeros_like(cells[0]))
cv2.imwrite(out, np.vstack([np.hstack(cells[i:i + C]) for i in range(0, len(cells), C)]))
print(len(fr), 'images', W, 'x', H)
