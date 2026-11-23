#!/usr/bin/env python3
"""Cartes animées FR de « Créer une alerte sur une question » (création originale, montage.cartes).

Même style que les cartes de la série (077, share-a-public-link, what-is-a-metric) : fond bleu et paysage au trait pour
l'intro, fond clair au paysage pour la fin ; fonds REPRIS de projets/new-in-metabase-60-visualization-improvements/cartes/
(filets de 2 px des bords corrigés, cf. RETEX §64).

  intro_fond, intro_titre        carte de titre (logo de points, titre)
  intro_s1, intro_s2, intro_s3   schéma qui se construit : question (courbe + ligne d'objectif franchie) -> alerte (cloche)
                                 -> e-mail ; la courbe dépasse l'objectif (point orange), la cloche « sonne »
  fin_uni, fin_fond, fin_elements, carte de fin : voile clair, disque au logo, vignette = capture réelle (e-mail d'alerte),
  fin_titre, fin_c1, fin_c2,     titre, comparaison abonnement / alerte (une ligne chacune), « Voir aussi » + étiquette
  fin_voir, fin_l1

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
BLEU = (79, 156, 226)
BLEU_MB = (80, 158, 227)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
GRIS = (110, 125, 145)
ORANGE = (237, 133, 49)
VERT = (136, 191, 77)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
T_CAPTURE = 47.6   # e-mail d'alerte ouvert dans la messagerie (graphique + objectif atteint)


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
def picto_courbe(d, cx, cy):
    """mini graphique : ligne d'objectif en pointillés, courbe qui la franchit, dernier point orange"""
    x0, y0, w, h = cx - 100, cy - 62, 200, 124
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 12, outline=(205, 220, 235), width=3, fill=(248, 251, 254))
    gy = y0 + 42
    for x in range(int(x0 + 14), int(x0 + w - 14), 16):
        d.line((x, gy, x + 8, gy), fill=(90, 100, 115), width=3)
    pts = [(x0 + 18, y0 + 96), (x0 + 50, y0 + 58), (x0 + 82, y0 + 92), (x0 + 114, y0 + 74), (x0 + 146, y0 + 62), (x0 + 180, y0 + 28)]
    d.line(pts, fill=BLEU_MB, width=6, joint='curve')
    for p in pts[:-1]:
        d.ellipse((p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5), fill=BLANC, outline=BLEU_MB, width=3)
    px, py = pts[-1]
    d.ellipse((px - 10, py - 10, px + 10, py + 10), fill=ORANGE, outline=BLANC, width=3)


def picto_cloche(d, cx, cy, coul=BLEU_MB, s=1.0):
    """cloche d'alerte (même idée que l'icône « alert » de Metabase) avec ondes"""
    d.ellipse((cx - 13 * s, cy - 70 * s, cx + 13 * s, cy - 44 * s), fill=coul)
    d.pieslice((cx - 50 * s, cy - 58 * s, cx + 50 * s, cy + 42 * s), 180, 360, fill=coul)
    d.rectangle((cx - 50 * s, cy - 8 * s, cx + 50 * s, cy + 22 * s), fill=coul)
    d.rounded_rectangle((cx - 66 * s, cy + 18 * s, cx + 66 * s, cy + 34 * s), 8 * s, fill=coul)
    d.ellipse((cx - 16 * s, cy + 30 * s, cx + 16 * s, cy + 58 * s), fill=coul)
    if s < 0.5: return   # petite cloche (carte de fin) : sans ondes
    for r, a in ((78, 9), (98, 7)):
        d.arc((cx - r * s, cy - r * s - 6 * s, cx + r * s, cy + r * s - 6 * s), 200, 240, fill=ORANGE, width=max(2, int(a * s)))
        d.arc((cx - r * s, cy - r * s - 6 * s, cx + r * s, cy + r * s - 6 * s), 300, 340, fill=ORANGE, width=max(2, int(a * s)))


def picto_mail(d, cx, cy):
    x0, y0, w, h = cx - 86, cy - 58, 172, 116
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 12, fill=(235, 243, 251), outline=BLEU_MB, width=6)
    d.line([(x0 + 8, y0 + 10), (cx, cy + 8), (x0 + w - 8, y0 + 10)], fill=BLEU_MB, width=6, joint='curve')
    # pastille « 1 » (nouveau message)
    bx, by = x0 + w - 4, y0 + 4
    d.ellipse((bx - 24, by - 24, bx + 24, by + 24), fill=ORANGE, outline=BLANC, width=4)
    centre(d, '1', F('Lato-Black.ttf', 30), bx, by - 19, BLANC)


def picto_tableau(d, cx, cy, s=1.0):
    """petit tableau de bord (pour la ligne « abonnement » de la fin)"""
    x0, y0 = cx - 26 * s, cy - 20 * s
    d.rounded_rectangle((x0, y0, x0 + 52 * s, y0 + 40 * s), 6, outline=BLEU_MB, width=4)
    d.rectangle((x0 + 8 * s, y0 + 8 * s, x0 + 22 * s, y0 + 32 * s), fill=BLEU_MB)
    d.rectangle((x0 + 28 * s, y0 + 8 * s, x0 + 44 * s, y0 + 18 * s), fill=BLEU_MB)
    d.rectangle((x0 + 28 * s, y0 + 22 * s, x0 + 44 * s, y0 + 32 * s), fill=BLEU_MB)


def fleche(d, x0, x1, y, coul=BLANC):
    for x in range(int(x0), int(x1) - 26, 22):
        d.rounded_rectangle((x, y - 4, x + 12, y + 4), 4, fill=coul)
    d.polygon([(x1, y), (x1 - 22, y - 15), (x1 - 22, y + 15)], fill=coul)


# ---------------------------------------------------------------- 1. carte de titre + schéma
fond = Image.open(os.path.join(SERIE, 'intro_fond.png')).convert('RGBA')
sauver(fond, 'intro_fond')
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 170)
centre(d, TX['titre'], F('Lato-Black.ttf', 68), 960, 270, BLANC)
sauver(ti, 'intro_titre')

CY, CW, CH = 540, 350, 240
XS = [520, 960, 1400]
fl = F('Lato-Bold.ttf', 30)
for k, cx in enumerate(XS):
    c = calque()
    if k > 0:   # chaque carte arrive avec la flèche qui la relie à la précédente
        fleche(ImageDraw.Draw(c), XS[k - 1] + CW / 2 + 14, cx - CW / 2 - 14, CY - 20)
    boite = (cx - CW / 2, CY - CH / 2, cx + CW / 2, CY + CH / 2)
    c = carte_blanche(c, boite)
    dc = ImageDraw.Draw(c)
    if k == 0:
        picto_courbe(dc, cx, CY - 28)
    elif k == 1:
        picto_cloche(dc, cx, CY - 30, s=0.95)
    else:
        picto_mail(dc, cx, CY - 26)
    centre(dc, TX['schema'][k], fl, cx, CY + 66, MARINE)
    sauver(c, f'intro_s{k + 1}')

# ---------------------------------------------------------------- 2. carte de fin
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
DX, DY, DR = 520, 500, 165
el = ombre(el, (DX - DR, DY - DR, DX + DR, DY + DR), DR, flou=20, alpha=45)
d = ImageDraw.Draw(el)
d.ellipse((DX - DR, DY - DR, DX + DR, DY + DR), fill=BLANC)
logo(d, DX, DY, plein=BLEU_MB, pale=(190, 215, 240))
VX0, VY0, VW = 900, 300, 640
if os.path.exists(cap_path):
    cap = Image.open(cap_path).convert('RGB')
    vh = round(VW * cap.size[1] / cap.size[0])
    vg = cap.resize((VW, vh), Image.LANCZOS)
    el = ombre(el, (VX0, VY0, VX0 + VW, VY0 + vh), 14, flou=16, alpha=55)
    m = Image.new('L', (VW, vh), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, VW - 1, vh - 1), 14, fill=255)
    el.paste(vg, (VX0, VY0), m)
    ImageDraw.Draw(el).rounded_rectangle((VX0, VY0, VX0 + VW, VY0 + vh), 14, outline=(210, 224, 238), width=2)
else:
    vh = 360
sauver(el, 'fin_elements')
t = calque(); d = ImageDraw.Draw(t)
centre(d, TX['fin_titre'], F('Lato-Black.ttf', 56), VX0 + VW / 2, 200, MARINE)
sauver(t, 'fin_titre')
# comparaison abonnement / alerte (écho de la dernière réplique)
fc = F('Lato-Bold.ttf', 30)
y = VY0 + vh + 34
for k, (cle, pic) in enumerate((('abonnement', 'tableau'), ('alerte', 'cloche'))):
    c = calque(); dc = ImageDraw.Draw(c)
    yy = y + k * 62
    ix, iy = VX0 + 26, yy + 20
    dc.ellipse((ix - 26, iy - 26, ix + 26, iy + 26), fill=BLANC, outline=(200, 220, 240), width=2)
    if pic == 'tableau':
        picto_tableau(dc, ix, iy, s=0.62)
    else:
        picto_cloche(dc, ix, iy + 2, s=0.26)
    dc.text((VX0 + 66, yy), TX['comparaison'][cle], font=fc, fill=MARINE)
    sauver(c, f'fin_c{k + 1}')
fv = F('Lato-Bold.ttf', 28)
yv = y + 2 * 62 + 22
c = calque(); d = ImageDraw.Draw(c)
d.text((VX0, yv + 12), TX['fin_voir_aussi'], font=fv, fill=GRIS)
sauver(c, 'fin_voir')
x = VX0 + d.textlength(TX['fin_voir_aussi'], font=fv) + 22
for k, l in enumerate(TX['fin_liens'][:2]):
    c = calque(); dc = ImageDraw.Draw(c)
    lw = dc.textlength(l, font=fv) + 44
    c = ombre(c, (x, yv, x + lw, yv + 56), 28, flou=8, alpha=40, dy=3)
    dc = ImageDraw.Draw(c)
    dc.rounded_rectangle((x, yv, x + lw, yv + 56), 28, fill=BLANC, outline=(200, 220, 240), width=2)
    dc.text((x + 22, yv + 11), l, font=fv, fill=BLEU_MB)
    sauver(c, f'fin_l{k + 1}')
    x += lw + 16


# ---------------------------------------------------------------- planche de contrôle
def pile(noms, base=None):
    im = (base or Image.new('RGBA', (W, H), (90, 90, 90, 255))).copy()
    for n in noms:
        if os.path.exists(os.path.join(OUT, n + '.png')):
            im.alpha_composite(Image.open(os.path.join(OUT, n + '.png')).convert('RGBA'))
    return im.convert('RGB')


vues = [pile(['intro_fond', 'intro_titre', 'intro_s1', 'intro_s2', 'intro_s3']),
        pile(['fin_fond', 'fin_elements', 'fin_titre', 'fin_c1', 'fin_c2', 'fin_voir', 'fin_l1', 'fin_l2'])]
ctrl = Image.new('RGB', (W, H // 2))
for i, v in enumerate(vues):
    ctrl.paste(v.resize((960, 540)), (i * 960, 0))
ctrl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
