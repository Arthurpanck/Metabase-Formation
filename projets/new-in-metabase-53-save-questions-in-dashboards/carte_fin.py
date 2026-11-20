#!/usr/bin/env python3
"""Carte de fin FR : image de la carte de fin de l'original (habillage YouTube, hors interface Metabase, image à 78 s),
« Subscribe » et sa flèche effacés (consigne : aucune invitation à s'abonner dans la version française).
Les vignettes vides et les nuages restent ; aucun texte ajouté (l'original n'en a pas d'autre).
Usage : python3 carte_fin.py  (lit la vidéo d'origine, écrit fin_fr.png à côté de ce script)"""
import json, os, subprocess
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, 'config.json')))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '78', '-i', os.path.join(HERE, '../..', cfg['source']), '-frames:v', '1',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
im = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3).copy()
# « Subscribe » (x 480-700, y 745-815) et sa flèche (x 690-745, y 695-780) : fond très doux, interpolé ligne par ligne
x0, x1, y0, y1 = 470, 760, 690, 825
gauche, droite = im[y0:y1, x0 - 1].astype(float), im[y0:y1, x1].astype(float)
for x in range(x0, x1):
    k = (x - x0) / (x1 - x0)
    im[y0:y1, x] = (gauche * (1 - k) + droite * k).astype(np.uint8)
Image.fromarray(im).save(os.path.join(HERE, 'fin_fr.png')); print('fin_fr.png')
