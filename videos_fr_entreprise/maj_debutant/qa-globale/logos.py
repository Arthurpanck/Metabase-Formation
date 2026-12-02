"""Cherche les grilles de points (logo Metabase) dans une vidéo, 1 image/s, et imprime le motif relevé."""
import sys, subprocess, numpy as np, cv2, collections
f = sys.argv[1]; fps = float(sys.argv[2]) if len(sys.argv) > 2 else 1
W, H = 1920, 1080
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'fps={fps}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
VRAI = ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]
def blobs(mask, cls):
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    out = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 10 or a > 6000: continue
        if not (0.75 < w / h < 1.33): continue
        fill = a / (w * h)
        if not (0.62 < fill < 0.9): continue
        out.append((cen[i][0], cen[i][1], (w + h) / 4, cls))
    return out
i = 0; res = collections.OrderedDict()
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    t = i / fps; i += 1
    im = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    hh, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    blue = (hh >= 98) & (hh <= 112)
    C = [blobs(blue & (s > 110) & (v > 150), 'B'), blobs(blue & (s >= 22) & (s <= 110) & (v > 190), 'p'), blobs((s < 18) & (v > 238), 'w')]
    dots = [d for c in C for d in c]
    if len(dots) < 12: continue
    # regroupe par rayon
    dots.sort(key=lambda d: d[2])
    used = set(); found = []
    for k, d0 in enumerate(dots):
        if k in used: continue
        grp = [j for j, d in enumerate(dots) if abs(d[2] - d0[2]) <= max(1.5, 0.25 * d0[2])]
        if len(grp) < 12: continue
        pts = np.array([dots[j][:2] for j in grp])
        # pas de la grille : distance au plus proche voisin la plus fréquente
        from scipy.spatial import cKDTree
        tr = cKDTree(pts); dd, ii = tr.query(pts, k=2); nn = dd[:, 1]
        step = np.median(nn)
        if step < 2 * d0[2] or step > 5 * d0[2]: continue
        # composantes connexes à distance ~step (axes)
        adj = collections.defaultdict(list)
        for a_, b_ in tr.query_pairs(step * 1.15):
            dx, dy = abs(pts[a_][0] - pts[b_][0]), abs(pts[a_][1] - pts[b_][1])
            if (dx < 0.2 * step and abs(dy - step) < 0.2 * step) or (dy < 0.2 * step and abs(dx - step) < 0.2 * step):
                adj[a_].append(b_); adj[b_].append(a_)
        seen = set()
        for s0 in adj:
            if s0 in seen: continue
            comp = []; st_ = [s0]
            while st_:
                u = st_.pop()
                if u in seen: continue
                seen.add(u); comp.append(u); st_.extend(adj[u])
            if len(comp) < 12: continue
            cx = pts[comp]; x0, y0 = cx[:, 0].min(), cx[:, 1].min()
            gx = np.round((cx[:, 0] - x0) / step).astype(int); gy = np.round((cx[:, 1] - y0) / step).astype(int)
            if gx.max() > 8 or gy.max() > 8: continue
            M = [['.'] * (gx.max() + 1) for _ in range(gy.max() + 1)]
            for q, j in enumerate(comp): M[gy[q]][gx[q]] = dots[grp[j]][3]
            pat = '/'.join(''.join(r) for r in M)
            found.append((pat, int(x0), int(y0), round(step, 1)))
            used.update(grp[j] for j in comp)
    for pat, x0, y0, st2 in found:
        key = (pat, x0 // 40, y0 // 40, st2 // 2)
        if key not in res: res[key] = [t, t, x0, y0, st2]
        else: res[key][1] = t
for (pat, *_), (t0, t1, x0, y0, st2) in res.items():
    print(f'{t0:7.1f}-{t1:7.1f}  ({x0},{y0}) pas {st2:5.1f}  {pat}')
