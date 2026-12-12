#!/usr/bin/env python3
"""Cartes des correctifs de l'Avancé 02 « Éditeur SQL de Metabase » (session D, décembre 2026).

  cartes/perm_1.png   « Qui a le droit d'écrire du SQL ? » : chemin Autorisations › Données, capture RÉELLE du menu
                      « Créer des requêtes » (Metabase 0.65.9.4, édition libre, dpr 2), les deux niveaux utiles.
  cartes/perm_2.png   même carte + encadré du piège « Bloqué » (Pro et Enterprise).
  cartes/suite.png    carte « À suivre » de la vidéo livrée (image réelle à 64,0 s, logo déjà corrigé par l'audit A5)
                      dont le cartouche « Paramètres et filtres SQL » est remplacé par « Les briques du SQL ».

Fond : cartes/fin_fond.png du projet (même paysage clair que la carte « À suivre »), pour que la carte s'enchaîne.
Usage : python3 cartes.py <capture_menu_dpr2.png> <image_carte_suite.png>
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.abspath(os.path.join(HERE, '../../..'))
POL = os.path.join(RAC, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080
BLEU = (80, 158, 227); MARINE = (16, 58, 104); BLANC = (255, 255, 255)
VERT = (88, 159, 60); ORANGE = (214, 112, 30); GRIS = (90, 110, 130)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)


def ombre(im, boite, rayon, flou=16, alpha=60, dy=8):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    noir = Image.new('RGBA', (W, H), (10, 40, 80, 255)); noir.putalpha(o)
    return Image.alpha_composite(im, noir)


def lignes(d, texte, police, largeur):
    """coupe un texte en lignes de largeur max (mots entiers)"""
    out, cur = [], ''
    for m in texte.split(' '):          # espaces insécables gardées : un libellé « … » n'est jamais coupé
        t = (cur + ' ' + m).strip()
        if d.textlength(t, font=police) <= largeur: cur = t
        else: out.append(cur); cur = m
    return out + [cur]


def carte_permissions(capture):
    fond = Image.open(os.path.join(HERE, '../cartes/fin_fond.png')).convert('RGBA')
    im = fond.copy(); d = ImageDraw.Draw(im)
    # titre
    ft = F('Lato-Black.ttf', 56)
    titre = "Qui a le droit d'écrire du SQL ?"
    d.text((W / 2 - d.textlength(titre, font=ft) / 2, 70), titre, font=ft, fill=MARINE)
    # chemin dans l'administration (libellés réels)
    fc = F('Lato-Bold.ttf', 34)
    x, y = 110, 200
    for k, (txt, actif) in enumerate([('Admin', False), ('Autorisations', True), ('Données', True), ('Créer des requêtes', True)]):
        tw = d.textlength(txt, font=fc)
        b = (x, y, x + tw + 44, y + 58)
        d.rounded_rectangle(b, 29, fill=BLANC if not actif else (226, 238, 250), outline=(196, 214, 232), width=2)
        d.text((x + 22, y + 9), txt, font=fc, fill=MARINE)
        x = b[2] + 14
        if k < 3:
            d.text((x, y + 6), '›', font=F('Lato-Bold.ttf', 40), fill=GRIS); x += 34
    # capture réelle : tableau « Autorisations pour Sample Database » + menu ouvert (CSS 332..790 x 236..575 à dpr 2)
    cap = Image.open(capture).convert('RGB')
    cr = cap.crop((624, 450, 1600, 1150))            # 976 x 700 (marge blanche à gauche)
    k = 870 / cr.width
    cr = cr.resize((870, round(cr.height * k)), Image.LANCZOS)
    X0, Y0 = 110, 318
    box = (X0, Y0, X0 + cr.width, Y0 + cr.height)
    im = ombre(im, box, 18, alpha=55)
    m = Image.new('L', cr.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, cr.width - 1, cr.height - 1), 18, fill=255)
    im.paste(cr, (X0, Y0), m)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(box, 18, outline=(196, 214, 232), width=2)
    # colonne de droite : deux niveaux
    xr, wr = 1020, 790
    fb = F('Lato-Bold.ttf', 34); fr = F('Lato-Regular.ttf', 32)
    blocs = [(VERT, '✓', '« Constructeur de requêtes et natif »', 'éditeur graphique et SQL', 318),
             (ORANGE, '!', '« Constructeur de requêtes uniquement »', 'éditeur graphique, sans SQL', 498)]
    for coul, sym, l1, l2, yb in blocs:
        b = (xr, yb, xr + wr, yb + 150)
        im = ombre(im, b, 18, alpha=40); d = ImageDraw.Draw(im)
        d.rounded_rectangle(b, 18, fill=BLANC)
        d.rounded_rectangle((xr, yb, xr + 12, yb + 150), 6, fill=coul)
        d.ellipse((xr + 34, yb + 30, xr + 84, yb + 80), fill=coul)
        fs = F('DejaVuSans-Bold.ttf', 30) if os.path.exists(os.path.join(POL, 'DejaVuSans-Bold.ttf')) else fb
        if sym == '✓':
            d.line((xr + 46, yb + 56, xr + 56, yb + 66, xr + 73, yb + 44), fill=BLANC, width=6)
        else:
            d.rounded_rectangle((xr + 56, yb + 40, xr + 62, yb + 62), 3, fill=BLANC); d.ellipse((xr + 55, yb + 66, xr + 63, yb + 74), fill=BLANC)
        ll = lignes(d, l1, fb, wr - 130)
        for i, t in enumerate(ll):
            d.text((xr + 106, yb + 22 + i * 44), t, font=fb, fill=MARINE)
        d.text((xr + 106, yb + 22 + len(ll) * 44 + 4), l2, font=fr, fill=GRIS)
    base = im.copy()
    # piège (2e temps)
    yb, hb = 690, 268
    b = (xr, yb, xr + wr, yb + hb)
    im = ombre(im, b, 18, alpha=50); d = ImageDraw.Draw(im)
    d.rounded_rectangle(b, 18, fill=(255, 244, 232), outline=ORANGE, width=3)
    fpt = F('Lato-Black.ttf', 38)
    d.text((xr + 34, yb + 24), 'Piège', font=fpt, fill=ORANGE)
    tw = d.textlength('Piège', font=fpt)
    fpp = F('Lato-Bold.ttf', 30)
    pastille = 'Pro et Enterprise'
    pw = d.textlength(pastille, font=fpp)
    d.rounded_rectangle((xr + 34 + tw + 22, yb + 26, xr + 34 + tw + 22 + pw + 32, yb + 70), 22, fill=ORANGE)
    d.text((xr + 34 + tw + 38, yb + 31), pastille, font=fpp, fill=BLANC)
    txt = "Une seule table sur « Bloqué » dans « Voir les données », et le groupe ne voit plus aucune question SQL de cette base."
    for i, t in enumerate(lignes(d, txt, F('Lato-Bold.ttf', 34), wr - 70)):
        d.text((xr + 34, yb + 96 + i * 46), t, font=F('Lato-Bold.ttf', 34), fill=MARINE)
    base.convert('RGB').save(os.path.join(OUT, 'perm_1.png'))
    im.convert('RGB').save(os.path.join(OUT, 'perm_2.png'))


def carte_suite(image):
    im = Image.open(image).convert('RGB')
    fond = Image.open(os.path.join(HERE, '../cartes/fin_fond.png')).convert('RGB')
    zone = (900, 728, 1730, 822)                     # ancien cartouche « À suivre : Paramètres et filtres SQL »
    im.paste(fond.crop(zone), zone[:2])
    su = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ds = ImageDraw.Draw(su)
    fs = F('Lato-Bold.ttf', 32)
    txt = 'À suivre : Les briques du SQL'
    tw = ds.textlength(txt, font=fs)
    bx = (1310 - tw / 2 - 64, 742, 1310 + tw / 2 + 30, 802)
    su = ombre(su, bx, 30, flou=12, alpha=45, dy=5); ds = ImageDraw.Draw(su)
    ds.rounded_rectangle(bx, 30, fill=BLEU)
    px, py = bx[0] + 30, (bx[1] + bx[3]) / 2
    ds.polygon([(px - 8, py - 12), (px - 8, py + 12), (px + 12, py)], fill=BLANC)
    ds.text((bx[0] + 52, bx[1] + 12), txt, font=fs, fill=BLANC)
    out = Image.alpha_composite(im.convert('RGBA'), su)
    out.convert('RGB').save(os.path.join(OUT, 'suite.png'))


if __name__ == '__main__':
    carte_permissions(sys.argv[1])
    carte_suite(sys.argv[2])
    print('cartes ->', OUT)
