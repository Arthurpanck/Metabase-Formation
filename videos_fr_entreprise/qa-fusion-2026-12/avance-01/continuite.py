#!/usr/bin/env python3
"""Raccords d'une remontée : pour chaque passage image i-1 -> i de la remontée, existe-t-il dans la source un passage
naturel j -> j+1 qui donne les mêmes deux images ? Sinon c'est une coupe visible (saut d'animation, élément qui surgit).
Mesure : écart par blocs (4×4 vignettes de 64×36 = blocs de 30 px) après compensation de luminosité.
Usage : python3 continuite.py vig_nouvelle.npy vig_source.npy map_glouton.json debut fin [--decalage -1.32]
Imprime les passages dont l'écart au meilleur passage naturel dépasse le bruit, avec l'écart du passage lui-même."""
import json, sys
import numpy as np
A = np.load(sys.argv[1]).astype(np.float32); B = np.load(sys.argv[2]).astype(np.float32)
g = json.load(open(sys.argv[3]))['map']; i0, i1 = int(sys.argv[4]), int(sys.argv[5])
OFF = float(sys.argv[sys.argv.index('--decalage') + 1]) if '--decalage' in sys.argv else 0.0
A = A - OFF
def blocs(X, y):  # X: (k,36,64), y: (36,64) -> max des moyennes de blocs 4×4
    return np.abs(X - y).reshape(len(X), 9, 4, 16, 4).mean((2, 4)).reshape(len(X), -1).max(1)
out = []
for i in range(i0, i1):
    c = g[i - 1] if g[i - 1] >= 0 else 0
    lo, hi = max(0, c - 300), min(len(B) - 1, c + 300)
    d0 = blocs(B[lo:hi], A[i - 1]); d1 = blocs(B[lo + 1:hi + 1], A[i])
    pair = np.maximum(d0, d1)              # le passage naturel j -> j+1 doit coller aux deux images
    k = int(np.argmin(pair)); best = float(pair[k])
    saut = float(np.abs(A[i] - A[i - 1]).reshape(9, 4, 16, 4).mean((1, 3)).max())
    out.append((i, best, saut, lo + k))
json.dump(out, open('/tmp/claude-0/continuite.json', 'w'))
v = np.array([o[1] for o in out]); print('bruit : médiane %.2f, 99e centile %.2f' % (np.median(v), np.percentile(v, 99)))
for i, best, saut, j in out:
    if best > 4 and saut > best * 0.5:
        print('%.3f s  écart au passage naturel %.1f  (saut à l\'image %.1f)  source ~%.2f' % (i / 30, best, saut, j / 30))
