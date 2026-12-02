"""suivi du curseur factice (flèche / main) dans une vidéo rendue : position par image à FPS i/s.
usage: suivre.py video.mp4 sortie.json [fps] [debut] [fin]"""
import sys, json, subprocess, numpy as np, cv2, os
D = os.path.dirname(os.path.abspath(__file__))
vid, out = sys.argv[1], sys.argv[2]
fps = float(sys.argv[3]) if len(sys.argv) > 3 else 10
deb = float(sys.argv[4]) if len(sys.argv) > 4 else 0
fin = float(sys.argv[5]) if len(sys.argv) > 5 else None
R = 0.5  # travail à mi-résolution
W, H = int(1920 * R), int(1080 * R)
tpl = []
for nom in ('fleche', 'main'):
    im = cv2.imread(os.path.join(D, nom + '.png'), -1)
    for z in (0.9, 1.0, 1.15, 1.3, 1.5, 1.7, 1.95, 2.2):
        s = 0.934 * z / 4 * R
        t = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        g = cv2.cvtColor(t[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32)
        m = (t[..., 3] > 128).astype(np.float32)
        tpl.append((nom, z, g, m))
cmd = ['ffmpeg', '-v', 'error', '-ss', str(deb)] + (['-to', str(fin)] if fin else []) + ['-i', vid, '-vf', f'fps={fps},scale={W}:{H},format=gray', '-f', 'rawvideo', '-']
p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
res, i, prev = [], 0, None
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    f = np.frombuffer(b, np.uint8).reshape(H, W).astype(np.float32)
    # recherche locale autour de la position précédente, sinon image entière
    best = None
    zones = []
    if prev: zones.append((max(0, int(prev[0]) - 160), max(0, int(prev[1]) - 120), min(W, int(prev[0]) + 160), min(H, int(prev[1]) + 120)))
    zones.append((0, 0, W, H))
    for (x0, y0, x1, y1) in zones:
        sub = f[y0:y1, x0:x1]
        for nom, z, g, m in tpl:
            if sub.shape[0] <= g.shape[0] or sub.shape[1] <= g.shape[1]: continue
            r = cv2.matchTemplate(sub, g, cv2.TM_CCOEFF_NORMED, mask=m)
            r[~np.isfinite(r)] = -1
            _, mx, _, loc = cv2.minMaxLoc(r)
            if best is None or mx > best[0]: best = (mx, loc[0] + x0, loc[1] + y0, nom, z)
        if best and best[0] > 0.8: break
    sc, x, y, nom, z = best
    # pointe de la flèche ≈ coin haut gauche du gabarit
    res.append({'t': round(deb + i / fps, 2), 'x': round(x / R), 'y': round(y / R), 's': round(float(sc), 3), 'c': nom, 'z': z})
    prev = (x, y) if sc > 0.7 else None
    i += 1
json.dump(res, open(out, 'w'))
print(len(res), 'images', sum(r['s'] > 0.7 for r in res), 'détectées')
