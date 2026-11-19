#!/usr/bin/env python3
"""Cartes FR 1920×1080 de la vidéo 040 « From Power BI to Metabase » (style de la 028 : fond #ECF5FA, logo de points,
surtitre bleu Lato Bold, titre Lato Black marine) à la place de ce qui ne se rejoue pas : face cam plein cadre du début
(intro) et de la fin (outro), cartes de section de l'original (« Connect and browse data », « Workflow »,
« Calculations », « Dashboard »). Textes : textes_fr.json (validés par le traducteur voyant), une clé par carte :
  {"intro": {"surtitre": "...", "titre": ["ligne 1", "ligne 2"]}, ...}
Usage : python3 cartes.py -> <clé>.png pour chaque clé."""
import json, os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../../outils/montage/polices')
T = json.load(open(os.path.join(HERE, 'textes_fr.json')))
FOND, BLEU, MARINE = (236, 245, 250), (80, 158, 227), (22, 61, 107)


def logo(dr, x, y, pas=20, r=7):
    for i, l in enumerate(["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]):
        for j, ch in enumerate(l):
            if ch != '.':
                plein = ch == 'x' or (i + j) % 2 == 0
                cx, cy = x + j * pas, y + i * pas
                dr.ellipse((cx - r, cy - r, cx + r, cy + r), fill=BLEU if plein else (190, 215, 240))


f_sur = ImageFont.truetype(os.path.join(POL, 'Lato-Bold.ttf'), 68)
f_tit = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 132)
for cle, c in T.items():
    if cle.startswith('_'):
        continue
    im = Image.new('RGB', (1920, 1080), FOND); dr = ImageDraw.Draw(im)
    logo(dr, 104, 92)
    n = len(c['titre']); hs = int(f_sur.size * 1.35) if c.get('surtitre') else 0
    y = 540 - (hs + n * int(f_tit.size * 1.08)) // 2
    if c.get('surtitre'):
        dr.text((98, y), c['surtitre'], font=f_sur, fill=BLEU); y += hs
    for l in c['titre']:
        dr.text((98, y), l, font=f_tit, fill=MARINE); y += int(f_tit.size * 1.08)
    im.save(os.path.join(HERE, cle + '.png')); print(cle + '.png')
