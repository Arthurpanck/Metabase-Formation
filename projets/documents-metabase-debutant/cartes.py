#!/usr/bin/env python3
"""Cartes de montage de « Les documents Metabase » (refonte R5) et leur place dans config.json (montage.cartes).

Style commun de la série (REFONTE_2026-12 §1.5) : fond clair au paysage (repris de
projets/new-in-metabase-60-visualization-improvements/cartes/fin_fond.png, filets des bords corrigés), police Lato,
bleu Metabase. Pas de miniature d'ouverture ni de carte de fin (ajoutées par la passe commune).

  plan_fond, plan_titre, plan_p1..p4     carte d'ouverture : titre + les 4 parties qui apparaissent une à une
  sec1..sec4                             cartes de section (numéro dans un disque + titre)
  comp_fond, comp_doc, comp_tab          « Document ou tableau de bord ? » : deux colonnes
  abo_fond, abo_non, abo_a1, abo_a2      « Et l'abonnement ? » : non pour un document ; tableau de bord ; alerte
  badge_public                           pastille transparente au-dessus de la fenêtre (vue sans compte)
  recap_fond, recap_l1..l4               récapitulatif

Textes : cartes_fr.json ; instants : instants.json > "cartes" (calés sur les mots de la voix).
Usage : python3 cartes.py   (écrit cartes/*.png, cartes/controle.png et config.json > montage.cartes)
"""
import json, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(HERE, '../..')
POL = os.path.join(RAC, 'outils/montage/polices')
SERIE = os.path.join(RAC, 'projets/new-in-metabase-60-visualization-improvements/cartes')
OUT = os.path.join(HERE, 'cartes')
os.makedirs(OUT, exist_ok=True)
TX = json.load(open(os.environ.get('CARTES_FR', os.path.join(HERE, 'cartes_fr.json')), encoding='utf-8'))
K = json.load(open(os.path.join(HERE, 'instants.json'), encoding='utf-8'))['cartes']
W, H = 1920, 1080
BLEU = (80, 158, 227)
BLEU_PALE = (226, 239, 251)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
GRIS = (100, 116, 138)
ORANGE = (237, 133, 49)
VERT = (98, 165, 60)
ROUGE = (212, 87, 80)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)


def calque(): return Image.new('RGBA', (W, H), (0, 0, 0, 0))
def sauver(im, nom): im.save(os.path.join(OUT, nom + '.png')); return 'cartes/' + nom + '.png'
def centre(d, txt, f, cx, y, fill): d.text((cx - d.textlength(txt, font=f) / 2, y), txt, font=f, fill=fill)


def ombre(im, boite, rayon, flou=18, alpha=60, dy=8, teinte=(10, 40, 80)):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    n = Image.new('RGBA', (W, H), teinte + (255,)); n.putalpha(o)
    return Image.alpha_composite(im, n)


def carte_blanche(im, boite, r=24, bord=None):
    im = ombre(im, boite, r)
    ImageDraw.Draw(im).rounded_rectangle(boite, r, fill=BLANC, outline=bord, width=3 if bord else 0)
    return im


def logo(d, cx, cy, pas=20, r=7, plein=BLEU, pale=(190, 215, 240)):
    motif = ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]   # vrai logo Metabase (LOGO_METABASE de composer.py)
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                p = ch == 'x'
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if p else pale)


def pastille(d, cx, cy, n, r=34, fond=BLEU, f=None):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=fond)
    f = f or F('Lato-Black.ttf', int(r * 1.15))
    centre(d, str(n), f, cx, cy - r * 0.72, BLANC)


def coche(d, cx, cy, s=1.0, coul=VERT):
    d.line([(cx - 11 * s, cy), (cx - 3 * s, cy + 9 * s), (cx + 13 * s, cy - 10 * s)], fill=coul, width=int(5 * s), joint='curve')


def croix(d, cx, cy, s=1.0, coul=ROUGE):
    d.line([(cx - 10 * s, cy - 10 * s), (cx + 10 * s, cy + 10 * s)], fill=coul, width=int(5 * s))
    d.line([(cx - 10 * s, cy + 10 * s), (cx + 10 * s, cy - 10 * s)], fill=coul, width=int(5 * s))


# ---------------------------------------------------------------- pictos simples (traits, couleurs de Metabase)
def picto_document(d, cx, cy, s=1.0):
    x0, y0, w, h = cx - 46 * s, cy - 58 * s, 92 * s, 116 * s
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 10 * s, fill=BLANC, outline=BLEU, width=int(5 * s))
    for k in range(3):
        d.rounded_rectangle((x0 + 14 * s, y0 + (16 + 12 * k) * s, x0 + w - (14 + 18 * (k == 2)) * s, y0 + (21 + 12 * k) * s), 3, fill=(170, 195, 222))
    for k, hh in enumerate((22, 36, 28)):
        bx = x0 + (18 + 20 * k) * s
        d.rectangle((bx, y0 + (100 - hh) * s, bx + 13 * s, y0 + 100 * s), fill=BLEU)


def picto_tableau(d, cx, cy, s=1.0):
    x0, y0, w, h = cx - 60 * s, cy - 46 * s, 120 * s, 92 * s
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 10 * s, fill=BLANC, outline=BLEU, width=int(5 * s))
    d.rounded_rectangle((x0 + 12 * s, y0 + 12 * s, x0 + 54 * s, y0 + 42 * s), 5, fill=BLEU_PALE, outline=BLEU, width=2)
    d.rounded_rectangle((x0 + 62 * s, y0 + 12 * s, x0 + 108 * s, y0 + 42 * s), 5, fill=BLEU_PALE, outline=BLEU, width=2)
    d.rounded_rectangle((x0 + 12 * s, y0 + 50 * s, x0 + 108 * s, y0 + 80 * s), 5, fill=BLEU_PALE, outline=BLEU, width=2)
    d.line([(x0 + 20 * s, y0 + 72 * s), (x0 + 45 * s, y0 + 60 * s), (x0 + 70 * s, y0 + 66 * s), (x0 + 100 * s, y0 + 56 * s)], fill=BLEU, width=int(4 * s))


def picto_cloche(d, cx, cy, s=1.0, coul=BLEU):
    d.ellipse((cx - 9 * s, cy - 50 * s, cx + 9 * s, cy - 32 * s), fill=coul)
    d.pieslice((cx - 36 * s, cy - 42 * s, cx + 36 * s, cy + 30 * s), 180, 360, fill=coul)
    d.rectangle((cx - 36 * s, cy - 6 * s, cx + 36 * s, cy + 16 * s), fill=coul)
    d.rounded_rectangle((cx - 48 * s, cy + 13 * s, cx + 48 * s, cy + 25 * s), 6 * s, fill=coul)
    d.ellipse((cx - 12 * s, cy + 22 * s, cx + 12 * s, cy + 42 * s), fill=coul)


def picto_mail(d, cx, cy, s=1.0):
    x0, y0, w, h = cx - 60 * s, cy - 40 * s, 120 * s, 80 * s
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 10 * s, fill=BLEU_PALE, outline=BLEU, width=int(5 * s))
    d.line([(x0 + 6 * s, y0 + 8 * s), (cx, cy + 6 * s), (x0 + w - 6 * s, y0 + 8 * s)], fill=BLEU, width=int(5 * s), joint='curve')


# ---------------------------------------------------------------- fond clair commun
fond = Image.open(os.path.join(SERIE, 'fin_fond.png')).convert('RGBA')
d = ImageDraw.Draw(fond)
d.rectangle((0, 0, 1, H - 1), fill=(235, 244, 251)); d.rectangle((W - 2, 0, W - 1, H - 1), fill=(235, 244, 251))


def fond_titre(titre, nom, y=150, sous=None):
    im = fond.copy(); d = ImageDraw.Draw(im)
    centre(d, titre, F('Lato-Black.ttf', 64), W / 2, y, MARINE)
    if sous: centre(d, sous, F('Lato-Regular.ttf', 34), W / 2, y + 92, GRIS)
    return sauver(im, nom)


CARTES = []
def poser(img, debut, fin, fondu=0.0, fondu_entree=0.0):
    CARTES.append({"image": img, "debut": round(debut, 2), "fin": round(fin, 2), "fondu": fondu, "fondu_entree": fondu_entree})


# ---------------------------------------------------------------- 1. plan
im = fond.copy(); d = ImageDraw.Draw(im)
logo(d, W / 2, 150)
sauver(im, 'plan_fond')
t = calque(); d = ImageDraw.Draw(t)
centre(d, TX['plan_titre'], F('Lato-Black.ttf', 72), W / 2, 238, MARINE)
centre(d, TX['plan_sous_titre'], F('Lato-Regular.ttf', 36), W / 2, 338, GRIS)
plan_titre = sauver(t, 'plan_titre')
PX, PY, PW, PH, PG = 560, 430, 800, 92, 20
plan_p = []
for k, p in enumerate(TX['parties']):
    c = calque()
    y = PY + k * (PH + PG)
    c = carte_blanche(c, (PX, y, PX + PW, y + PH), r=20)
    dc = ImageDraw.Draw(c)
    pastille(dc, PX + 58, y + PH / 2, k + 1, r=30)
    dc.text((PX + 112, y + PH / 2 - 24), p, font=F('Lato-Bold.ttf', 40), fill=MARINE)
    plan_p.append(sauver(c, f'plan_p{k + 1}'))
poser('cartes/plan_fond.png', 0, K['sec1'], 0, 0)
poser(plan_titre, 0.25, K['sec1'], 0, 0.5)
for k, img in enumerate(plan_p):
    poser(img, K['plan_p'][k], K['sec1'], 0, 0.35)

# ---------------------------------------------------------------- 2. sections
for k, p in enumerate(TX['parties']):
    im = fond.copy(); d = ImageDraw.Draw(im)
    pastille(d, W / 2, 380, k + 1, r=78)
    centre(d, TX.get('partie_mot', 'Partie') + f' {k + 1}', F('Lato-Bold.ttf', 34), W / 2, 492, BLEU)
    centre(d, p, F('Lato-Black.ttf', 76), W / 2, 548, MARINE)
    img = sauver(im, f'sec{k + 1}')
    deb, fin_ = K[f'sec{k + 1}'], K[f'sec{k + 1}_fin']
    poser(img, deb, fin_, 0.5, 0.45 if k else 0.35)

# ---------------------------------------------------------------- 3. document ou tableau de bord
C = TX['comparaison']
poser(fond_titre(C['titre'], 'comp_fond', y=120), K['comp'], K['comp_fin'], 0, 0.45)
CW, CH, CY0 = 700, 600, 270
for cle, cx, pic in (('document', W / 2 - 380, picto_document), ('tableau', W / 2 + 380, picto_tableau)):
    c = calque()
    b = (cx - CW / 2, CY0, cx + CW / 2, CY0 + CH)
    c = carte_blanche(c, b, r=26)
    dc = ImageDraw.Draw(c)
    pic(dc, cx, CY0 + 92, s=0.95)
    centre(dc, C[cle]['nom'], F('Lato-Black.ttf', 46), cx, CY0 + 168, MARINE)
    centre(dc, C[cle]['role'], F('Lato-Bold.ttf', 32), cx, CY0 + 230, BLEU)
    y = CY0 + 300
    for pt in C[cle]['points']:
        coche(dc, b[0] + 70, y + 20, 1.1)
        dc.text((b[0] + 100, y), pt, font=F('Lato-Regular.ttf', 33), fill=MARINE)
        y += 64
    poser(sauver(c, 'comp_' + ('doc' if cle == 'document' else 'tab')), K['comp_' + ('doc' if cle == 'document' else 'tab')], K['comp_fin'], 0, 0.4)

# ---------------------------------------------------------------- 4. abonnement
A = TX['abonnement']
poser(fond_titre(A['titre'], 'abo_fond', y=150), K['abo'], K['abo_fin'], 0, 0.45)
c = calque(); dc = ImageDraw.Draw(c)
fn = F('Lato-Bold.ttf', 40)
lw = dc.textlength(A['non'], font=fn) + 140
b = (W / 2 - lw / 2, 285, W / 2 + lw / 2, 375)
c = carte_blanche(c, b, r=45, bord=(240, 200, 196)); dc = ImageDraw.Draw(c)
dc.ellipse((b[0] + 28, 300, b[0] + 88, 360), fill=(252, 236, 234)); croix(dc, b[0] + 58, 330, 1.2)
dc.text((b[0] + 108, 306), A['non'], font=fn, fill=MARINE)
poser(sauver(c, 'abo_non'), K['abo_non'], K['abo_fin'], 0, 0.35)
for k, (alt, pic) in enumerate(zip(A['alternatives'], (picto_tableau, picto_cloche))):
    cx = W / 2 + (-370 if k == 0 else 370)
    c = calque()
    b = (cx - 330, 440, cx + 330, 820)
    c = carte_blanche(c, b, r=26); dc = ImageDraw.Draw(c)
    pic(dc, cx, 545, s=1.0)
    if k == 0: picto_mail(dc, cx + 120, 600, s=0.45)
    centre(dc, alt['nom'], F('Lato-Black.ttf', 38), cx, 640, MARINE)
    lignes = alt['detail'].split('\n')
    for j, l in enumerate(lignes):
        centre(dc, l, F('Lato-Regular.ttf', 32), cx, 700 + 44 * j, GRIS)
    poser(sauver(c, f'abo_a{k + 1}'), K[f'abo_a{k + 1}'], K['abo_fin'], 0, 0.35)

# ---------------------------------------------------------------- 5. badge « vue sans compte » (au-dessus de la fenêtre : y ∈ [0, 100])
c = calque(); dc = ImageDraw.Draw(c)
fb = F('Lato-Bold.ttf', 34)
bw = dc.textlength(TX['badge_public'], font=fb) + 110
b = (W / 2 - bw / 2, 22, W / 2 + bw / 2, 82)
c = ombre(c, b, 30, flou=8, alpha=50, dy=3); dc = ImageDraw.Draw(c)
dc.rounded_rectangle(b, 30, fill=BLANC)
# œil
ex, ey = b[0] + 46, 52
dc.ellipse((ex - 20, ey - 12, ex + 20, ey + 12), outline=BLEU, width=4); dc.ellipse((ex - 6, ey - 6, ex + 6, ey + 6), fill=BLEU)
dc.text((b[0] + 80, 32), TX['badge_public'], font=fb, fill=MARINE)
poser(sauver(c, 'badge_public'), K['badge'], K['badge_fin'], 0.3, 0.3)

# ---------------------------------------------------------------- 6. récapitulatif
R = TX['recap']
poser(fond_titre(R['titre'], 'recap_fond', y=140), K['recap'], K['fin'], 0, 0.45)
RX, RY, RW, RH, RG = 380, 290, 1160, 112, 26
for k, l in enumerate(R['lignes']):
    c = calque(); y = RY + k * (RH + RG)
    c = carte_blanche(c, (RX, y, RX + RW, y + RH), r=22); dc = ImageDraw.Draw(c)
    pastille(dc, RX + 64, y + RH / 2, k + 1, r=32)
    dc.text((RX + 122, y + RH / 2 - 22), l, font=F('Lato-Bold.ttf', 38), fill=MARINE)
    poser(sauver(c, f'recap_l{k + 1}'), K['recap_l'][k], K['fin'], 0, 0.35)

# ---------------------------------------------------------------- config.json + planche de contrôle
cfg_p = os.path.join(HERE, 'config.json')
cfg = json.load(open(cfg_p, encoding='utf-8'))
cfg['montage']['cartes'] = CARTES
cfg['montage']['_cartes'] = "écrit par cartes.py (textes cartes_fr.json, instants instants.json > cartes) ; « debut » = fin du fondu d'entrée"
json.dump(cfg, open(cfg_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def pile(noms, base=None):
    im = (base or Image.new('RGBA', (W, H), (79, 156, 226, 255))).copy()
    for n in noms: im.alpha_composite(Image.open(os.path.join(OUT, n + '.png')).convert('RGBA'))
    return im.convert('RGB')


vues = [pile(['plan_fond', 'plan_titre'] + [f'plan_p{k}' for k in range(1, 5)]), pile(['sec2']),
        pile(['comp_fond', 'comp_doc', 'comp_tab']), pile(['abo_fond', 'abo_non', 'abo_a1', 'abo_a2']),
        pile(['badge_public']), pile(['recap_fond'] + [f'recap_l{k}' for k in range(1, 5)])]
ctrl = Image.new('RGB', (1920, 1080))
for i, v in enumerate(vues): ctrl.paste(v.resize((640, 360)), ((i % 3) * 640, (i // 3) * 360))
ctrl.save(os.path.join(OUT, 'controle.png')); print(len(CARTES), 'cartes ->', OUT)
