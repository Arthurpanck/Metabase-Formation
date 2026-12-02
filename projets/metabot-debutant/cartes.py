#!/usr/bin/env python3
"""Cartes animées FR de « Metabot, votre assistant pour prendre en main Metabase » (montage.cartes, création originale).

Style clair de la série : fond #EAF3FA au paysage au trait (repris de
projets/new-in-metabase-60-visualization-improvements/cartes/fin_fond.png, filets des bords corrigés), accents bleu
Metabase #509EE3, titres marine, cartes blanches à ombre douce, visage de Metabot (icône de l'interface), logo de points.

Calques 1920×1080 (cartes/) :
  fond                         fond clair opaque, sous toute l'intro (0 → FIN_INTRO, fondu 0,6 s vers la vidéo)
  intro_metabot, intro_titre   plan 1 : visage de Metabot + titre sur deux lignes
  intro_accroche               plan 1 : pastille bleue « Il prend le relais… »
  points_titre                 plan 2 : en-tête « Ce que Metabot sait faire » (petit visage)
  point_1 … point_5            plan 2 : cartes à pictogramme, une par capacité, sur les mots de la voix
  ou_titre                     plan 3 : en-tête « Là où vous êtes »
  ou_accueil, ou_editeur       plan 3 : fenêtres schématiques de Metabase (accueil / éditeur) avec le panneau Metabot à droite
  recap_fond                   fond clair opaque du récapitulatif (fondu d'entrée 0,6 s à partir de DEBUT_RECAP)
  recap_logo, recap_titre      disque blanc au logo de points + Metabot ; « En résumé »
  recap_1 … recap_3            étapes numérotées (touches dessinées pour Ctrl + E)
  recap_sql                    renvoi vers la playlist Avancé

Instants : dictionnaire TEMPS ci-dessous (secondes de la vidéo FR). Un élément commence son fondu d'entrée 0,1 s avant
l'instant donné (FONDU s). Textes : cartes_fr.json (« [Ctrl] » = touche dessinée).
Usage : python3 cartes.py  ->  cartes/*.png + cartes_montage.json ({"cartes": [...]}, à recopier dans config.json >
montage.cartes) + planches de contrôle dans travail/cartes_metabot/.
"""
import json, os, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter

# ---------------------------------------------------------------- instants (s) : à recaler sur la voix
TEMPS = {
    "titre": 0.30,            # visage + titre (le fond est là dès 0)
    "accroche": 6.40,         # « Il prend le relais quand vous bloquez »
    "points_titre": 8.56,    # plan 2
    "point_1": 8.74,         # répondre à vos questions
    "point_2": 10.84,         # graphique en une phrase
    "point_3": 13.14,         # filtre ou regroupement
    "point_4": 15.44,         # colonne personnalisée
    "point_5": 17.34,         # changer la visualisation
    "ou_titre": 19.86,        # plan 3 « là où vous êtes »
    "ou_accueil": 21.73,      # « sur l'accueil »
    "ou_editeur": 23.03,      # « ou dans l'éditeur, sur votre question »
    "FIN_INTRO": 25.83,       # fin du fondu vers Metabase (fondu de FIN_INTRO - 0,6 à FIN_INTRO)
    "DEBUT_RECAP": 147.82,    # début du fondu d'entrée du récapitulatif
    "recap_1": 150.62,        # Ouvrez Metabot (Ctrl + E)
    "recap_2": 151.82,        # Décrivez ce que vous voulez
    "recap_3": 154.52,        # Vérifiez dans l'éditeur
    "recap_sql": 158.37,      # renvoi playlist Avancé
    "DUREE": 163.36,
}
FONDU = 0.4        # fondu d'entrée des éléments
SORTIE = 0.4       # fondu de sortie d'un plan de l'intro vers le suivant
FONDU_FIN = 0.6    # fondu du dernier plan de l'intro vers la vidéo, et d'entrée du récap

HERE = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.normpath(os.path.join(HERE, '../..'))
POL = os.path.join(RAC, 'outils/montage/polices')
SERIE = os.path.join(RAC, 'projets/new-in-metabase-60-visualization-improvements/cartes')
OUT = os.path.join(HERE, 'cartes')
CTRL = os.path.join(RAC, 'travail/cartes_metabot')
SLUG = os.path.basename(HERE)
os.makedirs(OUT, exist_ok=True); os.makedirs(CTRL, exist_ok=True)
TX = json.load(open(os.path.join(HERE, 'cartes_fr.json'), encoding='utf-8'))

W, H, S = 1920, 1080, 2          # S : sur-échantillonnage (anticrénelage), réduit à l'enregistrement
BLEU = (80, 158, 227)            # #509EE3
BLEU_FONCE = (56, 128, 199)
BLEU_PALE = (227, 240, 252)
BLEU_TRAIT = (196, 222, 246)
MARINE = (12, 63, 110)           # titres (#0C3F6E, carte de fin de la série)
ENCRE = (46, 53, 59)
GRIS = (112, 124, 140)
GRIS_BARRE = (222, 228, 236)
TRAIT = (214, 224, 236)
BLANC = (255, 255, 255)
VERT = (136, 191, 77)            # #88BF4D
JAUNE = (249, 212, 92)           # #F9D45C
VIOLET = (169, 137, 197)         # #A989C5
VIOLET_F = (113, 114, 173)       # #7172AD
ORANGE = (242, 168, 111)         # #F2A86F
FOND = (235, 244, 251)


def F(n, s):
    return ImageFont.truetype(os.path.join(POL, n), max(1, int(round(s * S))))


_mes = ImageDraw.Draw(Image.new('L', (8, 8)))


def tl(txt, police, taille):
    return _mes.textlength(txt, font=F(police, taille)) / S


class Calque:
    """calque RGBA 1920×1080 dessiné à S× ; coordonnées en px de sortie"""

    def __init__(self):
        self.im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)

    def rr(self, b, r, fill=None, outline=None, width=2):
        self.d.rounded_rectangle([v * S for v in b], r * S, fill=fill, outline=outline, width=max(1, round(width * S)))

    def ell(self, b, fill=None, outline=None, width=2):
        self.d.ellipse([v * S for v in b], fill=fill, outline=outline, width=max(1, round(width * S)))

    def rond(self, cx, cy, r, **k):
        self.ell((cx - r, cy - r, cx + r, cy + r), **k)

    def line(self, pts, fill, width, joint='curve'):
        self.d.line([(x * S, y * S) for x, y in pts], fill=fill, width=max(1, round(width * S)), joint=joint)

    def poly(self, pts, fill):
        self.d.polygon([(x * S, y * S) for x, y in pts], fill=fill)

    def arc(self, b, a0, a1, fill, width):
        self.d.arc([v * S for v in b], a0, a1, fill=fill, width=max(1, round(width * S)))

    def pie(self, b, a0, a1, fill):
        self.d.pieslice([v * S for v in b], a0, a1, fill=fill)

    def text(self, xy, txt, police, taille, fill, anchor='la'):
        self.d.text((xy[0] * S, xy[1] * S), txt, font=F(police, taille), fill=fill, anchor=anchor)

    def ombre(self, b, r, flou=18, alpha=55, dy=8, ellipse=False, teinte=(15, 50, 95)):
        o = Image.new('L', self.im.size, 0); dd = ImageDraw.Draw(o)
        bb = [b[0] * S, (b[1] + dy) * S, b[2] * S, (b[3] + dy) * S]
        dd.ellipse(bb, fill=alpha) if ellipse else dd.rounded_rectangle(bb, r * S, fill=alpha)
        o = o.filter(ImageFilter.GaussianBlur(flou * S))
        n = Image.new('RGBA', self.im.size, teinte + (255,)); n.putalpha(o)
        self.im = Image.alpha_composite(self.im, n); self.d = ImageDraw.Draw(self.im)

    def carte(self, b, r=24, fill=BLANC, alpha=50, flou=18):
        self.ombre(b, r, flou=flou, alpha=alpha)
        self.rr(b, r, fill=fill)

    def sauver(self, nom):
        self.im.resize((W, H), Image.LANCZOS).save(os.path.join(OUT, nom + '.png')); print('->', nom)


def centre(c, txt, police, taille, cx, cy, fill):
    c.text((cx, cy), txt, police, taille, fill, 'mm')


def ajuste(txt, police, taille, maxw):
    while tl(txt, police, taille) > maxw and taille > 12:
        taille -= 1
    return taille


# ---------------------------------------------------------------- texte avec touches dessinées : « [Ctrl] + [E] »
BORD_TOUCHE = (178, 200, 226)


def segments(txt):
    return [(p.startswith('['), p[1:-1] if p.startswith('[') else p) for p in re.split(r'(\[[^\]]+\])', txt) if p]


def larg_riche(txt, police, taille):
    return sum(tl(s, 'Lato-Bold.ttf', taille * 0.72) + taille * 0.72 + 8 if k else tl(s, police, taille)
               for k, s in segments(txt))


def riche(c, x, y, txt, police, taille, fill):
    """écrit txt (milieu de ligne à y) ; les [segments] deviennent des touches de clavier"""
    for k, s in segments(txt):
        if k:
            fs = taille * 0.72; kw = tl(s, 'Lato-Bold.ttf', fs) + taille * 0.72; kh = taille * 1.18
            b = (x + 4, y - kh / 2, x + 4 + kw, y + kh / 2)
            c.rr((b[0], b[1] + 4, b[2], b[3] + 4), 10, fill=BORD_TOUCHE)
            c.rr(b, 10, fill=BLANC, outline=BORD_TOUCHE, width=2)
            c.text(((b[0] + b[2]) / 2, y + 1), s, 'Lato-Bold.ttf', fs, MARINE, 'mm')
            x += kw + 8
        else:
            c.text((x, y), s, police, taille, fill, 'lm'); x += tl(s, police, taille)
    return x


# ---------------------------------------------------------------- motifs de la série
def logo(c, cx, cy, pas=26, r=9, plein=BLEU, pale=BLEU_TRAIT):
    """logo de points Metabase"""
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                p = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                c.rond(x0 + j * pas, y0 + i * pas, r, fill=plein if p else pale)


def metabot(c, cx, cy, s=1.0, ombre=True):
    """visage de Metabot (comme l'icône de l'interface) : écran arrondi, cadre bleu, yeux, sourire, deux voyants"""
    w, h = 230 * s, 170 * s
    b = (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
    if ombre:
        c.ombre(b, 34 * s, flou=16, alpha=60)
    c.rr(b, 34 * s, fill=BLANC)
    c.rr((b[0] + 16 * s, b[1] + 16 * s, b[2] - 16 * s, b[3] - 16 * s), 22 * s, outline=BLEU, width=6 * s)
    for ex in (-38, 38):
        c.rond(cx + ex * s, cy - 14 * s, 9 * s, fill=BLEU)
    c.arc((cx - 30 * s, cy - 20 * s, cx + 30 * s, cy + 26 * s), 25, 155, BLEU, 6 * s)
    for vx in (58, 78):
        c.rond(cx + vx * s, cy + 50 * s, 5 * s, fill=BLEU)


def icone_metabot(c, cx, cy, s=1.0, coul=BLEU):
    """petite icône de Metabot au trait (bouton de la barre du haut, en-tête du panneau)"""
    c.rr((cx - 13 * s, cy - 10 * s, cx + 13 * s, cy + 10 * s), 4 * s, outline=coul, width=max(1.2, 2.2 * s))
    for ex in (-5, 5):
        c.rond(cx + ex * s, cy - 2.5 * s, 1.6 * s, fill=coul)
    c.arc((cx - 4.5 * s, cy - 3 * s, cx + 4.5 * s, cy + 4.5 * s), 25, 155, coul, max(1, 1.6 * s))


def fleche(c, x0, x1, y, coul=BLEU, w=5):
    c.line([(x0, y), (x1 - 12, y)], coul, w)
    c.poly([(x1, y), (x1 - 18, y - 12), (x1 - 18, y + 12)], coul)


# ---------------------------------------------------------------- pictogrammes (≈ 80 px, centrés sur cx, cy)
def picto(c, k, cx, cy, coul=BLEU):
    if k == 0:      # bulle « ? » : répondre à vos questions
        c.rr((cx - 40, cy - 32, cx + 40, cy + 24), 16, fill=coul)
        c.poly([(cx - 22, cy + 18), (cx - 28, cy + 42), (cx - 2, cy + 22)], coul)
        centre(c, '?', 'Lato-Black.ttf', 42, cx, cy - 6, BLANC)
    elif k == 1:    # graphique en barres
        c.line([(cx - 40, cy + 34), (cx + 40, cy + 34)], coul, 5)
        for i, hh in enumerate((30, 56, 42, 70)):
            bx = cx - 36 + i * 19
            c.rr((bx, cy + 30 - hh, bx + 14, cy + 30), 3, fill=coul)
    elif k == 2:    # entonnoir (filtre) + petites piles (regroupement)
        c.poly([(cx - 42, cy - 34), (cx + 26, cy - 34), (cx - 2, cy - 2), (cx - 2, cy + 30), (cx - 14, cy + 22),
                (cx - 14, cy - 2)], coul)
        for i in range(3):
            c.rr((cx + 16, cy - 2 + i * 14, cx + 44, cy + 8 + i * 14), 3, fill=coul if i != 1 else BLEU_TRAIT)
    elif k == 3:    # tableau + nouvelle colonne
        b = (cx - 44, cy - 32, cx + 30, cy + 32)
        c.rr(b, 6, outline=coul, width=4)
        c.line([(b[0], cy - 14), (b[2], cy - 14)], coul, 4)
        for x in (cx - 19, cx + 6):
            c.line([(x, b[1]), (x, b[3])], coul, 3)
        c.rr((cx + 6, b[1] + 2, b[2] - 2, b[3] - 2), 4, fill=BLEU_TRAIT)
        c.rond(cx + 34, cy + 28, 15, fill=coul)
        c.line([(cx + 26, cy + 28), (cx + 42, cy + 28)], BLANC, 4)
        c.line([(cx + 34, cy + 20), (cx + 34, cy + 36)], BLANC, 4)
    elif k == 4:    # anneau + flèche circulaire : changer la visualisation
        b = (cx - 28, cy - 28, cx + 28, cy + 28)
        c.pie(b, -90, 60, coul); c.pie(b, 60, 170, VERT); c.pie(b, 170, 270, JAUNE)
        c.rond(cx, cy, 13, fill=BLANC)
        c.arc((cx - 44, cy - 44, cx + 44, cy + 44), 200, 330, coul, 5)
        c.poly([(cx + 42, cy - 26), (cx + 26, cy - 34), (cx + 44, cy - 42)], coul)


# ---------------------------------------------------------------- fenêtre schématique de Metabase
def fenetre(c, b, mode):
    x0, y0, x1, y1 = b; w = x1 - x0
    c.ombre(b, 16, flou=20, alpha=55)
    c.rr(b, 16, fill=BLANC, outline=TRAIT, width=2)
    hb = 42
    c.line([(x0 + 2, y0 + hb), (x1 - 2, y0 + hb)], TRAIT, 2)
    logo(c, x0 + 30, y0 + hb / 2, pas=5.4, r=2.0)
    c.rr((x1 - 330, y0 + 11, x1 - 176, y0 + 31), 10, outline=TRAIT, width=2)
    c.rr((x1 - 164, y0 + 11, x1 - 96, y0 + 31), 6, fill=BLEU)
    c.rr((x1 - 84, y0 + 8, x1 - 52, y0 + 34), 7, fill=BLEU_PALE, outline=BLEU, width=2)
    icone_metabot(c, x1 - 68, y0 + 21, 0.62)
    c.rond(x1 - 30, y0 + 21, 8, outline=TRAIT, width=2)
    # barre latérale
    sw = w * 0.2
    c.line([(x0 + sw, y0 + hb), (x0 + sw, y1 - 2)], TRAIT, 2)
    for i, lw in enumerate((0.62, 0.7, 0.55, 0.66, 0.5, 0.6, 0.45)):
        yy = y0 + hb + 26 + i * 30
        if i == 0 and mode == 'accueil':
            c.rr((x0 + 10, yy - 11, x0 + sw - 10, yy + 11), 6, fill=BLEU_PALE)
        c.rr((x0 + 20, yy - 4, x0 + 20 + (sw - 34) * lw, yy + 4), 4, fill=BLEU if (i == 0 and mode == 'accueil') else GRIS_BARRE)
    # panneau Metabot (à droite)
    pw = w * 0.33; px = x1 - pw
    c.d.rectangle([(px) * S, (y0 + hb + 1) * S, (x1 - 2) * S, (y1 - 16) * S], fill=(250, 252, 255))
    c.line([(px, y0 + hb), (px, y1 - 2)], BLEU, 3)
    for k_ in range(3):
        c.rond(x1 - 20 - k_ * 22, y0 + hb + 20, 5, outline=GRIS, width=2)
    yy = y0 + hb + 50
    c.rr((x1 - 16 - pw * 0.62, yy, x1 - 16, yy + 30), 12, fill=BLEU_PALE)                  # question de l'utilisateur
    c.rr((x1 - 26 - pw * 0.62 + 18, yy + 12, x1 - 34, yy + 18), 3, fill=BLEU_TRAIT)
    yy += 48
    icone_metabot(c, px + 24, yy + 8, 0.7)
    for i, lw in enumerate((0.72, 0.58)):
        c.rr((px + 44, yy + 2 + i * 16, px + 44 + (pw - 60) * lw, yy + 9 + i * 16), 3, fill=GRIS_BARRE)
    yy += 40
    gb = (px + 16, yy, x1 - 16, yy + 92)                                                     # mini graphique de réponse
    c.rr(gb, 8, fill=BLANC, outline=TRAIT, width=2)
    if mode == 'accueil':
        for i, hh in enumerate((30, 52, 40, 66, 58)):
            bx = gb[0] + 18 + i * (gb[2] - gb[0] - 36) / 5
            c.rr((bx, gb[3] - 12 - hh, bx + 20, gb[3] - 12), 3, fill=BLEU)
    else:
        pts = [(gb[0] + 16 + i * (gb[2] - gb[0] - 32) / 5, gb[3] - 18 - v) for i, v in enumerate((14, 30, 22, 46, 40, 62))]
        c.line(pts, BLEU, 4)
    c.rr((px + 14, y1 - 62, x1 - 14, y1 - 26), 10, fill=BLANC, outline=BLEU, width=2)          # zone de saisie
    c.rr((px + 28, y1 - 47, px + 28 + (pw - 60) * 0.6, y1 - 41), 3, fill=GRIS_BARRE)
    # zone centrale
    mx0, mx1 = x0 + sw + 22, px - 22
    if mode == 'accueil':
        icone_metabot(c, mx0 + 18, y0 + hb + 40, 1.05)
        c.rr((mx0 + 46, y0 + hb + 34, mx0 + 46 + (mx1 - mx0) * 0.45, y0 + hb + 46), 5, fill=ENCRE)
        tw = (mx1 - mx0 - 14) / 2
        for i in range(6):
            tx = mx0 + (i % 2) * (tw + 14); ty = y0 + hb + 80 + (i // 2) * 62
            c.ombre((tx, ty, tx + tw, ty + 46), 8, flou=4, alpha=30, dy=2)
            c.rr((tx, ty, tx + tw, ty + 46), 8, fill=BLANC, outline=TRAIT, width=1.5)
            c.poly([(tx + 20, ty + 13), (tx + 13, ty + 25), (tx + 19, ty + 25), (tx + 16, ty + 35), (tx + 25, ty + 21),
                    (tx + 19, ty + 21)], JAUNE)
            c.rr((tx + 34, ty + 19, tx + 34 + (tw - 50) * (0.8 if i % 3 else 0.6), ty + 27), 4, fill=GRIS_BARRE)
    else:   # éditeur (notebook) : Données, Filtre, Résumer, Visualiser
        yy = y0 + hb + 24
        for coul, pale, lw in ((BLEU, BLEU_PALE, 0.5), (VIOLET_F, (236, 236, 247), 0.62), (VERT, (237, 246, 228), 0.56)):
            c.rr((mx0, yy, mx0 + 70, yy + 8), 4, fill=coul)
            yy += 18
            c.rr((mx0, yy, mx1, yy + 44), 8, fill=(246, 248, 251))
            c.rr((mx0 + 10, yy + 9, mx0 + 10 + (mx1 - mx0 - 20) * lw, yy + 35), 7, fill=pale)
            c.rr((mx0 + 22, yy + 18, mx0 + (mx1 - mx0 - 20) * lw - 6, yy + 26), 4, fill=coul)
            yy += 64
        c.rr((mx0 + (mx1 - mx0) / 2 - 70, yy + 4, mx0 + (mx1 - mx0) / 2 + 70, yy + 40), 8, fill=BLEU)
        c.rr((mx0 + (mx1 - mx0) / 2 - 40, yy + 18, mx0 + (mx1 - mx0) / 2 + 40, yy + 26), 4, fill=BLANC)


# ================================================================ calques
fond = Image.open(os.path.join(SERIE, 'fin_fond.png')).convert('RGB')
dfo = ImageDraw.Draw(fond)
dfo.rectangle((0, 0, 2, H - 1), fill=FOND); dfo.rectangle((W - 3, 0, W - 1, H - 1), fill=FOND)   # filets des bords
fond.save(os.path.join(OUT, 'fond.png')); fond.save(os.path.join(OUT, 'recap_fond.png'))

# ---- plan 1 : titre
c = Calque(); metabot(c, 960, 250, 1.15); c.sauver('intro_metabot')
c = Calque()
for i, l in enumerate(TX['titre']):
    centre(c, l, 'Lato-Black.ttf', ajuste(l, 'Lato-Black.ttf', 80, 1600), 960, 450 + i * 100, MARINE)
c.sauver('intro_titre')
c = Calque()
ta = TX['accroche']; fa = 40; aw = tl(ta, 'Lato-Bold.ttf', fa) + 120
b = (960 - aw / 2, 640, 960 + aw / 2, 720)
c.ombre(b, 40, flou=12, alpha=50, dy=6, teinte=(30, 90, 160))
c.rr(b, 40, fill=BLEU)
c.rond(b[0] + 44, 680, 11, fill=BLANC)
c.text((b[0] + 74, 681), ta, 'Lato-Bold.ttf', fa, BLANC, 'lm')
c.sauver('intro_accroche')


# ---- plan 2 : capacités
def entete(nom, txt, y=150, visage=True):
    c = Calque(); ft = 56
    tw = tl(txt, 'Lato-Black.ttf', ft) + (110 if visage else 0)
    x = 960 - tw / 2
    if visage:
        metabot(c, x + 42, y, 0.38, ombre=False); x += 110
    c.text((x, y), txt, 'Lato-Black.ttf', ft, MARINE, 'lm')
    c.sauver(nom)


entete('points_titre', TX['points_titre'])
CW, CH, GAP = 316, 330, 24
X0 = (W - 5 * CW - 4 * GAP) / 2
for k, lignes in enumerate(TX['points']):
    c = Calque(); x = X0 + k * (CW + GAP); b = (x, 300, x + CW, 300 + CH)
    c.carte(b, 26)
    c.rond(x + CW / 2, 400, 70, fill=BLEU_PALE)
    picto(c, k, x + CW / 2, 400)
    for i, l in enumerate(lignes):
        centre(c, l, 'Lato-Bold.ttf', ajuste(l, 'Lato-Bold.ttf', 31, CW - 36), x + CW / 2, 524 + i * 42, MARINE)
    c.sauver(f'point_{k + 1}')

# ---- plan 3 : là où vous êtes
entete('ou_titre', TX['ou_titre'], y=140)
for nom, mode, x in (('ou_accueil', 'accueil', 150), ('ou_editeur', 'editeur', 1000)):
    c = Calque(); fw = 770
    lab = TX[nom]; fl = ajuste(lab, 'Lato-Bold.ttf', 36, fw)
    centre(c, lab, 'Lato-Bold.ttf', fl, x + fw / 2, 246, BLEU_FONCE)
    fenetre(c, (x, 290, x + fw, 710), mode)
    c.sauver(nom)

# ---- récapitulatif
c = Calque(); DX, DY, DR = 420, 470, 175
c.ombre((DX - DR, DY - DR, DX + DR, DY + DR), DR, flou=22, alpha=45, ellipse=True)
c.rond(DX, DY, DR, fill=BLANC)
logo(c, DX, DY - 4, pas=30, r=10)
metabot(c, DX + 150, DY + 140, 0.56)
c.sauver('recap_logo')
c = Calque(); RX = 720
c.text((RX, 220), TX['recap_titre'], 'Lato-Black.ttf', 64, MARINE, 'lm')
c.sauver('recap_titre')
for k, txt in enumerate(TX['recap']):
    c = Calque(); y = 300 + k * 118; b = (RX, y, 1780, y + 96)
    c.carte(b, 22, alpha=40, flou=14)
    c.rond(RX + 52, y + 48, 28, fill=BLEU)
    centre(c, str(k + 1), 'Lato-Black.ttf', 32, RX + 52, y + 47, BLANC)
    ft = 36
    while larg_riche(txt, 'Lato-Bold.ttf', ft) > b[2] - RX - 130:
        ft -= 1
    riche(c, RX + 104, y + 48, txt, 'Lato-Bold.ttf', ft, MARINE)
    c.sauver(f'recap_{k + 1}')
c = Calque(); y = 680; txt = TX['recap_sql']; ft = 30
pw_ = tl(txt, 'Lato-Bold.ttf', ft) + 110
c.rr((RX, y, RX + pw_, y + 64), 32, fill=BLEU_PALE, outline=BLEU_TRAIT, width=2)
c.rond(RX + 34, y + 32, 18, fill=BLEU)
c.poly([(RX + 29, y + 22), (RX + 29, y + 42), (RX + 45, y + 32)], BLANC)
c.text((RX + 66, y + 33), txt, 'Lato-Bold.ttf', ft, MARINE, 'lm')
c.sauver('recap_sql')

# ================================================================ montage.cartes
T = TEMPS
FIN = T['FIN_INTRO'] - FONDU_FIN


def entree(nom, t, fin, fondu, fe=FONDU):
    return {"image": f"cartes/{nom}.png", "debut": round(t - 0.1 + fe, 2), "fin": round(fin, 2), "fondu": fondu,
            "fondu_entree": fe}


fin1 = T['points_titre'] - 0.5
fin2 = T['ou_titre'] - 0.5
CARTES = [{"image": "cartes/fond.png", "debut": 0, "fin": round(FIN, 2), "fondu": FONDU_FIN, "fondu_entree": 0},
          entree('intro_metabot', T['titre'], fin1, SORTIE),
          entree('intro_titre', T['titre'] + 0.2, fin1, SORTIE),
          entree('intro_accroche', T['accroche'], fin1, SORTIE),
          entree('points_titre', T['points_titre'], fin2, SORTIE)]
CARTES += [entree(f'point_{k}', T[f'point_{k}'], fin2, SORTIE) for k in range(1, 6)]
CARTES += [entree('ou_titre', T['ou_titre'], FIN, FONDU_FIN),
           entree('ou_accueil', T['ou_accueil'], FIN, FONDU_FIN),
           entree('ou_editeur', T['ou_editeur'], FIN, FONDU_FIN)]
R = T['DEBUT_RECAP']
CARTES += [{"image": "cartes/recap_fond.png", "debut": round(R + FONDU_FIN, 2), "fin": T['DUREE'], "fondu": 0,
            "fondu_entree": FONDU_FIN},
           entree('recap_logo', R + 0.6, T['DUREE'], 0, 0.5),
           entree('recap_titre', R + 0.9, T['DUREE'], 0, 0.5)]
CARTES += [entree(f'recap_{k}', T[f'recap_{k}'], T['DUREE'], 0) for k in range(1, 4)]
CARTES += [entree('recap_sql', T['recap_sql'], T['DUREE'], 0)]
json.dump({"cartes": CARTES}, open(os.path.join(HERE, 'cartes_montage.json'), 'w', encoding='utf-8'), ensure_ascii=False,
          indent=1)
print('->', 'cartes_montage.json', len(CARTES), 'calques')


# ================================================================ contrôles : typographie + planches
def verif_typo(o, ch=''):
    if isinstance(o, dict):
        for k, v in o.items():
            if not k.startswith('_'): verif_typo(v, f'{ch}.{k}')
    elif isinstance(o, list):
        for i, v in enumerate(o): verif_typo(v, f'{ch}[{i}]')
    elif isinstance(o, str):
        for motif, msg in ((r' [:;?!»]', 'espace ordinaire avant ponctuation haute'), (r'« ', 'espace ordinaire après «'),
                           (r"'", 'apostrophe droite'), (r'(?<![   ])[:;?!]', 'ponctuation haute sans espace'),
                           (r'«(?! )|(?<! )»', 'guillemet sans espace fine insécable')):
            if re.search(motif, o):
                print(f'  TYPO {ch} : {msg} : {o!r}')


verif_typo(TX)


def ease(p):
    p = min(1, max(0, p)); return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2


_cache = {}


def apercu(t, video):
    """même mélange que composer.py > carte() (sans révélation)"""
    out = video.copy().convert('RGBA')
    for c in CARTES:
        deb, fin, fo, fi = c['debut'], c['fin'], c['fondu'], c['fondu_entree']
        if not (deb - fi <= t <= fin + fo): continue
        k = 1.0
        if t < deb and fi > 0: k = (t - (deb - fi)) / fi
        if t > fin and fo > 0: k = 1 - (t - fin) / fo
        k = ease(k)
        if k <= 0: continue
        im = _cache.setdefault(c['image'], Image.open(os.path.join(HERE, c['image'])).convert('RGBA'))
        if k < 1:
            im = im.copy(); im.putalpha(im.getchannel('A').point(lambda a: int(a * k)))
        out.alpha_composite(im)
    return out.convert('RGB')


cap = os.path.join(HERE, 'debug/003_t37.2_panneau.png')
video = Image.open(cap).convert('RGB').resize((W, H)) if os.path.exists(cap) else Image.new('RGB', (W, H), (90, 90, 90))
INSTANTS = [5.0, 9.5, 24.5, 30.0, 30.9, 186.0, 192.8, 199.0]
vues = [apercu(t, video) for t in INSTANTS]
pl = Image.new('RGB', (2 * 960, 4 * 540 + 4 * 34), BLANC); dp = ImageDraw.Draw(pl)
for i, (t, v) in enumerate(zip(INSTANTS, vues)):
    x, y = (i % 2) * 960, (i // 2) * (540 + 34)
    dp.text((x + 10, y + 4), f't = {t:.1f} s', font=ImageFont.truetype(os.path.join(POL, 'Lato-Bold.ttf'), 24), fill=ENCRE)
    pl.paste(v.resize((960, 540), Image.LANCZOS), (x, y + 34))
pl.save(os.path.join(CTRL, f'{SLUG}_planche.png'))
for t, v in zip(INSTANTS, vues):
    v.save(os.path.join(CTRL, f'{SLUG}_{t:06.1f}.png'))
print('planches ->', CTRL)
