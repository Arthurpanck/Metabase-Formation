#!/usr/bin/env python3
"""Calques du titre de la carte d'ouverture de la 17 (même dessin que projets/new-in-metabase-60-visualization-improvements/cartes.py) :
ancien (faux logo en damier + « Améliorations des visualisations ») et nouveau (vrai logo + titre neutre).
Usage : calque_17.py dossier_sortie"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
RAC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..')
POL = os.path.join(RAC, 'outils/montage/polices')
W, H = 1920, 1080
BLANC = (255, 255, 255); PALE = (170, 205, 238)
FAUX = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
VRAI = ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]


def titre(motif, damier, texte, nom):
    ti = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ti)
    pas, r, cx, cy = 26, 9, 960, 215
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                p = ch == 'x' or (damier and ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=BLANC if p else PALE)
    ft = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 66)
    d.text((960 - d.textlength(texte, font=ft) / 2, 330), texte, font=ft, fill=BLANC)
    ti.save(os.path.join(sys.argv[1], nom))


os.makedirs(sys.argv[1], exist_ok=True)
titre(FAUX, True, 'Améliorations des visualisations', 'titre_ancien.png')
titre(VRAI, False, 'Réglages des visualisations', 'titre_nouveau.png')
