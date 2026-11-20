#!/usr/bin/env python3
"""Carte de fin FR : fond de la carte de fin de l'original (habillage YouTube, hors interface Metabase, image à 92 s),
« Thanks for watching! » effacé et réécrit « Merci d'avoir regardé ! » ; « Subscribe » et sa flèche effacés
(consigne : aucune invitation à s'abonner dans la version française).
Usage : python3 carte_fin.py  (lit la vidéo d'origine, écrit fin_fr.png à côté de ce script)"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(HERE, '../../outils/montage/polices')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '92', '-i', os.path.join(HERE, '../..', cfg['source']), '-frames:v', '1',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
im = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3).copy()
def effacer(x0, y0, x1, y1):
    # interpolation verticale entre la ligne au-dessus et la ligne au-dessous (fond uni ou très doux)
    haut, bas = im[y0 - 1, x0:x1].astype(float), im[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); im[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)
effacer(668, 292, 866, 392)      # « Thanks for watching! » (intérieur blanc de la bulle)
im[693:815, 1310:1600] = im[815, 1310:1600]          # « Subscribe » et sa flèche : ligne de fond du dessous recopiée
im[684:693, 1540:1600] = im[815, 1540:1600]          # pointe de la flèche, à droite du cercle
img = Image.fromarray(im); d = ImageDraw.Draw(img)
f1 = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 34)
for i, t in enumerate(["Merci d'avoir", "regardé !"]):
    w = d.textlength(t, font=f1); d.text((765 - w / 2, 300 + i * 46), t, font=f1, fill=(22, 61, 107))
img.save(os.path.join(HERE, 'fin_fr.png')); print('fin_fr.png')
# étape d'animation (comme l'original : cadres d'abord, puis le robot et sa bulle) : fin_a.png = sans robot ni bulle
a = np.array(img).copy()
fond = a[200, 300].copy()
a[270:445, 360:622] = fond      # robot (posé sur le bord du cadre, y < 445)
a[268:441, 600:890] = fond      # bulle
a[443:448, 360:622] = a[443:448, 700:701]   # bord du cadre caché sous le robot : recopié du bord voisin
Image.fromarray(a).save(os.path.join(HERE, 'fin_a.png')); print('fin_a.png')
# fin_vide.png : fond bleu pâle seul (transition de l'original : la fenêtre laisse place au fond de la carte, 86,2-86,8 s)
Image.fromarray(np.broadcast_to(fond, a.shape).copy()).save(os.path.join(HERE, 'fin_vide.png')); print('fin_vide.png')
