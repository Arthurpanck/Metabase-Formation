#!/usr/bin/env python3
"""Carte de fin FR (048) : image de la carte de fin de l'original (habillage YouTube, hors interface Metabase, à 72 s),
« Thanks for watching! » effacé et réécrit « Merci d'avoir regardé ! » ; « Subscribe » et sa flèche effacés
(consigne : aucune invitation à s'abonner dans la version française). Même mise en page que la carte de 037.
Usage : python3 carte_fin.py  (lit la vidéo d'origine, écrit fin_fr.png à côté de ce script)"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(HERE, '../../outils/montage/polices')
W, H = 1920, 1080
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '72', '-i', os.path.join(HERE, '../..', cfg['source']), '-frames:v', '1',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
im = np.frombuffer(raw, np.uint8).reshape(H, W, 3).copy()
def effacer(x0, y0, x1, y1):
    haut, bas = im[y0 - 1, x0:x1].astype(float), im[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); im[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)
def effacer_h(x0, y0, x1, y1):
    g, dr = im[y0:y1, x0 - 1].astype(float), im[y0:y1, x1].astype(float)
    for x in range(x0, x1):
        k = (x - x0) / (x1 - x0); im[y0:y1, x] = (g * (1 - k) + dr * k).astype(np.uint8)
couleur = (19, 64, 107)                 # couleur du titre de l'original (médiane des pixels sombres)
effacer(1000, 236, 1610, 318)           # « Thanks for watching! » (x 1012-1596, y 248-306)
effacer_h(330, 693, 590, 806)           # « Subscribe » et sa flèche (x 340-577, y 694-797)
img = Image.fromarray(im); d = ImageDraw.Draw(img)
f = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 57)
t = "Merci d'avoir regardé !"
w = d.textlength(t, font=f); d.text((1304 - w / 2, 244), t, font=f, fill=couleur)
img.save(os.path.join(HERE, 'fin_fr.png')); print('fin_fr.png')
