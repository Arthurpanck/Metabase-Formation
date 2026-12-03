"""Planche d'images : python3 planche.py sortie.png largeur_vignette colonnes video:t1,t2,... [video:t...]
Chaque argument video:temps produit une ligne (ou plusieurs si plus de temps que de colonnes). Temps négatif = depuis la fin.
Étiquette = n° de vidéo + instant (s)."""
import sys, subprocess, numpy as np, cv2, os
out, W, C = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
H = W * 9 // 16
def dur(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
def img(f, t):
    r = subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.3f}','-i',f,'-frames:v','1','-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
    if len(r) < W*H*3: return np.zeros((H,W,3),np.uint8)
    return np.frombuffer(r,np.uint8).reshape(H,W,3).copy()
cells = []
for arg in sys.argv[4:]:
    f, ts = arg.rsplit(':', 1)
    d = dur(f); n = os.path.basename(f)[:2]
    row = []
    for s in ts.split(','):
        t = float(s); t = d + t if t < 0 else t
        im = img(f, t)
        cv2.rectangle(im, (0, 0), (W, 18), (0, 0, 0), -1)
        cv2.putText(im, f'{n} {t:.2f}', (3, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 255, 255), 1)
        row.append(im)
    while len(row) % C: row.append(np.zeros((H, W, 3), np.uint8))
    cells += row
rows = [np.hstack(cells[i:i+C]) for i in range(0, len(cells), C)]
cv2.imwrite(out, np.vstack(rows))
