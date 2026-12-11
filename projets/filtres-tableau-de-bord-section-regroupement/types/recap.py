#!/usr/bin/env python3
"""Diapositive récapitulative « Les 7 types de filtres » (type → ce qu'il filtre → exemple), 1920×1080, style de la série
(fond bleu #4F9CE2, panneau blanc, Lato, cf. projets/types-de-colonnes/cartes.py). Exemples = ceux vus dans la vidéo.
Sortie : cartes/recap.png.   Usage : python3 recap.py"""
import os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../../outils/montage/polices')
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
W, H = 1920, 1080
BLEU, MARINE, BLANC, GRIS, BLEU_MB, PALE, TRAIT = (79, 156, 226), (16, 58, 104), (255, 255, 255), (96, 110, 130), (80, 158, 227), (230, 241, 252), (226, 233, 242)
LIGNES = [  # (type, ce qu'il filtre, exemple vu dans la vidéo)
    ("Sélecteur de date", "une période", "Créé le : T2 2027"),
    ("Regroupement temporel", "l’échelle des dates", "Mois, Trimestre, Année"),
    ("Emplacement", "un pays, un État, une ville", "State : TX"),
    ("Texte ou catégorie", "une valeur ou un mot", "Doohickey ; titre contenant « shoes »"),
    ("Nombre", "un seuil ou une plage", "Total : au moins 100"),
    ("Booléen", "vrai ou faux", "Active Subscription : Vrai"),
    ("ID", "un identifiant", "User ID : 2298 (un client)"),
]
im = Image.new('RGB', (W, H), BLEU); d = ImageDraw.Draw(im)
t = "Les 7 types de filtres"; ft = F('Lato-Black.ttf', 72)
d.text((W / 2 - d.textlength(t, font=ft) / 2, 52), t, font=ft, fill=BLANC)
X0, X1, top = 130, W - 130, 165
COL = [X0 + 50, X0 + 580, X0 + 1060]           # type | ce qu'il filtre | exemple
ENT = ["Type", "Ce qu’il filtre", "Exemple"]
hl, he = 100, 74
bas = top + he + hl * len(LIGNES) + 26
d.rounded_rectangle((X0, top, X1, bas), radius=28, fill=BLANC)
fe = F('Lato-Bold.ttf', 30)
for x, e in zip(COL, ENT): d.text((x, top + 24), e.upper(), font=fe, fill=GRIS)
fp, fc, fx = F('Lato-Bold.ttf', 34), F('Lato-Regular.ttf', 38), F('Lato-Regular.ttf', 34)
y = top + he
for i, (ty, quoi, ex) in enumerate(LIGNES):
    d.line((X0 + 40, y, X1 - 40, y), fill=TRAIT, width=2)
    w = d.textlength(ty, font=fp) + 44
    d.rounded_rectangle((COL[0], y + 22, COL[0] + w, y + 78), radius=28, fill=PALE)
    d.text((COL[0] + 22, y + 29), ty, font=fp, fill=BLEU_MB)
    d.text((COL[1], y + 27), quoi, font=fc, fill=MARINE)
    d.text((COL[2], y + 30), ex, font=fx, fill=GRIS)
    y += hl
os.makedirs(os.path.join(HERE, 'cartes'), exist_ok=True)
im.save(os.path.join(HERE, 'cartes', 'recap.png')); print('cartes/recap.png', 'bas du panneau', bas)
