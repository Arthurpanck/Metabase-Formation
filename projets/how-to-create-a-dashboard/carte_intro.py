#!/usr/bin/env python3
"""Écran titre FR (0 → 5,8 s de l'original) : même mise en page que l'original (logo, « Getting started », titre sur 2-3 lignes,
capture d'un tableau de bord dans un panneau arrondi coupé à droite), texte français et vrai tableau de bord Metabase 0.65 FR.
  node capture_intro.js ../../travail/how-to-create-a-dashboard/intro/tdb.png
  python3 carte_intro.py ../../travail/how-to-create-a-dashboard/intro/tdb.png   -> intro_fr.png (montage.cartes)
"""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
POL = os.path.join(RACINE, 'outils/montage/polices')
W, H = 1920, 1080
src = os.path.join(RACINE, 'travail/how-to-create-a-dashboard/intro/f2.png')
if not os.path.exists(src):
    os.makedirs(os.path.dirname(src), exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '2', '-i', os.path.join(RACINE, 'videos_en/012_Debutant_How_to_create_a_dashboard_Getting_started_with_Metabase.mp4'), '-frames:v', '1', src], check=True)
orig = Image.open(src).convert('RGB')
BG = orig.getpixel((40, 540))
im = Image.new('RGB', (W, H), BG)
im.paste(orig.crop((80, 75, 210, 215)), (80, 75))                 # logo de l'original (même marque, même place)
PX, PY, PW, PH = 932, 123, W - 932 + 60, 835
ombre = Image.new('L', (W, H), 0)
ImageDraw.Draw(ombre).rounded_rectangle((PX, PY + 14, PX + PW, PY + PH + 14), radius=44, fill=60)
im = Image.composite(Image.new('RGB', (W, H), (150, 170, 195)), im, ombre.filter(ImageFilter.GaussianBlur(28)))
panel = Image.new('RGB', (PW, PH), (255, 255, 255))
pd = ImageDraw.Draw(panel)
pd.text((20, 42), "Vue d'ensemble de l'entreprise", font=ImageFont.truetype(os.path.join(POL, 'Lato-Bold.ttf'), 30), fill=(46, 53, 59), anchor='ls')
pd.line((0, 70, PW, 70), fill=(238, 240, 242), width=2)
g = Image.open(sys.argv[1]).convert('RGB')                        # capture DPR 2 : on retire l'en-tête (titre, icônes)
g = g.crop((0, 125, g.width, g.height))
k = 1060 / g.width
g = g.resize((int(g.width * k), int(g.height * k)), Image.LANCZOS)
fond = Image.new('RGB', (PW, PH - 71), (249, 250, 251))
fond.paste(g, (20, 18))
panel.paste(fond, (0, 71))
masque = Image.new('L', (PW, PH), 0)
ImageDraw.Draw(masque).rounded_rectangle((0, 0, PW - 1, PH - 1), radius=44, fill=255)
im.paste(panel, (PX, PY), masque)
d = ImageDraw.Draw(im)
SUR = 'Prise en main'
lignes = ['Créer un', 'tableau de bord']
taille = 140
while True:
    f = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), taille)
    if max(d.textlength(l, font=f) for l in lignes) <= 800 or taille < 60: break
    taille -= 4
pas = int(taille * 1.08); y0 = 960 - pas * (len(lignes) - 1)
for i, l in enumerate(lignes):
    d.text((97, y0 + i * pas), l, font=f, fill=(17, 57, 98), anchor='ls')
d.text((97, y0 - pas - 6), SUR, font=ImageFont.truetype(os.path.join(POL, 'Lato-Bold.ttf'), 68), fill=(80, 158, 227), anchor='ls')
im.save(os.path.join(HERE, 'intro_fr.png')); print('intro_fr.png', taille)
