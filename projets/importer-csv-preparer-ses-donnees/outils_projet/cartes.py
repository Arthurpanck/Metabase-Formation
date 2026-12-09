#!/usr/bin/env python3
"""Encarts « Dans Excel » (PNG transparents 1920x1080) posés au montage par-dessus la prise LibreOffice (répliques 22 et 29) :
Excel n'est pas filmé ; l'encart donne le chemin équivalent (libellés de l'interface française d'Excel).
Même charte que anim/anim.html (carte blanche arrondie, ombre douce, Lato)."""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont
ICI = os.path.dirname(os.path.abspath(__file__)); PROJET = os.path.dirname(ICI)
POL = os.path.join(PROJET, '..', '..', 'outils', 'montage', 'polices')
f = lambda n, t: ImageFont.truetype(os.path.join(POL, n), t)
VERT, TITRE, TEXTE, GRIS = (42, 157, 90), (46, 53, 59), (76, 87, 115), (138, 146, 163)


def encart(nom, etapes, note):
    W, H = 1920, 1080
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    fb, fr, fn = f('Lato-Black.ttf', 34), f('Lato-Bold.ttf', 34), f('Lato-Bold.ttf', 25)
    # largeur du contenu
    pill_w = d.textlength('Dans Excel', font=f('Lato-Black.ttf', 28)) + 44
    morceaux = []
    for i, e in enumerate(etapes):
        if i: morceaux.append(('›', fb, (80, 158, 227)))
        morceaux.append((e, fb if i == len(etapes) - 1 else fr, TITRE))
    larg = sum(d.textlength(t, font=ft) for t, ft, _ in morceaux) + 22 * (len(morceaux) - 1)
    cw = int(max(pill_w + 28 + larg, d.textlength(note, font=fn) + pill_w + 28) + 72)
    ch = 150
    x0, y0 = W - 60 - cw, H - 60 - ch
    ombre = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(ombre).rounded_rectangle((x0, y0 + 14, x0 + cw, y0 + ch + 14), 26, fill=(46, 53, 59, 70))
    im = Image.alpha_composite(im, ombre.filter(ImageFilter.GaussianBlur(18)))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((x0, y0, x0 + cw, y0 + ch), 26, fill=(255, 255, 255, 250), outline=(228, 233, 238, 255), width=2)
    px, py = x0 + 36, y0 + 34
    d.rounded_rectangle((px, py, px + pill_w, py + 48), 24, fill=VERT)
    d.text((px + 22, py + 7), 'Dans Excel', font=f('Lato-Black.ttf', 28), fill='white')
    x = px + pill_w + 28
    for t, ft, c in morceaux:
        d.text((x, py + 3), t, font=ft, fill=c); x += d.textlength(t, font=ft) + 22
    d.text((px + pill_w + 28, py + 62), note, font=fn, fill=GRIS)
    im.save(os.path.join(PROJET, 'cartes', nom))
    print(nom, cw, 'x', ch)


encart('excel_format.png', ['Ctrl + 1', 'Personnalisée', 'aaaa-mm-jj'], 'Format de cellule, onglet Nombre')
encart('excel_csv.png', ['Enregistrer sous', 'CSV UTF-8 (délimité par des virgules)'], 'une feuille par fichier CSV')
