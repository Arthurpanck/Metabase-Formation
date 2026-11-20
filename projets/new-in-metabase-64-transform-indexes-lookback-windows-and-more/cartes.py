#!/usr/bin/env python3
"""Cartes animées FR de 059 (montage.cartes), en calques 1920×1080 :

  intro_fond.png, intro_titre.png, intro_p1..3.png   0-12,8 : la face cam de l'original est remplacée par une carte
                                                     titre (fond bleu de la démo, logo de points, paysage au trait),
                                                     les trois améliorations apparaissent quand la voix les cite.
  schema_fond.png, schema_n1..4.png, schema_amont.png 103,9-110,3 : onglet « Dependencies » de l'original (Metabase
                                                     Pro, absent de l'édition libre) refait en schéma : la chaîne
                                                     pizza_orders -> Staging -> pizza_orders_clean -> Mart, nœuds qui
                                                     apparaissent comme le graphe de l'original, puis la flèche du
                                                     retraitement « en amont ».
  outro.png                                          136,55-140,3 : face cam finale -> carte FR.
  fin_uni.png, fin_fond.png, fin_elements.png, fin_titre.png   140,3-150,3 : carte de fin de l'original refaite en
                                                     français (même méthode que 052 : voile clair qui descend, paysage,
                                                     emplacements illustrés, titre FR ; sans « Subscribe »).

Textes : cartes_fr.json (traducteur voyant). Usage : python3 cartes.py [raw.mkv]  (avec la prise : capture réelle de
l'écran FR pour l'emplacement de la vignette ; sans argument, réutilise fin_capture.png)
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(RAC, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
os.makedirs(OUT, exist_ok=True)
TX = json.load(open(os.environ.get('CARTES_FR', os.path.join(HERE, 'cartes_fr.json'))))
W, H = 1920, 1080
BLEU = (88, 162, 223)          # fond de la démo (#58A2DF)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
CLAIR = (236, 245, 252)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)


def image(src, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', src, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'],
                         capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGB').resize((W, H), Image.LANCZOS)


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom)); return nom


def logo(d, cx, cy, pas=26, r=9, plein=BLANC, pale=(170, 205, 238)):
    """logo de points Metabase (même motif que composer.py / 052)"""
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


# ---------------------------------------------------------------- paysage au trait de l'original (carte de fin)
orig = np.asarray(image(os.path.join(RAC, cfg['source']), 146)).copy()
fondf = orig.copy()


def effacer(x0, y0, x1, y1):
    haut, bas = fondf[y0 - 1, x0:x1].astype(float), fondf[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); fondf[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)


effacer(1000, 232, 1615, 318)     # « Thanks for watching! »
effacer(532, 688, 592, 806)       # flèche
effacer(325, 738, 560, 806)       # « Subscribe »
effacer(268, 376, 594, 704)       # disque
effacer(982, 344, 1640, 720)      # rectangle
paysage = fondf[760:1080].astype(float)
# trait = écart au fond clair ; recoloré en blanc translucide sur le bleu
ecart = np.clip((np.array(CLAIR, float) - paysage).max(axis=2) / 70.0, 0, 1)
pay = Image.new('RGBA', (W, 320), (255, 255, 255, 0)); pay.putalpha(Image.fromarray((ecart * 150).astype(np.uint8)))

# ---------------------------------------------------------------- 1. carte d'intro
fond = Image.new('RGBA', (W, H), BLEU + (255,))
fond.alpha_composite(pay, (0, 760))
sauver(fond, 'intro_fond.png')
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 215)
ft = F('Lato-Black.ttf', 66)
lignes = TX['titre'].split('\n') if '\n' in TX['titre'] else [TX['titre']]
y = 330
for l in lignes:
    d.text((960 - d.textlength(l, font=ft) / 2, y), l, font=ft, fill=BLANC); y += 82
sauver(ti, 'intro_titre.png')
fp = F('Lato-Bold.ttf', 40)
larg = max(d.textlength(p, font=fp) for p in TX['points']) + 150
x0 = 960 - larg / 2
for k, p in enumerate(TX['points']):
    c = calque(); dc = ImageDraw.Draw(c)
    yb = y + 40 + k * 104
    boite = (x0, yb, x0 + larg, yb + 80)
    c = ombre(c, boite, 18, alpha=60); dc = ImageDraw.Draw(c)
    dc.rounded_rectangle(boite, 18, fill=BLANC)
    dc.ellipse((x0 + 26, yb + 22, x0 + 62, yb + 58), fill=BLEU)
    dc.line((x0 + 35, yb + 41, x0 + 42, yb + 48, x0 + 54, yb + 33), fill=BLANC, width=5)
    dc.text((x0 + 90, yb + 17), p, font=fp, fill=MARINE)
    sauver(c, f'intro_p{k + 1}.png')

# ---------------------------------------------------------------- 2. schéma de la chaîne (onglet Dépendances, Pro)
sf = Image.new('RGBA', (W, H), BLEU + (255,))
sf.alpha_composite(pay, (0, 760))
d = ImageDraw.Draw(sf)
f2 = F('Lato-Black.ttf', 54)
d.text((960 - d.textlength(TX['schema_titre'], font=f2) / 2, 150), TX['schema_titre'], font=f2, fill=BLANC)
sauver(sf, 'schema_fond.png')
noeuds = [('table', 'pizza_orders'), ('transformation', 'Staging : commandes\nnettoyées'),
          ('table', 'pizza_orders_clean'), ('transformation', 'Mart : rapport des\ncrimes contre la pizza')]
NW, NH, GAP = 384, 190, 52
X0 = (W - (4 * NW + 3 * GAP)) / 2
Y0 = 420
fty, fno = F('Lato-Bold.ttf', 25), F('Lato-Black.ttf', 30)
for k, (typ, nom) in enumerate(noeuds):
    c = calque()
    x = X0 + k * (NW + GAP)
    boite = (x, Y0, x + NW, Y0 + NH)
    c = ombre(c, boite, 20); dc = ImageDraw.Draw(c)
    actif = k == 3
    dc.rounded_rectangle(boite, 20, fill=BLANC, outline=MARINE if actif else None, width=5 if actif else 0)
    # icône : table = grille, transformation = astérisque
    ix, iy = x + 34, Y0 + 40
    if typ == 'table':
        dc.rounded_rectangle((ix, iy - 14, ix + 30, iy + 14), 4, outline=BLEU, width=4)
        dc.line((ix, iy - 3, ix + 30, iy - 3), fill=BLEU, width=3); dc.line((ix + 11, iy - 3, ix + 11, iy + 14), fill=BLEU, width=3)
    else:
        for a in range(3):
            ang = np.pi * a / 3
            dc.line((ix + 15 - 15 * np.cos(ang), iy - 15 * np.sin(ang), ix + 15 + 15 * np.cos(ang), iy + 15 * np.sin(ang)), fill=BLEU, width=5)
    dc.text((x + 78, Y0 + 24), TX['schema_types'][typ].upper(), font=fty, fill=BLEU)
    yy = Y0 + 82
    for l in nom.split('\n'):
        dc.text((x + 34, yy), l, font=fno, fill=MARINE); yy += 42
    # flèche vers le nœud suivant (dessinée avec le nœud de gauche)
    if k:
        xa, xb, ym = x - GAP + 8, x - 10, Y0 + NH / 2
        dc.line((xa, ym, xb - 14, ym), fill=BLANC, width=7)
        dc.polygon([(xb, ym), (xb - 22, ym - 14), (xb - 22, ym + 14)], fill=BLANC)
    sauver(c, f'schema_n{k + 1}.png')
# flèche du retraitement « en amont » : de Mart, en arc au-dessous, jusqu'à Staging
c = calque(); dc = ImageDraw.Draw(c)
xs, xm = X0 + 1 * (NW + GAP) + NW / 2, X0 + 3 * (NW + GAP) + NW / 2
yb = Y0 + NH + 22
pts = [(xm + (xs - xm) * t, yb + 120 * np.sin(np.pi * t)) for t in np.linspace(0, 1, 80)]
dc.line(pts[:-3], fill=BLANC, width=8, joint='curve')
xe, ye = pts[-1]
dc.polygon([(xe, ye - 4), (xe - 6, ye + 30), (xe + 22, ye + 18)], fill=BLANC)
fa = F('Lato-Bold.ttf', 38)
lab = TX.get('schema_amont', 'Exécuter ceci et toutes les transformations en amont')
lw = dc.textlength(lab, font=fa)
bx = ((xs + xm) / 2 - lw / 2 - 28, yb + 150, (xs + xm) / 2 + lw / 2 + 28, yb + 214)
dc.rounded_rectangle(bx, 32, fill=MARINE)
dc.text((bx[0] + 28, bx[1] + 12), lab, font=fa, fill=BLANC)
sauver(c, 'schema_amont.png')

# ---------------------------------------------------------------- 3. carte finale (face cam « Cheers »)
o = Image.new('RGBA', (W, H), BLEU + (255,))
o.alpha_composite(pay, (0, 760))
d = ImageDraw.Draw(o)
logo(d, 960, 330)
fo = F('Lato-Black.ttf', 70)
d.text((960 - d.textlength(TX['outro'], font=fo) / 2, 470), TX['outro'], font=fo, fill=BLANC)
sauver(o, 'outro.png')

# ---------------------------------------------------------------- 4. carte de fin (méthode de 052)
cap_path = os.path.join(HERE, 'fin_capture.png')
T_CAPTURE = 118.0   # menu « Exécuter maintenant » ouvert (en amont / en aval)
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in anc if t >= T_CAPTURE)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(reel + t0), '-i', sys.argv[1], '-frames:v', '1', '-f', 'image2pipe',
                          '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    Image.open(io.BytesIO(raw)).convert('RGB').save(cap_path)
cap = Image.open(cap_path).convert('RGB')
Image.fromarray(fondf).save(os.path.join(OUT, 'fin_fond.png'))
Image.fromarray(np.broadcast_to(fondf[150, 960], fondf.shape).copy()).save(os.path.join(OUT, 'fin_uni.png'))
el = Image.fromarray(orig.copy()); d = ImageDraw.Draw(el)
x0, y0, x1, y1, R = 997, 358, 1624, 705, 12
ww, hh = x1 - x0, y1 - y0
sw, sh = cap.size
k = max(ww / sw, hh / sh)
v = cap.resize((round(sw * k), round(sh * k)), Image.LANCZOS)
dx = max(0, round((v.size[0] - ww) * 0.55))
v = v.crop((dx, 0, dx + ww, hh))
msk = Image.new('L', (ww, hh), 0); ImageDraw.Draw(msk).rounded_rectangle((0, 0, ww - 1, hh - 1), R, fill=255)
el.paste(v, (x0, y0), msk)
logo(d, 431, 539, plein=(80, 158, 227), pale=(190, 215, 240))
a = Image.new('L', (W, H), 0); da = ImageDraw.Draw(a)
da.ellipse((268, 376, 594, 704), fill=255); da.rounded_rectangle((982, 344, 1640, 720), 22, fill=255)
el.putalpha(a.filter(ImageFilter.GaussianBlur(4))); el.save(os.path.join(OUT, 'fin_elements.png'))
ti = Image.fromarray(fondf.copy()); dt = ImageDraw.Draw(ti)
f1 = F('Lato-Black.ttf', 56)
t = TX.get('fin_titre', 'Merci de votre attention !')
dt.text((1310 - dt.textlength(t, font=f1) / 2, 240), t, font=f1, fill=MARINE)
a = Image.new('L', (W, H), 0); ImageDraw.Draw(a).rectangle((960, 225, 1660, 325), fill=255)
ti.putalpha(a.filter(ImageFilter.GaussianBlur(6))); ti.save(os.path.join(OUT, 'fin_titre.png'))
full = Image.alpha_composite(Image.fromarray(fondf).convert('RGBA'), el); full = Image.alpha_composite(full, ti)
full.convert('RGB').save(os.path.join(OUT, 'fin_fr.png'))
Image.new('RGB', (W, H), (0, 0, 0)).save(os.path.join(OUT, 'noir.png'))   # coupe au noir finale (150,05-150,2)
# planche de contrôle
ctrl = Image.new('RGB', (W, H))
for i, (n, base) in enumerate([('intro', ['intro_fond', 'intro_titre', 'intro_p1', 'intro_p2', 'intro_p3']),
                               ('schema', ['schema_fond', 'schema_n1', 'schema_n2', 'schema_n3', 'schema_n4', 'schema_amont']),
                               ('outro', ['outro']), ('fin', ['fin_fr'])]):
    im = Image.open(os.path.join(OUT, base[0] + '.png')).convert('RGBA')
    for b in base[1:]: im.alpha_composite(Image.open(os.path.join(OUT, b + '.png')).convert('RGBA'))
    ctrl.paste(im.convert('RGB').resize((960, 540)), ((i % 2) * 960, (i // 2) * 540))
ctrl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
