"""Aligne image par image une vidéo retouchée (B) sur sa source (A) : DTW sur vignettes 96x54 en gris.
Usage : python3 align.py A.mp4 B.mp4 sortie.json
Imprime : gels/ralentis (images de A répétées), sauts (images de A perdues), retours en arrière (doublons), images de B
sans équivalent dans A."""
import sys, subprocess, json, numpy as np
def frames(f, w=96, h=54):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'fps=30,scale={w}:{h}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, w * h).astype(np.float32)
A, B = frames(sys.argv[1]), frames(sys.argv[2])
na, nb = len(A), len(B)
aa = (A * A).sum(1); bb = (B * B).sum(1)
C = (bb[:, None] + aa[None, :] - 2 * B @ A.T) / A.shape[1]
C = np.maximum(C, 0)
INF = 1e18
REP, SKIP, BACK = 0.5, 4.0, 50.0
dp = np.full(na, INF); dp[:3] = C[0, :3]
bp = np.zeros((nb, na), np.int16)  # décalage choisi : j_prev = j - d, d in [-2..8]
D = list(range(-2, 9))
for i in range(1, nb):
    best = np.full(na, INF); arg = np.zeros(na, np.int16)
    for d in D:
        pen = REP if d == 0 else (0 if d == 1 else (SKIP * (d - 1) if d > 1 else BACK * (-d)))
        prev = np.full(na, INF)
        if d >= 0: prev[d:] = dp[:na - d] if d > 0 else dp
        else: prev[:na + d] = dp[-d:]
        cand = prev + pen
        m = cand < best; best[m] = cand[m]; arg[m] = d
    dp = best + C[i]; bp[i] = arg
j = int(np.argmin(dp[-5:]) + na - 5) if True else na - 1
path = [0] * nb; path[-1] = j
for i in range(nb - 1, 0, -1):
    j = j - int(bp[i, j]); path[i - 1] = j
path = np.array(path); cost = C[np.arange(nb), path]
json.dump({'path': path.tolist(), 'cost': cost.tolist(), 'na': na, 'nb': nb}, open(sys.argv[3], 'w'))
print(f'A {na} images, B {nb} images ; début B0->A{path[0]} fin B{nb-1}->A{path[-1]}')
st = np.diff(path)
# répétitions
i = 0
print('-- images de A tenues plus longtemps (gel / ralenti) : instant A, durée ajoutée')
runs = []
while i < nb - 1:
    if st[i] == 0:
        k = i
        while k < nb - 1 and st[k] in (0, 1): k += 1
        seg = st[i:k]; added = int((seg == 0).sum())
        if added >= 2: runs.append((path[i] / 30, path[k] / 30, added / 30, i / 30))
        i = k
    else: i += 1
for a0, a1, ad, b0 in runs: print(f'  A {a0:7.2f}-{a1:7.2f}  +{ad:5.2f} s   (B {b0:7.2f})')
print('-- sauts (images de A perdues) :', [(round(i / 30, 2), round(path[i] / 30, 2), int(st[i] - 1)) for i in range(nb - 1) if st[i] > 1])
print('-- retours en arrière :', [(round(i / 30, 2), round(path[i] / 30, 2), int(st[i])) for i in range(nb - 1) if st[i] < 0])
med = np.median(cost)
print(f'-- coût médian {med:.2f} ; images de B mal appariées (coût > 30) :')
bad = np.where(cost > 30)[0]
if len(bad):
    grp = [[bad[0], bad[0]]]
    for b in bad[1:]:
        if b - grp[-1][1] <= 3: grp[-1][1] = b
        else: grp.append([b, b])
    for g0, g1 in grp: print(f'  B {g0/30:7.2f}-{g1/30:7.2f}  A {path[g0]/30:7.2f}  coût max {cost[g0:g1+1].max():.0f}')
covered = np.zeros(na, bool); covered[path] = True
print('-- images de A jamais montrées :', int((~covered).sum()))
