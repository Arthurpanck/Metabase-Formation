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
z = [[r(d['p14'] + 2.4), r(d['p14'] + 3.1), r(D['glisse_11'] + 0.4), r(D['glisse_11'] + 1.0), 520, 400, 1.5],
     [r(D['menu1'] + 0.2), r(D['menu1'] + 0.8), r(D['interne'] + 0.6), r(D['interne'] + 1.1), 420, 430, 1.7],
     [r(D['menu2'] + 0.45), r(D['menu2'] + 1.0), r(D['droite'] + 0.6), r(D['droite'] + 1.1), 420, 430, 1.7],
     [r(D['ligne1'] - 1.2), r(D['ligne1'] - 0.5), r(rx + 0.2), r(rx + 0.3), 520, 390, 1.5]]
c['montage'] = {"duree": dur, "fenetre_largeur": 1920, "fenetre_haut": 0, "fondu_fin": [dur + 5, dur + 6], "zooms": z,
  "plans_originaux": [{"debut": 0, "fin": D['debut'], "fondu_entree": 0, "fondu": 0, "decalage": 0, "source": "travail/tj/motion1.mp4"},
                      {"debut": rx, "fin": dur, "fondu_entree": 0, "fondu": 0, "decalage": -r(rx - 0.2), "source": "travail/tj/motion2.mp4"}],
  "cartes": [],
  "_doc": "écrit par montage.py (temps.json) : zooms en px CSS ; motion design = plans_originaux (anim/rendre.js), coupes franches ; pas de fondu de fin (la section est insérée dans la vidéo livrée)"}
json.dump(c, open(os.path.join(ICI, 'config.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(z))
