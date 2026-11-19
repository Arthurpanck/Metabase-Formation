#!/usr/bin/env python3
"""Carte de fin FR (61,65-71,6 s ; même carte que la vidéo 011) : fond de la carte de fin de l'original (habillage, hors interface Metabase),
textes « Thanks for watching! » et « Subscribe » effacés puis réécrits en français.
Usage : python3 carte_fin.py  (lit la vidéo d'origine, écrit fin_fr.png à côté de ce script)"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(HERE, '../../outils/montage/polices')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '68', '-i', os.path.join(HERE, '../..', cfg['source']), '-frames:v', '1',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
im = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3).copy()
def effacer(x0, y0, x1, y1):
    # remplissage par interpolation verticale entre la ligne au-dessus et la ligne au-dessous (fond uni ou très doux)
    haut, bas = im[y0 - 1, x0:x1].astype(float), im[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); im[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)
effacer(990, 225, 1640, 320)     # « Thanks for watching! »
effacer(325, 735, 552, 815)      # « Subscribe » (la flèche dessinée est gardée)
img = Image.fromarray(im); d = ImageDraw.Draw(img)
f1 = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 64)
t = "Merci d'avoir regardé !"; w = d.textlength(t, font=f1)
d.text((1310 - w / 2, 236), t, font=f1, fill=(22, 61, 107))
f2 = ImageFont.truetype(os.path.join(POL, 'Lato-Bold.ttf'), 46)
t = "Abonnez-vous"; w = d.textlength(t, font=f2)
d.text((545 - w, 748), t, font=f2, fill=(80, 158, 227))
img.save(os.path.join(HERE, 'fin_fr.png')); print('fin_fr.png')
