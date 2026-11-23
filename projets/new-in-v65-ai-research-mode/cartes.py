#!/usr/bin/env python3
"""Cartes animées FR de 066 « New in v65: AI Research mode » (montage.cartes), calques 1920×1080 dans cartes/.

Refait À L'IDENTIQUE le motion design de l'original (0 → 34,4 s ; mêmes formes, mêmes instants, relevés à 4-15 i/s),
transposé à notre histoire (« le chiffre d'affaires a bondi en janvier 2027 », tableau de bord « Suivi des ventes ») :
  0-6 s     vidéo FR en direct ; voile blanc à trou radial + anneau bleu qui se dessine autour du saut (2,25-2,8),
            pastille « Que s'est-il passé ? » (4,0-4,45) à gauche du saut.
  6-16 s    fond = tableau.png flouté + voile (carte opaque) ; la pastille remonte (6,0-6,6) ; branches et 4 sous-pastilles
            (7,25 / 8,25 / 9,25 / 10,5) ; 12,0 branches effacées ; 12,25-12,75 les pastilles deviennent des cartes
            à mini-graphiques (barres qui poussent 12,75-13,0) ; cadre bleu de focus qui passe de carte en carte (13,0-15,5).
  16-24,5 s face cam plein cadre de l'original NON reproduite : flash bleu (16,1-16,5) puis maquette « Chat IA » centrée
            sur le fond flouté (fenêtre 16,75, question 17,75, points 18-19,25, réponse écrite ligne à ligne 19,25-22,0,
            texte grisé qui défile + pastille 22,0-24,15), flash bleu de retour (24,45-24,9).
  24,5-34,4 titre « Mode Recherche » + télescope (25,0-25,75), 4 cartes qui tombent et s'empilent (26,5-27,4),
            s'alignent (29,55-30,1), barres de progression (30,4-32,1) et ✓ bleus (31,2-32,4) ; fondu vers la vidéo 33,6-34,3.
  34,75-169,9 pastille d'étape en haut au centre (4 PNG transparents, une entrée par étape).
  181,25-187,13 carte de fin de l'original (fond #E2EBF9, voile qui s'étend, rectangle = capture FR des résultats,
            Metabot qui sort de derrière, bulle « fin_titre », disque au logo de points, « fin_manuscrit » écrit de
            gauche à droite ; sans « Subscribe » ni flèche).
Pas de face cam (bulle et plein cadre remplacés par du fond). Composition centrée sur x = 960 (l'original, qui laisse la
place à la bulle face cam, est centré sur x = 920).

Textes : cartes_fr.json. Écrit montage.cartes et montage._cartes dans config.json (relu juste avant l'écriture ; aucune
autre clé n'est modifiée). Usage : python3 cartes.py [dossier_captures] [--sans-config]
"""
import glob, json, math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
TX = json.load(open(os.path.join(HERE, 'cartes_fr.json')))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
CAPT = ARGS[0] if ARGS else os.path.join(HERE, '../../travail/new-in-v65-ai-research-mode/captures')
W, H = 1920, 1080
S = 2                                  # sur-échantillonnage (anticrénelage), réduit à l'enregistrement
CX = 960                               # axe de la composition

BLEU = (80, 158, 227)                  # #509EE3
BLEU_ANNEAU = (74, 144, 212)
BLEU_BARRE = (79, 158, 227)
BLEU_CLAIR = (126, 180, 234)
BLEU_ETAPE = (76, 157, 226)            # #4C9DE2
GRIS_ETAPE = (221, 224, 229)           # #DDE0E5
ROSE_LIGNE = (217, 95, 120)
ROSE_AIRE = (249, 216, 221)
ENCRE = (41, 46, 54)                   # texte gras des pastilles
TITRE_CARTE = (76, 87, 102)
GRIS_TEXTE = (76, 85, 99)
GRIS_TRAIT = (198, 203, 210)
VOILE = (248, 250, 254)
NAVY = (13, 22, 40)
BLANC = (255, 255, 255)
FIN_FOND = (226, 235, 249)             # #E2EBF9
FIN_TITRE = (11, 59, 107)              # #0B3B6B
MANUSCRIT = (87, 150, 223)             # #5796DF
DONUT = [(241, 164, 82), (166, 137, 199), (246, 207, 92)]


def F(n, s):
    return ImageFont.truetype(os.path.join(POL, n), max(1, int(round(s * S))))


_mes = ImageDraw.Draw(Image.new('L', (10, 10)))


def taille_pour(police, exemple, largeur):
    """taille (px de sortie) donnant à `exemple` la largeur relevée sur l'original"""
    f = ImageFont.truetype(os.path.join(POL, police), 100)
    return 100 * largeur / _mes.textlength(exemple, font=f)


def larg(txt, police, taille):
    return _mes.textlength(txt, font=F(police, taille)) / S


# tailles calibrées sur l'original (largeur de texte relevée en px)
T_QUESTION = taille_pour('Lato-Black.ttf', 'What happened?', 229)
T_BRANCHE = taille_pour('Lato-Regular.ttf', 'Which store?', 138)
T_CARTE2 = taille_pour('Lato-Regular.ttf', 'Which store?', 113)
T_CARTE4 = taille_pour('Lato-Bold.ttf', 'By city', 59)
T_CHAT_TITRE = taille_pour('Lato-Black.ttf', 'AI chat', 65)
T_CHAT_BULLE = taille_pour('Lato-Regular.ttf', 'What happened to lost sales?', 266)
T_CHAT_TEXTE = taille_pour('Lato-Regular.ttf', 'Lost sales rose sharply last week compared with the previous', 475)
T_ETIQUETTE = taille_pour('Lato-Black.ttf', 'Not exactly meeting-ready', 268)
T_ETAPE = taille_pour('Lato-Black.ttf', 'Review the plan', 130)
T_TITRE = taille_pour('Lato-Black.ttf', 'Research mode', 475)
T_FIN = taille_pour('Lato-Black.ttf', 'Thanks for', 185)
T_MANUSCRIT = taille_pour('Caveat-SemiBold.ttf', 'Subscribe', 207)


# ------------------------------------------------------------------ calques
def calque():
    return Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))


def P(*v):
    return [x * S for x in v]


ENTREES = []
_noms = set()


def sauver(im, nom):
    if im.mode == 'RGBA' and im.size != (W, H):
        im = im.convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA')
    elif im.size != (W, H):
        im = im.resize((W, H), Image.LANCZOS)
    if nom not in _noms:
        im.save(os.path.join(OUT, nom))
        _noms.add(nom)
    return nom


def poser(nom, debut, fin, fondu=0.0, fe=0.0, **kw):
    e = {"image": "cartes/" + nom, "debut": round(debut, 3), "fin": round(fin, 3),
         "fondu": round(fondu, 3), "fondu_entree": round(fe, 3)}
    e.update(kw)
    ENTREES.append(e)


def suite(images, t0, dt, nom, fe_premier=0.0, fin_dernier=None, fondu_dernier=0.0):
    """animation : images successives de durée dt (fondu 0), bornes jointives sans recouvrement"""
    n = len(images)
    for i, im in enumerate(images):
        f = sauver(im, f'{nom}_{i:02d}.png')
        d = t0 + i * dt
        last = i == n - 1
        poser(f, d, (fin_dernier if last else d + dt - 0.001), fondu_dernier if last else 0.0, fe_premier if i == 0 else 0.0)


def ombre(im, boite, rayon, flou=14, alpha=40, dy=6, couleur=(20, 40, 80), ellipse=False):
    """ombre douce sous une boîte (coordonnées en px de sortie)"""
    o = Image.new('L', im.size, 0)
    dd = ImageDraw.Draw(o)
    b = P(boite[0], boite[1] + dy, boite[2], boite[3] + dy)
    (dd.ellipse(b, fill=alpha) if ellipse else dd.rounded_rectangle(b, rayon * S, fill=alpha))
    o = o.filter(ImageFilter.GaussianBlur(flou * S))
    c = Image.new('RGBA', im.size, couleur + (255,))
    c.putalpha(o)
    return Image.alpha_composite(im, c)


def ease_out(p):
    p = min(1.0, max(0.0, p))
    return 1 - (1 - p) ** 3


def ease_io(p):
    p = min(1.0, max(0.0, p))
    return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2


def lerp(a, b, k):
    return a + (b - a) * k


def opacite(im, k):
    if k >= 1:
        return im
    a = im.getchannel('A').point(lambda v: int(v * k))
    im = im.copy(); im.putalpha(a)
    return im


# ------------------------------------------------------------------ icônes (coordonnées en px de sortie)
def ic_courbe(d, x, y, s=30, c=ROSE_LIGNE):
    pts = [(0, .75), (.22, .45), (.42, .62), (.62, .05), (.8, .55), (1, .35)]
    d.line([((x + u * s) * S, (y + v * s * .7) * S) for u, v in pts], fill=c, width=int(3 * S), joint='curve')


def ic_grille(d, x, y, s=22, c=BLEU):
    k = s * .44
    for i in range(2):
        for j in range(2):
            x0, y0 = x + i * (s - k), y + j * (s - k)
            d.rounded_rectangle(P(x0, y0, x0 + k, y0 + k), 2 * S, outline=c, width=int(2 * S))


def ic_epingle(d, x, y, s=22, c=BLEU):
    cx, r = x + s / 2, s * .34
    cy = y + r + 1
    d.ellipse(P(cx - r, cy - r, cx + r, cy + r), outline=c, width=int(2 * S))
    d.line(P(cx - r * .8, cy + r * .6, cx, y + s, cx + r * .8, cy + r * .6), fill=c, width=int(2 * S), joint='curve')
    d.ellipse(P(cx - 2.5, cy - 2.5, cx + 2.5, cy + 2.5), fill=c)


def ic_etiquette(d, x, y, s=22, c=BLEU):
    pts = [(x + s * .45, y + 1), (x + s - 1, y + 1), (x + s - 1, y + s * .55), (x + s * .45, y + s - 1), (x + 1, y + s * .55)]
    d.line([(px * S, py * S) for px, py in pts + pts[:1]], fill=c, width=int(2 * S), joint='curve')
    d.ellipse(P(x + s * .68 - 2, y + s * .28 - 2, x + s * .68 + 2, y + s * .28 + 2), fill=c)


def ic_ampoule(d, x, y, s=22, c=BLEU):
    cx = x + s / 2
    d.ellipse(P(cx - s * .32, y, cx + s * .32, y + s * .64), outline=c, width=int(2 * S))
    d.rectangle(P(cx - s * .16, y + s * .6, cx + s * .16, y + s * .66), fill=(255, 255, 255))
    d.line(P(cx - s * .15, y + s * .62, cx - s * .15, y + s * .8, cx + s * .15, y + s * .8, cx + s * .15, y + s * .62),
           fill=c, width=int(2 * S))
    d.line(P(cx - s * .1, y + s * .95, cx + s * .1, y + s * .95), fill=c, width=int(2 * S))


ICONES2 = [ic_grille, ic_epingle, ic_etiquette, ic_ampoule]


def ic_etincelle(d, cx, cy, r, c=BLEU):
    k = r * .28
    pts = [(cx, cy - r), (cx + k, cy - k), (cx + r, cy), (cx + k, cy + k), (cx, cy + r), (cx - k, cy + k), (cx - r, cy), (cx - k, cy - k)]
    d.polygon([(px * S, py * S) for px, py in pts], fill=c)


def ic_calendrier(d, x, y, s=22, c=(226, 92, 110)):
    d.rounded_rectangle(P(x, y + 3, x + s, y + s), 3 * S, outline=c, width=int(2 * S))
    d.line(P(x, y + 9, x + s, y + 9), fill=c, width=int(2 * S))
    for u in (.3, .7):
        d.line(P(x + s * u, y, x + s * u, y + 6), fill=c, width=int(2 * S))
    d.line(P(x + s * .35, y + 12.5, x + s * .65, y + s - 3.5), fill=c, width=int(2 * S))
    d.line(P(x + s * .65, y + 12.5, x + s * .35, y + s - 3.5), fill=c, width=int(2 * S))


def ic_telescope(d, x, y, s=56, c=(61, 139, 219)):
    """télescope au trait (comme l'icône de l'original) dans un carré s×s"""
    w = int(4.2 * S)
    def rot(px, py, a=-32):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        return (x + s * .5 + px * ca - py * sa) * S, (y + s * .36 + px * sa + py * ca) * S
    tube = [rot(-s * .42, -s * .12), rot(s * .40, -s * .2), rot(s * .40, s * .2), rot(-s * .42, s * .12)]
    d.line(tube + tube[:1], fill=c, width=w, joint='curve')
    d.line([rot(s * .2, -s * .19), rot(s * .2, s * .19)], fill=c, width=w)
    d.line([rot(-s * .26, -s * .14), rot(-s * .26, s * .14)], fill=c, width=w)
    pivot = rot(0, s * .15)
    d.line([pivot, ((x + s * .28) * S, (y + s * .98) * S)], fill=c, width=w)
    d.line([pivot, ((x + s * .72) * S, (y + s * .98) * S)], fill=c, width=w)


# ------------------------------------------------------------------ pastilles et cartes
H_Q = 68


def pastille_question(im, cx, cy, k=1.0):
    t = TX['pastille_question']
    tw = larg(t, 'Lato-Black.ttf', T_QUESTION)
    w = 68 + tw + 28
    b = (cx - w / 2, cy - H_Q / 2, cx + w / 2, cy + H_Q / 2)
    lay = ombre(calque(), b, H_Q / 2, flou=12, alpha=45, dy=7)
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle(P(*b), H_Q / 2 * S, fill=BLANC)
    ic_courbe(d, b[0] + 24, cy - 11, 30)
    d.text(P(b[0] + 68, cy), t, font=F('Lato-Black.ttf', T_QUESTION), fill=(35, 39, 46), anchor='lm')
    return Image.alpha_composite(im, opacite(lay, k)), w


def largeur_question():
    return 68 + larg(TX['pastille_question'], 'Lato-Black.ttf', T_QUESTION) + 28


H_B = 62
XC = [CX + (x - 920) for x in (422, 754, 1086, 1418)]   # centres des 4 colonnes (original + 40)
Y_B = 499


def boite_branche(i):
    t = TX['branches'][i]
    w = 60 + larg(t, 'Lato-Regular.ttf', T_BRANCHE) + 24
    return (XC[i] - w / 2, Y_B - H_B / 2, XC[i] + w / 2, Y_B + H_B / 2)


def pastille_branche(im, i):
    b = boite_branche(i)
    im = ombre(im, b, H_B / 2, flou=11, alpha=38, dy=6)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(P(*b), H_B / 2 * S, fill=BLANC)
    ICONES2[i](d, b[0] + 24, Y_B - 11, 22)
    d.text(P(b[0] + 60, Y_B), TX['branches'][i], font=F('Lato-Regular.ttf', T_BRANCHE), fill=(46, 53, 59), anchor='lm')
    return im


def branche(d, i, y0=345):
    """trait gris fin (Bézier) de la pastille du haut vers la sous-pastille i"""
    x0, x3, y3 = CX, XC[i], Y_B - H_B / 2 - 2
    pts = []
    for n in range(61):
        u = n / 60
        x = (1 - u) ** 3 * x0 + 3 * (1 - u) ** 2 * u * x0 + 3 * (1 - u) * u * u * x3 + u ** 3 * x3
        y = (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * 400 + 3 * (1 - u) * u * u * 392 + u ** 3 * y3
        pts.append((x * S, y * S))
    d.line(pts, fill=GRIS_TRAIT, width=int(1.6 * S), joint='curve')


CW, CH, CR = 298, 194, 14            # cartes à mini-graphique (original : 297×192)
Y_C2 = (403 + 595) / 2               # centre vertical des cartes de la scène 2
Y_C4 = (462 + 656) / 2               # scène 4 (ligne finale)


def mini_graphique(d, kind, x, y, p=1.0, fort=True):
    """dessine un mini-graphique dans une carte d'origine (x, y) ; p = avancement (0-1) pour la pousse"""
    if kind == 'barres':
        hs = [100, 80, 62, 48, 37, 28, 21]
        col = BLEU_BARRE if fort else (93, 164, 230)
        for j, h in enumerate(hs):
            hh = h * ease_out(p * 1.6 - j * .09)
            if hh > 1:
                d.rounded_rectangle(P(x + 25 + j * 36, y + 174 - hh, x + 51 + j * 36, y + 174), 3 * S, fill=col)
    elif kind == 'hbarres':
        for j, wv in enumerate([244, 176, 124, 80]):
            ww = wv * ease_out(p * 1.6 - j * .12)
            if ww > 1:
                d.rounded_rectangle(P(x + 19, y + 70 + j * 27, x + 19 + ww, y + 86 + j * 27), 3 * S, fill=BLEU_CLAIR)
    elif kind == 'aire':
        pts = [(18, 152), (56, 146), (92, 150), (130, 141), (166, 144), (204, 134), (241, 102), (278, 128)]
        n = max(2, int(round(len(pts) * min(1, p * 1.3))))
        q = [((x + a) * S, (y + b) * S) for a, b in pts[:n]]
        d.polygon(q + [(q[-1][0], (y + 172) * S), (q[0][0], (y + 172) * S)], fill=ROSE_AIRE)
        d.line(q, fill=ROSE_LIGNE, width=int(2.4 * S), joint='curve')
    elif kind == 'liste':
        for j, ww in enumerate([200, 150, 175]):
            yy = y + 84 + j * 35
            d.rounded_rectangle(P(x + 20, yy - 8, x + 36, yy + 8), 3 * S, outline=(200, 205, 212), width=int(1.6 * S))
            d.rounded_rectangle(P(x + 51, yy - 4, x + 51 + ww * min(1, p * 1.5), yy + 5), 4 * S, fill=(227, 230, 235))
    elif kind == 'donut':
        cx, cy, r = x + CW / 2, y + 118, 45
        a0 = -90
        for frac, c in zip((.53, .25, .22), DONUT):
            a1 = a0 + 360 * frac * min(1, p)
            d.arc(P(cx - r, cy - r, cx + r, cy + r), a0 + 1.5, a1 - 1.5, fill=c, width=int(15 * S))
            a0 = a0 + 360 * frac


GRAPH2 = ['barres', 'hbarres', 'aire', 'liste']
GRAPH4 = ['barres', 'hbarres', 'donut', 'aire']       # Par catégorie, Par État, Par source, Par date


def carte2(im, i, boite=None, p=1.0, titre_k=1.0):
    """carte blanche de la scène 2 (icône + question, mini-graphique)"""
    b = boite or (XC[i] - CW / 2, Y_C2 - CH / 2, XC[i] + CW / 2, Y_C2 + CH / 2)
    r = CR if boite is None else boite[4]
    b = b[:4]
    im = ombre(im, b, r, flou=12, alpha=34, dy=6)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(P(*b), r * S, fill=BLANC)
    if p > 0:
        mini_graphique(d, GRAPH2[i], b[0], b[1], p, fort=True)
    return im


def titre_carte2(d, i, x, y, taille, couleur):
    ICONES2[i](d, x, y - taille * .55, taille * 1.05)
    d.text(P(x + taille * 1.55, y), TX['branches'][i], font=F('Lato-Regular.ttf', taille), fill=couleur, anchor='lm')


def tuile4(i, progression=False):
    """carte de la scène 4 sur une tuile RGBA (avec marge d'ombre), à 2x"""
    m = 40
    t = Image.new('RGBA', ((CW + 2 * m) * S, (CH + 2 * m) * S), (0, 0, 0, 0))
    o = Image.new('L', t.size, 0)
    ImageDraw.Draw(o).rounded_rectangle(P(m, m + 7, m + CW, m + CH + 7), CR * S, fill=42)
    o = o.filter(ImageFilter.GaussianBlur(13 * S))
    c = Image.new('RGBA', t.size, (20, 40, 80, 255)); c.putalpha(o)
    t = Image.alpha_composite(t, c)
    d = ImageDraw.Draw(t)
    d.rounded_rectangle(P(m, m, m + CW, m + CH), CR * S, fill=BLANC)
    tt = TX['cartes_mode'][i]
    tz = min(T_CARTE4, T_CARTE4 * 200 / max(1, larg(tt, 'Lato-Bold.ttf', T_CARTE4)))
    d.text(P(m + 20, m + 29), tt, font=F('Lato-Bold.ttf', tz), fill=TITRE_CARTE, anchor='lm')
    mini_graphique(d, GRAPH4[i], m, m - 16, 1.0)
    d.rounded_rectangle(P(m + 20, m + 173.5, m + CW - 20, m + 176.5), 2 * S, fill=(230, 233, 238))
    return t, m


TUILES = [tuile4(i) for i in range(4)]


def poser_tuile(im, i, cx, cy, ang=0.0):
    t, m = TUILES[i]
    r = t.rotate(ang, resample=Image.BICUBIC, expand=True)
    im.alpha_composite(r, (int(round(cx * S - r.size[0] / 2)), int(round(cy * S - r.size[1] / 2))))
    return im


# ================================================================== scène 1 (0-6 s) : sur la vidéo en direct
SAUT = (822, 520)
R_ANNEAU = 62
os.makedirs(OUT, exist_ok=True)
for f in glob.glob(os.path.join(OUT, '*.png')):
    os.remove(f)

# voile blanc 45 % avec un trou radial autour du saut (comme l'original : la zone du pic reste nette)
v = Image.new('L', (W, H), 0)
pix = v.load()
for yy in range(H):
    for xx in range(0, W):
        r = math.hypot((xx - SAUT[0]) / 1.15, yy - (SAUT[1] + 30))
        u = min(1.0, max(0.0, (r - 120) / 220))
        pix[xx, yy] = int(255 * .45 * (u * u * (3 - 2 * u)))
voile = Image.new('RGBA', (W, H), VOILE + (255,)); voile.putalpha(v)
poser(sauver(voile, 's1_voile.png'), 2.75, 5.95, 0.25, 0.5)


def anneau(p):
    im = calque(); d = ImageDraw.Draw(im)
    b = P(SAUT[0] - R_ANNEAU, SAUT[1] - R_ANNEAU, SAUT[0] + R_ANNEAU, SAUT[1] + R_ANNEAU)
    if p >= 1:
        d.ellipse(b, outline=BLEU_ANNEAU, width=int(3.4 * S))
    elif p > 0:
        d.arc(b, -90, -90 + 360 * p, fill=BLEU_ANNEAU, width=int(3.4 * S))
    return im


DT = 1 / 15
fr = [anneau(ease_out((2.25 + (i + 1) * DT - 2.25) / 0.55)) for i in range(8)]
suite(fr, 2.25, DT, 's1_anneau', fin_dernier=5.9, fondu_dernier=0.15)

QX0 = SAUT[0] - R_ANNEAU - 20 - largeur_question() / 2      # pastille à gauche de l'anneau, bord droit à 20 px
im, _ = pastille_question(calque(), QX0, SAUT[1])
poser(sauver(im, 's1_question.png'), 4.45, 6.0, 0.0, 0.4)

# ================================================================== scène 2 (6-16 s)
tab = Image.open(os.path.join(CAPT, 'tableau.png')).convert('RGB').resize((W, H), Image.LANCZOS)
flou = tab.filter(ImageFilter.GaussianBlur(13))
fond = Image.blend(flou, Image.new('RGB', (W, H), VOILE), 0.74)
F_FOND = sauver(fond, 'fond_flou.png')
F_NET = sauver(tab, 'tableau_net.png')
bleu = Image.new('RGBA', (W, H), (95, 168, 224, 205))
F_FLASH = sauver(bleu, 'flash_bleu.png')

poser(F_FOND, 6.2, 33.9, 0.4, 0.3)          # fond flouté continu jusqu'au retour à la vidéo (scènes 2, 3 et 4)

# la pastille remonte (6,0-6,6)
QY1 = 300
fr = []
for i in range(9):
    k = ease_out((i + 1) / 9)
    im, _ = pastille_question(calque(), lerp(QX0, CX, k), lerp(SAUT[1], QY1, k))
    fr.append(im)
suite(fr, 6.0, DT, 's2_monte', fin_dernier=6.6 - 0.001)
im, _ = pastille_question(calque(), CX, QY1)
poser(sauver(im, 's2_question.png'), 6.6, 15.6, 0.3)

# branches + sous-pastilles (apparitions relevées : 7,0-7,25 / 8,0-8,25 / 9,0-9,25 / 10,25-10,5)
for i, t in enumerate([7.25, 8.25, 9.25, 10.5]):
    im = calque(); d = ImageDraw.Draw(im)
    branche(d, i)
    im = pastille_branche(im, i)
    poser(sauver(im, f's2_branche_{i}.png'), t, 12.0, 0.25, 0.3)
im = calque()
for i in range(4):
    im = pastille_branche(im, i)
poser(sauver(im, 's2_pastilles.png'), 12.0, 12.25 - 0.001)

# 12,25-12,75 : les pastilles deviennent des cartes ; 12,75-13,0 : les graphiques poussent
fr = []
for n in range(8):
    k = ease_io((n + 1) / 8)
    im = calque()
    for i in range(4):
        pb = boite_branche(i)
        cb = (XC[i] - CW / 2, Y_C2 - CH / 2, XC[i] + CW / 2, Y_C2 + CH / 2)
        b = tuple(lerp(pb[j], cb[j], k) for j in range(4)) + (lerp(H_B / 2, CR, k),)
        im = carte2(im, i, b, p=0)
        d = ImageDraw.Draw(im)
        tz = lerp(T_BRANCHE, T_CARTE2, k)
        x = lerp(pb[0] + 24, cb[0] + 20, k)
        y = lerp(Y_B, cb[1] + 30, k)
        c = tuple(int(lerp(a, b_, k)) for a, b_ in zip((46, 53, 59), (62, 70, 82)))
        titre_carte2(d, i, x, y, tz, c)
    fr.append(im)
suite(fr, 12.25, 0.5 / 8, 's2_cartes', fin_dernier=12.75 - 0.001)


def cartes2(p):
    im = calque()
    for i in range(4):
        im = carte2(im, i, p=p)
        d = ImageDraw.Draw(im)
        titre_carte2(d, i, XC[i] - CW / 2 + 20, Y_C2 - CH / 2 + 30, T_CARTE2, (62, 70, 82))
    return im


suite([cartes2(p) for p in (.25, .5, .75)], 12.75, 1 / 12, 's2_pousse', fin_dernier=13.0 - 0.001)
poser(sauver(cartes2(1.0), 's2_cartes_fixes.png'), 13.0, 15.6, 0.3)


# cadre de focus bleu qui passe de carte en carte ; les autres cartes sont voilées
def focus(pos):
    """pos réel 0..3 : position du cadre (interpolée pendant les déplacements)"""
    im = calque(); d = ImageDraw.Draw(im)
    for i in range(4):
        w = max(0.0, 1 - abs(pos - i))
        a = int(255 * .52 * (1 - w))
        if a > 0:
            d.rounded_rectangle(P(XC[i] - CW / 2, Y_C2 - CH / 2, XC[i] + CW / 2, Y_C2 + CH / 2), CR * S, fill=VOILE + (a,))
    x = lerp(XC[0], XC[3], pos / 3) if pos <= 3 else XC[3]
    i0 = int(math.floor(pos)); i1 = min(3, i0 + 1); fr_ = pos - i0
    x = lerp(XC[i0], XC[i1], fr_)
    b = (x - CW / 2 - 8, Y_C2 - CH / 2 - 8, x + CW / 2 + 8, Y_C2 + CH / 2 + 8)
    g = Image.new('L', im.size, 0)
    ImageDraw.Draw(g).rounded_rectangle(P(*b), (CR + 8) * S, outline=110, width=int(8 * S))
    g = g.filter(ImageFilter.GaussianBlur(6 * S))
    gl = Image.new('RGBA', im.size, BLEU + (255,)); gl.putalpha(g)
    im = Image.alpha_composite(im, gl)
    ImageDraw.Draw(im).rounded_rectangle(P(*b), (CR + 8) * S, outline=(86, 160, 226), width=int(3 * S))
    return im


poser(sauver(focus(0), 's2_focus_0.png'), 13.0, 13.15 - 0.001, 0, 0.15)
plan = [(13.15, 0, 1, 13.45), (13.85, 1, 2, 14.15), (14.4, 2, 3, 14.7)]
fins = [13.85, 14.4, 15.25]
for n, (t0, a, b, t1) in enumerate(plan):
    fr = [focus(lerp(a, b, ease_io((j + 1) / 4))) for j in range(3)]
    suite(fr, t0, (t1 - t0) / 3, f's2_focus_m{n}', fin_dernier=t1 - 0.001)
    poser(sauver(focus(b), f's2_focus_{b}.png'), t1, fins[n] - (0 if n == 2 else 0.001), 0.3 if n == 2 else 0)

# ================================================================== flash bleu 16,0-16,5 (la face cam de l'original n'est pas reprise)
poser(F_NET, 15.9, 16.25, 0.2, 0.25)          # tableau net, comme l'original avant le flash
poser(F_FLASH, 16.27, 16.3, 0.22, 0.17)

# ================================================================== scène 3 : maquette « Chat IA » (16,75-24,4)
K = 1.2                                        # maquette agrandie et centrée (plus de face cam)
WW, WH = 579 * K, 697 * K
WX, WY = CX - WW / 2, 540 - WH / 2


def Q(x, y):                                   # coordonnées relatives de l'original -> px de sortie
    return WX + x * K, WY + y * K


im = ombre(calque(), (WX, WY, WX + WW, WY + WH), 16 * K, flou=26, alpha=55, dy=14)
d = ImageDraw.Draw(im)
d.rounded_rectangle(P(WX, WY, WX + WW, WY + WH), 16 * K * S, fill=BLANC)
x, y = Q(39, 35)
d.ellipse(P(x - 15 * K, y - 15 * K, x + 15 * K, y + 15 * K), fill=(232, 241, 251))
ic_etincelle(d, x, y, 8 * K)
x, y = Q(69, 35)
d.text(P(x, y), TX['chat_titre'], font=F('Lato-Black.ttf', T_CHAT_TITRE * K), fill=(35, 39, 46), anchor='lm')
for j in range(3):
    x, y = Q(518 + j * 13, 36)
    d.ellipse(P(x - 5 * K, y - 5 * K, x + 5 * K, y + 5 * K), fill=(160, 167, 176))
x0, y0 = Q(0, 68); x1, _ = Q(579, 68)
d.line(P(x0, y0, x1, y0), fill=(236, 239, 243), width=int(1.5 * S))
poser(sauver(im, 's3_fenetre.png'), 17.05, 24.15, 0.25, 0.3)

CLIP = Q(0, 69)[1]                             # le contenu défile sous l'en-tête
TXT_X = Q(73, 0)[0]
TXT_W = 480 * K
TT = T_CHAT_TEXTE * K
LH = 28 * K * 1.08


def bulle(d, dy=0, k=1.0):
    t = TX['chat_question']
    tz = T_CHAT_BULLE * K
    tw = larg(t, 'Lato-Regular.ttf', tz)
    xr, yt = Q(553, 95)
    b = (xr - tw - 38 * K, yt - dy, xr, yt + 53 * K - dy)
    c = tuple(int(lerp(255, v, k)) for v in (90, 163, 230))
    d.rounded_rectangle(P(*b), 17 * K * S, fill=c)
    d.text(P(b[0] + 19 * K, (b[1] + b[3]) / 2), t, font=F('Lato-Regular.ttf', tz), fill=BLANC, anchor='lm')


def avatar(d, dy=0, k=1.0):
    x, y = Q(42, 189)
    y -= dy
    c = tuple(int(lerp(255, v, k)) for v in (234, 242, 251))
    d.ellipse(P(x - 15 * K, y - 15 * K, x + 15 * K, y + 15 * K), fill=c)
    ic_etincelle(d, x, y, 8 * K, tuple(int(lerp(255, v, k)) for v in BLEU))


im = calque(); bulle(ImageDraw.Draw(im))
poser(sauver(im, 's3_question.png'), 17.85, 22.0, 0.25, 0.25)
im = calque(); avatar(ImageDraw.Draw(im))
poser(sauver(im, 's3_avatar.png'), 18.15, 22.0, 0.25, 0.2)


def points(n):
    im = calque(); d = ImageDraw.Draw(im)
    for j in range(3):
        x, y = Q(73 + j * 16, 189)
        c = (150, 156, 165) if j == n else (205, 209, 215)
        d.ellipse(P(x - 4.3 * K, y - 4.3 * K, x + 4.3 * K, y + 4.3 * K), fill=c)
    return im


PTS = [sauver(points(n), f's3_points_{n}.png') for n in range(3)]
t = 18.25
for n in range(6):
    poser(PTS[n % 3], t, t + 0.166 - (0.001 if n < 5 else 0), 0.08 if n == 5 else 0, 0.15 if n == 0 else 0)
    t += 0.166

# réponse : mise en lignes, chaque ligne s'écrit de gauche à droite (révélation) 19,25 -> 22,0
mots = TX['chat_reponse'].split()
lignes, cur = [], ''
fnt = F('Lato-Regular.ttf', TT)
for m in mots:
    essai = (cur + ' ' + m).strip()
    if _mes.textlength(essai, font=fnt) / S <= TXT_W:
        cur = essai
    else:
        lignes.append(cur); cur = m
lignes.append(cur)
Y_TXT = Q(0, 192)[1]
COUL_TXT = (76, 85, 99)
tot = sum(larg(l, 'Lato-Regular.ttf', TT) for l in lignes)
t = 19.3
for j, l in enumerate(lignes):
    im = calque(); d = ImageDraw.Draw(im)
    d.text(P(TXT_X, Y_TXT + j * LH), l, font=fnt, fill=COUL_TXT, anchor='lm')
    dur = 2.7 * larg(l, 'Lato-Regular.ttf', TT) / tot
    poser(sauver(im, f's3_ligne_{j:02d}.png'), t + dur, 22.0, 0.25, dur, revelation='gauche_droite')
    t += dur


# 22,0-24,15 : texte grisé qui défile (comme l'original), pastille « pas présentable »
def contenu(dy):
    im = calque(); d = ImageDraw.Draw(im)
    k = .45
    bulle(d, dy, k)
    avatar(d, dy, k)
    c = tuple(int(lerp(255, v, k)) for v in COUL_TXT)
    for j, l in enumerate(lignes):
        y = Y_TXT + j * LH - dy
        d.text(P(TXT_X, y), l, font=fnt, fill=c, anchor='lm')
    # coupe sous l'en-tête et fondu en bas de la fenêtre
    m = Image.new('L', (W * S, H * S), 0)
    md = ImageDraw.Draw(m)
    md.rectangle(P(0, CLIP + 2, W, WY + WH - 6), fill=255)
    for yy in range(int(18 * S)):
        md.line([(0, int((CLIP + 2) * S) + yy), (W * S, int((CLIP + 2) * S) + yy)], fill=int(255 * yy / (18 * S)))
    a = Image.composite(im.getchannel('A'), Image.new('L', im.size, 0), m)
    im.putalpha(a)
    return im


DEFIL = 30 * K
fr = [contenu(DEFIL * (n / 13) + 40 * K * ease_io(n / 13)) for n in range(14)]
t0 = 22.0
suite(fr, t0, 2.15 / 14, 's3_defile', fe_premier=0.25, fin_dernier=24.15, fondu_dernier=0.25)

et = TX['chat_etiquette']
tz = T_ETIQUETTE * K
ew = 44 * K + 30 * K + larg(et, 'Lato-Black.ttf', tz) + 26 * K
ecx, ecy = WX + WW / 2, Q(0, 629)[1]
eb = (ecx - ew / 2, ecy - 28.5 * K, ecx + ew / 2, ecy + 28.5 * K)
if eb[2] - eb[0] > WW - 30:
    raise SystemExit('pastille chat_etiquette trop large')
im = ombre(calque(), eb, 28 * K, flou=14, alpha=50, dy=7)
d = ImageDraw.Draw(im)
d.rounded_rectangle(P(*eb), 28.5 * K * S, fill=BLANC)
ic_calendrier(d, eb[0] + 30 * K, ecy - 11 * K, 22 * K)
d.text(P(eb[0] + 30 * K + 34 * K, ecy), et, font=F('Lato-Black.ttf', tz), fill=(35, 39, 46), anchor='lm')
poser(sauver(im, 's3_etiquette.png'), 22.25, 24.15, 0.25, 0.25)

# ================================================================== flash bleu de retour 24,45-24,9
poser(F_NET, 24.62, 24.95, 0.3, 0.15)
poser(F_FLASH, 24.62, 24.68, 0.22, 0.17)

# ================================================================== scène 4 : « Mode Recherche » (25,0-34,4)
mots_t = TX['titre_mode'].split(' ', 1)
ft = F('Lato-Black.ttf', T_TITRE)
esp = larg(' ', 'Lato-Black.ttf', T_TITRE)
w1 = larg(mots_t[0], 'Lato-Black.ttf', T_TITRE)
w2 = larg(mots_t[1], 'Lato-Black.ttf', T_TITRE) if len(mots_t) > 1 else 0
ICS, GAP = 56, 26
tot_w = ICS + GAP + w1 + (esp + w2 if w2 else 0)
X0 = CX - tot_w / 2
YT = 331
TITRE_C = (43, 52, 64)
im = calque(); ic_telescope(ImageDraw.Draw(im), X0, YT - ICS / 2 - 2, ICS)
poser(sauver(im, 's4_telescope.png'), 25.2, 33.85, 0.25, 0.25)
im = calque(); ImageDraw.Draw(im).text(P(X0 + ICS + GAP, YT), mots_t[0], font=ft, fill=TITRE_C, anchor='lm')
poser(sauver(im, 's4_titre_1.png'), 25.45, 33.85, 0.25, 0.25)
if w2:
    im = calque(); ImageDraw.Draw(im).text(P(X0 + ICS + GAP + w1 + esp, YT), mots_t[1], font=ft, fill=TITRE_C, anchor='lm')
    poser(sauver(im, 's4_titre_2.png'), 25.8, 33.85, 0.25, 0.3)

# positions : pile (relevée à 28 s, +40 px) et ligne finale
PILE = [(700, 570, 6.0), (975, 505, -3.0), (840, 658, -2.0), (1125, 645, 3.0)]
LIGNE = [(XC[i], Y_C4, 0.0) for i in range(4)]


def scene4(etats):
    im = calque()
    for i, (cx, cy, a, k) in enumerate(etats):
        if k <= 0:
            continue
        t, m = TUILES[i]
        r = t.rotate(a, resample=Image.BICUBIC, expand=True)
        r = opacite(r, k)
        im.alpha_composite(r, (int(round(cx * S - r.size[0] / 2)), int(round(cy * S - r.size[1] / 2))))
    return im


# chute 26,5-27,4 (décalage 0,1 s par carte, depuis 80 px plus haut, rotation + 8°)
fr = []
for n in range(12):
    tt = 26.5 + (n + 1) * (0.9 / 12)
    et_ = []
    for i in range(4):
        u = (tt - (26.5 + 0.1 * i)) / 0.5
        k = ease_out(u)
        cx, cy, a = PILE[i]
        et_.append((cx, cy - 80 * (1 - k), a + 8 * (1 - k), min(1.0, max(0.0, u * 2.2))))
    fr.append(scene4(et_))
suite(fr, 26.5, 0.9 / 12, 's4_chute', fin_dernier=27.4 - 0.001)
poser(sauver(scene4([p + (1,) for p in PILE]), 's4_pile.png'), 27.4, 29.55 - 0.001)
fr = []
for n in range(7):
    k = ease_io((n + 1) / 7)
    fr.append(scene4([(lerp(PILE[i][0], LIGNE[i][0], k), lerp(PILE[i][1], LIGNE[i][1], k), lerp(PILE[i][2], 0, k), 1)
                      for i in range(4)]))
suite(fr, 29.55, 0.55 / 7, 's4_aligne', fin_dernier=30.1 - 0.001)

FIN_C = [33.65 + 0.08 * i for i in range(4)]          # les cartes s'effacent une à une (33,65-34,1)
for i in range(4):
    im = calque(); poser_tuile(im, i, XC[i], Y_C4)
    poser(sauver(im, f's4_carte_{i}.png'), 30.1, FIN_C[i], 0.25)
# barres de progression bleues (révélation gauche -> droite) puis ✓
for i, (t0, tc) in enumerate(zip([30.4, 30.85, 31.15, 31.6], [31.2, 31.55, 31.95, 32.4])):
    x0, y0 = XC[i] - CW / 2, Y_C4 - CH / 2
    im = calque(); d = ImageDraw.Draw(im)
    d.rounded_rectangle(P(x0 + 20, y0 + 173.5, x0 + CW - 20, y0 + 176.5), 2 * S, fill=BLEU_BARRE)
    poser(sauver(im, f's4_progres_{i}.png'), t0 + 0.5, FIN_C[i], 0.25, 0.5, revelation='gauche_droite')
    im = calque(); d = ImageDraw.Draw(im)
    cx, cy = x0 + CW - 30, y0 + 28
    d.ellipse(P(cx - 13, cy - 13, cx + 13, cy + 13), fill=BLEU)
    d.line(P(cx - 5.5, cy + .5, cx - 1.5, cy + 4.5, cx + 6, cy - 4), fill=BLANC, width=int(2.4 * S), joint='curve')
    poser(sauver(im, f's4_ok_{i}.png'), tc, FIN_C[i], 0.25, 0.2)

# ================================================================== pastille d'étape (34,75 -> 169,9)
ft = F('Lato-Black.ttf', T_ETAPE)
lw = max(larg(t, 'Lato-Black.ttf', T_ETAPE) for t in TX['etapes'])
PW = max(308, 17 + 103 + 15 + lw + 24)
PB = (CX - PW / 2, 6, CX + PW / 2, 46)
ETAPES_T = [(34.75, 45.5), (45.5, 94.0), (94.0, 141.25), (141.25, 169.9)]
for n, txt in enumerate(TX['etapes']):
    im = ombre(calque(), PB, 20, flou=6, alpha=40, dy=3)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(P(*PB), 20 * S, fill=BLANC)
    for j in range(4):
        x = PB[0] + 17 + j * 27
        d.rounded_rectangle(P(x, 23, x + 22, 29), 3 * S, fill=BLEU_ETAPE if j <= n else GRIS_ETAPE)
    d.text(P(PB[0] + 17 + 103 + 15, 26.5), txt, font=ft, fill=ENCRE, anchor='lm')
    t0, t1 = ETAPES_T[n]
    nom = sauver(im, f'etape_{n}.png')
    # l'original masque la pastille pendant les zooms : intervalle découpé autour de chaque zoom (config.json > montage.zooms)
    segs = [[t0, t1]]
    for z in json.load(open(os.path.join(HERE, 'config.json')))['montage'].get('zooms', []):
        a, dz = z[0], z[3]
        nouv = []
        for u, v in segs:
            if dz <= u or a >= v: nouv.append([u, v]); continue
            if a > u: nouv.append([u, a])
            if dz < v: nouv.append([dz, v])
        segs = nouv
    segs = [x for x in segs if x[1] - x[0] >= 1.0]          # pas de réapparition éclair entre un zoom et l'étape suivante
    for i, (u, v) in enumerate(segs):
        ent = 0.25 if (u == t0 or True) else 0
        sort = 0.25 if (v != t1 or n == 3) else 0
        poser(nom, u + 0.25, v - (0.25 if v != t1 else 0), sort, ent)

# ================================================================== carte de fin (181,25 -> 187,13)
FIN = 187.13
for n in range(4):                             # voile bleu clair qui s'étend depuis le centre (181,25-181,75)
    k = ease_out((n + 1) / 5)
    im = calque(); d = ImageDraw.Draw(im)
    bw, bh = lerp(560, W + 80, k), lerp(330, H + 80, k)
    d.rounded_rectangle(P(CX - bw / 2, 600 - bh / 2 * 1.05, CX + bw / 2, 600 + bh / 2 * .95), 18 * S,
                        fill=FIN_FOND + (int(lerp(150, 245, k)),))
    poser(sauver(im, f'fin_voile_{n}.png'), 181.25 + n * .125, 181.25 + (n + 1) * .125 - 0.001, 0, 0.1 if n == 0 else 0)
poser(sauver(Image.new('RGB', (W, H), FIN_FOND), 'fin_fond.png'), 181.75, FIN, 0, 0)

RECT = (236, 445, 870, 800)
DISQ = (1268, 388, 1570, 690)


def logo(d, cx, cy, pas=30, r=10, plein=BLEU, pale=(196, 222, 246)):
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                p = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse(P(x - r, y - r, x + r, y + r), fill=plein if p else pale)


im = ombre(calque(), RECT, 22, flou=16, alpha=22, dy=6)
im = ombre(im, DISQ, 0, flou=16, alpha=22, dy=6, ellipse=True)
d = ImageDraw.Draw(im)
d.rounded_rectangle(P(*RECT), 22 * S, fill=(253, 253, 253), outline=(200, 219, 243), width=int(2 * S))
d.ellipse(P(*DISQ), fill=BLANC, outline=(231, 243, 254), width=int(2 * S))
logo(d, (DISQ[0] + DISQ[2]) / 2, (DISQ[1] + DISQ[3]) / 2 + 8)
cap = os.path.join(CAPT, 'resultats.png')
if os.path.exists(cap):
    c = Image.open(cap).convert('RGB')
    bw, bh = int((RECT[2] - RECT[0] - 20) * S), int((RECT[3] - RECT[1] - 20) * S)
    cw, ch = c.size
    nh = int(cw * bh / bw)
    c = c.crop((0, 0, cw, min(ch, nh))).resize((bw, bh), Image.LANCZOS)
    mk = Image.new('L', c.size, 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, bw - 1, bh - 1), 14 * S, fill=255)
    im.paste(c, (int((RECT[0] + 10) * S), int((RECT[1] + 10) * S)), mk)
poser(sauver(im, 'fin_elements.png'), 182.2, FIN, 0, 0.3)


def metabot(dy):
    """mascotte (écran bleu clair, yeux, sourire, 2 voyants) qui sort de derrière le rectangle (coupée à y = 445)"""
    im = calque(); d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 375, 287 + dy, 600, 470 + dy
    d.rounded_rectangle(P(x0, y0, x1, y1), 14 * S, fill=(199, 224, 248), outline=(72, 156, 228), width=int(4 * S))
    d.rounded_rectangle(P(x0 + 24, y0 + 21, x1 - 25, y0 + 125), 10 * S, fill=(236, 245, 252), outline=(74, 153, 233),
                        width=int(4 * S))
    for ex in (455, 517):
        d.ellipse(P(ex - 7, y0 + 53, ex + 7, y0 + 67), fill=(69, 157, 235))
    d.arc(P(474, y0 + 70, 500, y0 + 90), 20, 160, fill=(69, 157, 235), width=int(3.5 * S))
    for vx in (543, 565):
        d.ellipse(P(vx - 6, y0 + 137, vx + 6, y0 + 149), outline=(72, 156, 228), width=int(3 * S))
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).rectangle(P(0, 0, W, RECT[1] + 2), fill=255)
    im.putalpha(Image.composite(im.getchannel('A'), Image.new('L', im.size, 0), m))
    return im


fr = [metabot(160 * (1 - ease_out((n + 1) / 5))) for n in range(5)]
suite(fr, 182.2, 0.06, 'fin_metabot', fin_dernier=FIN)

# bulle de remerciement (2 lignes, pointe à gauche)
ft = F('Lato-Black.ttf', T_FIN)
mots_f = TX['fin_titre'].split()
best = None
for c_ in range(1, len(mots_f)):
    l1, l2 = ' '.join(mots_f[:c_]), ' '.join(mots_f[c_:])
    w_ = max(larg(l1, 'Lato-Black.ttf', T_FIN), larg(l2, 'Lato-Black.ttf', T_FIN))
    if best is None or w_ < best[0]:
        best = (w_, l1, l2)
tz = T_FIN * min(1.0, 250 / best[0])           # trop long pour la bulle : police réduite (texte inchangé)
ft = F('Lato-Black.ttf', tz)
bw_ = max(227, larg(best[1], 'Lato-Black.ttf', tz) + 48, larg(best[2], 'Lato-Black.ttf', tz) + 48)
BUL = (651, 277, 651 + bw_, 402)
im = ombre(calque(), BUL, 4, flou=10, alpha=14, dy=3)
d = ImageDraw.Draw(im)
d.rounded_rectangle(P(*BUL), 4 * S, fill=(253, 255, 255))
d.polygon([(BUL[0] * S, 330 * S), ((BUL[0] - 26) * S, 340 * S), (BUL[0] * S, 352 * S)], fill=(253, 255, 255))
d.text(P(BUL[0] + 24, 316), best[1], font=ft, fill=FIN_TITRE, anchor='lm')
d.text(P(BUL[0] + 24, 362), best[2], font=ft, fill=FIN_TITRE, anchor='lm')
poser(sauver(im, 'fin_titre.png'), 182.95, FIN, 0, 0.2)

im = calque(); d = ImageDraw.Draw(im)
d.text(P((DISQ[0] + DISQ[2]) / 2, 774), TX['fin_manuscrit'], font=F('Caveat-SemiBold.ttf', T_MANUSCRIT), fill=MANUSCRIT,
       anchor='mm')
poser(sauver(im, 'fin_manuscrit.png'), 183.55, FIN, 0, 0.75, revelation='gauche_droite')

# ================================================================== config.json (seules montage.cartes et montage._cartes)
DOC = ("cartes.py (textes : cartes_fr.json) : motion design 0-34,4 s de l'original refait en FR et transposé au saut du "
       "chiffre d'affaires de janvier 2027 (anneau + « Que s'est-il passé ? » sur la vidéo en direct ; fond = tableau.png "
       "flouté et voilé ; branches -> 4 cartes à mini-graphiques avec focus ; maquette « Chat IA » centrée à la place de la "
       "face cam plein cadre, flashs bleus 16,1-16,5 et 24,45-24,9 ; « Mode Recherche » : 4 cartes qui tombent, s'alignent, "
       "barres de progression et ✓ ; fondu vers la vidéo 33,6-34,3) ; pastille d'étape en haut au centre (etape_0..3, une "
       "entrée par étape, 34,75-169,9 : à découper autour des zooms) ; carte de fin de l'original (181,25-187,13 : voile "
       "qui s'étend, fond #E2EBF9, capture FR des résultats, Metabot qui sort, bulle « fin_titre », disque au logo, "
       "« fin_manuscrit » écrit de gauche à droite, sans « Subscribe »). Animations = suites de PNG courts (fondu 0). "
       "« debut » = fin du fondu d'entrée. Pas de face cam.")
print(len(ENTREES), 'entrées,', len(_noms), 'PNG')
if '--sans-config' not in sys.argv:
    cp = os.path.join(HERE, 'config.json')
    cfg = json.load(open(cp))                  # relu juste avant l'écriture (d'autres agents éditent ce fichier)
    cfg.setdefault('montage', {})
    cfg['montage']['cartes'] = ENTREES
    cfg['montage']['_cartes'] = DOC
    with open(cp, 'w') as f:
        json.dump(cfg, f, ensure_ascii=False, indent=1)
    print('config.json : montage.cartes écrit')
