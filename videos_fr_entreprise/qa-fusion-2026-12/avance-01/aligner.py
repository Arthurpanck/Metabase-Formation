#!/usr/bin/env python3
"""Aligne une vidéo remontée (coupes de blancs) sur sa source : pour chaque image de la remontée, image de la source
(suite croissante, la remontée étant une sous-suite de la source). Vignettes de vignettes.py.
Usage : python3 aligner.py vig_nouvelle.npy vig_source.npy sortie.json [--jusqua image] [--fenetre 450] [--decalage -1.32] [--tol 0.6]
Sortie : {"map": [j ou -1 par image], "cout": [...]} ; j = -1 quand aucune image de la source ne ressemble (> 6 niveaux)."""
import json, sys
import numpy as np
a = np.load(sys.argv[1]).astype(np.float32); b = np.load(sys.argv[2]).astype(np.float32); out = sys.argv[3]
fin = int(sys.argv[sys.argv.index('--jusqua') + 1]) if '--jusqua' in sys.argv else len(a)
W = int(sys.argv[sys.argv.index('--fenetre') + 1]) if '--fenetre' in sys.argv else 450
OFF = float(sys.argv[sys.argv.index('--decalage') + 1]) if '--decalage' in sys.argv else 0.0   # écart de luminosité nouvelle − source
TOL = float(sys.argv[sys.argv.index('--tol') + 1]) if '--tol' in sys.argv else 0.6
A = a.reshape(len(a), -1); B = b.reshape(len(b), -1)
j = -1; m, c = [], []
for i in range(fin):
    lo = j + 1; hi = min(len(B), lo + W)
    if lo >= len(B): m.append(-1); c.append(99); continue
    d = np.abs(B[lo:hi] + OFF - A[i]).mean(1)
    k = int(np.argmin(d)); best = float(d[k])
    # plus petite image acceptable : la remontée garde l'ordre ; dans une série fixe, la première convient
    ok = np.where(d <= best + TOL)[0]; k = int(ok[0])
    if best > 6: m.append(-1); c.append(round(best, 2)); continue
    j = lo + k; m.append(j); c.append(round(float(d[k]), 2))
json.dump({'map': m, 'cout': c}, open(out, 'w'))
c = np.array(c); mm = np.array(m)
print('images', fin, 'non trouvées', int((mm < 0).sum()), 'coût médian', float(np.median(c[mm >= 0])), 'max', float(c[mm >= 0].max()))
