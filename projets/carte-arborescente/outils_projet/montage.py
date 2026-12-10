#!/usr/bin/env python3
"""Zooms du prototype (config.json > montage.zooms), calculés sur les créneaux de storyboard.json (mêmes estimations que
scenes.js : T(n, d) et W(n, mot)). Format composer.py : [entrée début, entrée fin, sortie début, sortie fin, cx, cy, facteur],
centres en px CSS (1600×900), amenés au centre de l'écran (fenêtre bloquée aux bords)."""
import json, os, re, unicodedata
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SB = json.load(open(os.path.join(P, 'storyboard.json'))); PH = {p['id']: p for p in SB['phrases']}
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
def T(n, d=0): return round(PH[n]['t'] + d, 2)
def W(n, motif, d=0):
    p = PH[n]; txt = norm(p['texte'].replace('«', '').replace('»', '')); m = re.search(motif, txt)
    return round(p['t'] + (p['fin_parole'] - p['t']) * m.start() / len(txt) + d, 2)
Z = [
    # éditeur : Résumer et ses fenêtres (somme, Payment, Plan, Account › Country), jusqu'à « Visualiser »
    [T(4, -0.9), T(4, -0.1), W(8, "visualiser", -0.9), W(8, "visualiser", -0.1), 640, 380, 1.25],
    # onglet « Données » : Regroupement, Sous-regroupement, Valeur, pastille ; sortie juste après « Account → Country »
    [T(24, -0.8), T(24, 0.0), W(25, 'premier', 0.5), W(25, 'premier', 1.2), 420, 380, 1.6],
    # onglet « Affichage » : les quatre interrupteurs et le clic ; sortie pour voir la carte sans valeurs de feuilles
    [T(27, -0.2), T(27, 0.6), W(28, 'nom des pays', -0.6), W(28, 'nom des pays', 0.1), 420, 330, 1.6],
]
c = json.load(open(os.path.join(P, 'config.json')))
c['montage']['zooms'] = Z
c['montage']['duree'] = SB['duree']                                   # durée = fin estimée de la dernière phrase + 1,5 s
c['montage']['fondu_fin'] = [SB['duree'] + 1, SB['duree'] + 2]       # pas de fondu au bleu : on reste sur la carte
json.dump(c, open(os.path.join(P, 'config.json'), 'w'), indent=1, ensure_ascii=False)
for z in Z: print(z)
