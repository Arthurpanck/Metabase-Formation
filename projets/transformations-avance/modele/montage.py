#!/usr/bin/env python3
"""Écrit config.json > montage (durée, zooms) à partir de temps.json (temps.py plan). Zooms ×1,4 à point fixe (px CSS),
centres dans la zone sans bande de ../config.json (x ∈ [400, 1200], y ∈ [250, 700]) :
Z1 menu « Nouveau » (« Constructeur de requêtes »), panoramique vers le sélecteur de données puis le modèle choisi ;
Z2 aperçu (colonnes du modèle, dont la catégorie), panoramique vers « Sauvegarder », dézoom avant la fin.
Pas de zoom au début ni à la fin : les deux fondus d'inserer.py raccordent des écrans non zoomés."""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__))
t = json.load(open(os.path.join(ICI, 'temps.json')))
c = json.load(open(os.path.join(ICI, 'config.json')))
D, dur = t['D'], t['duree']
r = lambda x: round(x, 3)
z = [[r(D['nouveau'] + 0.72), r(D['nouveau'] + 1.22), r(D['modele'] + 1.3), r(D['modele'] + 1.8), 1200, 280, 1.4,
      {"pan": [[r(D['constructeur'] + 0.65), r(D['constructeur'] + 1.15), 560, 330]]}],
     [r(D['apercu'] + 0.75), r(D['apercu'] + 1.25), r(D['fin'] - 0.9), r(D['fin'] - 0.4), 560, 700, 1.4,
      {"pan": [[r(D['sauver'] - 0.55), r(D['sauver'] - 0.05), 1200, 250]]}]]
c['montage'].update({"duree": dur, "zooms": z, "fondu_fin": [dur + 5, dur + 6]})
json.dump(c, open(os.path.join(ICI, 'config.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(z))
