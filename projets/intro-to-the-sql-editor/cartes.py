#!/usr/bin/env python3
"""Cartes animées FR de « L'éditeur SQL de Metabase » (montage.cartes), en calques 1920×1080, dans le style des clips
courts de la série (077 « Améliorations des visualisations », 072, 037) :

  intro_fond.png, intro_titre.png, intro_p1..3.png   carte de titre : fond bleu de la démo (#4F9CE2) avec le paysage au
                                                     trait, logo de points, titre, puis trois points qui apparaissent l'un
                                                     après l'autre pendant la 1re réplique.
  fin_uni.png, fin_fond.png, fin_elements.png,       carte de fin de la série : voile clair qui descend, paysage, disque au
  fin_titre.png, fin_suite.png                       logo, vignette = capture réelle de l'écran FR (le graphique enregistré),
                                                     « Merci de votre attention ! » et renvoi vers « Paramètres et filtres SQL ».
Fonds repris de 077 (cartes/base_*.png : paysage au trait de la carte de fin Metabase, recoloré).

Textes : cartes_fr.json. Usage : python3 cartes.py [raw.mkv]  (avec la prise : capture réelle pour la vignette ;
sans argument, réutilise fin_capture.png)
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
POL = os.path.join(RAC, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
os.makedirs(OUT, exist_ok=True)
TX = json.load(open(os.environ.get('CARTES_FR', os.path.join(HERE, 'cartes_fr.json'))))
W, H = 1920, 1080
BLEU = (79, 156, 226)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
MONO = next((p for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', '/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf']
             if os.path.exists(p)), None)


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom)); return nom


def logo(d, cx, cy, pas=26, r=9, plein=BLANC, pale=(170, 205, 238)):
    """logo de points Metabase (même motif que composer.py / 052 / 077)"""
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                p = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if p else pale)


def ombre(im, boite, rayon, flou=18, alpha=70, dy=8):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    noir = Image.new('RGBA', (W, H), (10, 40, 80, 255)); noir.putalpha(o)
    return Image.alpha_composite(im, noir)


def bords(im):
    """fonds de 077 : colonnes 0-1 et 1918-1919 quasi noires (fin) ou plus claires (titre) -> recopiées des voisines (RETEX §64)"""
    a = np.asarray(im).copy(); a[:, :2] = a[:, 2:3]; a[:, -2:] = a[:, -3:-2]
    return Image.fromarray(a)


# ---------------------------------------------------------------- 1. carte de titre
fond = bords(Image.open(os.path.join(OUT, 'base_intro_fond.png')).convert('RGBA'))
sauver(fond, 'intro_fond.png')
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 190)
ft = F('Lato-Black.ttf', 70)
d.text((960 - d.textlength(TX['titre'], font=ft) / 2, 300), TX['titre'], font=ft, fill=BLANC)
sauver(ti, 'intro_titre.png')
fp = F('Lato-Bold.ttf', 40)
larg = max(d.textlength(p, font=fp) for p in TX['points']) + 150
x0 = 960 - larg / 2
for k, p in enumerate(TX['points']):
    c = calque()
    yb = 420 + k * 104
    boite = (x0, yb, x0 + larg, yb + 80)
    c = ombre(c, boite, 18, alpha=60); dc = ImageDraw.Draw(c)
    dc.rounded_rectangle(boite, 18, fill=BLANC)
    dc.ellipse((x0 + 26, yb + 22, x0 + 62, yb + 58), fill=BLEU)
    dc.line((x0 + 35, yb + 41, x0 + 42, yb + 48, x0 + 54, yb + 33), fill=BLANC, width=5)
    dc.text((x0 + 90, yb + 17), p, font=fp, fill=MARINE)
    sauver(c, f'intro_p{k + 1}.png')

# ---------------------------------------------------------------- 2. carte de fin
cap_path = os.path.join(HERE, 'fin_capture.png')
T_CAPTURE = 53.5   # question « Commandes par quantité » enregistrée, graphique en barres
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in sorted(anc) if t >= T_CAPTURE)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(reel + t0), '-i', sys.argv[1], '-frames:v', '1', '-f', 'image2pipe',
                          '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    Image.open(io.BytesIO(raw)).convert('RGB').save(cap_path)
cap = Image.open(cap_path).convert('RGB')
fondf = np.asarray(bords(Image.open(os.path.join(OUT, 'base_fin_fond.png')).convert('RGB'))).copy()
Image.fromarray(fondf).save(os.path.join(OUT, 'fin_fond.png'))
Image.open(os.path.join(OUT, 'base_fin_uni.png')).convert('RGB').save(os.path.join(OUT, 'fin_uni.png'))
el = Image.fromarray(fondf.copy()); d = ImageDraw.Draw(el)
X0, Y0, X1, Y1, R = 997, 358, 1624, 705, 12
ww, hh = X1 - X0, Y1 - Y0
sw, sh = cap.size
k = max(ww / sw, hh / sh)
v = cap.resize((round(sw * k), round(sh * k)), Image.LANCZOS)
v = v.crop((0, 0, ww, hh))
msk = Image.new('L', (ww, hh), 0); ImageDraw.Draw(msk).rounded_rectangle((0, 0, ww - 1, hh - 1), R, fill=255)
el.paste(v, (X0, Y0), msk)
d.ellipse((268, 376, 594, 704), fill=BLANC)
logo(d, 431, 539, plein=(80, 158, 227), pale=(190, 215, 240))
a = Image.new('L', (W, H), 0); da = ImageDraw.Draw(a)
da.ellipse((268, 376, 594, 704), fill=255); da.rounded_rectangle((X0 - 15, Y0 - 14, X1 + 16, Y1 + 15), 22, fill=255)
el.putalpha(a.filter(ImageFilter.GaussianBlur(4))); el.save(os.path.join(OUT, 'fin_elements.png'))
ti = Image.fromarray(fondf.copy()); dt = ImageDraw.Draw(ti)
f1 = F('Lato-Black.ttf', 56)
t = TX.get('fin_titre', 'Merci de votre attention !')
dt.text((1310 - dt.textlength(t, font=f1) / 2, 240), t, font=f1, fill=MARINE)
a = Image.new('L', (W, H), 0); ImageDraw.Draw(a).rectangle((960, 225, 1660, 325), fill=255)
ti.putalpha(a.filter(ImageFilter.GaussianBlur(6))); ti.save(os.path.join(OUT, 'fin_titre.png'))
# renvoi vers la vidéo suivante : cartouche bleu sous la vignette
su = calque(); ds = ImageDraw.Draw(su)
fs = F('Lato-Bold.ttf', 32)
txt = TX.get('fin_suite', '')
if txt:
    tw = ds.textlength(txt, font=fs)
    bx = (1310 - tw / 2 - 64, 742, 1310 + tw / 2 + 30, 802)
    su = ombre(su, bx, 30, flou=12, alpha=45, dy=5); ds = ImageDraw.Draw(su)
    ds.rounded_rectangle(bx, 30, fill=BLEU)
    # flèche « lecture »
    px, py = bx[0] + 30, (bx[1] + bx[3]) / 2
    ds.polygon([(px - 8, py - 12), (px - 8, py + 12), (px + 12, py)], fill=BLANC)
    ds.text((bx[0] + 52, bx[1] + 12), txt, font=fs, fill=BLANC)
sauver(su, 'fin_suite.png')
full = Image.alpha_composite(Image.fromarray(fondf).convert('RGBA'), el)
full = Image.alpha_composite(full, ti); full = Image.alpha_composite(full, su)
full.convert('RGB').save(os.path.join(OUT, 'fin_fr.png'))
# planche de contrôle
ctrl = Image.new('RGB', (W, 540))
im = Image.open(os.path.join(OUT, 'intro_fond.png')).convert('RGBA')
for b in ['intro_titre'] + [f'intro_p{k + 1}' for k in range(len(TX['points']))]:
    im.alpha_composite(Image.open(os.path.join(OUT, b + '.png')).convert('RGBA'))
ctrl.paste(im.convert('RGB').resize((960, 540)), (0, 0))
ctrl.paste(full.convert('RGB').resize((960, 540)), (960, 0))
ctrl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
