#!/usr/bin/env python3
"""Cartes animées FR de 079 « Générer du SQL avec l'IA » (montage.cartes), calques 1920×1080 dans cartes/ :

  Intro (0 → 6,4 s) : la face cam plein cadre de l'original est remplacée par la carte de titre de la série (fond bleu de la
  démo #4F9CE2 avec le paysage au trait, logo de points, titre) et un petit schéma qui se construit pendant la 1re réplique :
  une bulle « question en français » (mention @Orders), une flèche « Metabot », puis un bloc de code SQL sombre (mêmes
  couleurs que l'éditeur filmé en thème sombre). La fenêtre apparaît ensuite en fondu (montage.fondu_debut).
  Fin (88,2 → 98,4 s) : carte de fin de l'original (fond clair, paysage au trait, disque, rectangle arrondi, titre) ;
  « Subscribe » et sa flèche ne sont pas repris : titre « Merci de votre attention ! », disque au logo de points, vignette =
  capture réelle de la prise (tableau des résultats).
Fonds repris de 077 / « L'éditeur SQL » (cartes/base_*.png).

Textes : cartes_fr.json. Usage : python3 cartes.py [raw.mkv]  (avec la prise : vignette = capture réelle ; sinon fin_capture.png)
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
POL = os.path.join(RAC, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
os.makedirs(OUT, exist_ok=True)
TX = json.load(open(os.path.join(HERE, 'cartes_fr.json')))
W, H = 1920, 1080
BLEU = (79, 156, 226)
BLEU_MB = (80, 158, 227)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
SOMBRE = (9, 21, 33)            # fond de l'éditeur SQL filmé (thème sombre)
SOMBRE_BORD = (40, 58, 78)
VERT_DIFF = (22, 44, 34)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
MONO = next((p for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',
                         '/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf'] if os.path.exists(p)), None)
FM = lambda s: ImageFont.truetype(MONO, s) if MONO else F('Lato-Regular.ttf', s)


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
    """fonds de 077 : colonnes 0-1 et 1918-1919 quasi noires ou plus claires -> recopiées des voisines (RETEX §64)"""
    a = np.asarray(im).copy(); a[:, :2] = a[:, 2:3]; a[:, -2:] = a[:, -3:-2]
    return Image.fromarray(a)


# ---------------------------------------------------------------- 1. carte de titre + schéma
sauver(bords(Image.open(os.path.join(OUT, 'base_intro_fond.png')).convert('RGBA')), 'intro_fond.png')
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 170)
ft = F('Lato-Black.ttf', 76)
d.text((960 - d.textlength(TX['titre'], font=ft) / 2, 280), TX['titre'], font=ft, fill=BLANC)
fs = F('Lato-Regular.ttf', 38)
d.text((960 - d.textlength(TX['sous_titre'], font=fs) / 2, 382), TX['sous_titre'], font=fs, fill=(232, 242, 252))
sauver(ti, 'intro_titre.png')

YC = 650                                   # axe du schéma
Q = (180, YC - 95, 820, YC + 95)           # bulle de la question (blanche)
C = (1100, YC - 150, 1740, YC + 150)       # bloc SQL (sombre)

# bulle « question » : puce @Orders + texte, comme la boîte d'invite de Metabase
im = calque(); im = ombre(im, Q, 24); d = ImageDraw.Draw(im)
d.rounded_rectangle(Q, 24, fill=BLANC)
d.polygon([(Q[0] + 70, Q[3] - 2), (Q[0] + 120, Q[3] - 2), (Q[0] + 64, Q[3] + 40)], fill=BLANC)   # queue de bulle
fc = F('Lato-Bold.ttf', 32)
puce = TX['mention']
pw = d.textlength(puce, font=fc)
d.rounded_rectangle((Q[0] + 36, Q[1] + 34, Q[0] + 36 + pw + 32, Q[1] + 84), 12, fill=(229, 240, 251))
d.text((Q[0] + 52, Q[1] + 40), puce, font=fc, fill=BLEU_MB)
fq = F('Lato-Regular.ttf', 34)
mots, lignes, cur = TX['question'].split(), [], ''
for m in mots:
    essai = (cur + ' ' + m).strip()
    if d.textlength(essai, font=fq) > Q[2] - Q[0] - 80 and cur:
        lignes.append(cur); cur = m
    else:
        cur = essai
lignes.append(cur)
for i, l in enumerate(lignes[:2]):
    d.text((Q[0] + 40, Q[1] + 104 + i * 42 - (20 if len(lignes) > 1 else 0)), l, font=fq, fill=MARINE)
sauver(im, 'intro_question.png')

# flèche + étiquette « Metabot »
im = calque(); d = ImageDraw.Draw(im)
d.line((Q[2] + 50, YC, C[0] - 80, YC), fill=BLANC, width=10)
d.polygon([(C[0] - 40, YC), (C[0] - 88, YC - 32), (C[0] - 88, YC + 32)], fill=BLANC)
fe = F('Lato-Bold.ttf', 32)
d.text(((Q[2] + C[0]) / 2 - 10 - d.textlength(TX['fleche'], font=fe) / 2, YC - 76), TX['fleche'], font=fe, fill=BLANC)
sauver(im, 'intro_fleche.png')

# bloc SQL : lignes ajoutées sur fond vert (diff « modifications proposées »), coloration de l'éditeur
im = calque(); im = ombre(im, C, 20, alpha=90); d = ImageDraw.Draw(im)
d.rounded_rectangle(C, 20, fill=SOMBRE, outline=SOMBRE_BORD, width=2)
fm = FM(27)
COUL = {'k': (130, 140, 255), 's': (120, 200, 110), 't': (225, 230, 235)}
y = C[1] + 30
for n, ligne in enumerate(TX['sql']):
    d.rectangle((C[0] + 14, y - 4, C[2] - 14, y + 34), fill=VERT_DIFF)
    d.text((C[0] + 24, y), str(n + 1), font=FM(22), fill=(110, 125, 140))
    x = C[0] + 66
    for morceau in ligne:                      # [[type, texte], …]
        typ, txt = morceau
        d.text((x, y), txt, font=fm, fill=COUL[typ]); x += d.textlength(txt, font=fm)
    y += 40
sauver(im, 'intro_sql.png')

# ---------------------------------------------------------------- 2. carte de fin
cap_path = os.path.join(HERE, 'fin_capture.png')
T_CAPTURE = 84.6   # tableau des résultats, après le dézoom
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in sorted(anc) if t >= T_CAPTURE)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(reel + t0), '-i', sys.argv[1], '-frames:v', '1', '-f', 'image2pipe',
                          '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    Image.open(io.BytesIO(raw)).convert('RGB').save(cap_path)
cap = Image.open(cap_path).convert('RGB')
cw, ch = cap.size
cap = cap.crop((0, int(ch * 0.50), int(cw * 0.62), ch))      # tableau des résultats (lisible en vignette)
fondf = np.asarray(bords(Image.open(os.path.join(OUT, 'base_fin_fond.png')).convert('RGB'))).copy()
Image.fromarray(fondf).save(os.path.join(OUT, 'fin_fond.png'))
Image.open(os.path.join(OUT, 'base_fin_uni.png')).convert('RGB').save(os.path.join(OUT, 'fin_uni.png'))
el = Image.fromarray(fondf.copy()); d = ImageDraw.Draw(el)
X0, Y0, X1, Y1, R = 997, 358, 1624, 705, 12
ww, hh = X1 - X0, Y1 - Y0
sw, sh = cap.size
k = max(ww / sw, hh / sh)
v = cap.resize((round(sw * k), round(sh * k)), Image.LANCZOS).crop((0, 0, ww, hh))
msk = Image.new('L', (ww, hh), 0); ImageDraw.Draw(msk).rounded_rectangle((0, 0, ww - 1, hh - 1), R, fill=255)
el.paste(v, (X0, Y0), msk)
d.ellipse((268, 376, 594, 704), fill=BLANC)
logo(d, 431, 539, plein=BLEU_MB, pale=(190, 215, 240))
a = Image.new('L', (W, H), 0); da = ImageDraw.Draw(a)
da.ellipse((268, 376, 594, 704), fill=255); da.rounded_rectangle((X0 - 15, Y0 - 14, X1 + 16, Y1 + 15), 22, fill=255)
el.putalpha(a.filter(ImageFilter.GaussianBlur(4))); el.save(os.path.join(OUT, 'fin_elements.png'))
ti = Image.fromarray(fondf.copy()); dt = ImageDraw.Draw(ti)
f1 = F('Lato-Black.ttf', 56)
t = TX.get('fin_titre', 'Merci de votre attention !')
dt.text((1310 - dt.textlength(t, font=f1) / 2, 240), t, font=f1, fill=MARINE)
a = Image.new('L', (W, H), 0); ImageDraw.Draw(a).rectangle((960, 225, 1660, 325), fill=255)
ti.putalpha(a.filter(ImageFilter.GaussianBlur(6))); ti.save(os.path.join(OUT, 'fin_titre.png'))
full = Image.alpha_composite(Image.fromarray(fondf).convert('RGBA'), el)
full = Image.alpha_composite(full, ti)
full.convert('RGB').save(os.path.join(OUT, 'fin_fr.png'))
# planche de contrôle
ctrl = Image.new('RGB', (W, 540))
im = Image.open(os.path.join(OUT, 'intro_fond.png')).convert('RGBA')
for b in ['intro_titre', 'intro_question', 'intro_fleche', 'intro_sql']:
    im.alpha_composite(Image.open(os.path.join(OUT, b + '.png')).convert('RGBA'))
ctrl.paste(im.convert('RGB').resize((960, 540)), (0, 0))
ctrl.paste(full.convert('RGB').resize((960, 540)), (960, 0))
ctrl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
