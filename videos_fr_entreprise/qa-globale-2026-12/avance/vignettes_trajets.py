"""Planche de contrôle des trajets recomposés (A5, A6) sur la vidéo finale, une ligne de 8 vignettes de 120 px par trajet :
[zone de départ a, au milieu du trajet] [6 vignettes centrées sur ce qui bouge (le curseur recomposé), réparties dans le
trajet] [zone d'arrivée b, à 85 % du trajet]. Une flèche/main nette seule = bon ; un bout d'icône, de texte ou de menu
qui suit le curseur, ou un curseur resté en a / déjà en b = défaut. Deux trajets par ligne.
Usage : python3 vignettes_trajets.py sortie_prefixe NN[@i,j][=autre_video.mp4] [NN …]   (@ : rangs des trajets seulement)"""
import sys, json, glob, subprocess, numpy as np, cv2
sys.path.insert(0, '/home/user/Metabase-Formation/outils/montage'); from figer_ralentir import Carte
from passages import SP, A
W, H, S = 1920, 1080, 120
def img(f, t):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0,t-1):.3f}', '-i', f, '-ss', f'{min(1,t):.3f}', '-frames:v', '1',
                        '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(H, W, 3)
def crop(im, cx, cy, lab):
    x0 = int(min(max(0, cx - S // 2), W - S)); y0 = int(min(max(0, cy - S // 2), H - S))
    c = im[y0:y0 + S, x0:x0 + S].copy()
    cv2.rectangle(c, (0, 0), (S, 12), (0, 0, 0), -1); cv2.putText(c, lab, (1, 10), cv2.FONT_HERSHEY_SIMPLEX, 0.33, (0, 255, 255), 1)
    return c
rows = []
for arg in sys.argv[2:]:
    n, f = (arg.split('=', 1) if '=' in arg else (arg, glob.glob(f'/home/user/Metabase-Formation/videos_fr_entreprise/3-avance/{arg[:2]} - *.mp4')[0]))
    rg = None
    if '@' in n: n, rg = n.split('@'); rg = {int(x) for x in rg.split(',')}
    js = [json.load(open(f'{A}/{s}')) for s in SP[n]]
    cs = [Carte(j.get('gels', []), j.get('ralentis', []), 10000, j.get('trajets', [])) for j in js]
    i_ = -1
    for k, j in enumerate(js):
        for t in j.get('trajets', []):
            i_ += 1
            if rg is not None and i_ not in rg: continue
            b, e = cs[k].M(t['t0']), cs[k].M(t['t0']) + t['duree']
            for c in cs[k + 1:]: b, e = c.M(b), c.M(e)
            pa, pb = t['a'], t['b']
            cells = [crop(img(f, (b + e) / 2), pa[0], pa[1] + 20, f'{n} a {(b+e)/2:.2f}')]
            prev = None
            for q in range(6):
                tt = b + (e - b) * (q + 0.5) / 6
                im = img(f, tt); im2 = img(f, tt - 1 / 30)
                d = (np.abs(im.astype(np.int16).sum(2) - im2.astype(np.int16).sum(2)) > 60).astype(np.uint8)
                d = cv2.dilate(d, np.ones((5, 5), np.uint8)); nb, lab, st, cen = cv2.connectedComponentsWithStats(d)
                # composante la plus proche de la position attendue (interpolation linéaire a → b)
                ex, ey = pa[0] + (pb[0] - pa[0]) * (q + 0.5) / 6, pa[1] + (pb[1] - pa[1]) * (q + 0.5) / 6
                cand = [(np.hypot(cen[i][0] - ex, cen[i][1] - ey), cen[i]) for i in range(1, nb) if st[i][4] > 20]
                cx, cy = (min(cand, key=lambda z: z[0])[1] if cand else (ex, ey))
                cells.append(crop(im, cx, cy + 10, f'{tt:.2f}'))
            cells.append(crop(img(f, b + 0.85 * (e - b)), pb[0], pb[1] + 20, f'b {b + 0.85*(e-b):.2f}'))
            rows.append(np.hstack(cells))
            print(n, f'{b:.2f}-{e:.2f}', flush=True)
pairs = [np.hstack([rows[i], rows[i + 1] if i + 1 < len(rows) else np.zeros_like(rows[i])]) for i in range(0, len(rows), 2)]
for p in range(0, len(pairs), 8):
    sep = [np.vstack([x, np.full((4, x.shape[1], 3), 255, np.uint8)]) for x in pairs[p:p + 8]]
    cv2.imwrite(f'{sys.argv[1]}_{p // 8 + 1:02d}.png', np.vstack(sep))
