#!/usr/bin/env python3
"""Cartes animées de « Les transformations dans Metabase » (création originale, montage.cartes), style clair de la série.

Même style que les cartes des créations originales (create-an-alert, what-is-a-metric) : fond bleu et paysage au trait pour
l'intro, fond clair pour la fin ; fonds REPRIS de projets/new-in-metabase-60-visualization-improvements/cartes/
(filets de 2 px des bords corrigés, cf. RETEX §64).

  intro_fond, intro_titre            carte de titre (logo de points, titre)
  intro_s1 … intro_s4                schéma qui se construit : tables brutes -> transformation -> nouvelle table -> questions
  intro_c1, intro_c2                 comparaison : question / modèle (recalculés) vs transformation (préparée une fois)
  fin_uni, fin_fond, fin_elements,   carte de résumé : voile clair, vignette = capture réelle (réglages incrémentaux),
  fin_titre, fin_r1 … fin_r4         titre « En résumé », quatre points qui apparaissent avec la voix

Textes : cartes_fr.json. Usage : python3 cartes.py [raw.mkv]  (avec la prise : vignette extraite à T_CAPTURE recalé par
anchors.json ; sans argument, réutilise fin_capture.png)
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
POL = os.path.join(RAC, 'outils/montage/polices')
SERIE = os.path.join(RAC, 'projets/new-in-metabase-60-visualization-improvements/cartes')
OUT = os.path.join(HERE, 'cartes')
os.makedirs(OUT, exist_ok=True)
TX = json.load(open(os.environ.get('CARTES_FR', os.path.join(HERE, 'cartes_fr.json')), encoding='utf-8'))
W, H = 1920, 1080
BLEU_MB = (80, 158, 227)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
GRIS = (110, 125, 145)
GRIS_C = (205, 220, 235)
VERT = (84, 163, 64)
ORANGE = (237, 133, 49)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
T_CAPTURE = 163.0   # réglages incrémentaux remplis (champ, lookback 3 jours, clé de fusion)


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom + '.png')); return nom


def centre(d, txt, f, cx, y, fill):
    d.text((cx - d.textlength(txt, font=f) / 2, y), txt, font=f, fill=fill)


def logo(d, cx, cy, pas=26, r=9, plein=BLANC, pale=(170, 205, 238)):
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                p = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if p else pale)


def ombre(im, boite, rayon, flou=18, alpha=70, dy=8, teinte=(10, 40, 80)):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    n = Image.new('RGBA', (W, H), teinte + (255,)); n.putalpha(o)
    return Image.alpha_composite(im, n)


def carte_blanche(im, boite, r=26):
    im = ombre(im, boite, r, alpha=80)
    ImageDraw.Draw(im).rounded_rectangle(boite, r, fill=BLANC)
    return im


# ---------------------------------------------------------------- pictos
def picto_table(d, cx, cy, w=120, h=84, coul=BLEU_MB, plein=False):
    x0, y0 = cx - w / 2, cy - h / 2
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 8, outline=coul, width=4, fill=(235, 243, 251) if plein else BLANC)
    d.rounded_rectangle((x0, y0, x0 + w, y0 + 20), 8, fill=coul)
    d.rectangle((x0, y0 + 12, x0 + w, y0 + 20), fill=coul)
    for k in (1, 2):
        y = y0 + 20 + k * (h - 20) / 3
        d.line((x0 + 4, y, x0 + w - 4, y), fill=coul, width=3)
    d.line((x0 + w * 0.4, y0 + 20, x0 + w * 0.4, y0 + h - 4), fill=coul, width=3)


def picto_brutes(d, cx, cy):
    picto_table(d, cx - 30, cy - 16, w=108, h=76, coul=(150, 170, 190))
    picto_table(d, cx + 30, cy + 16, w=108, h=76, coul=(150, 170, 190))


def picto_transfo(d, cx, cy):
    """bloc de code SQL + astérisque de l'icône « transformation » de Metabase"""
    x0, y0, w, h = cx - 78, cy - 54, 156, 108
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 12, fill=(240, 246, 252), outline=BLEU_MB, width=4)
    f = F('Lato-Black.ttf', 30)
    d.text((x0 + 16, y0 + 12), 'SQL', font=f, fill=BLEU_MB)
    for k, l in enumerate((90, 60, 100)):
        y = y0 + 58 + k * 16
        d.rounded_rectangle((x0 + 16, y, x0 + 16 + l, y + 7), 3, fill=(170, 200, 232))
    ax, ay, r = x0 + w - 34, y0 + 30, 17
    import math
    for a in (90, 30, 150):
        t = math.radians(a)
        d.line((ax - r * math.cos(t), ay - r * math.sin(t), ax + r * math.cos(t), ay + r * math.sin(t)), fill=BLEU_MB, width=6)


def picto_base(d, cx, cy):
    """cylindre (base de données) avec une table neuve devant"""
    x0, x1, yt, yb = cx - 62, cx + 38, cy - 50, cy + 44
    d.rectangle((x0, yt, x1, yb), fill=(235, 243, 251))
    d.ellipse((x0, yb - 16, x1, yb + 16), fill=(235, 243, 251), outline=GRIS_C, width=4)
    d.rectangle((x0 + 2, yt, x1 - 2, yb), fill=(235, 243, 251))
    d.line((x0, yt, x0, yb), fill=GRIS_C, width=4); d.line((x1, yt, x1, yb), fill=GRIS_C, width=4)
    d.ellipse((x0, yt - 16, x1, yt + 16), fill=BLANC, outline=GRIS_C, width=4)
    picto_table(d, cx + 34, cy + 18, w=92, h=66, coul=VERT, plein=True)


def picto_graphe(d, cx, cy):
    x0, y0 = cx - 70, cy - 52
    d.line((x0, y0, x0, y0 + 104, x0 + 140, y0 + 104), fill=GRIS_C, width=4)
    for k, hh in enumerate((46, 78, 60, 92)):
        x = x0 + 16 + k * 31
        d.rounded_rectangle((x, y0 + 100 - hh, x + 20, y0 + 100), 4, fill=BLEU_MB)


def fleche(d, x0, x1, y, coul=BLANC):
    for x in range(int(x0), int(x1) - 26, 22):
        d.rounded_rectangle((x, y - 4, x + 12, y + 4), 4, fill=coul)
    d.polygon([(x1, y), (x1 - 22, y - 15), (x1 - 22, y + 15)], fill=coul)


def coche(d, cx, cy, s=1.0, coul=VERT):
    d.ellipse((cx - 22 * s, cy - 22 * s, cx + 22 * s, cy + 22 * s), fill=coul)
    d.line([(cx - 10 * s, cy), (cx - 3 * s, cy + 8 * s), (cx + 11 * s, cy - 8 * s)], fill=BLANC, width=max(3, int(6 * s)), joint='curve')


def recalcul(d, cx, cy, s=1.0, coul=GRIS):
    d.arc((cx - 18 * s, cy - 18 * s, cx + 18 * s, cy + 18 * s), 40, 330, fill=coul, width=max(3, int(5 * s)))
    d.polygon([(cx + 18 * s, cy - 4 * s), (cx + 8 * s, cy - 16 * s), (cx + 24 * s, cy - 18 * s)], fill=coul)


# ---------------------------------------------------------------- 1. carte de titre + schéma
fond = Image.open(os.path.join(SERIE, 'intro_fond.png')).convert('RGBA')
sauver(fond, 'intro_fond')
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 150)
centre(d, TX['titre'], F('Lato-Black.ttf', 68), 960, 245, BLANC)
sauver(ti, 'intro_titre')

CY, CW, CH = 520, 300, 250
XS = [330, 743, 1157, 1570]
PICTOS = [picto_brutes, picto_transfo, picto_base, picto_graphe]
f1, f2 = F('Lato-Black.ttf', 32), F('Lato-Bold.ttf', 25)
for k, cx in enumerate(XS):
    c = calque()
    if k > 0:
        fleche(ImageDraw.Draw(c), XS[k - 1] + CW / 2 + 12, cx - CW / 2 - 12, CY - 10)
    c = carte_blanche(c, (cx - CW / 2, CY - CH / 2, cx + CW / 2, CY + CH / 2))
    dc = ImageDraw.Draw(c)
    PICTOS[k](dc, cx, CY - 36)
    titre, sous = TX['schema'][k]
    centre(dc, titre, f1, cx, CY + 44, MARINE)
    centre(dc, sous, f2, cx, CY + 84, GRIS)
    sauver(c, f'intro_s{k + 1}')

fc = F('Lato-Bold.ttf', 31)
for k, (cle, pic) in enumerate((('question', recalcul), ('transformation', coche))):
    c = calque(); dc = ImageDraw.Draw(c)
    txt = TX['comparaison'][cle]
    tw = dc.textlength(txt, font=fc)
    bw = tw + 110; x0 = 960 - bw / 2; y0 = 742 + k * 92
    c = ombre(c, (x0, y0, x0 + bw, y0 + 70), 35, flou=10, alpha=50, dy=4)
    dc = ImageDraw.Draw(c)
    dc.rounded_rectangle((x0, y0, x0 + bw, y0 + 70), 35, fill=BLANC if k else (238, 244, 250))
    pic(dc, x0 + 44, y0 + 35, s=0.9)
    dc.text((x0 + 80, y0 + 16), txt, font=fc, fill=MARINE if k else GRIS)
    sauver(c, f'intro_c{k + 1}')

# ---------------------------------------------------------------- 2. carte de résumé
cap_path = os.path.join(HERE, 'fin_capture.png')
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in sorted(anc) if t >= T_CAPTURE)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(reel + t0), '-i', sys.argv[1], '-frames:v', '1', '-f', 'image2pipe',
                          '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    Image.open(io.BytesIO(raw)).convert('RGB').save(cap_path)
ff = Image.open(os.path.join(SERIE, 'fin_fond.png')).convert('RGBA')
fu = Image.open(os.path.join(SERIE, 'fin_uni.png')).convert('RGB')
for im_ in (ff, fu):
    ImageDraw.Draw(im_).rectangle((0, 0, 1, H - 1), fill=(235, 244, 251))
    ImageDraw.Draw(im_).rectangle((W - 2, 0, W - 1, H - 1), fill=(235, 244, 251))
ff.save(os.path.join(OUT, 'fin_fond.png'))
fu.save(os.path.join(OUT, 'fin_uni.png'))
el = calque()
VX0, VY0, VW = 150, 290, 760
if os.path.exists(cap_path):
    cap = Image.open(cap_path).convert('RGB')
    vh = round(VW * cap.size[1] / cap.size[0])
    vg = cap.resize((VW, vh), Image.LANCZOS)
    el = ombre(el, (VX0, VY0, VX0 + VW, VY0 + vh), 14, flou=16, alpha=55)
    m = Image.new('L', (VW, vh), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, VW - 1, vh - 1), 14, fill=255)
    el.paste(vg, (VX0, VY0), m)
    ImageDraw.Draw(el).rounded_rectangle((VX0, VY0, VX0 + VW, VY0 + vh), 14, outline=(210, 224, 238), width=2)
else:
    vh = 430
sauver(el, 'fin_elements')
t = calque(); d = ImageDraw.Draw(t)
logo(d, 960, 120, pas=16, r=6, plein=BLEU_MB, pale=(190, 215, 240))
centre(d, TX['resume_titre'], F('Lato-Black.ttf', 60), 960, 180, MARINE)
sauver(t, 'fin_titre')
fr = F('Lato-Bold.ttf', 34)
RX, RY = 960, VY0 + 20
pas_r = max(92, (vh - 40) / 4)
LR = max(ImageDraw.Draw(calque()).textlength(x, font=fr) for x in TX['resume']) + 120
for k, txt in enumerate(TX['resume']):
    c = calque()
    y = RY + k * pas_r
    c = ombre(c, (RX, y, RX + LR, y + 76), 20, flou=10, alpha=40, dy=4)
    dc = ImageDraw.Draw(c)
    dc.rounded_rectangle((RX, y, RX + LR, y + 76), 20, fill=BLANC, outline=(210, 224, 238), width=2)
    coche(dc, RX + 44, y + 38, s=0.85)
    dc.text((RX + 84, y + 17), txt, font=fr, fill=MARINE)
    sauver(c, f'fin_r{k + 1}')


# ---------------------------------------------------------------- planche de contrôle
def pile(noms, base=None):
    im = (base or Image.new('RGBA', (W, H), (90, 90, 90, 255))).copy()
    for n in noms:
        if os.path.exists(os.path.join(OUT, n + '.png')):
            im.alpha_composite(Image.open(os.path.join(OUT, n + '.png')).convert('RGBA'))
    return im.convert('RGB')


vues = [pile(['intro_fond', 'intro_titre', 'intro_s1', 'intro_s2', 'intro_s3', 'intro_s4', 'intro_c1', 'intro_c2']),
        pile(['fin_fond', 'fin_elements', 'fin_titre', 'fin_r1', 'fin_r2', 'fin_r3', 'fin_r4'])]
ctrl = Image.new('RGB', (W, H // 2))
for i, v in enumerate(vues):
    ctrl.paste(v.resize((960, 540)), (i * 960, 0))
ctrl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
