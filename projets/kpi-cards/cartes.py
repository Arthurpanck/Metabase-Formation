#!/usr/bin/env python3
"""Cartes animées de « Les cartes d'indicateurs » (montage.cartes), calques 1920×1080, style de la série (077, 072, 037) :

  intro_fond.png                 fond bleu + paysage au trait (repris de 077 via what-is-a-metric, bords corrigés)
  intro_titre.png                logo de points, titre, sous-titre
  sch_titre.png                  « Un chiffre, une carte » (titre du schéma)
  sch_cadre.png                  maquette de tableau de bord (fenêtre blanche, barre de titre « Pilotage des ventes »,
                                 zone grise du reste du tableau de bord)
  sch_c1..c4.png                 les quatre cartes d'indicateurs de la ligne du haut, chacune avec sa vraie valeur filmée
                                 (Nombre 1 510 622 €, Tendance ▲ 20,6k +7,4 %, Jauge 3,47 sur plages rouge/orange/vert,
                                 Progression 354 / objectif 400) et, sous la fenêtre, son nom + son usage
  fin_uni.png, fin_fond.png      voile clair et paysage de la carte de fin (repris de 077)
  fin_elements.png, fin_titre.png  disque au logo, vignette = capture réelle du tableau de bord FR, titre, « À suivre »

Couleurs des cartes = couleurs de Metabase 0.65 (jauge #E3595E / #E8B921 / #689735, barre #88BF4D, hausse #84BB4C).
Usage : python3 cartes.py [raw.mkv]  (avec la prise : capture réelle pour la vignette ; sinon fin_capture.png)
"""
import io, json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
W, H = 1920, 1080
BLEU = (79, 156, 226)
MARINE = (16, 58, 104)
TEXTE = (46, 53, 59)            # texte des nombres de Metabase
GRIS = (110, 128, 150)
GRIS_C = (232, 237, 242)
BLANC = (255, 255, 255)
VERT = (132, 187, 76)
ROUGE_J, JAUNE_J, VERT_J = (227, 89, 94), (232, 185, 33), (104, 151, 53)
VERT_B, VERT_BC = (136, 191, 77), (196, 223, 166)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
TX = {"titre": "Les cartes d'indicateurs", "sous_titre": "Nombre, tendance, jauge et progression",
      "schema_titre": "Un chiffre, une carte", "tdb": "Pilotage des ventes",
      "cartes": [{"nom": "Nombre", "usage": "un chiffre clé"}, {"nom": "Tendance", "usage": "une évolution"},
                 {"nom": "Jauge", "usage": "un score"}, {"nom": "Progression", "usage": "un objectif"}],
      "fin_titre": "Merci de votre attention !", "voir_aussi": "Créer un tableau de bord"}
p = os.path.join(HERE, 'cartes_fr.json')
if os.path.exists(p): TX.update(json.load(open(p)))


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom)); return nom


def logo(d, cx, cy, pas=26, r=9, plein=BLANC, pale=(170, 205, 238)):
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                pl = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if pl else pale)


def ombre(im, boite, rayon, flou=18, alpha=60, dy=8):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    noir = Image.new('RGBA', (W, H), (10, 40, 80, 255)); noir.putalpha(o)
    return Image.alpha_composite(im, noir)


def centre(d, x, y, txt, font, fill):
    d.text((x - d.textlength(txt, font=font) / 2, y), txt, font=font, fill=fill)


def arc(d, cx, cy, r, a0, a1, w, fill):
    """arc épais (angles en degrés, 0 = droite, sens horaire comme PIL)"""
    d.arc((cx - r, cy - r, cx + r, cy + r), a0, a1, fill=fill, width=w)


os.makedirs(OUT, exist_ok=True)
import numpy as np
for n in ('intro_fond.png', 'fin_fond.png'):          # bords parasites des fonds de 077 (PIÈGES v58), idempotent
    a = np.asarray(Image.open(os.path.join(OUT, n)).convert('RGB')).copy()
    a[:, 0:2] = a[:, 2:3]; a[:, -2:] = a[:, -3:-2]
    Image.fromarray(a).save(os.path.join(OUT, n))

# ------------------------------------------------------------------ 1. carte de titre
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 250)
centre(d, 960, 370, TX['titre'], F('Lato-Black.ttf', 76), BLANC)
centre(d, 960, 478, TX['sous_titre'], F('Lato-Bold.ttf', 38), (225, 240, 252))
sauver(ti, 'intro_titre.png')

# ------------------------------------------------------------------ 2. schéma : maquette de tableau de bord
st = calque(); d = ImageDraw.Draw(st)
centre(d, 960, 70, TX['schema_titre'], F('Lato-Black.ttf', 62), BLANC)
sauver(st, 'sch_titre.png')

FX0, FX1, FY0, FY1 = 250, 1670, 175, 640          # fenêtre du tableau de bord
cad = ombre(calque(), (FX0, FY0, FX1, FY1), 20, alpha=70)
d = ImageDraw.Draw(cad)
d.rounded_rectangle((FX0, FY0, FX1, FY1), 20, fill=(247, 249, 251))
d.rounded_rectangle((FX0, FY0, FX1, FY0 + 70), 20, fill=BLANC)
d.rectangle((FX0, FY0 + 50, FX1, FY0 + 70), fill=BLANC)
d.line((FX0, FY0 + 70, FX1, FY0 + 70), fill=(225, 230, 236), width=2)
logo(d, FX0 + 48, FY0 + 36, pas=9, r=3, plein=BLEU, pale=(190, 215, 240))
d.text((FX0 + 86, FY0 + 18), TX['tdb'], font=F('Lato-Black.ttf', 30), fill=MARINE)
# reste du tableau de bord (sous la ligne des indicateurs), esquissé en gris
d.rounded_rectangle((FX0 + 30, 470, FX0 + 600, FY1 - 26), 12, fill=BLANC, outline=GRIS_C, width=2)
for i in range(4):
    y = 500 + i * 28
    d.rounded_rectangle((FX0 + 54, y, FX0 + 200, y + 12), 6, fill=GRIS_C)
    d.rounded_rectangle((FX0 + 380, y, FX0 + 380 + (60 + 40 * i), y + 12), 6, fill=(205, 226, 184))
d.rounded_rectangle((FX0 + 624, 470, FX1 - 30, FY1 - 26), 12, fill=BLANC, outline=GRIS_C, width=2)
for i in range(12):
    hb = 18 + i * 6
    x = FX0 + 660 + i * 60
    d.rectangle((x, FY1 - 50 - hb, x + 34, FY1 - 50), fill=(190, 216, 243))
sauver(cad, 'sch_cadre.png')

CW, CY0, CY1, G = 320, 275, 445, 28               # cartes : largeur, haut, bas, écart
XS = [FX0 + 30 + i * (CW + G) for i in range(4)]
fnom = F('Lato-Black.ttf', 34); fus = F('Lato-Bold.ttf', 27); ft = F('Lato-Bold.ttf', 19)
for k, x in enumerate(XS):
    c = ombre(calque(), (x, CY0, x + CW, CY1), 12, flou=10, alpha=45, dy=4)
    d = ImageDraw.Draw(c)
    d.rounded_rectangle((x, CY0, x + CW, CY1), 12, fill=BLANC, outline=GRIS_C, width=2)
    cx = x + CW / 2
    if k == 0:      # Nombre
        centre(d, cx, CY0 + 40, '1 510 622 €', F('Lato-Black.ttf', 50), TEXTE)
        centre(d, cx, CY0 + 112, "Chiffre d'affaires", ft, GRIS)
    elif k == 1:    # Tendance
        fn = F('Lato-Black.ttf', 50); lw = d.textlength('20,6k', font=fn)
        tx = cx - (lw + 36) / 2
        d.polygon([(tx, CY0 + 78), (tx + 26, CY0 + 78), (tx + 13, CY0 + 58)], fill=VERT)
        d.text((tx + 36, CY0 + 40), '20,6k', font=fn, fill=TEXTE)
        centre(d, cx, CY0 + 112, '+7,4 % sur le mois précédent', ft, VERT)
    elif k == 2:    # Jauge (0-5 ; 2,5 / 4)
        gx, gy, r = cx, CY0 + 118, 82
        a0 = 150; tot = 240                              # arc de 150° à 390° (ouverture en bas)
        for (v0, v1, col) in ((0, 2.5, ROUGE_J), (2.5, 4, JAUNE_J), (4, 5, VERT_J)):
            arc(d, gx, gy, r, a0 + tot * v0 / 5 + 1, a0 + tot * v1 / 5 - 1, 20, col)
        ang = math.radians(a0 + tot * 3.47 / 5)
        px, py = gx + (r + 4) * math.cos(ang), gy + (r + 4) * math.sin(ang)
        qx, qy = gx + (r - 22) * math.cos(ang), gy + (r - 22) * math.sin(ang)
        nx, ny = -math.sin(ang) * 9, math.cos(ang) * 9
        d.polygon([(qx, qy), (px + nx, py + ny), (px - nx, py - ny)], fill=TEXTE)
        centre(d, gx, gy - 24, '3,47', F('Lato-Black.ttf', 40), TEXTE)
    else:           # Progression 354 / 400
        bx0, bx1, by = x + 28, x + CW - 28, CY0 + 70
        d.rectangle((bx0, by, bx1, by + 40), fill=VERT_BC)
        d.rectangle((bx0, by, bx0 + (bx1 - bx0) * 354 / 400, by + 40), fill=VERT_B)
        xm = bx0 + (bx1 - bx0) * 354 / 400
        d.polygon([(xm - 8, by - 14), (xm + 8, by - 14), (xm, by - 2)], fill=VERT_B)
        d.text((xm - 22, by - 42), '354', font=ft, fill=TEXTE)
        d.text((bx0, by + 50), '0', font=ft, fill=GRIS)
        lo = 'Objectif 400'; d.text((bx1 - d.textlength(lo, font=ft), by + 50), lo, font=ft, fill=GRIS)
    # nom et usage sous la fenêtre
    nom, us = TX['cartes'][k]['nom'], TX['cartes'][k]['usage']
    lw = d.textlength(nom, font=fnom) + 44
    d.rounded_rectangle((cx - lw / 2, 680, cx + lw / 2, 740), 30, fill=BLANC)
    centre(d, cx, 689, nom, fnom, MARINE)
    centre(d, cx, 756, us, fus, (232, 243, 253))
    d.line((cx, 650, cx, 676), fill=BLANC, width=4)
    sauver(c, f'sch_c{k + 1}.png')

# ------------------------------------------------------------------ 3. carte de fin (disposition de 077)
cap_path = os.path.join(HERE, 'fin_capture.png')
T_CAPTURE = 63.0   # tableau de bord « Pilotage des ventes » complet
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in anc if t >= T_CAPTURE)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(reel + t0), '-i', sys.argv[1], '-frames:v', '1', '-f', 'image2pipe',
                          '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    Image.open(io.BytesIO(raw)).convert('RGB').save(cap_path)
cap = Image.open(cap_path).convert('RGB')
fond = Image.open(os.path.join(OUT, 'fin_fond.png')).convert('RGBA')
el = calque()
el = ombre(el, (268, 376, 594, 704), 163, flou=14, alpha=40, dy=6)
x0, y0, x1, y1, R = 997, 358, 1624, 705, 14
el = ombre(el, (x0, y0, x1, y1), R, flou=16, alpha=55)
d = ImageDraw.Draw(el)
d.ellipse((268, 376, 594, 704), fill=BLANC)
logo(d, 431, 539, plein=(80, 158, 227), pale=(190, 215, 240))
ww, hh = x1 - x0, y1 - y0
sw, sh = cap.size
k = max(ww / sw, hh / sh)
v = cap.resize((round(sw * k), round(sh * k)), Image.LANCZOS)
ox = (v.size[0] - ww) // 2
v = v.crop((ox, 0, ox + ww, hh))
msk = Image.new('L', (ww, hh), 0); ImageDraw.Draw(msk).rounded_rectangle((0, 0, ww - 1, hh - 1), R, fill=255)
el.paste(v, (x0, y0), msk)
d.rounded_rectangle((x0, y0, x1, y1), R, outline=(205, 220, 235), width=2)
# « Voir aussi » : pastille bleue sous la vignette
fv, fv2 = F('Lato-Bold.ttf', 28), F('Lato-Black.ttf', 30)
t1, t2 = 'À suivre : ', TX['voir_aussi']      # même mot que la voix (QA)
lw = d.textlength(t1, font=fv) + d.textlength(t2, font=fv2)
cx = (x0 + x1) / 2
d.rounded_rectangle((cx - lw / 2 - 26, 740, cx + lw / 2 + 26, 800), 30, fill=BLEU)
d.text((cx - lw / 2, 753), t1, font=fv, fill=(225, 240, 252))
d.text((cx - lw / 2 + d.textlength(t1, font=fv), 751), t2, font=fv2, fill=BLANC)
sauver(el, 'fin_elements.png')
tt = calque(); d = ImageDraw.Draw(tt)
centre(d, 1310, 240, TX['fin_titre'], F('Lato-Black.ttf', 56), MARINE)
sauver(tt, 'fin_titre.png')

# ------------------------------------------------------------------ planche de contrôle
bg = Image.open(os.path.join(OUT, 'intro_fond.png')).convert('RGBA')
def pile(base, noms):
    im = base.copy()
    for n in noms: im.alpha_composite(Image.open(os.path.join(OUT, n)).convert('RGBA'))
    return im.convert('RGB').resize((960, 540))
ctrl = Image.new('RGB', (1920, 1080))
ctrl.paste(pile(bg, ['intro_titre.png']), (0, 0))
ctrl.paste(pile(bg, ['sch_titre.png', 'sch_cadre.png', 'sch_c1.png', 'sch_c2.png']), (960, 0))
ctrl.paste(pile(bg, ['sch_titre.png', 'sch_cadre.png', 'sch_c1.png', 'sch_c2.png', 'sch_c3.png', 'sch_c4.png']), (0, 540))
ctrl.paste(pile(fond, ['fin_elements.png', 'fin_titre.png']), (960, 540))
ctrl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
