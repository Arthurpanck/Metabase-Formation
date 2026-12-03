#!/usr/bin/env python3
"""Recale les instants d'une spec figer_ralentir.py écrite sur l'ancienne vidéo (A5, entrée = source de la refonte décalée
de --decalage s par sa miniature) sur l'horloge de la vidéo remontée, d'après la correspondance d'images d'aligner.py.
Usage : python3 recaler_specs.py spec_a5.json map.json sortie.json [--decalage 2.5]"""
import json, sys
import numpy as np
spec, mp, out = sys.argv[1:4]
D = float(sys.argv[sys.argv.index('--decalage') + 1]) if '--decalage' in sys.argv else 2.5
m = np.array(json.load(open(mp))['map']); ok = np.where(m >= 0)[0]
def nv(t):
    """instant A5 -> instant de la remontée (None si l'image a été coupée)"""
    j = (t - D) * 30
    k = int(np.searchsorted(m[ok], j))
    if k >= len(ok): return None
    i = ok[k]; jj = m[i]
    if jj - j > 1.5: return None             # image source retirée (coupe)
    return round((i + (j - jj)) / 30, 3)
S = json.load(open(spec)); R = {'source': spec}
R['ralentis'] = [dict(r, debut=nv(r['debut']), fin=nv(r['fin']), a5=[r['debut'], r['fin']]) for r in S.get('ralentis', [])]
R['gels'] = [dict(g, t=nv(g['t']), a5=g['t']) for g in S.get('gels', [])]
R['trajets'] = [dict(r, t0=nv(r['t0']), t1=nv(r['t1']), a5=[r['t0'], r['t1']]) for r in S.get('trajets', [])]
json.dump(R, open(out, 'w'), indent=1)
for k in ('ralentis', 'gels', 'trajets'):
    for r in R[k]: print(k, {x: r[x] for x in r if x in ('debut', 'fin', 't', 't0', 't1', 'a5', 'facteur', 'duree')})
