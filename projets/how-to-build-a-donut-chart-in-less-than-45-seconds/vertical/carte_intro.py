#!/usr/bin/env python3
"""Carte titre FR (0 → 3,65 s de l'original, qui montre la face cam plein cadre) : fond bleu des shorts Metabase,
logo de points, titre français et l'anneau réel de Metabase 0.65 FR (image de la prise) dans un panneau arrondi.
  python3 carte_intro.py <image_de_raw.mkv à 40 s> "Titre ligne 1|ligne 2|…"   -> intro_fr.png (montage.cartes)
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../../outils/montage/polices')
W, H, BLEU = 1080, 1920, (79, 156, 226)
im = Image.new('RGB', (W, H), BLEU)
dr = ImageDraw.Draw(im)
# logo de points (même motif que composer.py), blanc et bleu pâle
motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
pas, r, x0, y0 = 26, 9, W // 2 - 2 * 26, 150
for i, l in enumerate(motif):
    for j, ch in enumerate(l):
        if ch != '.':
            c = (255, 255, 255) if ch == 'x' or (i + j) % 2 == 0 else (170, 205, 240)
            dr.ellipse((x0 + j * pas - r, y0 + i * pas - r, x0 + j * pas + r, y0 + i * pas + r), fill=c)
# titre
f = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 96)
y = 380
for ligne in sys.argv[2].split('|'):
    w = dr.textlength(ligne, font=f)
    dr.text(((W - w) / 2, y), ligne, font=f, fill=(255, 255, 255))
    y += 116
# panneau : l'anneau de la prise (px de raw.mkv, DPR 1,5)
src = Image.open(sys.argv[1]).convert('RGB')
# anneau centré en (700, 859) CSS, rayon extérieur ≈ 270 CSS -> carré de 600 CSS autour (DPR 1,5)
cx, cy, d = 700 * 1.5, 859 * 1.5, 300 * 1.5
crop = src.crop((int(cx - d), int(cy - d), int(cx + d), int(cy + d)))
k = 700 / crop.width
crop = crop.resize((int(crop.width * k), int(crop.height * k)), Image.LANCZOS)
PX, PY = (W - crop.width) // 2, max(y + 60, 1000)
ombre = Image.new('L', (W, H), 0)
ImageDraw.Draw(ombre).rounded_rectangle((PX - 30, PY - 30 + 16, PX + crop.width + 30, PY + crop.height + 30 + 16), radius=44, fill=90)
im = Image.composite(Image.new('RGB', (W, H), (40, 90, 150)), im, ombre.filter(ImageFilter.GaussianBlur(26)))
masque = Image.new('L', (crop.width + 60, crop.height + 60), 0)
ImageDraw.Draw(masque).rounded_rectangle((0, 0, crop.width + 59, crop.height + 59), radius=44, fill=255)
panneau = Image.new('RGB', masque.size, (255, 255, 255)); panneau.paste(crop, (30, 30))
im.paste(panneau, (PX - 30, PY - 30), masque)
im.save(os.path.join(HERE, 'intro_fr.png'))
print('intro_fr.png', im.size)
