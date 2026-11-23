#!/usr/bin/env python3
"""Cartes animées FR de 081 « Metabot » (montage.cartes), calques 1920×1080 dans cartes/ :

  Intro (0 → 14,75 s) : la face cam plein cadre de l'original est remplacée par une carte titre sur le fond bleu de la vidéo
  (#4F9CE2) : visage de Metabot (écran arrondi, yeux, sourire, comme l'icône de l'interface), titre, sous-titre, puis trois
  pastilles blanches qui arrivent avec la voix (« questions en langage naturel », « graphiques », « SQL écrit et corrigé »).
  La fenêtre Metabase apparaît ensuite en fondu (montage.fondu_debut).
  Conclusion (182 → 187,7 s) : face cam de conclusion remplacée par le visage de Metabot et une phrase d'invitation.
  Fin (187,7 → 197,79 s) : carte de fin de l'original recréée (fond bleu très clair #EAF3FA, titre bleu nuit, disque blanc,
  vignette blanche arrondie) : le disque porte le logo de points, la vignette une capture FR de la démo (graphique en barres
  et panneau Metabot) ; « Subscribe » et sa flèche ne sont PAS repris (aucune invitation à s'abonner) : à leur place, un texte
  manuscrit écrit de gauche à droite (cartes_fr.json > fin_texte).

Textes : cartes_fr.json (traducteur voyant). Usage : python3 cartes.py [dossier_captures]
"""
import glob, json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
os.makedirs(OUT, exist_ok=True)
TX = json.load(open(os.path.join(HERE, 'cartes_fr.json')))
ECRAN = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../../travail/metabot/ecran')
W, H = 1920, 1080
FOND = (79, 156, 226)          # fond de la vidéo (#4F9CE2)
FIN_FOND = (234, 243, 250)     # carte de fin de l'original (#EAF3FA)
FIN_TITRE = (12, 63, 110)      # titre de la carte de fin (#0C3F6E)
MANUSCRIT = (70, 152, 230)     # « Subscribe » manuscrit de l'original (#4698E6)
BLEU = (80, 158, 227)          # bleu Metabase (#509EE3)
MARINE = (46, 53, 59)
BLANC = (255, 255, 255)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom)); print('->', nom)


def ombre(im, boite, rayon, flou=18, alpha=60, dy=10, ellipse=False):
    o = Image.new('L', (W, H), 0)
    dd = ImageDraw.Draw(o)
    b = (boite[0], boite[1] + dy, boite[2], boite[3] + dy)
    (dd.ellipse(b, fill=alpha) if ellipse else dd.rounded_rectangle(b, rayon, fill=alpha))
    o = o.filter(ImageFilter.GaussianBlur(flou))
    c = Image.new('RGBA', (W, H), (15, 45, 95, 255)); c.putalpha(o)
    return Image.alpha_composite(im, c)


def logo(d, cx, cy, pas=24, r=8, plein=BLEU, pale=(196, 222, 246)):
    """logo de points Metabase"""
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                p = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if p else pale)


def metabot(im, cx, cy, s=1.0):
    """visage de Metabot (comme l'icône de l'interface) : écran arrondi blanc, yeux, sourire, deux voyants"""
    w, h = 230 * s, 170 * s
    b = (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
    im = ombre(im, b, 34 * s, flou=16, alpha=70)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(b, 34 * s, fill=BLANC)
    d.rounded_rectangle((b[0] + 16 * s, b[1] + 16 * s, b[2] - 16 * s, b[3] - 16 * s), 22 * s, outline=BLEU, width=int(6 * s))
    for ex in (-38, 38):
        x, y = cx + ex * s, cy - 14 * s
        d.ellipse((x - 9 * s, y - 9 * s, x + 9 * s, y + 9 * s), fill=BLEU)
    d.arc((cx - 30 * s, cy - 20 * s, cx + 30 * s, cy + 26 * s), 25, 155, fill=BLEU, width=int(6 * s))
    for vx in (58, 78):
        x, y = cx + vx * s, cy + 50 * s
        d.ellipse((x - 5 * s, y - 5 * s, x + 5 * s, y + 5 * s), fill=BLEU)
    return im


def centre(d, y, txt, font, fill):
    d.text((W / 2 - d.textlength(txt, font=font) / 2, y), txt, font=font, fill=fill)


def icone(d, k, x, y, s=40, c=BLEU):
    """0 : bulle de discussion ; 1 : barres ; 2 : chevrons de code"""
    if k == 0:
        d.rounded_rectangle((x, y, x + s, y + s * 0.75), s * 0.2, fill=c)
        d.polygon([(x + s * 0.2, y + s * 0.7), (x + s * 0.2, y + s), (x + s * 0.5, y + s * 0.72)], fill=c)
        for i in range(3):
            px = x + s * (0.25 + 0.25 * i)
            d.ellipse((px - 3, y + s * 0.37 - 3, px + 3, y + s * 0.37 + 3), fill=BLANC)
    elif k == 1:
        for i, hh in enumerate((0.55, 0.9, 0.7)):
            bx = x + i * s * 0.36
            d.rounded_rectangle((bx, y + s * (1 - hh), bx + s * 0.26, y + s), 4, fill=c)
    else:
        wdt = 7
        d.line((x + s * 0.35, y + s * 0.15, x + s * 0.05, y + s * 0.5, x + s * 0.35, y + s * 0.85), fill=c, width=wdt, joint='curve')
        d.line((x + s * 0.65, y + s * 0.15, x + s * 0.95, y + s * 0.5, x + s * 0.65, y + s * 0.85), fill=c, width=wdt, joint='curve')


# ---------------------------------------------------------------- intro
sauver(Image.new('RGBA', (W, H), FOND + (255,)), 'intro_fond.png')
sauver(metabot(calque(), W / 2, 200, 1.0), 'intro_metabot.png')

im = calque(); d = ImageDraw.Draw(im)
centre(d, 315, TX['titre'], F('Lato-Black.ttf', 120), BLANC)
centre(d, 470, TX['sous_titre'], F('Lato-Regular.ttf', 46), (232, 242, 252))
sauver(im, 'intro_titre.png')

fp = F('Lato-Bold.ttf', 32)
_d = ImageDraw.Draw(calque())
LARGS = [int(96 + _d.textlength(t, font=fp) + 40) for t in TX['points']]   # largeur d'après le texte
HAUT, ECART = 112, 32
x = (W - sum(LARGS) - ECART * (len(LARGS) - 1)) / 2
for i, txt in enumerate(TX['points']):
    b = (x, 640, x + LARGS[i], 640 + HAUT); x += LARGS[i] + ECART
    im = ombre(calque(), b, 24, flou=14, alpha=55)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(b, 24, fill=BLANC)
    icone(d, i, b[0] + 30, b[1] + 36, 40)
    d.text((b[0] + 96, b[1] + HAUT / 2), txt, font=fp, fill=MARINE, anchor='lm')
    sauver(im, f'intro_point_{i}.png')

# ---------------------------------------------------------------- conclusion
im = metabot(calque(), W / 2, 400, 1.2); d = ImageDraw.Draw(im)
centre(d, 590, TX['conclusion'], F('Lato-Black.ttf', 72), BLANC)
sauver(im, 'conclusion.png')

# ---------------------------------------------------------------- carte de fin (réplique de l'original, sans « Subscribe »)
sauver(Image.new('RGBA', (W, H), FIN_FOND + (255,)), 'fin_fond.png')

im = calque(); d = ImageDraw.Draw(im)
ft = F('Lato-Black.ttf', 58)
VIG = (994, 355, 1627, 708)
d.text(((VIG[0] + VIG[2]) / 2, 274), TX['fin_titre'], font=ft, fill=FIN_TITRE, anchor='mm')
sauver(im, 'fin_titre.png')

im = calque()
CX, CY, R = 430, 540, 150
im = ombre(im, (CX - R, CY - R, CX + R, CY + R), 0, flou=20, alpha=35, ellipse=True)
im = ombre(im, VIG, 22, flou=20, alpha=35)
d = ImageDraw.Draw(im)
d.ellipse((CX - R, CY - R, CX + R, CY + R), fill=BLANC)
logo(d, CX, CY + 8, pas=30, r=10)
d.rounded_rectangle(VIG, 22, fill=BLANC)
cap = sorted(glob.glob(os.path.join(ECRAN, '*q1_reponse.png')))
if cap:
    c = Image.open(cap[-1]).convert('RGB')
    bw, bh = VIG[2] - VIG[0] - 20, VIG[3] - VIG[1] - 20
    cw, ch = c.size
    nh = int(cw * bh / bw); c = c.crop((0, 0, cw, min(ch, nh))).resize((bw, bh), Image.LANCZOS)
    m = Image.new('L', c.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, bw - 1, bh - 1), 14, fill=255)
    im.paste(c, (VIG[0] + 10, VIG[1] + 10), m)
sauver(im, 'fin_elements.png')

im = calque(); d = ImageDraw.Draw(im)
d.text((CX, CY + R + 80), TX['fin_texte'], font=F('Caveat-SemiBold.ttf', 84), fill=MANUSCRIT, anchor='mm')
sauver(im, 'fin_manuscrit.png')
