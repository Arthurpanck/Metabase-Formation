#!/usr/bin/env python3
"""Après un passage --debug (retards.debug.json : tous les gestes, instant voulu et réel) : par réplique,
 - débordement : les gestes finissent après le début de la réplique suivante -> pause += débordement + 0,3 ;
 - temps mort : ni voix ni geste plus de 1,6 s avant la réplique suivante -> pause ramenée à ≈ 1,3 s après le dernier geste.
Écrit pauses_en_plus.json et affiche les retards > 0,8 s restants (voix / geste)."""
import json, os, sys, subprocess
ICI = os.path.dirname(os.path.abspath(__file__))
J = lambda f: json.load(open(os.path.join(ICI, f)))
R = J(sys.argv[1] if len(sys.argv) > 1 else 'retards.debug.json'); T = {int(k): v for k, v in J('temps.json').items()}
SB = {p['id']: p for p in J('storyboard.json')['phrases']}
SV = {p['id']: p for p in J('storyboard_voix.json')['phrases']}
PLUS = {int(k): v for k, v in J('pauses_en_plus.json').items()}
ids = sorted((v, k) for k, v in T.items()); nxt = {ids[i][1]: ids[i + 1][0] for i in range(len(ids) - 1)}
fin, retard = {}, {}
for r in R:
    n = [k for t, k in ids if t <= r['voulu'] + 0.01][-1]
    fin[n] = max(fin.get(n, 0), r['reel']); retard[n] = max(retard.get(n, 0), r['retard'])
mod = False
for t, n in ids:
    if n not in nxt or n not in fin: continue
    base = SB[n]['pause'] - PLUS.get(n, 0)
    deb = fin[n] - (nxt[n] - 0.1)
    if deb > 0:
        PLUS[n] = round(PLUS.get(n, 0) + deb + 0.3, 2); mod = True
        print(f'{n:2d} débordement {deb:.2f} s -> pause + {deb + 0.3:.2f}'); continue
    occ = max(fin[n] + 1.3, SV[n]['fin'] + 0.9); mort = nxt[n] - occ
    if mort > 0.4:
        PLUS[n] = round(max(PLUS.get(n, 0) - mort, -(base - 0.6)), 2); mod = True
        print(f'{n:2d} temps mort {mort:.2f} s -> pause - {mort:.2f}')
for n, d in sorted(retard.items()):
    if d > 0.8: print(f'   retard geste/voix réplique {n}: {d:.2f} s')
json.dump({str(k): v for k, v in sorted(PLUS.items())}, open(os.path.join(ICI, 'pauses_en_plus.json'), 'w'), indent=1)
print('modifié' if mod else 'stable')
