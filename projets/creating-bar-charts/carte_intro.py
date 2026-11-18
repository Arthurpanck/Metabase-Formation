#!/usr/bin/env python3
"""Écran titre FR (0 → 5,9 s de l'original) : même mise en page que l'original (logo, « Getting started », titre sur 2 lignes,
graphique en barres empilées dans un panneau arrondi coupé à droite), texte français et graphique réel de Metabase 0.65 FR.
  node capture_intro.js ../../travail/creating-bar-charts/intro/graphique.png
  python3 carte_intro.py ../../travail/creating-bar-charts/intro/graphique.png   -> intro_fr.png (montage.cartes)
"""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
POL = os.path.join(RACINE, 'outils/montage/polices')
W, H = 1920, 1080
src = os.path.join(RACINE, 'travail/creating-bar-charts/intro/f3.png')
if not os.path.exists(src):
    os.makedirs(os.path.dirname(src), exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '3', '-i', os.path.join(RACINE, 'videos_en/007_Debutant_Creating_bar_charts_Metabase_tutorial.mp4'), '-frames:v', '1', src], check=True)
orig = Image.open(src).convert('RGB')
BG = orig.getpixel((40, 540))
im = Image.new('RGB', (W, H), BG)
im.paste(orig.crop((80, 75, 210, 215)), (80, 75))                 # logo de l'original (même marque, même place)
# panneau blanc arrondi, coupé par le bord droit (comme l'original)
PX, PY, PW, PH = 932, 123, W - 932 + 60, 835
ombre = Image.new('L', (W, H), 0)
ImageDraw.Draw(ombre).rounded_rectangle((PX, PY + 14, PX + PW, PY + PH + 14), radius=44, fill=60)
im = Image.composite(Image.new('RGB', (W, H), (150, 170, 195)), im, ombre.filter(ImageFilter.GaussianBlur(28)))
panel = Image.new('RGB', (PW, PH), (255, 255, 255))
g = Image.open(sys.argv[1]).convert('RGB')                        # capture DPR 2 (1280x840)
k = 1060 / g.width
g = g.resize((int(g.width * k), int(g.height * k)), Image.LANCZOS)
panel.paste(g, (14, 70))
masque = Image.new('L', (PW, PH), 0)
ImageDraw.Draw(masque).rounded_rectangle((0, 0, PW - 1, PH - 1), radius=44, fill=255)
im.paste(panel, (PX, PY), masque)
d = ImageDraw.Draw(im)
SUR = 'Prise en main'
lignes = ['Créer des', 'graphiques', 'en barres']
taille = 124
while True:
    f = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), taille)
    if max(d.textlength(l, font=f) for l in lignes) <= 790 or taille < 60: break
    taille -= 4
pas = int(taille * 0.98); y0 = 960 - pas * (len(lignes) - 1)
for i, l in enumerate(lignes):
    d.text((97, y0 + i * pas), l, font=f, fill=(17, 57, 98), anchor='ls')
d.text((97, y0 - pas - 6), SUR, font=ImageFont.truetype(os.path.join(POL, 'Lato-Bold.ttf'), 68), fill=(80, 158, 227), anchor='ls')
im.save(os.path.join(HERE, 'intro_fr.png')); print('intro_fr.png', taille)
