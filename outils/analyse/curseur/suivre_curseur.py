#!/usr/bin/env python3
"""Relevé de la position du curseur dessiné (flèche / main de outils/enregistrement/cursor.js) dans une vidéo RENDUE.
Usage : python3 suivre_curseur.py video.mp4 releve.json [i/s=10] [hauteurs=22,26,30,36,44,52] [t0 t1]
Sortie : [[t, x, y, score, type, h], ...] (x, y = pointe en px de la vidéo 1920×1080 ; h = hauteur du curseur, px ;
score < 0,86 = curseur non trouvé : hors champ, flou de zoom, fondu). Corrélation normalisée masquée sur l'image réduite
de moitié, d'abord autour de la dernière position, sinon sur toute l'image ; 4 processus en parallèle.
Gabarits : arrow_a.png / hand_a.png (rendus depuis cursor.js par gabarits.js, à refaire si le curseur change).
Ensuite : trajets.py releve.json [scenes*.js] (trajets rapides) ou trajets.py releve.json --spec … (spec de ralentir.py)."""
import cv2, numpy as np, subprocess, sys, json, time
from concurrent.futures import ProcessPoolExecutor
import os
D = os.path.dirname(os.path.abspath(__file__)) + '/'
R = 0.5  # réduction de la recherche
def tpls(hs):
    out = []
    for nom in ('arrow', 'hand'):
        im = cv2.imread(D + nom + '_a.png', -1)
        a = im[..., 3].astype(np.float32) / 255
        g = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32) * a + 128 * (1 - a)
        ys, xs = np.where(a > 0.05); g = g[ys.min():ys.max()+1, xs.min():xs.max()+1]; a = a[ys.min():ys.max()+1, xs.min():xs.max()+1]
        # pointe : flèche = (2,1)/(22x30) du svg ; main = bout de l'index (9,2.2) ; en px du template recadré
        for h in hs:
            s = h * R / g.shape[0]
            gt = cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); at = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            m = (at > 0.3).astype(np.float32)
            tip = (0, 0) if nom == 'arrow' else (int(round(gt.shape[1] * 7 / 26)), 0)
            out.append((nom, h, gt, m, tip))
    return out
def run(args):
    path, t0, t1, fps, hs = args
    T = tpls(hs)
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(t1 - t0), '-i', path, '-vf', f'fps={fps},scale=960:540', '-f', 'rawvideo', '-pix_fmt', 'gray', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE); res = []; k = 0; prev = None
    while True:
        b = p.stdout.read(960 * 540)
        if len(b) < 960 * 540: break
        f = np.frombuffer(b, np.uint8).reshape(540, 960).astype(np.float32)
        def cherche(x0, y0, x1, y1, TT):
            best = (-1,)
            sub = f[y0:y1, x0:x1]
            for nom, h, gt, m, tip in TT:
                if sub.shape[0] <= gt.shape[0] or sub.shape[1] <= gt.shape[1]: continue
                r = cv2.matchTemplate(sub, gt, cv2.TM_CCOEFF_NORMED, mask=m)
                r[~np.isfinite(r)] = -1
                _, mx, _, loc = cv2.minMaxLoc(r)
                if mx > best[0]: best = (mx, (x0 + loc[0] + tip[0]) / R, (y0 + loc[1] + tip[1]) / R, nom, h)
            return best
        best = (-1,)
        if prev is not None and prev[0] > 0.86:
            px, py = int(prev[1] * R), int(prev[2] * R)
            best = cherche(max(0, px - 90), max(0, py - 70), min(960, px + 90), min(540, py + 70), T)
        if best[0] < 0.86:
            b2 = cherche(0, 0, 960, 540, T)
            if b2[0] > best[0]: best = b2
        prev = best
        res.append([round(t0 + k / fps, 3), round(best[1], 1), round(best[2], 1), round(best[0], 3), best[3], best[4]]); k += 1
    return res
if __name__ == '__main__':
    path, out = sys.argv[1], sys.argv[2]
    fps = float(sys.argv[3]) if len(sys.argv) > 3 else 10.0
    hs = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '22,26,30,36,44,52').split(',')]
    t0, t1 = (float(sys.argv[5]), float(sys.argv[6])) if len(sys.argv) > 6 else (0, float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path])))
    step = 10.0; chunks = []; t = t0
    while t < t1 - 1e-6: chunks.append((path, t, min(t1, t + step), fps, hs)); t += step
    st = time.time()
    with ProcessPoolExecutor(4) as ex: r = [x for c in ex.map(run, chunks) for x in c]
    json.dump(r, open(out, 'w')); print('frames', len(r), 'en', round(time.time() - st), 's')
