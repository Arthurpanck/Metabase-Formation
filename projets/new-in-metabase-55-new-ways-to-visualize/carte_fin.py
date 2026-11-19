#!/usr/bin/env python3
"""Carte de fin FR (fin de la vidéo) : fond de la carte de fin de l'original (habillage YouTube, hors interface Metabase),
« Subscribe » et sa flèche effacés (consigne : aucune invitation à s'abonner), remplacés par « Merci d'avoir regardé ! ».
Usage : python3 carte_fin.py  (lit la vidéo d'origine, écrit fin_fr.png à côté de ce script)"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(HERE, '../../outils/montage/polices')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '125.5', '-i', os.path.join(HERE, '../..', cfg['source']), '-frames:v', '1',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
im = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3).copy()
def effacer(x0, y0, x1, y1):
    # interpolation horizontale entre la colonne à gauche et la colonne à droite (fond très doux)
    g, d = im[y0:y1, x0 - 1].astype(float), im[y0:y1, x1].astype(float)
    for x in range(x0, x1):
        k = (x - x0) / (x1 - x0); im[y0:y1, x] = (g * (1 - k) + d * k).astype(np.uint8)
effacer(470, 706, 760, 820); effacer(690, 690, 745, 706)      # « Subscribe » + flèche
img = Image.fromarray(im); d = ImageDraw.Draw(img)
f1 = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 58)
t = "Merci d'avoir regardé !"; w = d.textlength(t, font=f1)
d.text((575 - w / 2, 745), t, font=f1, fill=(80, 158, 227))
img.save(os.path.join(HERE, 'fin_fr.png')); print('fin_fr.png')
