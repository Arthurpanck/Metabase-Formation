#!/usr/bin/env python3
"""Carte de fin FR (habillage de l'original : « Thanks for watching! » sur fond clair) -> fin_fr.png (1920x1080).
Le cercle « Subscribe » et l'emplacement de vidéo suggérée (propres à YouTube) ne sont pas repris : logo de points Metabase à la place."""
import os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
W, H = 1920, 1080
im = Image.new('RGB', (W, H), (225, 240, 252))
dr = ImageDraw.Draw(im)
# logo de points (même motif que composer.py : logo_points)
motif = ["o.o.o", ".x.x.", "oxoxo", ".x.x.", "o.o.o"]
pas, r = 34, 11
x0, y0 = W // 2 - 2 * pas, 330
for i, ligne in enumerate(motif):
    for j, ch in enumerate(ligne):
        if ch == '.': continue
        cx, cy = x0 + j * pas, y0 + i * pas
        col = (80, 158, 227) if ch == 'x' or (i + j) % 2 == 0 else (190, 215, 240)
        dr.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
f = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 96)
txt = "Merci d’avoir regardé !"
w = dr.textlength(txt, font=f)
dr.text(((W - w) / 2, 560), txt, font=f, fill=(22, 61, 107))
im.save(os.path.join(HERE, 'fin_fr.png'))
print('fin_fr.png')
