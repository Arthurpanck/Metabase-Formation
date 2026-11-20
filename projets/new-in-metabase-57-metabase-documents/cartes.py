#!/usr/bin/env python3
"""Motion design FR de 075 (montage.cartes), en calques 1920×1080 :

  voile.png                      42,2-45,65 : voile noir à 50 % de l'original sur l'écran zoomé, sauf un rectangle
                                 arrondi qui met en valeur l'entrée « Graphique » du menu « / » (dans l'original :
                                 « Ask Metabot » et « Chart » ; Metabot est absent de l'édition libre).
  fin_uni.png, fin_fond.png,     92,6-102,6 : carte de fin de l'original refaite en français (même méthode que 052 et
  fin_elements.png, fin_titre.png  059 : voile clair qui descend, paysage au trait, emplacements, titre FR), sans « Subscribe »,
                                 la vignette montre le document FR filmé.

Usage : python3 cartes.py [raw.mkv]   (avec la prise : boîte de « Graphique » relevée dans anchors.json / capture de la
vignette ; sans argument : valeurs de cartes_ref.json)
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
cfg = json.load(open(os.path.join(HERE, 'config.json')))
mt = cfg['montage']
POL = os.path.join(RAC, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
REF = os.path.join(HERE, 'cartes_ref.json')
ref = json.load(open(REF)) if os.path.exists(REF) else {}
W, H = 1920, 1080
MARINE = (16, 58, 104)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
OX, OY = (W - mt['fenetre_largeur']) / 2, mt['fenetre_haut']
K0 = mt['fenetre_largeur'] / cfg['viewport']['w']


def image(src, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', src, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'],
                         capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGB')


def zoome(x, y, z):
    """px CSS -> px de sortie, zoom n° z (point fixe) au palier"""
    a, b, c, d, cx, cy, f = z[:7]
    return OX + K0 * cx + K0 * f * (x - cx), OY + K0 * cy + K0 * f * (y - cy)


# ---------------------------------------------------------------- 1. voile de mise en valeur (zoom 1)
g = ref.get('graphique')            # boîte CSS {x, y, width, height} de l'entrée « Graphique » au moment du voile
if g is None: sys.exit('cartes_ref.json : boîte « graphique » absente (relevée par scenes.js en --debug)')
z1 = mt['zooms'][0]
x0, y0 = zoome(g['x'] - 8, g['y'] - 6, z1)
x1, y1 = zoome(g['x'] + g['width'] + 8, g['y'] + g['height'] * ref.get('entrees', 2) + 6, z1)   # « Graphique » et « Lien »
v = Image.new('RGBA', (W, H), (0, 0, 0, 128))
trou = Image.new('L', (W, H), 0)
ImageDraw.Draw(trou).rounded_rectangle((round(x0), round(y0), round(x1), round(y1)), 20, fill=255)
a = np.asarray(v.split()[3], np.float32) * (1 - np.asarray(trou.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255)
v.putalpha(Image.fromarray(a.astype(np.uint8)))
v.save(os.path.join(OUT, 'voile.png'))
print('voile : rectangle', [round(x0), round(y0), round(x1), round(y1)])

# ---------------------------------------------------------------- 2. carte de fin (méthode de 052 / 059)
orig = np.asarray(image(os.path.join(RAC, cfg['source']), 99.0).resize((W, H), Image.LANCZOS)).copy()
fondf = orig.copy()


def effacer(x0, y0, x1, y1):
    haut, bas = fondf[y0 - 1, x0:x1].astype(float), fondf[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); fondf[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)


effacer(995, 230, 1620, 320)      # « Thanks for watching! »
effacer(525, 680, 600, 812)       # flèche
effacer(318, 700, 580, 812)       # « Subscribe »
effacer(268, 376, 594, 704)       # disque
effacer(982, 344, 1640, 720)      # rectangle
cap_path = os.path.join(HERE, 'fin_capture.png')
T_CAPTURE = 67.6                  # infobulle « Carte de crédit » sur le graphique créé
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in anc if t >= T_CAPTURE)
    image(sys.argv[1], reel + t0).save(cap_path)
cap = Image.open(cap_path).convert('RGB')
Image.fromarray(fondf).save(os.path.join(OUT, 'fin_fond.png'))
Image.fromarray(np.broadcast_to(fondf[150, 960], fondf.shape).copy()).save(os.path.join(OUT, 'fin_uni.png'))
el = Image.fromarray(orig.copy()); d = ImageDraw.Draw(el)
x0, y0, x1, y1, R = 997, 358, 1624, 705, 12
ww, hh = x1 - x0, y1 - y0
sw, sh = cap.size
# vignette : la colonne du document (graphique et infobulle)
cap = cap.crop((round(sw * 0.2), round(sh * 0.17), round(sw * 0.79), round(sh * 0.86)))
sw, sh = cap.size
k = max(ww / sw, hh / sh)
vg = cap.resize((round(sw * k), round(sh * k)), Image.LANCZOS)
dx = max(0, round((vg.size[0] - ww) * 0.5))
vg = vg.crop((dx, 0, dx + ww, hh))
msk = Image.new('L', (ww, hh), 0); ImageDraw.Draw(msk).rounded_rectangle((0, 0, ww - 1, hh - 1), R, fill=255)
el.paste(vg, (x0, y0), msk)


def logo(d, cx, cy, pas=26, r=9, plein=(80, 158, 227), pale=(190, 215, 240)):
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0_, y0_ = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0_ + j * pas, y0_ + i * pas
                p = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if p else pale)


logo(d, 431, 539)
a = Image.new('L', (W, H), 0); da = ImageDraw.Draw(a)
da.ellipse((268, 376, 594, 704), fill=255); da.rounded_rectangle((982, 344, 1640, 720), 22, fill=255)
el.putalpha(a.filter(ImageFilter.GaussianBlur(4))); el.save(os.path.join(OUT, 'fin_elements.png'))
ti = Image.fromarray(fondf.copy()); dt = ImageDraw.Draw(ti)
f1 = F('Lato-Black.ttf', 56)
t = ref.get('fin_titre', 'Merci de votre attention !')
dt.text((1310 - dt.textlength(t, font=f1) / 2, 240), t, font=f1, fill=MARINE)
a = Image.new('L', (W, H), 0); ImageDraw.Draw(a).rectangle((960, 225, 1660, 325), fill=255)
ti.putalpha(a.filter(ImageFilter.GaussianBlur(6))); ti.save(os.path.join(OUT, 'fin_titre.png'))
full = Image.alpha_composite(Image.fromarray(fondf).convert('RGBA'), el); full = Image.alpha_composite(full, ti)
full.convert('RGB').save(os.path.join(OUT, 'fin_fr.png'))
print('cartes ->', OUT)
