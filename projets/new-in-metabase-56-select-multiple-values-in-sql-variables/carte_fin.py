#!/usr/bin/env python3
"""Carte de fin FR : fond de la carte de fin de l'original (habillage YouTube, hors interface Metabase, image à 70 s),
« Thanks for watching! » effacé et réécrit « Merci d'avoir regardé ! » ; « Subscribe » et sa flèche effacés
(consigne : aucune invitation à s'abonner dans la version française). Les zones blanches (cercle, rectangle) sont
les emplacements des liens YouTube de l'original : gardées telles quelles.
Usage : python3 carte_fin.py  (lit la vidéo d'origine, écrit fin_fr.png à côté de ce script)"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(HERE, '../../outils/montage/polices')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '70', '-i', os.path.join(HERE, '../..', cfg['source']), '-frames:v', '1',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
im = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3).copy()


def effacer(x0, y0, x1, y1):
    """interpolation verticale entre la ligne au-dessus et la ligne au-dessous (fond très doux)"""
    haut, bas = im[y0 - 1, x0:x1].astype(float), im[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); im[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)


effacer(990, 225, 1630, 320)     # « Thanks for watching! »
effacer(320, 699, 520, 806)      # « Subscribe »
effacer(520, 668, 600, 806)      # sa flèche (au-dessus : hors du cercle)
img = Image.fromarray(im); d = ImageDraw.Draw(img)
f1 = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 60)
t = "Merci d'avoir regardé !"
w = d.textlength(t, font=f1); d.text((1306 - w / 2, 240), t, font=f1, fill=(22, 61, 107))
img.save(os.path.join(HERE, 'fin_fr.png')); print('fin_fr.png')
