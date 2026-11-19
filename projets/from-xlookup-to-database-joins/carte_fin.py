#!/usr/bin/env python3
"""Carte de fin FR (213,5-223,25 s) : fond de la carte de fin de l'original (habillage, hors interface Metabase),
textes « Thanks for watching! » (bulle) et « Subscribe » (manuscrit) effacés puis réécrits en français (carte_fin.json).
Écrit aussi noir.png (noir de 223,25 à 226 s, comme l'original).
Usage : python3 carte_fin.py  (lit la vidéo d'origine, écrit fin_fr.png et noir.png à côté de ce script)"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, 'config.json')))
txt = json.load(open(os.path.join(HERE, 'carte_fin.json')))
POL = os.path.join(HERE, '../../outils/montage/polices')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '219', '-i', os.path.join(HERE, '../..', cfg['source']), '-frames:v', '1',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
im = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3).copy()
def effacer(x0, y0, x1, y1):
    # interpolation verticale entre la ligne au-dessus et la ligne au-dessous (fond uni)
    haut, bas = im[y0 - 1, x0:x1].astype(float), im[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); im[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)
effacer(664, 284, 866, 396)      # texte de la bulle (le fond blanc de la bulle reste)
effacer(1318, 738, 1546, 806)    # « Subscribe » (la flèche dessinée est gardée)
img = Image.fromarray(im); d = ImageDraw.Draw(img)
# bulle : 2 lignes centrées, taille ajustée à la largeur intérieure (≈ 196 px)
lignes = txt['merci']
for taille in range(46, 20, -1):
    f1 = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), taille)
    if max(d.textlength(l, font=f1) for l in lignes) <= 196: break
h = taille * 1.12; y = 340 - h * len(lignes) / 2
for l in lignes:
    w = d.textlength(l, font=f1); d.text((765 - w / 2, y), l, font=f1, fill=(22, 61, 107)); y += h
f2 = ImageFont.truetype(os.path.join(POL, 'Lato-Bold.ttf'), 42)
t = txt['abonnez']; w = d.textlength(t, font=f2)
d.text((1532 - w, 752), t, font=f2, fill=(80, 158, 227))   # fin du mot au même endroit que « Subscribe », avant la flèche
img.save(os.path.join(HERE, 'fin_fr.png'))
Image.new('RGB', (1920, 1080), (0, 0, 0)).save(os.path.join(HERE, 'noir.png'))
print('fin_fr.png, noir.png (bulle : %d px)' % taille)
