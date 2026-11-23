#!/usr/bin/env python3
"""Carte de fin de la vidéo 039 refaite en français (montage.cartes), calques 1920×1080.

L'original (cadre 1662×1080) : fond bleu pâle #E2EBFB, rectangle blanc à gauche, mascotte écran + bulle
« Thanks for watching! », disque blanc à droite, « Subscribe » manuscrit + flèche. Ici, même composition centrée
dans le cadre 1920×1080 (décalage horizontal de 129 px), avec :
  - bulle « Merci de votre attention ! » (Lato Black, même bleu nuit que l'original) ;
  - rectangle = capture réelle de l'écran FR (panneau d'abonnement, PDF activé) ; disque = logo de points ;
  - ni « Subscribe » ni flèche (consigne : aucun appel à s'abonner).
Calques (apparition comme l'original) : fin_fond.png (54,55-54,9), fin_cadres.png (55,3-55,5),
fin_mascotte.png (55,6-55,8), fin_titre.png (56,0-56,2).

Usage : python3 cartes.py [raw.mkv]   (avec la prise : capture réelle pour la vignette ; sinon fin_capture.png)
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
SRC = os.path.join(RAC, 'videos_en/039_Intermediaire_Whats_in_Metabase_63_Dashboard_subscriptions_get_PDF_attachments.mp4')
POL = os.path.join(RAC, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
W, H, DX = 1920, 1080, (1920 - 1662) // 2
FOND = (226, 235, 251)
NUIT = (11, 52, 87)
BORD = (191, 221, 244)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)


def image(src, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', src, '-frames:v', '1', '-f', 'image2pipe',
                          '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGB')


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


orig = np.asarray(image(SRC, 60.0)).astype(int)

# 1. fond uni
Image.new('RGB', (W, H), FOND).save(os.path.join(OUT, 'fin_fond.png'))

# 2. rectangle (capture FR réelle) + disque (logo de points)
cap_path = os.path.join(HERE, 'fin_capture.png')
T_CAPTURE = 31.4   # panneau d'abonnement, « Joindre un PDF du Tableau de bord » activé
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in anc if t >= T_CAPTURE)
    image(sys.argv[1], reel + t0).resize((1600, 900), Image.LANCZOS).save(cap_path)
cap = Image.open(cap_path).convert('RGB')
c = calque(); d = ImageDraw.Draw(c)
x0, y0, x1, y1, R = 100 + DX, 440, 743 + DX, 804, 12
d.rounded_rectangle((x0, y0, x1, y1), R, fill=(255, 255, 255, 255), outline=BORD + (255,), width=3)
ww, hh = x1 - x0 - 10, y1 - y0 - 10
k = max(ww / cap.width, hh / cap.height)
v = cap.resize((round(cap.width * k), round(cap.height * k)), Image.LANCZOS)
dx = round((v.width - ww) * 0.9)       # cadrage à droite : le panneau d'abonnement
v = v.crop((dx, 0, dx + ww, hh))
msk = Image.new('L', (ww, hh), 0); ImageDraw.Draw(msk).rounded_rectangle((0, 0, ww - 1, hh - 1), R - 4, fill=255)
c.paste(v, (x0 + 5, y0 + 5), msk)
cx, cy, r = 1296 + DX, 542, 157
d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, 255), outline=BORD + (255,), width=3)
motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
pas, rr = 30, 10
for i, l in enumerate(motif):
    for j, ch in enumerate(l):
        if ch != '.':
            x, y = cx - 2 * pas + j * pas, cy - 2.5 * pas + i * pas
            plein = ch == 'x' or (i + j) % 2 == 0
            d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=(80, 158, 227, 255) if plein else (190, 215, 240, 255))
c.save(os.path.join(OUT, 'fin_cadres.png'))

# 3. mascotte (pixels de l'original, au-dessus du rectangle)
m = calque()
zone = orig[280:441, 200:500]
alpha = np.clip(np.abs(zone - np.array(FOND)).sum(axis=2) * 6, 0, 255).astype(np.uint8)
mi = Image.fromarray(zone.astype(np.uint8)).convert('RGBA'); mi.putalpha(Image.fromarray(alpha))
m.alpha_composite(mi, (200 + DX, 280))
m.save(os.path.join(OUT, 'fin_mascotte.png'))

# 4. bulle « Merci de votre attention ! » (forme de l'original, élargie au texte français)
t = calque(); d = ImageDraw.Draw(t)
f = F('Lato-Black.ttf', 40)
lignes = ['Merci de votre', 'attention !']
larg = max(d.textlength(l, font=f) for l in lignes)
bx0, by0 = 496 + DX, 277
bx1, by1 = bx0 + larg + 44, by0 + 126
d.polygon([(bx0 + 1, by0 + 30), (bx0 - 14, by0 + 42), (bx0 + 1, by0 + 54)], fill=(255, 255, 255, 255))   # pointe vers la mascotte
d.rounded_rectangle((bx0, by0, bx1, by1), 6, fill=(255, 255, 255, 255))
for i, l in enumerate(lignes):
    d.text((bx0 + 22, by0 + 14 + i * 48), l, font=f, fill=NUIT + (255,))
t.save(os.path.join(OUT, 'fin_titre.png'))

# contrôle
full = Image.open(os.path.join(OUT, 'fin_fond.png')).convert('RGBA')
for n in ('fin_cadres', 'fin_mascotte', 'fin_titre'):
    full.alpha_composite(Image.open(os.path.join(OUT, n + '.png')))
full.convert('RGB').save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
