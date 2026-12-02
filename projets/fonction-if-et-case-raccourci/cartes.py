#!/usr/bin/env python3
"""Cartes de la refonte « Fonction if et case » (1920x1080 opaques), même style que les cartes des autres refontes
(fond #FAFAFB, Lato, pastille bleue, coche verte ; projets/importer-un-csv-debutant/cartes.py).
  plan.png, s1.png, s2.png, s3.png, comparaison.png (if et case côte à côte), raccourci.png (if imbriqués / un seul if, audit A3), recap.png
Usage : python3 cartes.py"""
import os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
POL = os.path.join(HERE, '../../outils/montage/polices')
W, H = 1920, 1080
FOND, TEXTE, BLEU, VERT, GRIS = (250, 250, 251), (49, 59, 65), (52, 137, 216), (128, 185, 69), (120, 130, 138)
CODE_FOND, ROUGE, VERT_CODE, BLEU_CODE = (243, 246, 249), (214, 76, 76), (80, 135, 60), (80, 150, 220)
f = lambda n, t: ImageFont.truetype(os.path.join(POL, n), t)
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
def toile(): return Image.new('RGB', (W, H), FOND)
def pastille(d, x, y, r, n):
    d.ellipse((x - r, y - r, x + r, y + r), fill=BLEU)
    fn = f('Lato-Bold.ttf', int(r * 1.25)); w = d.textlength(n, font=fn)
    d.text((x - w / 2, y - r * 0.80), n, font=fn, fill=(255, 255, 255))
def coche(d, x, y, r=30):
    d.ellipse((x - r, y - r, x + r, y + r), fill=VERT)
    d.line([(x - r * 0.45, y + r * 0.02), (x - r * 0.1, y + r * 0.38), (x + r * 0.5, y - r * 0.35)], fill=(255, 255, 255), width=5, joint='curve')
def titre(d, t, y):
    ft = f('Lato-Black.ttf', 92); d.text(((W - d.textlength(t, font=ft)) / 2, y), t, font=ft, fill=TEXTE)
    d.rounded_rectangle((W / 2 - 60, y + 128, W / 2 + 60, y + 136), 4, fill=BLEU)
def liste(d, items, y0, pas, marque):
    fn = f('Lato-Regular.ttf', 62); larg = max(d.textlength(t, font=fn) for t in items) + 100; x0 = (W - larg) / 2
    for i, t in enumerate(items):
        y = y0 + i * pas
        if marque == 'num': pastille(d, x0 + 34, y + 36, 38, str(i + 1))
        else: coche(d, x0 + 34, y + 38)
        d.text((x0 + 100, y), t, font=fn, fill=TEXTE)
def section(n, texte):
    im = toile(); d = ImageDraw.Draw(im); g = f('Lato-Bold.ttf', 84); w = d.textlength(texte, font=g); r = 66
    x0 = (W - (2 * r + 34 + w)) / 2; pastille(d, x0 + r, 540, r, n); d.text((x0 + 2 * r + 34, 488), texte, font=g, fill=TEXTE)
    return im
def code(d, x, y, morceaux, taille=46):
    fn = f(MONO, taille) if False else ImageFont.truetype(MONO, taille)
    for txt, col in morceaux:
        d.text((x, y), txt, font=fn, fill=col); x += d.textlength(txt, font=fn)
    return x

im = toile(); d = ImageDraw.Draw(im); titre(d, 'Au programme', 190)
liste(d, ['Une condition avec if', 'if ou case : la même fonction', 'Plusieurs conditions'], 450, 130, 'num')
im.save(os.path.join(OUT, 'plan.png'))
section('1', 'Une condition avec if').save(os.path.join(OUT, 's1.png'))
section('2', 'if ou case ?').save(os.path.join(OUT, 's2.png'))
section('3', 'Plusieurs conditions').save(os.path.join(OUT, 's3.png'))

# comparaison : les deux formules alignées, seul le nom de la fonction change
im = toile(); d = ImageDraw.Draw(im); titre(d, 'La même fonction', 150)
reste = [('(', TEXTE), ('[Discount]', BLEU_CODE), (' > ', TEXTE), ('0', ROUGE), (', ', TEXTE), ('"Remise disponible"', VERT_CODE),
         (', ', TEXTE), ('"Aucune remise"', VERT_CODE), (')', TEXTE)]
fn = ImageFont.truetype(MONO, 46); lw = d.textlength('case' + ''.join(t for t, _ in reste), font=fn)
x0 = (W - lw) / 2
for y, nom in [(420, 'if'), (560, 'case')]:
    d.rounded_rectangle((x0 - 40, y - 28, x0 + lw + 40, y + 84), 18, fill=CODE_FOND)
    xf = x0 + d.textlength('case', font=fn) - d.textlength(nom, font=fn)   # parenthèses alignées
    d.rounded_rectangle((xf - 10, y - 6, xf + d.textlength(nom, font=fn) + 10, y + 62), 10, fill=(222, 236, 250))
    code(d, xf, y, [(nom, BLEU)] + reste)
fs = f('Lato-Regular.ttf', 54)
for i, t in enumerate(['Même syntaxe, même résultat.', 'if est simplement plus court à écrire.']):
    d.text(((W - d.textlength(t, font=fs)) / 2, 760 + i * 82), t, font=fs, fill=TEXTE)
im.save(os.path.join(OUT, 'comparaison.png'))

# audit A3 : le raccourci — la même règle avec des if imbriqués, puis avec un seul if (conditions à la suite)
im = toile(); d = ImageDraw.Draw(im); titre(d, 'Le raccourci', 130)
fn = ImageFont.truetype(MONO, 40); fl = f('Lato-Bold.ttf', 46); fs = f('Lato-Regular.ttf', 52)
imb = [('if', BLEU), ('(', TEXTE), ('[Total]', BLEU_CODE), (' >= ', TEXTE), ('100', ROUGE), (', ', TEXTE), ('"Grande"', VERT_CODE), (', ', TEXTE),
       ('if', BLEU), ('(', TEXTE), ('[Total]', BLEU_CODE), (' >= ', TEXTE), ('50', ROUGE), (', ', TEXTE), ('"Moyenne"', VERT_CODE), (', ', TEXTE),
       ('"Petite"', VERT_CODE), ('))', TEXTE)]
un = [('if', BLEU), ('(', TEXTE), ('[Total]', BLEU_CODE), (' >= ', TEXTE), ('100', ROUGE), (', ', TEXTE), ('"Grande"', VERT_CODE), (', ', TEXTE),
      ('[Total]', BLEU_CODE), (' >= ', TEXTE), ('50', ROUGE), (', ', TEXTE), ('"Moyenne"', VERT_CODE), (', ', TEXTE), ('"Petite"', VERT_CODE), (')', TEXTE)]
lw = d.textlength(''.join(t for t, _ in imb), font=fn); x0 = (W - lw) / 2
for y, lib, morceaux, fond in [(360, 'Avec des if imbriqués (comme SI dans Excel)', imb, CODE_FOND), (610, 'Avec un seul if : les conditions à la suite', un, (222, 236, 250))]:
    d.text((x0 - 30, y), lib, font=fl, fill=GRIS if fond == CODE_FOND else BLEU)
    d.rounded_rectangle((x0 - 40, y + 76, x0 + lw + 40, y + 176), 18, fill=fond)
    xx = x0
    for txt, col in morceaux:
        if fond == CODE_FOND and txt == 'if' and xx > x0:      # le if imbriqué, souligné
            d.rounded_rectangle((xx - 6, y + 100, xx + d.textlength(txt, font=fn) + 6, y + 152), 8, fill=(250, 226, 226))
        d.text((xx, y + 102), txt, font=fn, fill=col); xx += d.textlength(txt, font=fn)
t = 'Même résultat, une seule fonction, moins de parenthèses.'
d.text(((W - d.textlength(t, font=fs)) / 2, 870), t, font=fs, fill=TEXTE)
im.save(os.path.join(OUT, 'raccourci.png'))

im = toile(); d = ImageDraw.Draw(im); titre(d, 'En résumé', 150)
fn2 = ImageFont.truetype(MONO, 44)
lw = d.textlength('if(condition, valeur, condition, valeur, défaut)', font=fn2); x0 = (W - lw) / 2
d.rounded_rectangle((x0 - 40, 372, x0 + lw + 40, 476), 18, fill=CODE_FOND)
code(d, x0, 398, [('if', BLEU), ('(', TEXTE), ('condition', TEXTE), (', ', TEXTE), ('valeur', VERT_CODE), (', ', TEXTE),
                  ('condition', TEXTE), (', ', TEXTE), ('valeur', VERT_CODE), (', ', TEXTE), ('défaut', GRIS), (')', TEXTE)], 44)
liste(d, ['Les conditions sont lues dans l\'ordre', 'La première vraie l\'emporte', 'La dernière valeur (facultative) : par défaut',
          'case s\'écrit exactement pareil'], 560, 105, 'coche')
im.save(os.path.join(OUT, 'recap.png'))
print('cartes :', sorted(os.listdir(OUT)))
