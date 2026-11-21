#!/usr/bin/env python3
"""Carte de fin FR de 074 (montage.cartes), en calques 1920×1080 — même carte que l'original (identique à celle de 059) :
  fin_uni.png (voile clair qui descend), fin_fond.png (paysage au trait), fin_elements.png (disque au logo de points,
  vignette = capture RÉELLE de l'écran FR), fin_titre.png (« Merci de votre attention ! » au lieu de « Thanks for
  watching! ») ; « Subscribe » et sa flèche effacés (consigne : aucune invitation à s'abonner).
Textes : cartes_fr.json. Usage : python3 cartes.py [raw.mkv]  (avec la prise : capture de l'écran FR à t_capture ;
sans argument, réutilise fin_capture.png)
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
orig = np.asarray(image(os.path.join(RAC, cfg['source']), 40)).copy()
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

# ---------------------------------------------------------------- 4. carte de fin (méthode de 052)
cap_path = os.path.join(HERE, 'fin_capture.png')
T_CAPTURE = float(os.environ.get('T_CAPTURE', TX.get('t_capture', 30.0)))   # instant (vidéo d'origine) de la capture FR montrée dans la vignette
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
print('cartes ->', OUT)
