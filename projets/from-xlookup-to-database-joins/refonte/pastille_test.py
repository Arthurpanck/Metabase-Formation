#!/usr/bin/env python3
"""Pastille posée au début de la démo des 4 types (reprise, base « test ») : on y change de base (QA M-5)."""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ICI = os.path.dirname(os.path.abspath(__file__)); POL = os.path.join(ICI, '../../../outils/montage/polices')
W, H = 1920, 1080; x0, y0, x1, y1 = 1480, 420, 1890, 556
img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
ombre = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(ombre).rounded_rectangle((x0, y0 + 10, x1, y1 + 10), 20, fill=(16, 58, 104, 50))
img = Image.alpha_composite(img, ombre.filter(ImageFilter.GaussianBlur(14)))
d = ImageDraw.Draw(img)
d.rounded_rectangle((x0, y0, x1, y1), 20, fill=(255, 255, 255, 255), outline=(205, 226, 246, 255), width=2)
f1 = ImageFont.truetype(os.path.join(POL, 'Lato-Bold.ttf'), 26); f2 = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 27)
d.text((x0 + 30, y0 + 26), "Petite base « test »", font=f1, fill=(80, 158, 227, 255))
d.text((x0 + 30, y0 + 70), "11 commandes · 10 produits", font=f2, fill=(16, 58, 104, 255))
img.save(os.path.join(ICI, 'pastille_test.png'))
