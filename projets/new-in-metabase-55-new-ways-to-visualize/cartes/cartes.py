#!/usr/bin/env python3
"""Cartes de section FR (1920×1080) à la place des passages face cam plein cadre de l'original (45,7-51,6 ; 85,1-92,4 ;
117,7-122,4 s) : même style que la carte de titre de composer.py (fond #ECF5FA, logo de points, surtitre bleu, titre Lato Black).
Textes : textes_fr.json (traducteur voyant). Usage : python3 cartes.py -> section_45.png, section_85.png, outro_117.png"""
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
for cle in ('section_45', 'section_85', 'outro_117'):
    c = T[cle]; im = Image.new('RGB', (1920, 1080), FOND); dr = ImageDraw.Draw(im)
    logo(dr, 104, 92)
    n = len(c['titre']); y = 540 - (int(f_sur.size * 1.35) + n * int(f_tit.size * 1.08)) // 2
    dr.text((98, y), c['surtitre'], font=f_sur, fill=BLEU); y += int(f_sur.size * 1.35)
    for l in c['titre']:
        dr.text((98, y), l, font=f_tit, fill=MARINE); y += int(f_tit.size * 1.08)
    im.save(os.path.join(HERE, cle + '.png')); print(cle + '.png')
