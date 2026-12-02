#!/usr/bin/env python3
"""Pose les répliques et les clics de la version horizontale sur la NOUVELLE voix (règle 7 : gestes lisibles).

Entrée : mots_voix.json (copie de travail/anneau/mots.json) (mots horodatés de chaque clip, Whisper medium, + début/fin réels de la parole).
Sortie : script_fr.json (t de chaque réplique) et timeline.json (instant de chaque clic, lu par scenes.js).

Chaque clic est rattaché à un mot de sa réplique (décalage dans le clip) et exige un écart minimal avec le clic
précédent (trajet 0,6-0,9 s + arrêt 0,4 s + chargement éventuel). Si l'écart manque, le clic est retardé jusqu'à
RETARD_MAX après son mot ; au-delà, la réplique entière est décalée. Les répliques ne se chevauchent pas (≥ ECART s).
  python3 planifier.py travail/anneau/mots.json
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
mots = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mots_voix.json')))
ECART, RETARD_MAX = 0.35, 0.45
DEBUT = {1: 0.3, 2: 3.75}        # titre sur la carte d'ouverture ; première consigne après son fondu (3,35-3,75 s)
# (nom, réplique, décalage du clic dans le clip (s), écart minimal avec le clic précédent (s))
CLICS = [
    ('nouveau', 2, 0.80, 0.0), ('question', 2, 2.30, 1.3),
    ('nos_analyses', 3, 0.55, 1.4), ('commandes', 3, 2.20, 1.3),
    ('fonction', 4, 0.35, 1.6), ('somme', 4, 1.50, 1.3), ('ventes', 4, 2.70, 1.3),
    ('colonne', 5, 0.15, 1.3), ('region', 5, 1.00, 1.3), ('visualiser', 5, 3.00, 1.3),
    ('visualisation', 6, 1.50, 1.7), ('camembert', 6, 3.45, 1.4),
    ('roue', 7, 1.65, 1.5),
    ('points', 8, 0.55, 1.4), ('style', 8, 1.85, 1.3), ('devise', 8, 3.00, 1.3),
    ('unite', 9, 0.80, 1.3), ('euro', 9, 2.30, 1.8),      # « Euro » tapé 0,3 s après le clic (0,45 s), puis choisi (après la réplique)
    ('decimales', 10, 0.55, 1.3),
    ('affichage', 11, 0.35, 1.3), ('libelles', 11, 2.60, 1.4),
    ('survol', 12, 1.00, 1.2),
]
N = len(mots)
cle = lambda i: f'{i:02d}'
debut = {}
for _ in range(50):
    change = False
    t = 0
    for i in range(1, N + 1):
        mini = DEBUT.get(i, 0)
        if i > 1: mini = max(mini, debut[i - 1] + mots[cle(i - 1)]['fin_voix'] + ECART)
        if debut.get(i, -1) < mini: debut[i] = round(mini, 2); change = True
    clics, prec = {}, None
    for nom, r, dec, ecart in CLICS:
        tc = debut[r] + dec
        if prec is not None and tc < prec + ecart:
            besoin = prec + ecart - tc
            if besoin > RETARD_MAX + 0.005:
                debut[r] = round(debut[r] + besoin - RETARD_MAX + 0.005, 2); change = True; break
            tc = prec + ecart
        clics[nom] = round(tc, 2); prec = tc
    if not change: break
fin_voix = debut[N] + mots[cle(N)]['fin_voix']
clics['fin'] = round(fin_voix + 1.0, 2)
json.dump({'_doc': 'instants des clics (s, nouvelle vidéo) calculés par planifier.py ; fin = dernier mot + 1 s',
           'repliques': debut, 'clics': clics}, open(os.path.join(HERE, 'timeline.json'), 'w'), indent=1)
sp = os.path.join(HERE, 'script_fr.json')
s = json.load(open(sp))
for i, r in enumerate(s['repliques'], 1): r['t'] = debut[i]
json.dump(s, open(sp, 'w'), ensure_ascii=False, indent=1)
for i in range(1, N + 1): print(f'{i:2d} {debut[i]:6.2f} → {debut[i] + mots[cle(i)]["fin_voix"]:6.2f}  {s["repliques"][i-1]["texte"]}')
p = None
for k, v in clics.items(): print(f'   {k:14s} {v:6.2f}  {"" if p is None else f"+{v - p:.2f}"}'); p = v
print('durée', clics['fin'])
