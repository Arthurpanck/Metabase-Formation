#!/usr/bin/env python3
"""Alignement exact d'une remontée sur sa source par programmation dynamique : chaque image de la remontée reçoit une image
source strictement croissante ; image suivante = coût nul de transition, saut = pénalité P (une coupe). Le chemin optimal
place donc le moins de coupes possible, et chaque coupe là où l'image change vraiment.
Usage : python3 aligner_dp.py vig_nouvelle.npy vig_source.npy sortie.json --debut i0 --fin i1 --j0 j0 [--decalage -1.32] [--P 4]
(vignettes 64×36 de vignettes.py, réduites ici à 32×18 ; bande : j - i entre j0 - i0 - 5 et + 2400)"""
import json, sys
import numpy as np
def arg(n, d, f=float): return f(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
A = np.load(sys.argv[1]).astype(np.float32); B = np.load(sys.argv[2]).astype(np.float32); out = sys.argv[3]
i0, i1, j0 = arg('--debut', 0, int), arg('--fin', len(A), int), arg('--j0', 0, int)
OFF, P = arg('--decalage', 0.0), arg('--P', 4.0)
red = lambda X: X.reshape(len(X), 18, 2, 32, 2).mean((2, 4)).reshape(len(X), -1)
A = red(A[i0:i1]) - OFF; B = red(B)
n = len(A); lo0 = j0 - 5; Wd = 2400
INF = 1e18
prev = None; back = []
for i in range(n):
    lo = max(0, lo0 + i); hi = min(len(B), lo + Wd)
    c = np.abs(B[lo:hi] - A[i]).mean(1)
    if prev is None:
        cur = c + np.where(np.arange(lo, hi) == j0, 0, P); bk = np.full(hi - lo, -1)
    else:
        plo, pv = prev
        # pv[k] : coût en image source plo + k. Contigu : j-1 ; saut : meilleur j' < j-1 (+P)
        full = np.full(hi - lo, INF); bk = np.full(hi - lo, -1)
        js = np.arange(lo, hi)
        k1 = js - 1 - plo; ok = (k1 >= 0) & (k1 < len(pv))
        full[ok] = pv[k1[ok]]; bk[ok] = js[ok] - 1
        pm = np.minimum.accumulate(pv); pa = np.zeros(len(pv), int)
        best = 0
        for k in range(len(pv)):
            if pv[k] <= pv[best]: best = k
            pa[k] = best
        k2 = js - 2 - plo; ok2 = (k2 >= 0); k2c = np.clip(k2, 0, len(pv) - 1)
        cand = np.where(ok2, pm[k2c] + P, INF)
        better = cand < full
        full[better] = cand[better]; bk[better] = plo + pa[k2c[better]]
        cur = full + c
    back.append((lo, bk)); prev = (lo, cur)
lo, cur = prev; j = lo + int(np.argmin(cur)); path = [j]
for i in range(n - 1, 0, -1):
    lo, bk = back[i]; j = int(bk[j - lo]); path.append(j)
path = path[::-1]
cost = [float(np.abs(B[path[i]] - A[i]).mean()) for i in range(n)]
m = [-1] * i0 + path
json.dump({'map': m, 'cout': [99] * i0 + [round(x, 2) for x in cost]}, open(out, 'w'))
d = np.diff(path); print('images', n, 'coupes', int((d > 1).sum()), 'retirées', int((d - 1).sum()), 'coût médian', round(float(np.median(cost)), 2), 'max', round(max(cost), 2))
