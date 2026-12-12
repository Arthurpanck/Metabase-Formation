#!/usr/bin/env python3
"""Carte de renvoi « Métadonnées d'un modèle » des correctifs de l'Avancé 04 (ex-03) « Requêtes SQL dans Metabase »
(session D, décembre 2026). Posée entre le bonus {{#…}} et le résumé.

  cartes/modele_1.png   « Rendre une question SQL explorable » : 1. « Transformer en modèle » (menu ⋯ de la question,
                        capture RÉELLE), 2. typer ses colonnes (onglet « Colonnes » des métadonnées du modèle : « Nom
                        d'affichage », « Description », « Type de colonne », capture RÉELLE), Metabase 0.65.9.4, dpr 2.
  cartes/modele_2.png   même carte + cartouche « Intermédiaire : Métadonnées d'un modèle Metabase … ».

Fond : image réelle de la vidéo (fond de la diapositive « En résumé », 394,75 s, sans texte) : même style que les
diapositives animées de la vidéo (titre centré, trait bleu, cartes blanches arrondies).
Usage : python3 cartes.py <capture_menu.png> <capture_metadonnees.png>
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.abspath(os.path.join(HERE, '../../..'))
POL = os.path.join(RAC, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
W, H = 1920, 1080
ENCRE = (31, 41, 51); GRIS = (96, 108, 120); BLEU = (75, 152, 222); BLANC = (255, 255, 255)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)


def ombre(im, boite, rayon, flou=18, alpha=40, dy=8):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    n = Image.new('RGBA', (W, H), (20, 50, 90, 255)); n.putalpha(o)
    return Image.alpha_composite(im, n)


def coller(im, cap, box, cible_l, x, y):
    cr = cap.crop(box)
    k = cible_l / cr.width
    cr = cr.resize((cible_l, round(cr.height * k)), Image.LANCZOS)
    m = Image.new('L', cr.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, cr.width - 1, cr.height - 1), 14, fill=255)
    im.paste(cr, (x, y), m)
    ImageDraw.Draw(im).rounded_rectangle((x, y, x + cr.width, y + cr.height), 14, outline=(214, 224, 234), width=2)
    return cr.size


def main(menu, meta):
    im = Image.open(os.path.join(OUT, 'fond_resume.png')).convert('RGBA')
    d = ImageDraw.Draw(im)
    ft = F('Lato-Black.ttf', 58)
    titre = 'Rendre une question SQL explorable'
    d.text((W / 2 - d.textlength(titre, font=ft) / 2, 48), titre, font=ft, fill=ENCRE)
    d.rounded_rectangle((W / 2 - 42, 128, W / 2 + 42, 134), 3, fill=BLEU)
    fe = F('Lato-Black.ttf', 40); fs = F('Lato-Bold.ttf', 31)
    cartes = [((90, 175, 790, 905), '1', 'Transformer en modèle', 'menu ··· de la question'),
              ((840, 175, 1830, 905), '2', 'Typer ses colonnes', 'onglet « Colonnes » › « Type de colonne »')]
    for (x0, y0, x1, y1), n, t, s in cartes:
        im = ombre(im, (x0, y0, x1, y1), 22)
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((x0, y0, x1, y1), 22, fill=(250, 251, 253))
        d.ellipse((x0 + 34, y0 + 32, x0 + 94, y0 + 92), fill=BLEU)
        d.text((x0 + 64 - d.textlength(n, font=fe) / 2, y0 + 37), n, font=fe, fill=BLANC)
        d.text((x0 + 118, y0 + 30), t, font=fe, fill=ENCRE)
        d.text((x0 + 118, y0 + 84), s, font=fs, fill=GRIS)
    # 1 : menu réel, quatre premières entrées (texte à ≥ 30 px : échelle 1,3 de la capture dpr 2)
    cm = Image.open(menu).convert('RGB')
    K1 = 1.3
    coller(im, cm, (2380, 205, 2870, 555), round(490 * K1), 122, 330)
    d = ImageDraw.Draw(im)
    yy = 330 + (422 - 205) * K1                      # ligne « Transformer en modèle » (y ≈ 422 px source)
    d.rounded_rectangle((128, yy - 38, 122 + 490 * K1 - 6, yy + 38), 12, outline=BLEU, width=4)
    # 2 : métadonnées réelles en trois blocs (Nom d'affichage, Description, Type de colonne), échelle 1,12
    cmd = Image.open(meta).convert('RGB')
    K2 = 1.12; y = 320
    for (y0, y1) in [(128, 272), (283, 412), (672, 812)]:
        h = coller(im, cmd, (2120, y0, 2845, y1), round(725 * K2), 929, y)[1]
        if y0 == 672:
            ImageDraw.Draw(im).rounded_rectangle((921, y - 8, 929 + 725 * K2 + 8, y + h + 8), 14, outline=BLEU, width=4)
        y += h + 22
    d = ImageDraw.Draw(im)
    im.convert('RGB').save(os.path.join(OUT, 'modele_1.png'))
    # cartouche vers la vidéo Intermédiaire
    fb = F('Lato-Bold.ttf', 34)
    txt = "Intermédiaire : « Métadonnées d’un modèle Metabase : noms, descriptions et types »"
    tw = d.textlength(txt, font=fb)
    bx = (W / 2 - tw / 2 - 64, 950, W / 2 + tw / 2 + 32, 1018)
    im = ombre(im, bx, 34, flou=12, alpha=45, dy=5); d = ImageDraw.Draw(im)
    d.rounded_rectangle(bx, 34, fill=BLEU)
    px, py = bx[0] + 32, (bx[1] + bx[3]) / 2
    d.polygon([(px - 9, py - 13), (px - 9, py + 13), (px + 13, py)], fill=BLANC)
    d.text((bx[0] + 56, bx[1] + 13), txt, font=fb, fill=BLANC)
    im.convert('RGB').save(os.path.join(OUT, 'modele_2.png'))
    print('cartes ->', OUT)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
