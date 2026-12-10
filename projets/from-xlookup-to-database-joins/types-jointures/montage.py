#!/usr/bin/env python3
"""Écrit config.json > montage (durée, zooms, plans de motion design) à partir de temps.json (temps.py plan).
Zooms (px CSS relevés sur les captures --debug) : résultat de la jointure gauche (ligne 11), menu des types (×2),
résultat de la jointure droite (produits 1, 3, 10). Motion design : travail/tj/motion1.mp4 (0 -> début de la démo) et
travail/tj/motion2.mp4 (RECHERCHEX ≈ jointure externe gauche, depuis E.rx - 0,2 s), rendus par anim/rendre.js."""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__))
t = json.load(open(os.path.join(ICI, 'temps.json')))
c = json.load(open(os.path.join(ICI, 'config.json')))
d, D, dur, rx = t['debut'], t['D'], t['duree'], t['E']['rx']
r = lambda x: round(x, 3)
z = [[r(d['p14'] + 2.0), r(d['p14'] + 2.9), r(D['glisse_11'] + 0.3), r(D['glisse_11'] + 1.1), 520, 400, 1.5],     # résultat gauche, ligne 11
     [r(D['menu1'] + 0.1), r(D['menu1'] + 0.9), r(D['interne'] + 0.7), r(D['interne'] + 1.5), 420, 430, 1.7],         # menu 1
     [r(D['visu_interne'] + 1.5), r(D['visu_interne'] + 2.3), r(D['survol_10'] + 0.2), r(D['survol_10'] + 1.0), 520, 400, 1.5],  # résultat interne (QA)
     [r(D['menu2'] + 0.6), r(D['menu2'] + 1.4), r(D['droite'] + 0.7), r(D['droite'] + 1.5), 420, 430, 1.7],         # menu 2
     [r(D['ligne1'] - 1.5), r(D['ligne1'] - 0.6), r(rx + 0.2), r(rx + 0.3), 520, 390, 1.5]]                         # résultat droite
c['montage'] = {"duree": dur, "fenetre_largeur": 1920, "fenetre_haut": 0, "fondu_fin": [dur + 5, dur + 6], "zooms": z,
  "plans_originaux": [{"debut": 0, "fin": D['debut'], "fondu_entree": 0, "fondu": 0, "decalage": 0, "source": "travail/tj/motion1.mp4"},
                      {"debut": rx, "fin": dur, "fondu_entree": 0, "fondu": 0, "decalage": -r(rx - 0.2), "source": "travail/tj/motion2.mp4"}],
  "cartes": [],
  "_doc": "écrit par montage.py (temps.json) : zooms en px CSS ; motion design = plans_originaux (anim/rendre.js), coupes franches ; pas de fondu de fin (la section est insérée dans la vidéo livrée)"}
json.dump(c, open(os.path.join(ICI, 'config.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(z))
