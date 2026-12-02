#!/usr/bin/env python3
"""Carte de titre animée de « Metabase en 3 minutes » (montage.cartes), calques 1920×1080, style de la série (kpi-cards, 077) :

  intro_fond.png      fond bleu + paysage au trait (repris de kpi-cards, bords déjà corrigés)
  intro_titre.png     logo de points, « Metabase en 3 minutes », sous-titre
  etape_1..4.png      les quatre étapes de la visite, chacune apparaît sur le mot de la voix (« une question »,
                      « un graphique », « un tableau de bord », « on le partage ») ; flèche vers l'étape suivante
Pas de carte de fin : l'intégration ajoute partout « Merci d'avoir regardé ! ».
Usage : python3 cartes.py
"""
import json, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
W, H = 1920, 1080
BLEU = (79, 156, 226)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
PALE = (225, 240, 252)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
TX = {"titre": "Metabase en 3 minutes", "sous_titre": "Des données brutes au tableau de bord partagé",
      "etapes": ["Une question", "Un graphique", "Un tableau de bord", "Le partage"]}


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def logo(d, cx, cy, pas=26, r=9, plein=BLANC, pale=(170, 205, 238)):
    """vrai logo Metabase (outils/montage/composer.py > LOGO_METABASE) : x = point plein, o = point pâle"""
    motif = ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if ch == 'x' else pale)


def ombre(im, boite, rayon, flou=14, alpha=55, dy=6):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    noir = Image.new('RGBA', (W, H), (10, 40, 80, 255)); noir.putalpha(o)
    return Image.alpha_composite(im, noir)


def centre(d, x, y, txt, font, fill):
    d.text((x - d.textlength(txt, font=font) / 2, y), txt, font=font, fill=fill)


os.makedirs(OUT, exist_ok=True)
# ------------------------------------------------------------------ titre (plus haut que kpi-cards : les étapes vont dessous)
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 190)
centre(d, 960, 300, TX['titre'], F('Lato-Black.ttf', 84), BLANC)
centre(d, 960, 412, TX['sous_titre'], F('Lato-Bold.ttf', 40), PALE)
ti.save(os.path.join(OUT, 'intro_titre.png'))

# ------------------------------------------------------------------ quatre étapes : pastilles blanches numérotées
fe, fn = F('Lato-Black.ttf', 34), F('Lato-Black.ttf', 30)
G, Y0, HB = 70, 545, 84                         # écart (place de la flèche), haut, hauteur
larg = [d.textlength(t, font=fe) + 130 for t in TX['etapes']]
x = (W - (sum(larg) + G * 3)) / 2
for k, (t, lw) in enumerate(zip(TX['etapes'], larg)):
    c = ombre(calque(), (x, Y0, x + lw, Y0 + HB), HB / 2)
    d = ImageDraw.Draw(c)
    d.rounded_rectangle((x, Y0, x + lw, Y0 + HB), HB / 2, fill=BLANC)
    cx, cy, r = x + 44, Y0 + HB / 2, 26
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=BLEU)
    centre(d, cx, cy - 19, str(k + 1), fn, BLANC)
    d.text((x + 86, Y0 + 20), t, font=fe, fill=MARINE)
    if k < 3:   # flèche vers l'étape suivante
        ax0, ax1, ay = x + lw + 14, x + lw + G - 14, Y0 + HB / 2
        d.line((ax0, ay, ax1 - 8, ay), fill=BLANC, width=6)
        d.polygon([(ax1, ay), (ax1 - 16, ay - 12), (ax1 - 16, ay + 12)], fill=BLANC)
    c.save(os.path.join(OUT, f'etape_{k + 1}.png'))
    x += lw + G

# ------------------------------------------------------------------ planche de contrôle
bg = Image.open(os.path.join(OUT, 'intro_fond.png')).convert('RGBA')
for n in ['intro_titre.png'] + [f'etape_{k}.png' for k in range(1, 5)]:
    bg.alpha_composite(Image.open(os.path.join(OUT, n)).convert('RGBA'))
bg.convert('RGB').save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
