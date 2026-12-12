#!/usr/bin/env python3
"""Allonge les pauses du storyboard là où les gestes n'ont pas tenu dans le créneau de la voix.
  python3 ajuster_pauses.py retards.debug.json   -> pour chaque réplique : retard max de ses gestes (s) ; pause += retard + 0,15
Puis : python3 ecrire_storyboard.py (non : les pauses sont lues dans PAUSES_EN_PLUS de ce fichier) ; voix_temps.py plan."""
import json, os, sys
ICI = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(sys.argv[1])); T = json.load(open(os.path.join(ICI, 'temps.json')))
ids = sorted(((v, int(k)) for k, v in T.items()))
plus_p = os.path.join(ICI, 'pauses_en_plus.json')
plus = {int(k): v for k, v in (json.load(open(plus_p)).items() if os.path.exists(plus_p) else [])}
par = {}
for r in R:
    n = [i for t, i in ids if t <= r['voulu'] + 0.01][-1]
    par[n] = max(par.get(n, 0), r['retard'])
for n, d in sorted(par.items()):
    if d >= 0.25:
        plus[n] = round(plus.get(n, 0) + d + 0.15, 2)
        print(f'réplique {n:2d} : retard {d:.2f} s -> pause +{d + 0.15:.2f} (total en plus {plus[n]:.2f})')
json.dump({str(k): v for k, v in sorted(plus.items())}, open(plus_p, 'w'), indent=1)
