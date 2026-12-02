#!/usr/bin/env python3
"""Cartes de la refonte « Importer un fichier CSV » (1920x1080), même style que les cartes de la vidéo d'origine
(projets/how-to-work-with-csvs-in-metabase/cartes.py : fond #FAFAFB, Lato, pastille bleue, coche verte).
  plan.png   : « Au programme » et les 4 parties numérotées (mêmes intitulés que les cartes de section de la vidéo)
  excel.png  : puce « Classeur Excel ? Enregistrez-le en CSV » (suite de la check-list de la partie 1)
  recap.png  : « En résumé »
Usage : python3 cartes.py"""
import os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
W, H = 1920, 1080
FOND, TEXTE, BLEU, VERT, GRIS = (250, 250, 251), (49, 59, 65), (52, 137, 216), (128, 185, 69), (110, 120, 128)
f = lambda n, t: ImageFont.truetype(os.path.join(POL, n), t)

def toile(): return Image.new('RGB', (W, H), FOND)

def pastille(d, x, y, r, n):
    d.ellipse((x - r, y - r, x + r, y + r), fill=BLEU)
    fn = f('Lato-Bold.ttf', int(r * 1.25)); w = d.textlength(n, font=fn)
    d.text((x - w / 2, y - r * 0.80), n, font=fn, fill=(255, 255, 255))

def coche(d, x, y, r=27):
    d.ellipse((x - r, y - r, x + r, y + r), fill=VERT)
    d.line([(x - r * 0.45, y + r * 0.02), (x - r * 0.1, y + r * 0.38), (x + r * 0.5, y - r * 0.35)], fill=(255, 255, 255), width=5, joint='curve')

def titre(d, t, y):
    ft = f('Lato-Black.ttf', 92); d.text(((W - d.textlength(t, font=ft)) / 2, y), t, font=ft, fill=TEXTE)
    d.rounded_rectangle((W / 2 - 60, y + 128, W / 2 + 60, y + 136), 4, fill=BLEU)

def liste(d, items, y0, pas, marque):
    fn = f('Lato-Regular.ttf', 62)
    larg = max(d.textlength(t, font=fn) for t in items) + 100
    x0 = (W - larg) / 2
    for i, t in enumerate(items):
        y = y0 + i * pas
        if marque == 'num': pastille(d, x0 + 34, y + 36, 38, str(i + 1))
        else: coche(d, x0 + 34, y + 38, 30)
        d.text((x0 + 100, y), t, font=fn, fill=TEXTE)

im = toile(); d = ImageDraw.Draw(im); titre(d, 'Au programme', 190)
liste(d, ["Vérifier le fichier, l'enregistrer en CSV", 'Importer votre CSV', 'Ce que Metabase crée', 'Ajouter ou remplacer des lignes'], 430, 120, 'num')
im.save(os.path.join(HERE, 'plan.png'))

im = toile(); d = ImageDraw.Draw(im); fn = f('Lato-Regular.ttf', 76)
a, b = 'Classeur Excel ? ', 'Enregistrez-le en CSV'
wa, wb = d.textlength(a, font=fn), d.textlength(b, font=fn); x0 = (W - (84 + wa + wb)) / 2; y = 492
coche(d, x0 + 27, y + 46); d.text((x0 + 84, y), a, font=fn, fill=TEXTE); d.text((x0 + 84 + wa, y), b, font=fn, fill=(55, 138, 214))
im.save(os.path.join(HERE, 'excel.png'))

im = toile(); d = ImageDraw.Draw(im); titre(d, 'En résumé', 190)
liste(d, ['Un fichier propre, avec un en-tête', 'Enregistré au format CSV', 'Importé dans une collection : un modèle',
          'Complété, ou mis à jour avec un nouveau fichier'], 430, 120, 'coche')
im.save(os.path.join(HERE, 'recap.png'))
print('plan.png excel.png recap.png')
