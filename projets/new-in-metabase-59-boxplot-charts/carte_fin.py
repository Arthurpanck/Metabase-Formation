#!/usr/bin/env python3
"""Carte de fin FR de 052 (reprise de projets/new-in-metabase-56-time-grouping-parameters-in-sql/carte_fin.py, même habillage) (motion design de l'original refait) : fond de la carte de fin de l'original (habillage, hors
interface Metabase, image à 76 s), « Thanks for watching! » effacé et réécrit « Merci de votre attention ! » ;
« Subscribe » et sa flèche effacés (consigne : aucune invitation à s'abonner). Les deux emplacements vides de
l'original (disque = avatar de chaîne, rectangle = vignette ajoutés par YouTube) sont illustrés : logo de points
Metabase dans le disque, image réelle de la fin de la démo FR (boîte à moustaches avec la médiane affichée) dans le rectangle.

Usage : python3 carte_fin.py travail/<slug>/raw.mkv   (après une prise : lit anchors.json et raw.mkv.t0 ;
        écrit fin_fr.png et fin_capture.png à côté de ce script ; sans argument, réutilise fin_capture.png)"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(RAC, 'outils/montage/polices')
sys.path.insert(0, os.path.join(RAC, 'outils/montage'))
T_CAPTURE = 66.0   # réglages « Affichage » ouverts, valeurs de la médiane visibles


def image(src, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', src, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'],
                         capture_output=True, check=True).stdout
    import io
    return Image.open(io.BytesIO(raw)).convert('RGB')


# 1. capture de la fin de la démo FR (t = T_CAPTURE de l'original), depuis la prise
cap_path = os.path.join(HERE, 'fin_capture.png')
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in anc if t >= T_CAPTURE)
    image(sys.argv[1], reel + t0 + 0.1).save(cap_path)
cap = Image.open(cap_path)

# 2. fond de l'original, textes effacés
fond = np.asarray(image(os.path.join(RAC, cfg['source']), 76)).copy()


def effacer(x0, y0, x1, y1):
    """interpolation verticale entre la ligne au-dessus et la ligne au-dessous (fond uni, très doux)"""
    haut, bas = fond[y0 - 1, x0:x1].astype(float), fond[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); fond[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)


effacer(1000, 232, 1615, 318)     # « Thanks for watching! »
effacer(532, 688, 592, 806)       # flèche (au-dessus : fond, le disque s'arrête plus à gauche)
effacer(325, 738, 540, 806)       # « Subscribe »
img = Image.fromarray(fond)
d = ImageDraw.Draw(img)

# 3. titre, même place et même style (Lato Black, bleu marine)
f1 = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 56)
t = "Merci de votre attention !"
w = d.textlength(t, font=f1)
d.text((1310 - w / 2, 240), t, font=f1, fill=(16, 58, 104))

# 4. rectangle : vignette de la démo FR (coins arrondis comme l'emplacement de l'original : x 993-1628, y 354-709)
x0, y0, x1, y1, R = 997, 358, 1624, 705, 12
W, H = x1 - x0, y1 - y0
sw, sh = cap.size
k = max(W / sw, H / sh)
v = cap.resize((round(sw * k), round(sh * k)), Image.LANCZOS)
v = v.crop(((v.width - W) // 2, 0, (v.width - W) // 2 + W, H))
msk = Image.new('L', (W, H), 0); ImageDraw.Draw(msk).rounded_rectangle((0, 0, W - 1, H - 1), R, fill=255)
img.paste(v, (x0, y0), msk)

# 5. disque (centre 429, 540) : logo de points Metabase, même motif et mêmes couleurs que la carte de titre (composer.py)
motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
pas, r = 26, 9
cx0, cy0 = 429 - 2 * pas, 540 - 2.5 * pas
for i, ligne in enumerate(motif):
    for j, ch in enumerate(ligne):
        if ch != '.':
            cx, cy = cx0 + j * pas, cy0 + i * pas
            plein = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(80, 158, 227) if plein else (190, 215, 240))
img.save(os.path.join(HERE, 'fin_fr.png')); print('fin_fr.png')
