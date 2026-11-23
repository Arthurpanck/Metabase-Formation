#!/usr/bin/env python3
"""Cartes animées de « Les métriques dans Metabase » (montage.cartes), calques 1920×1080, style de la série (077) :

  intro_fond.png                fond bleu de la démo + paysage au trait (repris de 077, fichier fixe)
  intro_titre.png               logo de points, titre, sous-titre
  sch_entete.png                « Le chiffre d'affaires ? » (question du schéma)
  sch_cartes.png                trois collègues (pastille, prénom) dans des cartes blanches
  sch_f1..3.png                 formule de chacun (pastille verte de l'étape « Résumer »)
  sch_n1..3.png                 résultat de chacun (trois montants différents, en rouge)
  sch_diff.png                  signes ≠ entre les cartes
  sch_metrique.png              la métrique « Chiffre d'affaires = Somme de Total » en haut
  sch_fleches.png               flèches de la métrique vers chaque carte (révélées de haut en bas)
  sch_uni.png                   même pastille et même montant (vert, coche) pour les trois
  fin_uni.png, fin_fond.png     voile clair et paysage de la carte de fin (repris de 077, fichiers fixes)
  fin_elements.png, fin_titre.png  disque au logo, vignette = capture réelle de l'écran FR, « Merci de votre attention ! »

Montants : base d'exemple 0.65.6.3, table Orders (Somme de Total 1 510 621,68 ; Somme de Subtotal 1 448 188,17 ;
Somme de (Total − Tax) 1 438 233,34, Tax jamais vide), arrondis à l'euro près comme sur un tableau de bord.
Usage : python3 cartes.py [raw.mkv]  (avec la prise : capture réelle pour la vignette ; sinon fin_capture.png)
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
POL = os.path.join(RAC, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
W, H = 1920, 1080
BLEU = (79, 156, 226)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
VERT = (136, 191, 77)          # pastilles de l'étape « Résumer » / « Formule » de Metabase
VERT_F = (80, 140, 40)
ROUGE = (227, 89, 80)
GRIS = (110, 128, 150)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
TX = json.load(open(os.path.join(HERE, 'cartes_fr.json')))


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom)); return nom


def logo(d, cx, cy, pas=26, r=9, plein=BLANC, pale=(170, 205, 238)):
    """logo de points Metabase (même motif que 077)"""
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                p = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if p else pale)


def ombre(im, boite, rayon, flou=18, alpha=60, dy=8):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    noir = Image.new('RGBA', (W, H), (10, 40, 80, 255)); noir.putalpha(o)
    return Image.alpha_composite(im, noir)


def centre(d, x, y, txt, font, fill):
    d.text((x - d.textlength(txt, font=font) / 2, y), txt, font=font, fill=fill)


def icone_metrique(d, x, y, s, fill, w=4):
    """icône « métrique » de Metabase : équerre (triangle rectangle) avec une petite graduation"""
    d.line((x, y + s, x + s, y + s, x + s, y, x, y + s), fill=fill, width=w, joint='curve')
    d.line((x + s * 0.62, y + s, x + s * 0.62, y + s * 0.78), fill=fill, width=max(2, w - 1))


def pastille(d, cx, cy, txt, font, fond=VERT, texte=BLANC, icone=False, h=58):
    lw = d.textlength(txt, font=font) + (44 if icone else 0)
    x0, x1 = cx - lw / 2 - 22, cx + lw / 2 + 22
    d.rounded_rectangle((x0, cy - h / 2, x1, cy + h / 2), 10, fill=fond)
    tx = x0 + 22
    if icone:
        icone_metrique(d, tx, cy - 14, 28, texte, 4); tx += 44
    d.text((tx, cy - font.size * 0.62), txt, font=font, fill=texte)


def coche(d, cx, cy, r=20, fond=VERT):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=fond)
    d.line((cx - r * 0.45, cy + r * 0.02, cx - r * 0.1, cy + r * 0.38, cx + r * 0.5, cy - r * 0.35), fill=BLANC, width=5, joint='curve')


os.makedirs(OUT, exist_ok=True)
# fonds repris de 077 : colonnes 0-1 et 1918-1919 parasites (quasi noires dans fin_fond, claires dans intro_fond ;
# QA de share-a-public-link) -> recopiées depuis les colonnes voisines (idempotent)
import numpy as np
for n in ('intro_fond.png', 'fin_fond.png'):
    a = np.asarray(Image.open(os.path.join(OUT, n)).convert('RGB')).copy()
    a[:, 0:2] = a[:, 2:3]; a[:, -2:] = a[:, -3:-2]
    Image.fromarray(a).save(os.path.join(OUT, n))

# ------------------------------------------------------------------ 1. carte de titre
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 250)
ft = F('Lato-Black.ttf', 76)
centre(d, 960, 370, TX['titre'], ft, BLANC)
fs = F('Lato-Bold.ttf', 38)
centre(d, 960, 478, TX['sous_titre'], fs, (225, 240, 252))
sauver(ti, 'intro_titre.png')

# ------------------------------------------------------------------ 2. schéma
XS = [480, 960, 1440]                       # centres des trois cartes
CW, CY0, CY1 = 380, 360, 700                # largeur, haut, bas des cartes
AV_Y, NOM_Y, F_Y, N_Y = 430, 488, 572, 640  # avatar, prénom, formule, montant
COUL = [(169, 137, 197), (241, 177, 76), (80, 189, 186)]

en = calque(); d = ImageDraw.Draw(en)
centre(d, 960, 175, TX['question'], F('Lato-Black.ttf', 64), BLANC)
sauver(en, 'sch_entete.png')

ca = calque()
for x in XS:
    ca = ombre(ca, (x - CW / 2, CY0, x + CW / 2, CY1), 22)
d = ImageDraw.Draw(ca)
fa, fn = F('Lato-Black.ttf', 40), F('Lato-Bold.ttf', 36)
for x, (nom, c) in zip(XS, zip(TX['collegues'], COUL)):
    d.rounded_rectangle((x - CW / 2, CY0, x + CW / 2, CY1), 22, fill=BLANC)
    d.ellipse((x - 38, AV_Y - 38, x + 38, AV_Y + 38), fill=c)
    centre(d, x, AV_Y - 26, nom[0], fa, BLANC)
    centre(d, x, NOM_Y, nom, fn, MARINE)
sauver(ca, 'sch_cartes.png')

fp = F('Lato-Bold.ttf', 30)
fm = F('Lato-Black.ttf', 54)
for k, (x, f, n) in enumerate(zip(XS, TX['formules'], TX['montants'])):
    c = calque(); d = ImageDraw.Draw(c); pastille(d, x, F_Y, f, fp); sauver(c, f'sch_f{k + 1}.png')
    c = calque(); d = ImageDraw.Draw(c); centre(d, x, N_Y - 32, n, fm, ROUGE); sauver(c, f'sch_n{k + 1}.png')

c = calque(); d = ImageDraw.Draw(c)
for x in ((XS[0] + XS[1]) / 2, (XS[1] + XS[2]) / 2):   # signe ≠ dessiné (absent de Lato)
    yc = N_Y + 2
    d.ellipse((x - 34, yc - 34, x + 34, yc + 34), fill=BLANC)
    d.line((x - 17, yc - 8, x + 17, yc - 8), fill=ROUGE, width=7)
    d.line((x - 17, yc + 8, x + 17, yc + 8), fill=ROUGE, width=7)
    d.line((x + 9, yc - 22, x - 9, yc + 22), fill=ROUGE, width=7)
sauver(c, 'sch_diff.png')

# métrique en haut (remplace la question)
me = calque()
fnm = F('Lato-Black.ttf', 50)
dm = ImageDraw.Draw(me)
l_nom, l_eg = dm.textlength(TX['metrique_nom'], font=fnm), dm.textlength(' = ', font=fnm)
l_pas = dm.textlength(TX['metrique_formule'], font=fp) + 44
larg = l_nom + l_eg + l_pas + 68
bx = (960 - larg / 2, 105, 960 + larg / 2, 270)
me = ombre(me, bx, 24, alpha=70)
d = ImageDraw.Draw(me)
d.rounded_rectangle(bx, 24, fill=BLANC)
icone_metrique(d, bx[0] + 34, 128, 30, BLEU, 5)
d.text((bx[0] + 80, 121), TX['metrique_type'], font=F('Lato-Bold.ttf', 30), fill=GRIS)
d.text((bx[0] + 34, 178), TX['metrique_nom'], font=fnm, fill=MARINE)
d.text((bx[0] + 34 + l_nom, 178), ' = ', font=fnm, fill=GRIS)
pastille(d, bx[0] + 34 + l_nom + l_eg + l_pas / 2, 210, TX['metrique_formule'], fp)
sauver(me, 'sch_metrique.png')

fl = calque(); d = ImageDraw.Draw(fl)
for x in XS:
    x0, y0, y1 = 960 + (x - 960) * 0.35, 274, CY0 - 10
    d.line((x0, y0, x, y1 - 14), fill=BLANC, width=6)
    d.polygon([(x, y1), (x - 14, y1 - 22), (x + 14, y1 - 22)], fill=BLANC)
sauver(fl, 'sch_fleches.png')

un = calque(); d = ImageDraw.Draw(un)
for x in XS:
    d.rectangle((x - CW / 2 + 12, F_Y - 40, x + CW / 2 - 12, N_Y + 40), fill=BLANC)
    pastille(d, x, F_Y, TX['metrique_nom'], fp, icone=True)
    lw = d.textlength(TX['montant_unique'], font=fm)
    d.text((x - (lw + 52) / 2, N_Y - 32), TX['montant_unique'], font=fm, fill=VERT_F)
    coche(d, x + (lw + 52) / 2 - 20, N_Y + 1)
sauver(un, 'sch_uni.png')

# ------------------------------------------------------------------ 3. carte de fin (disposition de 077)
cap_path = os.path.join(HERE, 'fin_capture.png')
T_CAPTURE = 59.3   # graphique « Chiffre d'affaires par Product → Category »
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
v = cap.resize((round(sw * k), round(sh * k)), Image.LANCZOS).crop((0, 0, ww, hh))
msk = Image.new('L', (ww, hh), 0); ImageDraw.Draw(msk).rounded_rectangle((0, 0, ww - 1, hh - 1), R, fill=255)
el.paste(v, (x0, y0), msk)
d.rounded_rectangle((x0, y0, x1, y1), R, outline=(205, 220, 235), width=2)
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
ctrl.paste(pile(bg, ['sch_entete.png', 'sch_cartes.png', 'sch_f1.png', 'sch_f2.png', 'sch_f3.png', 'sch_n1.png', 'sch_n2.png', 'sch_n3.png', 'sch_diff.png']), (960, 0))
ctrl.paste(pile(bg, ['sch_cartes.png', 'sch_metrique.png', 'sch_fleches.png', 'sch_uni.png']), (0, 540))
ctrl.paste(pile(fond, ['fin_elements.png', 'fin_titre.png']), (960, 540))
ctrl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
