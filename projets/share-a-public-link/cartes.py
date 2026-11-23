#!/usr/bin/env python3
"""Cartes animées FR de « Partager un tableau de bord par lien public » (création originale, montage.cartes).

Même style que les cartes de la série (077 « Améliorations des visualisations », 059, 052) : fond bleu de la démo
(#4F9CE2) et paysage au trait pour l'intro, fond clair au paysage pour la fin. Les deux fonds sont REPRIS tels quels de
projets/new-in-metabase-60-visualization-improvements/cartes/ (déjà extraits de la carte officielle Metabase).

  intro_fond, intro_titre                 carte de titre (logo de points, titre)
  intro_s1, intro_s2, intro_s3            schéma qui se construit sur la 1re réplique : tableau de bord -> lien public ->
                                          destinataire sans compte (pictos dessinés, flèches)
  prive                                   badge « navigation privée » au-dessus de la fenêtre pendant la vue publique
  prec_fond, prec_l1.., prec_ok           carte « précautions » posée sur la vue publique (voile, encart, lignes une à une)
  fin_uni, fin_fond, fin_elements,        carte de fin : voile clair qui descend, disque au logo, vignette = capture réelle
  fin_titre, fin_l1, fin_l2               du tableau de bord public filtré, titre, « Voir aussi » + 2 étiquettes

Textes : cartes_fr.json. Usage : python3 cartes.py [raw.mkv]  (avec la prise : vignette de fin extraite de la prise,
à l'instant T_CAPTURE recalé par anchors.json ; sans argument, réutilise fin_capture.png)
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
BLEU_MB = (80, 158, 227)       # bleu Metabase (#509EE3)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
GRIS = (110, 125, 145)
ORANGE = (237, 133, 49)
VERT = (136, 191, 77)
VIOLET = (113, 114, 173)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
T_CAPTURE = 44.8   # vue publique filtrée sur Gizmo, graphique chargé, curseur hors des barres (vignette de fin)


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom + '.png')); return nom


def centre(d, txt, f, cx, y, fill):
    d.text((cx - d.textlength(txt, font=f) / 2, y), txt, font=f, fill=fill)


def logo(d, cx, cy, pas=26, r=9, plein=BLANC, pale=(170, 205, 238)):
    """logo de points Metabase (même motif que composer.py / 077)"""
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


# ---------------------------------------------------------------- pictos (dessinés, sur une carte blanche)
def picto_tableau(d, cx, cy):
    """mini tableau de bord : en-tête, chiffre clé, barres et courbe (couleurs de la démo)"""
    x0, y0 = cx - 92, cy - 62
    d.rounded_rectangle((x0, y0, x0 + 184, y0 + 124), 12, outline=(205, 220, 235), width=3, fill=(248, 251, 254))
    d.rounded_rectangle((x0 + 14, y0 + 14, x0 + 80, y0 + 22), 4, fill=(190, 205, 222))
    d.rounded_rectangle((x0 + 14, y0 + 32, x0 + 62, y0 + 48), 4, fill=MARINE)
    for k, h in enumerate([18, 30, 26, 44, 58]):
        bx = x0 + 78 + k * 19
        d.rounded_rectangle((bx, y0 + 110 - h, bx + 13, y0 + 110), 3, fill=VIOLET)
    pts = [(x0 + 84, y0 + 96), (x0 + 103, y0 + 86), (x0 + 122, y0 + 80), (x0 + 141, y0 + 64), (x0 + 160, y0 + 46)]
    d.line(pts, fill=VERT, width=5, joint='curve')
    d.rounded_rectangle((x0 + 14, y0 + 62, x0 + 66, y0 + 110), 6, fill=(225, 236, 247))


def picto_lien(cx, cy, s=1.0):
    """maillons de chaîne (icône « lien ») en calque, tournés à -45°"""
    t = Image.new('RGBA', (300, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    w, h, e = 112 * s, 56 * s, 13 * s
    for dx in (-44 * s, 44 * s):
        d.rounded_rectangle((150 + dx - w / 2, 150 - h / 2, 150 + dx + w / 2, 150 + h / 2), h / 2, outline=BLEU_MB, width=int(e))
    t = t.rotate(45, resample=Image.BICUBIC)
    return t, (int(cx - 150), int(cy - 150))


def picto_personne(d, cx, cy):
    d.ellipse((cx - 30, cy - 66, cx + 30, cy - 6), fill=MARINE)
    d.rounded_rectangle((cx - 56, cy + 6, cx + 56, cy + 74), 40, fill=MARINE)
    d.rectangle((cx - 60, cy + 56, cx + 60, cy + 80), fill=BLANC)


def fleche(d, x0, x1, y, coul=BLANC):
    for x in range(int(x0), int(x1) - 26, 22):
        d.rounded_rectangle((x, y - 4, x + 12, y + 4), 4, fill=coul)
    d.polygon([(x1, y), (x1 - 22, y - 15), (x1 - 22, y + 15)], fill=coul)


# ---------------------------------------------------------------- 1. carte de titre + schéma
fond = Image.open(os.path.join(SERIE, 'intro_fond.png')).convert('RGBA')
sauver(fond, 'intro_fond')
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 170)
ft = F('Lato-Black.ttf', 68)
centre(d, TX['titre'], ft, 960, 270, BLANC)
sauver(ti, 'intro_titre')

CY, CW, CH = 520, 350, 230            # cartes du schéma : centre vertical, taille
XS = [520, 960, 1400]
fl = F('Lato-Bold.ttf', 30)
for k, cx in enumerate(XS):
    c = calque()
    if k == 1:   # le lien relie le tableau de bord et le client : les deux flèches arrivent avec lui (voix : « … à un
        #              client sans compte ? Le lien public ! », la carte 3 apparaît avant la carte 2)
        for a in (0, 1):
            fleche(ImageDraw.Draw(c), XS[a] + CW / 2 + 14, XS[a + 1] - CW / 2 - 14, CY - 20)
    boite = (cx - CW / 2, CY - CH / 2, cx + CW / 2, CY + CH / 2)
    c = carte_blanche(c, boite)
    dc = ImageDraw.Draw(c)
    if k == 0:
        picto_tableau(dc, cx, CY - 26)
    elif k == 1:
        t, pos = picto_lien(cx, CY - 26)
        c.alpha_composite(t, pos)
        dc = ImageDraw.Draw(c)
    else:
        picto_personne(dc, cx, CY - 40)
        # pastille « sans compte » : cercle barré
        bx, by = cx + 52, CY - 70
        dc.ellipse((bx - 24, by - 24, bx + 24, by + 24), fill=BLANC)
        dc.ellipse((bx - 20, by - 20, bx + 20, by + 20), outline=ORANGE, width=6)
        dc.line((bx - 13, by + 13, bx + 13, by - 13), fill=ORANGE, width=6)
    centre(dc, TX['schema'][k], fl, cx, CY + 58, MARINE)
    sauver(c, f'intro_s{k + 1}')

# ---------------------------------------------------------------- 2. badge « navigation privée » (au-dessus de la fenêtre)
b = calque(); d = ImageDraw.Draw(b)
fb = F('Lato-Bold.ttf', 27)
txt = TX['prive']
lw = d.textlength(txt, font=fb) + 104
x0, y0, hb = 960 - lw / 2, 26, 52
b = ombre(b, (x0, y0, x0 + lw, y0 + hb), hb / 2, flou=10, alpha=60, dy=4)
d = ImageDraw.Draw(b)
d.rounded_rectangle((x0, y0, x0 + lw, y0 + hb), hb / 2, fill=(53, 54, 58))
# picto « navigation privée » : chapeau + lunettes
ix, iy = x0 + 44, y0 + hb / 2
d.polygon([(ix - 19, iy - 3), (ix + 19, iy - 3), (ix + 13, iy - 18), (ix - 13, iy - 18)], fill=BLANC)
d.rounded_rectangle((ix - 24, iy - 5, ix + 24, iy - 1), 2, fill=BLANC)
for gx in (ix - 11, ix + 11):
    d.ellipse((gx - 8, iy + 3, gx + 8, iy + 17), outline=BLANC, width=3)
d.line((ix - 3, iy + 9, ix + 3, iy + 9), fill=BLANC, width=3)
d.text((x0 + 78, y0 + 10), txt, font=fb, fill=BLANC)
sauver(b, 'prive')

# ---------------------------------------------------------------- 3. carte « précautions »
v = Image.new('RGBA', (W, H), (12, 30, 55, 110))
nl = len(TX['precautions'])
PW, PH = 1000, 190 + 74 * nl
px0, py0 = 960 - PW / 2, 540 - PH / 2 + 20
v = carte_blanche(v, (px0, py0, px0 + PW, py0 + PH), r=28)
d = ImageDraw.Draw(v)
# triangle d'avertissement
tx, ty = px0 + 78, py0 + 78
d.rounded_rectangle((tx - 38, ty - 38, tx + 38, ty + 38), 20, fill=(253, 240, 228))
d.polygon([(tx, ty - 24), (tx + 26, ty + 21), (tx - 26, ty + 21)], fill=ORANGE)
d.rounded_rectangle((tx - 3, ty - 9, tx + 3, ty + 8), 2, fill=BLANC)
d.ellipse((tx - 4, ty + 11, tx + 4, ty + 18), fill=BLANC)
d.text((px0 + 140, py0 + 50), TX['precautions_titre'], font=F('Lato-Black.ttf', 48), fill=MARINE)
sauver(v, 'prec_fond')
fp = F('Lato-Bold.ttf', 36)
for k, l in enumerate(TX['precautions']):
    c = calque(); dc = ImageDraw.Draw(c)
    y = py0 + 150 + k * 74
    dc.ellipse((px0 + 66, y + 9, px0 + 90, y + 33), fill=ORANGE)
    dc.text((px0 + 116, y), l, font=fp, fill=MARINE)
    sauver(c, f'prec_l{k + 1}')

# ---------------------------------------------------------------- 4. carte de fin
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
for im_ in (ff, fu):   # QA : colonnes 0-1 et 1918-1919 quasi noires dans les fonds de 077 -> couleur du fond
    ImageDraw.Draw(im_).rectangle((0, 0, 1, H - 1), fill=(235, 244, 251))
    ImageDraw.Draw(im_).rectangle((W - 2, 0, W - 1, H - 1), fill=(235, 244, 251))
ff.save(os.path.join(OUT, 'fin_fond.png'))
fu.save(os.path.join(OUT, 'fin_uni.png'))
el = calque()
# disque au logo (comme la carte de fin de la série)
DX, DY, DR = 560, 470, 165
el = ombre(el, (DX - DR, DY - DR, DX + DR, DY + DR), DR, flou=20, alpha=45)
d = ImageDraw.Draw(el)
d.ellipse((DX - DR, DY - DR, DX + DR, DY + DR), fill=BLANC)
logo(d, DX, DY, plein=BLEU_MB, pale=(190, 215, 240))
# vignette : vue publique réelle (tableau de bord filtré)
if os.path.exists(cap_path):
    cap = Image.open(cap_path).convert('RGB')
    vx0, vy0, vw = 1000, 330, 600
    vh = round(vw * cap.size[1] / cap.size[0])
    vg = cap.resize((vw, vh), Image.LANCZOS)
    el = ombre(el, (vx0, vy0, vx0 + vw, vy0 + vh), 14, flou=16, alpha=55)
    m = Image.new('L', (vw, vh), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, vw - 1, vh - 1), 14, fill=255)
    el.paste(vg, (vx0, vy0), m)
    ImageDraw.Draw(el).rounded_rectangle((vx0, vy0, vx0 + vw, vy0 + vh), 14, outline=(210, 224, 238), width=2)
sauver(el, 'fin_elements')
t = calque(); d = ImageDraw.Draw(t)
centre(d, TX['fin_titre'], F('Lato-Black.ttf', 56), 1300, 236, MARINE)
sauver(t, 'fin_titre')
fv = F('Lato-Bold.ttf', 28)
y = 330 + 340 + 34
c = calque(); d = ImageDraw.Draw(c)
d.text((1000, y + 12), TX['fin_voir_aussi'], font=fv, fill=GRIS)
sauver(c, 'fin_voir')
x = 1000 + d.textlength(TX['fin_voir_aussi'], font=fv) + 22
fc = F('Lato-Bold.ttf', 28)
for k, l in enumerate(TX['fin_liens']):
    c = calque(); dc = ImageDraw.Draw(c)
    lw = dc.textlength(l, font=fc) + 44
    c = ombre(c, (x, y, x + lw, y + 56), 28, flou=8, alpha=40, dy=3)
    dc = ImageDraw.Draw(c)
    dc.rounded_rectangle((x, y, x + lw, y + 56), 28, fill=BLANC, outline=(200, 220, 240), width=2)
    dc.text((x + 22, y + 11), l, font=fc, fill=BLEU_MB)
    sauver(c, f'fin_l{k + 1}')
    x += lw + 16

# ---------------------------------------------------------------- planche de contrôle
def pile(noms, base=None):
    im = (base or Image.new('RGBA', (W, H), (90, 90, 90, 255))).copy()
    for n in noms: im.alpha_composite(Image.open(os.path.join(OUT, n + '.png')).convert('RGBA'))
    return im.convert('RGB')


demo = Image.new('RGBA', (W, H), BLEU + (255,))
if os.path.exists(cap_path):
    demo.paste(Image.open(cap_path).convert('RGB').resize((1600, 900)), (160, 100))
vues = [pile(['intro_fond', 'intro_titre', 'intro_s1', 'intro_s2', 'intro_s3']), pile(['prive'], demo),
        pile(['prive', 'prec_fond'] + [f'prec_l{k + 1}' for k in range(nl)], demo),
        pile(['fin_fond', 'fin_elements', 'fin_titre', 'fin_voir', 'fin_l1', 'fin_l2'])]
ctrl = Image.new('RGB', (W, H))
for i, v in enumerate(vues):
    ctrl.paste(v.resize((960, 540)), ((i % 2) * 960, (i // 2) * 540))
ctrl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
