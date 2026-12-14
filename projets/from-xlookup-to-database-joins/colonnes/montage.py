#!/usr/bin/env python3
"""Écrit config.json > montage (durée, zooms) à partir de temps.json (temps.py plan).
Zoom 1 : celui de la fin de la démonstration des types de jointure (×1,5 en (520, 390), déjà en place au début de la
section : raccord à l'image près), qui sort au début de la 1re réplique. Zoom 2 : listes de colonnes de « Produits » et
de « Commandes » (×1,5 en (330, 330)). Zoom 3 : résultat à 5 colonnes, tenu jusqu'à la coupe vers « RECHERCHEX »."""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__))
t = json.load(open(os.path.join(ICI, 'temps.json')))
c = json.load(open(os.path.join(ICI, 'config.json')))
D, dur = t['D'], t['duree']
r = lambda x: round(x, 3)
z = [[-1, -0.5, r(D['dezoom']), r(D['dezoom'] + 0.8), 520, 390, 1.5],
     [r(D['fleche'] + 0.9), r(D['fleche'] + 1.7), r(D['visualiser'] - 1.9), r(D['visualiser'] - 1.1), 330, 330, 1.5],
     [r(D['h_debut']), r(D['h_debut'] + 0.8), r(dur + 1), r(dur + 1.1), 330, 360, 1.5]]
c['montage'] = {"duree": dur, "fenetre_largeur": 1920, "fenetre_haut": 0, "fondu_fin": [dur + 5, dur + 6], "zooms": z, "cartes": [],
  "_doc": "écrit par montage.py (temps.json) : zooms en px CSS ; pas de fondu (section insérée dans la vidéo livrée, coupes franches)"}
json.dump(c, open(os.path.join(ICI, 'config.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(z))
