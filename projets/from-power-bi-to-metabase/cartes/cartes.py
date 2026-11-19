#!/usr/bin/env python3
"""Cartes FR de la vidéo 040 « From Power BI to Metabase », dans le style des cartes de section de l'original
(fond #E5F3FE à nuages bleu pâle, titre manuscrit bleu #4A8CC7 centré, hauteur de ligne ≈ 95 px).
- fond.png : image de l'original (carte « Dashboard » à 348,0 s, _fond_src.png) dont la zone du titre anglais
  [740,494,1206,592] est repeinte de la couleur unie du fond (aucun nuage dans cette bande) ;
- <clé>_texte.png : titre FR seul, transparent (Caveat SemiBold, OFL), posé par-dessus le fond et « écrit » de gauche à
  droite au montage (montage.cartes, "revelation": "gauche_droite").
Textes : textes_fr.json (validés par le traducteur voyant). Usage : python3 cartes.py"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../../outils/montage/polices')
T = json.load(open(os.path.join(HERE, 'textes_fr.json')))
BLEU = (74, 140, 199)

src = np.array(Image.open(os.path.join(HERE, '_fond_src.png')).convert('RGB'))
coul = np.median(src[480:500, 700:1250].reshape(-1, 3), axis=0).astype(np.uint8)   # bande unie au-dessus du titre
src[484:604, 720:1230] = coul
src[:, :14] = src[:, 14:15]; src[:, -14:] = src[:, -15:-14]   # liseré vertical de la transition de l'original
Image.fromarray(src).save(os.path.join(HERE, 'fond.png'))

for cle, lignes in T.items():
    if cle.startswith('_'):
        continue
    taille = 150 if cle == 'intro' else 128
    f = ImageFont.truetype(os.path.join(POL, 'Caveat-SemiBold.ttf'), taille)
    while max(f.getbbox(l)[2] - f.getbbox(l)[0] for l in lignes) > 1700:   # titre long : on réduit
        taille -= 6; f = ImageFont.truetype(os.path.join(POL, 'Caveat-SemiBold.ttf'), taille)
    im = Image.new('RGBA', (1920, 1080), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    pas = int(taille * 1.05)
    y = 543 - pas * len(lignes) // 2
    for l in lignes:
        b = dr.textbbox((0, 0), l, font=f)
        dr.text(((1920 - (b[2] - b[0])) / 2 - b[0], y + (pas - (b[3] + b[1])) / 2), l, font=f, fill=BLEU + (255,))
        y += pas
    im.save(os.path.join(HERE, cle + '_texte.png')); print(cle + '_texte.png', taille)
