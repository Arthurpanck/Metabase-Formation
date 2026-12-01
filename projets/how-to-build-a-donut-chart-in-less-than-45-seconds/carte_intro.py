#!/usr/bin/env python3
"""Carte titre FR de la version horizontale (1920×1080, 0 → 3,75 s) : fond bleu de la série, logo de points, titre à gauche,
anneau réel de la prise (Metabase 0.65.8 FR, libellés affichés) dans un panneau arrondi à droite.
  python3 carte_intro.py <image de raw.mkv après « Afficher les libellés »> ["ligne 1|ligne 2"]  -> intro_fr.png
(La carte de la version verticale est vertical/carte_intro.py.)
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
W, H, BLEU = 1920, 1080, (79, 156, 226)
DPR, CX, CY, DEMI = 1.5789, 961, 423, 320          # centre de l'anneau et demi-côté du cadrage, px CSS (log « anneau centre »)
titre = (sys.argv[2] if len(sys.argv) > 2 else "Un graphique en anneau|en moins de 45 secondes").split('|')
im = Image.new('RGB', (W, H), BLEU)
dr = ImageDraw.Draw(im)
motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
pas, r, x0, y0 = 26, 9, 150, 300
for i, l in enumerate(motif):
    for j, ch in enumerate(l):
        if ch != '.':
            c = (255, 255, 255) if ch == 'x' or (i + j) % 2 == 0 else (170, 205, 240)
            dr.ellipse((x0 + j * pas - r, y0 + i * pas - r, x0 + j * pas + r, y0 + i * pas + r), fill=c)
f = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 76)
y = 500
for ligne in titre:
    dr.text((136, y), ligne, font=f, fill=(255, 255, 255)); y += 94
src = Image.open(sys.argv[1]).convert('RGB')
crop = src.crop(tuple(int(v * DPR) for v in (CX - DEMI, CY - DEMI, CX + DEMI, CY + DEMI)))
crop = crop.resize((620, 620), Image.LANCZOS)
# hors de l'anneau (rayon extérieur ≈ 273 CSS) : blanc, pour effacer les filets de la page
rond = Image.new('L', crop.size, 0); k = 620 / (2 * DEMI)
ImageDraw.Draw(rond).ellipse((310 - 292 * k, 310 - 292 * k, 310 + 292 * k, 310 + 292 * k), fill=255)
crop = Image.composite(crop, Image.new('RGB', crop.size, (255, 255, 255)), rond.filter(ImageFilter.GaussianBlur(2)))
PX, PY = 1180, (H - 620) // 2
ombre = Image.new('L', (W, H), 0)
ImageDraw.Draw(ombre).rounded_rectangle((PX - 30, PY - 30 + 16, PX + 650, PY + 650 + 16), radius=44, fill=90)
im = Image.composite(Image.new('RGB', (W, H), (40, 90, 150)), im, ombre.filter(ImageFilter.GaussianBlur(26)))
masque = Image.new('L', (680, 680), 0)
ImageDraw.Draw(masque).rounded_rectangle((0, 0, 679, 679), radius=44, fill=255)
panneau = Image.new('RGB', (680, 680), (255, 255, 255)); panneau.paste(crop, (30, 30))
im.paste(panneau, (PX - 30, PY - 30), masque)
im.save(os.path.join(HERE, 'intro_fr.png'))
print('intro_fr.png', im.size)
