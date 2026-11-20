#!/usr/bin/env python3
"""Carte de fin FR de 052 : motion design de l'original refait en français, en calques animés au montage.
Même habillage que la 046 (projets/new-in-metabase-56-time-grouping-parameters-in-sql/carte_fin.py) : fond de la carte
de fin de l'original (hors interface Metabase, image à 76 s), « Thanks for watching! » réécrit « Merci de votre
attention ! », « Subscribe » et sa flèche effacés (consigne : aucune invitation à s'abonner). Les emplacements vides de
l'original (disque = avatar de chaîne, rectangle = vignette ajoutés par YouTube) sont illustrés : logo de points Metabase
dans le disque, image réelle de la fin de la démo FR (boîte à moustaches avec les médianes) dans le rectangle.

Animation de l'original (storyboard.json > habillage.carte_fin), reproduite par montage.cartes :
  fin_uni.png      voile clair uni qui descend du haut sur la fenêtre (70,35-70,8 ; revelation "haut_bas")
  fin_fond.png     fond avec le paysage au trait, en fondu (71,3-71,75)
  fin_elements.png disque et rectangle (RGBA), en fondu (70,9-71,5)
  fin_titre.png    titre FR (RGBA), en fondu (71,15-71,7)
  fin_fr.png       image complète (contrôle)

Usage : python3 carte_fin.py travail/<slug>/raw.mkv   (après une prise : lit anchors.json et raw.mkv.t0, capture de
        l'écran FR à T_CAPTURE ; sans argument, réutilise fin_capture.png)"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(RAC, 'outils/montage/polices')
T_CAPTURE = 66.0   # réglages « Affichage » ouverts, médianes affichées sur les boîtes


def image(src, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', src, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'],
                         capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGB').resize((1920, 1080), Image.LANCZOS)


# 1. capture de la fin de la démo FR, depuis la prise
cap_path = os.path.join(HERE, 'fin_capture.png')
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in anc if t >= T_CAPTURE - 5) + 2.0     # 2 s après l'activation des valeurs (61,45)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(reel + t0), '-i', sys.argv[1], '-frames:v', '1', '-f', 'image2pipe',
                          '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    Image.open(io.BytesIO(raw)).convert('RGB').save(cap_path)
cap = Image.open(cap_path).convert('RGB')

# 2. fond de l'original : textes ET emplacements effacés (ils arrivent en calques séparés)
orig = np.asarray(image(os.path.join(RAC, cfg['source']), 76)).copy()
fond = orig.copy()


def effacer(x0, y0, x1, y1):
    """interpolation verticale entre la ligne au-dessus et la ligne au-dessous (fond uni, très doux)"""
    haut, bas = fond[y0 - 1, x0:x1].astype(float), fond[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); fond[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)


effacer(1000, 232, 1615, 318)     # « Thanks for watching! »
effacer(532, 688, 592, 806)       # flèche
effacer(325, 738, 540, 806)       # « Subscribe »
effacer(268, 376, 594, 704)       # disque (ombre comprise)
effacer(982, 344, 1640, 720)      # rectangle (ombre comprise)
Image.fromarray(fond).save(os.path.join(HERE, 'fin_fond.png'))
# voile uni : couleur du fond en haut de la carte
uni = np.broadcast_to(fond[150, 960], fond.shape).copy()
Image.fromarray(uni).save(os.path.join(HERE, 'fin_uni.png'))

# 3. calque des emplacements : disque et rectangle de l'original (avec leur ombre), remplis
el = Image.fromarray(orig.copy())
d = ImageDraw.Draw(el)
# rectangle : vignette de la démo FR (coins arrondis comme l'emplacement de l'original : x 993-1628, y 354-709)
x0, y0, x1, y1, R = 997, 358, 1624, 705, 12
W, H = x1 - x0, y1 - y0
sw, sh = cap.size
k = max(W / sw, H / sh)
v = cap.resize((round(sw * k), round(sh * k)), Image.LANCZOS)
v = v.crop((0, 0, W, H))   # calé à gauche : le panneau « Affichage » reste entier
msk = Image.new('L', (W, H), 0); ImageDraw.Draw(msk).rounded_rectangle((0, 0, W - 1, H - 1), R, fill=255)
el.paste(v, (x0, y0), msk)
# disque (centre 431, 539) : logo de points Metabase, même motif et mêmes couleurs que la carte de titre (composer.py)
motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
pas, r = 26, 9
cx0, cy0 = 431 - 2 * pas, 539 - 2.5 * pas
for i, ligne in enumerate(motif):
    for j, ch in enumerate(ligne):
        if ch != '.':
            cx, cy = cx0 + j * pas, cy0 + i * pas
            plein = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(80, 158, 227) if plein else (190, 215, 240))
a = Image.new('L', (1920, 1080), 0); da = ImageDraw.Draw(a)
da.ellipse((268, 376, 594, 704), fill=255); da.rounded_rectangle((982, 344, 1640, 720), 22, fill=255)
a = a.filter(ImageFilter.GaussianBlur(4))
el.putalpha(a); el.save(os.path.join(HERE, 'fin_elements.png'))

# 4. calque du titre, même place et même style (Lato Black, bleu marine)
ti = Image.fromarray(fond.copy()); dt = ImageDraw.Draw(ti)
f1 = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 56)
t = "Merci de votre attention !"
w = dt.textlength(t, font=f1)
dt.text((1310 - w / 2, 240), t, font=f1, fill=(16, 58, 104))
a = Image.new('L', (1920, 1080), 0); ImageDraw.Draw(a).rectangle((960, 225, 1660, 325), fill=255)
ti.putalpha(a.filter(ImageFilter.GaussianBlur(6))); ti.save(os.path.join(HERE, 'fin_titre.png'))

# 5. image complète (contrôle)
full = Image.fromarray(fond.copy())
full = Image.alpha_composite(full.convert('RGBA'), el); full = Image.alpha_composite(full, ti)
full.convert('RGB').save(os.path.join(HERE, 'fin_fr.png')); print('fin_uni, fin_fond, fin_elements, fin_titre, fin_fr')
