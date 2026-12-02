#!/usr/bin/env python3
"""Cartes animées FR de « Événements et chronologies » (création originale, montage.cartes).

Même famille visuelle que projets/create-an-alert/cartes.py : fond CLAIR au paysage au trait de la série (fin_fond.png de
projets/new-in-metabase-60-visualization-improvements/cartes/, 2 colonnes de bord corrigées), Lato, bleu Metabase, titres
marine, cartes blanches arrondies à ombre douce, pictos dessinés au trait.

Vues (ordre d'empilement des calques : cartes/manifeste.json) :
  question     question_anneau, question_bulle            (calques transparents posés sur la vidéo, sans fond)
  plan         plan_fond, plan_1 … plan_5
  section_k    section_k                                  (opaque, k = 1 … 5)
  evenement    evt_fond, evt_carte, evt_etiquettes, evt_graphique
  chronologie  chr_fond, chr_collection, chr_chronologie, chr_autre, chr_droits
  idees        idees_fond, idee_1 … idee_4, idees_conseils
  recap        recap_fond, recap_1 … recap_5

Textes : cartes_fr.json (un seul texte ajouté ici : CHR_TITRE, absent du JSON). Usage : python3 cartes.py
Contrôle : cartes/controle_<vue>.png (vue complète réduite à 960×540).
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

# Texte absent de cartes_fr.json (signalé) : titre de la vue « chronologie »
CHR_TITRE = TX.get('chronologie', {}).get('vue_titre', "Où sont rangés les événements ?")

W, H = 1920, 1080
BLEU_MB = (80, 158, 227)
BLEU_PALE = (232, 242, 252)
BLEU_CLAIR = (214, 232, 250)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
GRIS = (110, 125, 145)
GRIS_CLAIR = (200, 212, 226)
ORANGE = (237, 133, 49)
VERT = (136, 191, 77)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
NOIR, GRAS, REG = 'Lato-Black.ttf', 'Lato-Bold.ttf', 'Lato-Regular.ttf'


# ---------------------------------------------------------------- contrôle des glyphes (Lato)
def _verifier_glyphes():
    try:
        from fontTools.ttLib import TTFont
    except ImportError:
        print('fontTools absent : contrôle des glyphes sauté'); return
    textes = []

    def tous(v):
        if isinstance(v, str): textes.append(v)
        elif isinstance(v, list): [tous(x) for x in v]
        elif isinstance(v, dict): [tous(x) for k, x in v.items() if not k.startswith('_')]
    tous(TX); textes.append(CHR_TITRE)
    chars = set(''.join(textes)) - {'\n'}
    for nom in (NOIR, GRAS, REG):
        cm = TTFont(os.path.join(POL, nom)).getBestCmap()
        manque = sorted(c for c in chars if ord(c) not in cm)
        if manque:
            raise SystemExit(f'glyphes absents de {nom} : {manque}')


_verifier_glyphes()


# ---------------------------------------------------------------- outils (repris de create-an-alert)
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


def ombre_forme(im, dessin, flou=18, alpha=80, dy=8, teinte=(10, 40, 80)):
    """ombre d'une forme quelconque : dessin(draw_L, dy) trace la forme en blanc sur un masque"""
    o = Image.new('L', (W, H), 0)
    dessin(ImageDraw.Draw(o), dy, alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    n = Image.new('RGBA', (W, H), teinte + (255,)); n.putalpha(o)
    return Image.alpha_composite(im, n)


def carte_blanche(im, boite, r=26, fill=BLANC, alpha=80):
    im = ombre(im, boite, r, alpha=alpha)
    ImageDraw.Draw(im).rounded_rectangle(boite, r, fill=fill)
    return im


def disque(im, cx, cy, r, fill=None, outline=None, width=0, k=4):
    """disque / anneau lissé (sur-échantillonnage x k) composé en place sur im"""
    m = r + width + 3
    x0, y0 = int(cx - m), int(cy - m)
    tw = int(cx + m) - x0 + 1
    p = Image.new('RGBA', (tw * k, tw * k), (0, 0, 0, 0))
    ox, oy = (cx - x0) * k, (cy - y0) * k
    ImageDraw.Draw(p).ellipse((ox - r * k, oy - r * k, ox + r * k, oy + r * k), fill=fill, outline=outline,
                              width=int(width * k))
    im.alpha_composite(p.resize((tw, tw), Image.LANCZOS), (x0, y0))


def couper(d, txt, f, maxw):
    """coupe txt en lignes de largeur <= maxw (de préférence après « : »)"""
    if d.textlength(txt, font=f) <= maxw: return [txt]
    if ' : ' in txt:
        a, b = txt.split(' : ', 1)
        if d.textlength(a + ' :', font=f) <= maxw and d.textlength(b, font=f) <= maxw:
            return [a + ' :', b]
    lignes, cur = [], ''
    for m in txt.split(' '):
        essai = (cur + ' ' + m).strip()
        if cur and d.textlength(essai, font=f) > maxw:
            lignes.append(cur); cur = m
        else:
            cur = essai
    lignes.append(cur)
    # pas de signe isolé en début de ligne (« % », « ? », « : »)
    for i in range(1, len(lignes)):
        if lignes[i].split(' ')[0] in ('%', '?', ':', '!', '»'):
            mots = lignes[i - 1].split(' ')
            lignes[i] = mots[-1] + ' ' + lignes[i]; lignes[i - 1] = ' '.join(mots[:-1])
    return lignes


def italique(im, txt, f, x, y, fill, pente=0.2):
    """faux italique (Lato italique absent de outils/montage/polices) : texte cisaillé"""
    tmp = ImageDraw.Draw(Image.new('L', (1, 1)))
    w = int(tmp.textlength(txt, font=f)) + 4
    h = f.size + f.size // 2
    dec = int(pente * h) + 2
    t = Image.new('RGBA', (w + dec, h), fill + (0,))
    ImageDraw.Draw(t).text((dec, 0), txt, font=f, fill=fill + (255,))
    t = t.transform(t.size, Image.AFFINE, (1, pente, -pente * h, 0, 1, 0), Image.BICUBIC)
    im.alpha_composite(t, (int(x) - dec // 2, int(y)))


def fleche_fine(d, a, b, coul=GRIS, w=3, tete=12):
    import math
    d.line((a, b), fill=coul, width=w)
    ang = math.atan2(b[1] - a[1], b[0] - a[0])
    p1 = (b[0] - tete * math.cos(ang - 0.45), b[1] - tete * math.sin(ang - 0.45))
    p2 = (b[0] - tete * math.cos(ang + 0.45), b[1] - tete * math.sin(ang + 0.45))
    d.polygon([b, p1, p2], fill=coul)


def coche(d, cx, cy, s=1.0, coul=BLANC, w=6):
    d.line([(cx - 13 * s, cy + 1 * s), (cx - 4 * s, cy + 11 * s), (cx + 14 * s, cy - 10 * s)], fill=coul,
           width=int(w * s), joint='curve')


# ---------------------------------------------------------------- fond clair de la série (bords corrigés, cf. RETEX §64)
FOND = Image.open(os.path.join(SERIE, 'fin_fond.png')).convert('RGBA')
_d = ImageDraw.Draw(FOND)
_d.rectangle((0, 0, 1, H - 1), fill=(235, 244, 251))
_d.rectangle((W - 2, 0, W - 1, H - 1), fill=(235, 244, 251))


def fond_titre(titre, y=78, taille=60):
    im = FOND.copy(); d = ImageDraw.Draw(im)
    f = F(NOIR, taille)
    centre(d, titre, f, W / 2, y, MARINE)
    tw = d.textlength(titre, font=f)
    d.rounded_rectangle((W / 2 - 40, y + taille + 26, W / 2 + 40, y + taille + 32), 3, fill=BLEU_MB)
    return im


MANIFESTE = []


def vue(nom, calques):
    MANIFESTE.append({'vue': nom, 'calques': calques})


# ================================================================ 1. bulle de question (sur la vidéo)
AX, AY, AR = 770, 395, 85
an = calque()
disque(an, AX, AY, AR, outline=ORANGE + (255,), width=8)
sauver(an, 'question_anneau')

fq = F(NOIR, 44)
_tmp = ImageDraw.Draw(calque())
qw = _tmp.textlength(TX['question_bulle'], font=fq)
BX0, BY0 = 860, 168
BX1, BY1 = int(BX0 + qw + 2 * 40), BY0 + 96
assert BX1 <= W - 40, BX1
POINTE = [(BX0 + 38, BY1 - 4), (BX0 + 100, BY1 - 4), (AX + 58, AY - 66)]   # pointe vers l'anneau (bord haut-droit)


def _bulle(d, dy, a):
    d.rounded_rectangle((BX0, BY0 + dy, BX1, BY1 + dy), 30, fill=a)
    d.polygon([(x, y + dy) for x, y in POINTE], fill=a)


bu = ombre_forme(calque(), _bulle, flou=16, alpha=95)
d = ImageDraw.Draw(bu)
d.rounded_rectangle((BX0, BY0, BX1, BY1), 30, fill=BLANC)
d.polygon(POINTE, fill=BLANC)
d.text(((BX0 + BX1) / 2, (BY0 + BY1) / 2), TX['question_bulle'], font=fq, fill=MARINE, anchor='mm')
sauver(bu, 'question_bulle')
vue('question', ['question_anneau', 'question_bulle'])


# ================================================================ listes numérotées / cochées (plan, récapitulatif)
def liste(prefixe, titre, items, taille, pastille, pas=104):
    fond = fond_titre(titre)
    f = F(GRAS, taille)
    d = ImageDraw.Draw(fond)
    tw = max(d.textlength(t, font=f) for t in items)
    PX = 130                                   # marge gauche (pastille + espace)
    cw = int(tw + PX + 70)
    ch = pas * len(items) + 60
    x0 = (W - cw) // 2
    y0 = 250
    assert x0 >= 80 and y0 + ch <= H - 80, (x0, ch)
    fond = carte_blanche(fond, (x0, y0, x0 + cw, y0 + ch))
    d = ImageDraw.Draw(fond)
    for i in range(1, len(items)):            # filets entre lignes
        yy = y0 + 30 + i * pas
        d.line((x0 + PX, yy, x0 + cw - 50, yy), fill=(232, 238, 245), width=2)
    sauver(fond, prefixe + '_fond')
    noms = [prefixe + '_fond']
    for i, t in enumerate(items):
        c = calque(); dc = ImageDraw.Draw(c)
        cy = y0 + 30 + i * pas + pas / 2
        pastille(c, dc, x0 + 70, cy, i + 1)
        dc.text((x0 + PX, cy), t, font=f, fill=MARINE, anchor='lm')
        noms.append(sauver(c, f'{prefixe}_{i + 1}'))
    return noms


def pastille_num(c, dc, cx, cy, n):
    disque(c, cx, cy, 32, fill=BLEU_MB + (255,))
    ImageDraw.Draw(c).text((cx, cy + 1), str(n), font=F(NOIR, 36), fill=BLANC, anchor='mm')


def pastille_coche(c, dc, cx, cy, n):
    disque(c, cx, cy, 31, fill=VERT + (255,))
    coche(ImageDraw.Draw(c), cx, cy, s=1.05)


vue('plan', liste('plan', TX['plan_titre'], TX['plan'], 40, pastille_num))

# ================================================================ 3. cartes de section
fs = F(NOIR, 64)
for k, txt in enumerate(TX['sections'], 1):
    im = FOND.copy(); d = ImageDraw.Draw(im)
    logo(d, W / 2, 205, pas=18, r=6, plein=BLEU_MB, pale=(178, 210, 240))
    im = ombre(im, (W / 2 - 92, 300, W / 2 + 92, 484), 92, flou=16, alpha=60)
    disque(im, W / 2, 392, 92, fill=BLEU_MB + (255,))
    d = ImageDraw.Draw(im)
    d.text((W / 2, 396), str(k), font=F(NOIR, 112), fill=BLANC, anchor='mm')
    lignes = couper(d, txt, fs, W - 2 * 120)
    for j, l in enumerate(lignes):
        centre(d, l, fs, W / 2, 540 + j * 84, MARINE)
    sauver(im, f'section_{k}')

# ================================================================ 4. schéma « événement »
EV = TX['evenement']
sauver(fond_titre(EV['titre']), 'evt_fond')

# carte d'événement façon Metabase (panneau « Événements »)
fdes = F(REG, 28)
CX0, CY0, CY1 = 330, 360, 620
IX, IY = CX0 + 62, CY0 + 58           # icône « i »
TX0 = CX0 + 118                       # colonne de texte
_dw = ImageDraw.Draw(calque())
CX1 = int(max(_dw.textlength(EV['nom'], font=F(NOIR, 40)), _dw.textlength(EV['description'], font=fdes)) + TX0 + 44)
assert CX1 <= 1030, CX1
c = carte_blanche(calque(), (CX0, CY0, CX1, CY1), r=22)
disque(c, IX, IY, 26, outline=BLEU_MB + (255,), width=4)
d = ImageDraw.Draw(c)
d.ellipse((IX - 3, IY - 14, IX + 3, IY - 8), fill=BLEU_MB)
d.rounded_rectangle((IX - 3, IY - 4, IX + 3, IY + 14), 2, fill=BLEU_MB)
d.text((TX0, IY), EV['date'], font=F(GRAS, 30), fill=BLEU_MB, anchor='lm')
d.text((TX0, CY0 + 102), EV['nom'], font=F(NOIR, 40), fill=MARINE)
for j, l in enumerate(couper(d, EV['description'], fdes, CX1 - TX0 - 40)):
    d.text((TX0, CY0 + 170 + j * 38), l, font=fdes, fill=GRIS)
sauver(c, 'evt_carte')

# étiquettes reliées aux 4 parties
fe = F(GRAS, 30)
ET = EV['etiquettes']
c = calque(); d = ImageDraw.Draw(c)


def etiquette(txt, x, y, anchor):
    d.text((x, y), txt, font=fe, fill=BLEU_MB, anchor=anchor)


etiquette(ET['icone'], IX, 282, 'mm')
fleche_fine(d, (IX, 304), (IX, IY - 34))
dw = d.textlength(EV['date'], font=F(GRAS, 30))
etiquette(ET['date'], TX0 + dw / 2, 282, 'mm')
fleche_fine(d, (TX0 + dw / 2, 304), (TX0 + dw / 2, IY - 20))
LX = 290
ynom = CY0 + 124
etiquette(ET['nom'], LX, ynom, 'rm')
fleche_fine(d, (LX + 12, ynom), (TX0 - 14, ynom))
ydes = CY0 + 200
etiquette(ET['description'], LX, ydes, 'rm')
fleche_fine(d, (LX + 12, ydes), (TX0 - 14, ydes))
assert LX - d.textlength(ET['description'], font=fe) >= 80
sauver(c, 'evt_etiquettes')

# mini graphique : marche, bande d'événements sous l'axe, ligne pointillée, infobulle
GX0, GY0, GX1, GY1 = 1110, 250, 1820, 650
c = carte_blanche(calque(), (GX0, GY0, GX1, GY1), r=22)
d = ImageDraw.Draw(c)
ax0, ax1 = GX0 + 50, GX1 - 40
ay = GY1 - 92                                  # axe des abscisses
for gy in (ay - 70, ay - 140, ay - 210):      # quadrillage léger
    d.line((ax0, gy, ax1, gy), fill=(236, 241, 247), width=2)
d.line((ax0, ay, ax1, ay), fill=GRIS_CLAIR, width=3)
d.rounded_rectangle((ax0, ay + 14, ax1, ay + 52), 8, fill=(240, 243, 247))   # bande des événements
n = 11
xs = [ax0 + 20 + i * (ax1 - ax0 - 40) / (n - 1) for i in range(n)]
ys = [ay - 52, ay - 58, ay - 54, ay - 62, ay - 60, ay - 160, ay - 170, ay - 164, ay - 176, ay - 172, ay - 180]
MX = (xs[4] + xs[5]) / 2                       # date de la marche (l'événement)
for y in range(int(GY0 + 112), int(ay), 16):    # ligne verticale pointillée
    d.line((MX, y, MX, y + 8), fill=(120, 132, 150), width=3)
d.line(list(zip(xs, ys)), fill=BLEU_MB, width=6, joint='curve')
for x, y in zip(xs, ys):
    disque(c, x, y, 6, fill=BLANC + (255,), outline=BLEU_MB + (255,), width=3)
for x in (xs[1] + 8, xs[8] + 10):              # autres icônes d'événements, plus discrètes
    disque(c, x, ay + 33, 8, fill=BLANC + (255,), outline=(150, 162, 178, 255), width=2)
disque(c, MX, ay + 33, 13, fill=BLANC + (255,), outline=BLEU_MB + (255,), width=3)
d = ImageDraw.Draw(c)
d.ellipse((MX - 2, ay + 26, MX + 2, ay + 30), fill=BLEU_MB)
d.rectangle((MX - 2, ay + 32, MX + 2, ay + 40), fill=BLEU_MB)
# infobulle au-dessus de la ligne
fi1, fi2 = F(GRAS, 24), F(REG, 22)
iw = max(d.textlength(EV['nom'], font=fi1), d.textlength(EV['date'], font=fi2)) + 36
ix0 = MX - iw / 2
iy0 = GY0 + 26
assert iy0 + 78 + 14 < min(ys), 'infobulle sur la courbe'
c = ombre(c, (ix0, iy0, ix0 + iw, iy0 + 78), 10, flou=8, alpha=60, dy=3)
d = ImageDraw.Draw(c)
d.rounded_rectangle((ix0, iy0, ix0 + iw, iy0 + 78), 10, fill=BLANC, outline=(214, 222, 232), width=2)
d.text((MX, iy0 + 24), EV['nom'], font=fi1, fill=MARINE, anchor='mm')
d.text((MX, iy0 + 56), EV['date'], font=fi2, fill=GRIS, anchor='mm')
# légende
gcx = (GX0 + GX1) / 2
d.text((gcx, GY1 + 44), EV['graphique'], font=F(GRAS, 32), fill=MARINE, anchor='mm')
d.text((gcx, GY1 + 88), EV['graphique_detail'], font=F(REG, 28), fill=GRIS, anchor='mm')
assert d.textlength(EV['graphique_detail'], font=F(REG, 28)) < GX1 - GX0 + 80
sauver(c, 'evt_graphique')

# ================================================================ 5. schéma « chronologie »
CH = TX['chronologie']
sauver(fond_titre(CHR_TITRE), 'chr_fond')


def dossier(im, x0, y0, x1, y1, onglet_w, bord, fond_c, w=4):
    def forme(dd, dy, a):
        dd.rounded_rectangle((x0, y0 + dy, x0 + onglet_w, y0 + 70 + dy), 18, fill=a, corners=(True, True, False, False))
        dd.rounded_rectangle((x0, y0 + 44 + dy, x1, y1 + dy), 26, fill=a, corners=(False, True, True, True))
    im = ombre_forme(im, forme, flou=18, alpha=55)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((x0, y0, x0 + onglet_w, y0 + 70), 18, fill=fond_c, outline=bord, width=w,
                        corners=(True, True, False, False))
    d.rounded_rectangle((x0, y0 + 44, x1, y1), 26, fill=fond_c, outline=bord, width=w, corners=(False, True, True, True))
    d.rectangle((x0 + w, y0 + 44 - 2, x0 + onglet_w - w, y0 + 44 + w + 4), fill=fond_c)   # onglet ouvert sur le dossier
    return im


def picto_dossier(d, x, y, coul, s=1.0):
    d.rounded_rectangle((x, y, x + 16 * s, y + 10 * s), 3, fill=coul)
    d.rounded_rectangle((x, y + 5 * s, x + 34 * s, y + 28 * s), 4, fill=coul)


# dossier « Ventes »
DX0, DY0, DX1, DY1 = 110, 190, 1110, 712
fct = F(NOIR, 36)
c = dossier(calque(), DX0, DY0, DX1, DY1, 300, BLEU_MB, BLEU_PALE)
d = ImageDraw.Draw(c)
picto_dossier(d, DX0 + 40, DY0 + 66, BLEU_MB, 1.1)
d.text((DX0 + 96, DY0 + 86), CH['collection'], font=fct, fill=MARINE, anchor='lm')
fp = F(GRAS, 24)
x = DX1 - 36
for t in reversed(CH['contenu_collection']):   # puces grises, coin haut-droit
    pw = d.textlength(t, font=fp) + 64
    d.rounded_rectangle((x - pw, DY0 + 64, x, DY0 + 108), 22, fill=(236, 239, 243), outline=(205, 212, 222), width=2)
    d.ellipse((x - pw + 18, DY0 + 79, x - pw + 32, DY0 + 93), fill=(150, 160, 175))
    d.text((x - pw + 42, DY0 + 86), t, font=fp, fill=(95, 105, 120), anchor='lm')
    x -= pw + 14
assert x > DX0 + 96 + d.textlength(CH['collection'], font=fct) + 20, 'puces sur le titre du dossier'
sauver(c, 'chr_collection')

# chronologie (carte blanche dans le dossier)
KX0, KY0, KX1, KY1 = DX0 + 50, DY0 + 140, DX1 - 50, DY1 - 40
c = carte_blanche(calque(), (KX0, KY0, KX1, KY1), r=20, alpha=60)
d = ImageDraw.Draw(c)
fkt = F(NOIR, 34)
assert d.textlength(CH['titre'], font=fkt) <= KX1 - KX0 - 80
d.text((KX0 + 40, KY0 + 28), CH['titre'], font=fkt, fill=MARINE)
italique(c, CH['alias'], F(REG, 26), KX0 + 42, KY0 + 76, GRIS)
d = ImageDraw.Draw(c)
LX_ = KX0 + 70
ye = [KY0 + 160, KY0 + 230, KY0 + 300]
d.line((LX_, ye[0] - 30, LX_, ye[-1] + 30), fill=GRIS_CLAIR, width=4)
fev = F(GRAS, 28)
for y, t in zip(ye, CH['evenements']):
    disque(c, LX_, y, 15, fill=BLEU_MB + (255,), outline=BLANC + (255,), width=4)
    ImageDraw.Draw(c).text((LX_ + 40, y), t, font=fev, fill=MARINE, anchor='lm')
assert ye[-1] + 30 < KY1
sauver(c, 'chr_chronologie')

# second dossier, plus petit et plus pâle
OX0, OY0, OX1, OY1 = 1200, 290, 1810, 640
PALE_BORD, PALE_TXT = (160, 196, 232), (80, 110, 145)
c = dossier(calque(), OX0, OY0, OX1, OY1, 220, PALE_BORD, (240, 246, 252), w=3)
d = ImageDraw.Draw(c)
picto_dossier(d, OX0 + 34, OY0 + 68, PALE_BORD, 0.9)
fo = F(NOIR, 30)
d.text((OX0 + 80, OY0 + 84), CH['autre_collection'], font=fo, fill=PALE_TXT, anchor='lm')
assert OX0 + 80 + d.textlength(CH['autre_collection'], font=fo) < OX1 - 30
c = carte_blanche(c, (OX0 + 40, OY0 + 140, OX1 - 40, OY1 - 36), r=16, alpha=35)
d = ImageDraw.Draw(c)
foc = F(GRAS, 28)
d.text((OX0 + 76, OY0 + 186), CH['autre'], font=foc, fill=PALE_TXT, anchor='lm')
YA = (OY0 + 246, OY0 + 292)
d.line((OX0 + 92, YA[0] - 18, OX0 + 92, YA[1] + 18), fill=(222, 230, 240), width=3)
for y in YA:
    disque(c, OX0 + 92, y, 10, fill=PALE_BORD + (255,), outline=BLANC + (255,), width=3)
d = ImageDraw.Draw(c)
for y, wl in zip(YA, (250, 190)):
    d.rounded_rectangle((OX0 + 120, y - 7, OX0 + 120 + wl, y + 7), 7, fill=(228, 235, 244))
sauver(c, 'chr_autre')

# droits
c = calque(); d = ImageDraw.Draw(c)
d.text((W / 2, 768), CH['droits_titre'], font=F(NOIR, 40), fill=MARINE, anchor='mm')
fb = F(GRAS, 28)
bw = max(d.textlength(CH[k], font=fb) for k in ('droit_voir', 'droit_gerer')) + 130
bx0 = (W - bw) / 2
for j, k in enumerate(('droit_voir', 'droit_gerer')):
    y0 = 812 + j * 82
    c = ombre(c, (bx0, y0, bx0 + bw, y0 + 64), 32, flou=10, alpha=50, dy=4)
    d = ImageDraw.Draw(c)
    d.rounded_rectangle((bx0, y0, bx0 + bw, y0 + 64), 32, fill=BLANC, outline=(206, 222, 240), width=2)
    ix, iy = bx0 + 46, y0 + 32
    disque(c, ix, iy, 24, fill=BLEU_PALE + (255,))
    d = ImageDraw.Draw(c)
    if k == 'droit_voir':      # œil
        d.arc((ix - 17, iy - 20, ix + 17, iy + 16), 20, 160, fill=BLEU_MB, width=3)
        d.arc((ix - 17, iy - 16, ix + 17, iy + 20), 200, 340, fill=BLEU_MB, width=3)
        d.ellipse((ix - 6, iy - 6, ix + 6, iy + 6), fill=BLEU_MB)
    else:                      # crayon
        d.polygon([(ix + 8, iy - 16), (ix + 15, iy - 9), (ix - 6, iy + 12), (ix - 13, iy + 5)], fill=BLEU_MB)
        d.polygon([(ix - 13, iy + 5), (ix - 6, iy + 12), (ix - 16, iy + 15)], fill=MARINE)
    d.text((bx0 + 88, iy), CH[k], font=fb, fill=MARINE, anchor='lm')
assert 812 + 82 + 64 <= H - 80
sauver(c, 'chr_droits')

# ================================================================ 6. idées
sauver(fond_titre(TX['idees_titre']), 'idees_fond')


def picto_etoile(d, cx, cy, r=52):
    import math
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=BLEU_PALE, outline=BLEU_MB)
    d.line(pts + [pts[0]], fill=BLEU_MB, width=6, joint='curve')


def forme_etiquette(cx, cy, w=104, h=70):
    x0, x1 = cx - w / 2, cx + w / 2
    return [(x0 + 30, cy - h / 2), (x1, cy - h / 2), (x1, cy + h / 2), (x0 + 30, cy + h / 2), (x0, cy)]


def picto_etiquette(c, d, cx, cy, coul, contenu=None):
    pts = forme_etiquette(cx, cy)
    d.polygon(pts, fill=BLEU_PALE if coul == BLEU_MB else (238, 247, 230))
    d.line(pts + [pts[0]], fill=coul, width=6, joint='curve')
    disque(c, pts[0][0] - 6, cy, 7, fill=BLANC + (255,), outline=coul + (255,), width=4)
    d = ImageDraw.Draw(c)
    if contenu:
        d.text((cx + 12, cy + 1), contenu, font=F(NOIR, 40), fill=coul, anchor='mm')
    return d


def picto_alerte(d, cx, cy):
    pts = [(cx, cy - 52), (cx + 58, cy + 46), (cx - 58, cy + 46)]
    d.polygon(pts, fill=ORANGE)
    d.line(pts + [pts[0]], fill=ORANGE, width=10, joint='curve')
    d.rounded_rectangle((cx - 5, cy - 22, cx + 5, cy + 16), 4, fill=BLANC)
    d.ellipse((cx - 6, cy + 24, cx + 6, cy + 36), fill=BLANC)


TW_, TG_ = 380, 40
tx0 = (W - (4 * TW_ + 3 * TG_)) // 2
TY0, TY1 = 230, 660
noms_idees = ['idees_fond']
for k, (titre, detail) in enumerate(TX['idees']):
    x0 = tx0 + k * (TW_ + TG_)
    cx = x0 + TW_ / 2
    c = carte_blanche(calque(), (x0, TY0, x0 + TW_, TY1))
    d = ImageDraw.Draw(c)
    pcy = TY0 + 105
    disque(c, cx, pcy, 74, fill=(244, 248, 253, 255))
    d = ImageDraw.Draw(c)
    if k == 0:
        picto_etoile(d, cx, pcy + 4)
    elif k == 1:
        picto_etiquette(c, d, cx, pcy, BLEU_MB, '%')
    elif k == 2:
        picto_alerte(d, cx, pcy + 2)
    else:
        d = picto_etiquette(c, d, cx - 10, pcy + 8, BLEU_MB, '')
        # flèche montante verte (hausse)
        d.line((cx + 44, pcy - 2, cx + 44, pcy - 56), fill=VERT, width=8)
        d.polygon([(cx + 44, pcy - 74), (cx + 26, pcy - 50), (cx + 62, pcy - 50)], fill=VERT)
        d.rounded_rectangle((cx - 12, pcy + 1, cx + 26, pcy + 7), 3, fill=BLEU_MB)
        d.rounded_rectangle((cx - 12, pcy + 13, cx + 14, pcy + 19), 3, fill=BLEU_MB)
    ft = F(NOIR, 34)
    y = TY0 + 210
    for l in couper(d, titre, ft, TW_ - 50):
        centre(d, l, ft, cx, y, MARINE); y += 44
    y += 14
    fd = F(REG, 28)
    for l in couper(d, detail, fd, TW_ - 60):
        centre(d, l, fd, cx, y, GRIS); y += 38
    assert y < TY1 - 20, (titre, y)
    noms_idees.append(sauver(c, f'idee_{k + 1}'))

c = calque(); d = ImageDraw.Draw(c)
fco = F(GRAS, 30)
cw = d.textlength(TX['conseils'], font=fco) + 140
cx0 = (W - cw) / 2
c = ombre(c, (cx0, 712, cx0 + cw, 796), 42, flou=12, alpha=40, dy=4)
d = ImageDraw.Draw(c)
d.rounded_rectangle((cx0, 712, cx0 + cw, 796), 42, fill=BLEU_CLAIR, outline=(176, 208, 240), width=2)
disque(c, cx0 + 52, 754, 20, fill=BLEU_MB + (255,))
d = ImageDraw.Draw(c)
coche(d, cx0 + 52, 754, s=0.7, w=6)
d.text((cx0 + 90, 754), TX['conseils'], font=fco, fill=MARINE, anchor='lm')
assert cx0 >= 80
noms_idees.append(sauver(c, 'idees_conseils'))

# ================================================================ 7. récapitulatif
noms_recap = liste('recap', TX['recap_titre'], TX['recap'], 38, pastille_coche)

# ================================================================ manifeste (ordre du montage) + planches de contrôle
vue('section_1', ['section_1'])
vue('evenement', ['evt_fond', 'evt_carte', 'evt_etiquettes', 'evt_graphique'])
vue('chronologie', ['chr_fond', 'chr_collection', 'chr_chronologie', 'chr_autre', 'chr_droits'])
for k in range(2, len(TX['sections']) + 1):
    vue(f'section_{k}', [f'section_{k}'])
vue('idees', noms_idees)
vue('recap', noms_recap)
json.dump(MANIFESTE, open(os.path.join(OUT, 'manifeste.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def pile(noms, base):
    im = base.copy()
    for n in noms:
        im.alpha_composite(Image.open(os.path.join(OUT, n + '.png')).convert('RGBA'))
    return im.convert('RGB')


# fond de contrôle de la bulle : une capture du tableau de bord si elle existe, sinon gris
_cap = os.path.join(RAC, 'travail/events-and-timelines/d6/001_t0.0_tableau.png')
BASE_Q = (Image.open(_cap).convert('RGBA').resize((W, H)) if os.path.exists(_cap)
          else Image.new('RGBA', (W, H), (90, 90, 90, 255)))
for v in MANIFESTE:
    base = BASE_Q if v['vue'] == 'question' else Image.new('RGBA', (W, H), (90, 90, 90, 255))
    pile(v['calques'], base).resize((960, 540), Image.LANCZOS).save(os.path.join(OUT, f"controle_{v['vue']}.png"))
print('cartes ->', OUT, '|', sum(len(v['calques']) for v in MANIFESTE), 'calques,', len(MANIFESTE), 'vues')
