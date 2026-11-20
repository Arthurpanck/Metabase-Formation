#!/usr/bin/env python3
"""Carte titre animée FR de 072 (montage.cartes), en calques 1920×1080 :

  intro_fond.png, intro_titre.png       0 → 6,5 s : la face cam plein cadre de l'original est remplacée par une carte titre
                                        sur le fond clair de la démo (#F0F4FC), logo de points, titre et sous-titre ;
  intro_col.png, intro_r1.png,          petit schéma qui se construit pendant que la voix l'explique : une colonne de date
  intro_r2.png, intro_legende.png       (« Created At ») d'où partent deux regroupements, pastilles vertes comme celles de
                                        l'éditeur de requête (« Created At: Année », « Created At: Mois de l’année »).
La fenêtre Metabase apparaît ensuite en fondu (montage.fondu_debut), comme la face cam qui s'efface dans l'original.

Textes : cartes_fr.json (traducteur voyant). Usage : python3 cartes.py
"""
import json, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
os.makedirs(OUT, exist_ok=True)
TX = json.load(open(os.path.join(HERE, 'cartes_fr.json')))
W, H = 1920, 1080
FOND = (240, 244, 252)        # fond de la démo (#F0F4FC)
BLEU = (80, 158, 227)         # bleu Metabase (#509EE3)
MARINE = (46, 53, 59)         # texte Metabase
GRIS = (105, 110, 123)
VERT = (132, 187, 76)         # pastilles de regroupement de l'éditeur (#84BB4C)
VERT_FONCE = (98, 150, 48)
BLANC = (255, 255, 255)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom)); print('->', nom)


def ombre(im, boite, rayon, flou=16, alpha=45, dy=8):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    c = Image.new('RGBA', (W, H), (20, 40, 80, 255)); c.putalpha(o)
    return Image.alpha_composite(im, c)


def logo(d, cx, cy, pas=24, r=8):
    """logo de points Metabase (même motif que composer.py / 052), en bleu sur fond clair"""
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                plein = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=BLEU if plein else (178, 210, 240))


def centre(d, y, txt, font, fill):
    d.text((W / 2 - d.textlength(txt, font=font) / 2, y), txt, font=font, fill=fill)


# ---------------------------------------------------------------- fond + titre
fond = Image.new('RGBA', (W, H), FOND + (255,))
sauver(fond, 'intro_fond.png')
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, W / 2, 175)
ft, fs = F('Lato-Black.ttf', 72), F('Lato-Regular.ttf', 38)
centre(d, 268, TX['titre'], ft, MARINE)
centre(d, 368, TX['sous_titre'], fs, GRIS)
sauver(ti, 'intro_titre.png')

# ---------------------------------------------------------------- schéma : colonne de date -> deux regroupements
Y1, Y2 = 560, 720                     # hauteurs des deux pastilles de regroupement
YM = (Y1 + Y2) / 2
fc, fp = F('Lato-Bold.ttf', 40), F('Lato-Bold.ttf', 38)
# carte de la colonne (à gauche)
col = TX.get('colonne', 'Created At')
cw = d.textlength(col, font=fc) + 150
pmax = max(d.textlength(f"{col}: {n}", font=fp) + 80 for n in TX['regroupements'])
CX0 = (W - (cw + 18 + 250 + pmax)) / 2
cb = (CX0, YM - 52, CX0 + cw, YM + 52)
c = ombre(calque(), cb, 16); dc = ImageDraw.Draw(c)
dc.rounded_rectangle(cb, 16, fill=BLANC, outline=(220, 228, 240), width=2)
# icône calendrier
ix, iy = CX0 + 38, YM - 20
dc.rounded_rectangle((ix, iy, ix + 44, iy + 42), 7, outline=BLEU, width=5)
dc.line((ix, iy + 13, ix + 44, iy + 13), fill=BLEU, width=5)
for k in (12, 32): dc.line((ix + k, iy - 7, ix + k, iy + 5), fill=BLEU, width=5)
dc.text((CX0 + 104, YM - 26), col, font=fc, fill=MARINE)
sauver(c, 'intro_col.png')

xd = cb[2] + 18                       # départ des flèches
XP = xd + 250                         # début des pastilles
for k, (y, nom) in enumerate(zip((Y1, Y2), TX['regroupements'])):
    c = calque()
    lab = f"{col}: {nom}"
    pw = ImageDraw.Draw(c).textlength(lab, font=fp) + 80
    pb = (XP, y - 40, XP + pw, y + 40)
    c = ombre(c, pb, 12, alpha=35); dc = ImageDraw.Draw(c)
    # flèche en S de la colonne vers la pastille
    import numpy as np
    pts = []
    for t in np.linspace(0, 1, 60):
        s = 3 * t * t - 2 * t * t * t
        pts.append((xd + (XP - 26 - xd) * t, YM + (y - YM) * s))
    dc.line(pts, fill=VERT_FONCE, width=6, joint='curve')
    xe, ye = XP - 10, y
    dc.polygon([(xe, ye), (xe - 22, ye - 13), (xe - 22, ye + 13)], fill=VERT_FONCE)
    dc.rounded_rectangle(pb, 10, fill=VERT)
    dc.text((XP + 40, y - 23), lab, font=fp, fill=BLANC)
    sauver(c, f'intro_r{k + 1}.png')

c = calque(); dc = ImageDraw.Draw(c)
fl = F('Lato-Italic.ttf', 34) if os.path.exists(os.path.join(POL, 'Lato-Italic.ttf')) else F('Lato-Regular.ttf', 34)
centre(dc, 850, TX['legende'], fl, GRIS)
sauver(c, 'intro_legende.png')
