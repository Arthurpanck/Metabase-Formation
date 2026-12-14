#!/usr/bin/env python3
"""Écrit config.json > montage (durée, zooms) à partir de temps.json (temps.py plan). Zooms ×1,4 à point fixe (px CSS),
centres dans la zone sans bande de ../config.json (x ∈ [400, 1200], y ∈ [250, 700]) :
Z1 menu « Nouveau » (« Constructeur de requêtes »), sorti pendant le chargement de la page ; Z1b sélecteur de données
(« Nos analyses », le modèle), après le trajet hors zoom ; Z2 aperçu (colonnes du modèle), sorti AVANT le trajet vers
« Sauvegarder » (QA : trajets sous zoom trop rapides, panoramique enchaîné à un trajet).
Pas de zoom au début ni à la fin : les deux fondus d'inserer.py raccordent des écrans non zoomés."""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__))
t = json.load(open(os.path.join(ICI, 'temps.json')))
c = json.load(open(os.path.join(ICI, 'config.json')))
D, dur = t['D'], t['duree']
r = lambda x: round(x, 3)
# trajet de l'aperçu vers « Sauvegarder » (hors zoom) : départ = position après h_table, comme scenes.js (VMAX 500 px/s)
dep = (950 + 300, 763 + 40); sv = (1491, 92)
d_sv = max(1.0, ((sv[0] - dep[0]) ** 2 + (sv[1] - dep[1]) ** 2) ** 0.5 / 500)
z = [[r(D['nouveau'] + 0.72), r(D['nouveau'] + 1.22), r(D['constructeur'] + 0.62), r(D['constructeur'] + 1.12), 1200, 280, 1.4],
     [r(D['analyses'] + 0.65), r(D['analyses'] + 1.15), r(D['modele'] + 1.3), r(D['modele'] + 1.8), 560, 330, 1.4],
     [r(D['apercu'] + 0.75), r(D['apercu'] + 1.25), r(D['sauver'] - d_sv - 0.55), r(D['sauver'] - d_sv - 0.05), 560, 700, 1.4]]
c['montage'].update({"duree": dur, "zooms": z, "fondu_fin": [dur + 5, dur + 6]})
json.dump(c, open(os.path.join(ICI, 'config.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(z))
