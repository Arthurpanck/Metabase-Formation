#!/usr/bin/env python3
"""Cartes animées FR de « Metabot et SQL » (playlist Avancé ; montage.cartes, création originale).

Style clair de la série : fond #EAF3FA au paysage au trait (repris de
projets/new-in-metabase-60-visualization-improvements/cartes/fin_fond.png, filets des bords corrigés), accents bleu
Metabase #509EE3, titres marine, cartes blanches à ombre douce, visage de Metabot (icône de l'interface), logo de points.
Même boîte à outils que projets/metabot-debutant/cartes.py (copiée : un dossier par vidéo).

Calques 1920×1080 (cartes/) :
  fond                              fond clair opaque, sous toute l'intro (0 → FIN_INTRO, fondu 0,6 s vers la vidéo)
  intro_metabot, intro_titre        plan 1 : visage de Metabot + « Metabot et SQL »
  intro_sous_titre                  plan 1 : « Générer, modifier, corriger et expliquer vos requêtes »
  verbe_1 … verbe_4                 plan 1 : pastilles Générer / Modifier / Corriger / Expliquer
  facons_titre                      plan 2 : en-tête « Deux façons de lui parler »
  facon_code                        plan 2 : mini éditeur SQL + boîte d'invite ; « Dans le code » Ctrl + Shift + I
  facon_chat                        plan 2 : mini panneau de chat ; « Dans le chat » Ctrl + E
  diff_titre                        plan 3 : en-tête « Rien n'est exécuté sans vous »
  diff_base, diff_ajout             plan 3 : différences (ligne rouge barrée, puis ligne verte)
  diff_relire, diff_accepter        plan 3 : « Relire » → bouton « Accepter »
  recap_fond                        fond clair opaque du récapitulatif (fondu d'entrée 0,6 s à partir de DEBUT_RECAP)
  recap_logo, recap_titre           disque blanc au logo de points + Metabot ; « En résumé »
  recap_1 … recap_3                 trois lignes (touches dessinées)
  recap_cle                         pastille bleue « Relisez toujours avant d'accepter »

Instants : dictionnaire TEMPS ci-dessous (secondes de la vidéo FR). Un élément commence son fondu d'entrée 0,1 s avant
l'instant donné (FONDU s). Textes : cartes_fr.json (« [Ctrl] » = touche dessinée).
Usage : python3 cartes.py  ->  cartes/*.png + cartes_montage.json ({"cartes": [...]}, à recopier dans config.json >
montage.cartes) + planches de contrôle dans travail/cartes_metabot/.
"""
import json, math, os, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter

# ---------------------------------------------------------------- instants (s) : à recaler sur la voix
TEMPS = {
    "titre": 0.3,            # visage + « Metabot et SQL » (le fond est là dès 0)
    "sous_titre": 1.0,
    "verbe_1": 3.4,          # écrit / générer
    "verbe_2": 4.3,          # modifie
    "verbe_3": 5.2,          # corrige
    "verbe_4": 5.8,          # explique
    "facons_titre": 9.6,    # plan 2 « Deux façons de lui parler »
    "code": 11.4,            # la boîte de génération, Ctrl + Shift + I
    "chat": 16.8,            # le chat, Ctrl + E
    "diff_titre": 20.0,      # plan 3 « rien n'est exécuté sans vous »
    "diff": 20.8,            # ligne rouge barrée
    "diff_ajout": 21.4,      # ligne verte
    "relire": 23.1,          # « vous relisez »
    "accepter": 24.7,        # « puis vous acceptez »
    "FIN_INTRO": 26.8,       # fin du fondu vers Metabase (fondu de FIN_INTRO - 0,6 à FIN_INTRO)
    "DEBUT_RECAP": 158.5,    # début du fondu d'entrée du récapitulatif
    "recap_1": 160.2,        # Ctrl + Shift + I
    "recap_2": 165.1,        # Ctrl + E
    "recap_3": 168.5,        # « Laissez Metabot le corriger »
    "recap_cle": 174.9,      # Relisez toujours avant d'accepter
    "DUREE": 178.5,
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


# ---------------------------------------------------------------- pictogrammes (≈ 40 × s px, centrés sur cx, cy)
ROUGE = (222, 84, 84)
ROUGE_PALE = (253, 236, 236)
VERT_F = (84, 150, 40)
VERT_PALE = (234, 246, 226)


def _seg(c, a, b, ep, coul):
    """segment épais a → b (polygone : bouts nets)"""
    dx, dy = b[0] - a[0], b[1] - a[1]; n = math.hypot(dx, dy) or 1
    ox, oy = -dy / n * ep / 2, dx / n * ep / 2
    c.poly([(a[0] + ox, a[1] + oy), (b[0] + ox, b[1] + oy), (b[0] - ox, b[1] - oy), (a[0] - ox, a[1] - oy)], coul)


def picto2(c, nom, cx, cy, coul=BLEU, s=1.0):
    if nom == 'generer':      # étincelles
        for (x, y, r) in ((cx - 4 * s, cy + 3 * s, 19 * s), (cx + 15 * s, cy - 15 * s, 9 * s)):
            q = r * 0.26
            c.poly([(x, y - r), (x + q, y - q), (x + r, y), (x + q, y + q), (x, y + r), (x - q, y + q), (x - r, y),
                    (x - q, y - q)], coul)
    elif nom == 'modifier':   # crayon
        a, b = (cx - 12 * s, cy + 12 * s), (cx + 14 * s, cy - 14 * s)
        _seg(c, a, b, 11 * s, coul)
        c.poly([(cx - 21 * s, cy + 21 * s), (cx - 17 * s, cy + 9 * s), (cx - 9 * s, cy + 17 * s)], coul)
        _seg(c, (cx + 9 * s, cy - 9 * s), (cx + 11 * s, cy - 11 * s), 13 * s, BLANC)
    elif nom == 'corriger':   # clé plate
        _seg(c, (cx - 16 * s, cy + 16 * s), (cx + 4 * s, cy - 4 * s), 9 * s, coul)
        c.arc((cx - 1 * s, cy - 23 * s, cx + 23 * s, cy + 1 * s), 345, 285, coul, 8 * s)
        c.rond(cx - 16 * s, cy + 16 * s, 4.5 * s, fill=coul)
    elif nom == 'expliquer':  # ampoule
        c.rond(cx, cy - 7 * s, 15 * s, fill=coul)
        c.rr((cx - 8 * s, cy + 2 * s, cx + 8 * s, cy + 14 * s), 2 * s, fill=coul)
        c.rr((cx - 7 * s, cy + 16 * s, cx + 7 * s, cy + 21 * s), 2 * s, fill=coul)
        c.arc((cx - 9 * s, cy - 16 * s, cx + 9 * s, cy + 2 * s), 190, 260, BLANC, 3 * s)
    elif nom == 'code':       # chevrons < >
        for sg in (-1, 1):
            c.line([(cx + sg * 8 * s, cy - 15 * s), (cx + sg * 22 * s, cy), (cx + sg * 8 * s, cy + 15 * s)], coul, 6 * s)
        _seg(c, (cx + 4 * s, cy - 17 * s), (cx - 4 * s, cy + 17 * s), 5 * s, coul)
    elif nom == 'chat':       # bulle de discussion
        c.rr((cx - 20 * s, cy - 16 * s, cx + 20 * s, cy + 12 * s), 8 * s, fill=coul)
        c.poly([(cx - 11 * s, cy + 9 * s), (cx - 14 * s, cy + 21 * s), (cx - 1 * s, cy + 11 * s)], coul)
        for i in (-1, 0, 1):
            c.rond(cx + i * 10 * s, cy - 2 * s, 3 * s, fill=BLANC)
    elif nom == 'oeil':       # œil en amande : deux arcs + pupille
        r = 26 * s
        c.arc((cx - r, cy + 16 * s - r, cx + r, cy + 16 * s + r), 220, 320, coul, 4 * s)
        c.arc((cx - r, cy - 16 * s - r, cx + r, cy - 16 * s + r), 40, 140, coul, 4 * s)
        c.rond(cx, cy, 7 * s, fill=coul)
    elif nom == 'coche':
        c.line([(cx - 14 * s, cy + 1 * s), (cx - 4 * s, cy + 11 * s), (cx + 15 * s, cy - 10 * s)], coul, 6 * s)


# ---------------------------------------------------------------- code SQL coloré (police à chasse fixe)
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
if not os.path.exists(MONO):
    MONO = 'Lato-Regular.ttf'
MOTS = {'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'AS', 'SUM', 'AND'}
C_MOT, C_CHAINE = (52, 120, 196), (60, 140, 70)


def code(c, x, y, txt, taille, defaut=ENCRE, couleur=True):
    for tok in re.findall(r"'[^']*'|\w+|\s+|.", txt):
        f = defaut
        if couleur and tok in MOTS: f = C_MOT
        elif couleur and tok.startswith("'"): f = C_CHAINE
        c.text((x, y), tok, MONO, taille, f, 'lm'); x += tl(tok, MONO, taille)
    return x


SQL = ["SELECT category, SUM(total) AS ventes", "FROM orders", "WHERE created_at >= '2024-01-01'", "GROUP BY category"]
SQL_NOUVEAU = "WHERE created_at >= '2025-01-01'"


def cadre_editeur(c, b):
    x0, y0, x1, y1 = b
    c.rr(b, 14, fill=(251, 252, 254), outline=TRAIT, width=2)
    c.line([(x0 + 2, y0 + 38), (x1 - 2, y0 + 38)], TRAIT, 2)
    for i in range(3):
        c.rond(x0 + 22 + i * 18, y0 + 19, 5, fill=GRIS_BARRE)
    c.rond(x1 - 30, y1 - 30, 18, fill=BLEU)                       # bouton d'exécution
    c.poly([(x1 - 36, y1 - 40), (x1 - 36, y1 - 20), (x1 - 21, y1 - 30)], BLANC)


def mini_editeur_code(c, b):
    """éditeur SQL + boîte de génération ouverte dans le code"""
    x0, y0, x1, y1 = b
    cadre_editeur(c, b)
    ft, lh = 24, 42
    lignes = [SQL[0], SQL[1], None, SQL[3]]
    y = y0 + 72
    for i, l in enumerate(lignes):
        if l is None:   # la boîte d'invite s'ouvre à la place de la ligne du curseur
            bb = (x0 + 46, y - 22, x1 - 60, y + 50)
            c.ombre(bb, 12, flou=10, alpha=45, dy=4)
            c.rr(bb, 12, fill=BLANC, outline=BLEU, width=3)
            picto2(c, 'generer', bb[0] + 30, (bb[1] + bb[3]) / 2, BLEU, 0.62)
            tx = TX['code_invite']
            c.text((bb[0] + 56, (bb[1] + bb[3]) / 2), tx, 'Lato-Regular.ttf', ajuste(tx, 'Lato-Regular.ttf', 27, bb[2] - bb[0] - 90),
                   ENCRE, 'lm')
            xc = bb[0] + 58 + tl(tx, 'Lato-Regular.ttf', ajuste(tx, 'Lato-Regular.ttf', 27, bb[2] - bb[0] - 90))
            c.line([(xc + 2, (bb[1] + bb[3]) / 2 - 13), (xc + 2, (bb[1] + bb[3]) / 2 + 13)], BLEU, 2.5)
            y += 96
            continue
        c.text((x0 + 26, y), str(i + 1 if i < 2 else i), MONO, 18, GRIS, 'mm')
        code(c, x0 + 46, y, l, ft)
        y += lh


def mini_chat(c, b):
    """éditeur SQL estompé + panneau de chat Metabot à droite"""
    x0, y0, x1, y1 = b
    c.rr(b, 14, fill=(251, 252, 254), outline=TRAIT, width=2)
    c.line([(x0 + 2, y0 + 38), (x1 - 2, y0 + 38)], TRAIT, 2)
    for i in range(3):
        c.rond(x0 + 22 + i * 18, y0 + 19, 5, fill=GRIS_BARRE)
    pw = (x1 - x0) * 0.5; px = x1 - pw
    for i, (lw, col) in enumerate(((0.8, C_MOT), (0.45, C_MOT), (0.9, C_CHAINE), (0.6, C_MOT), (0.75, C_MOT), (0.5, C_CHAINE))):
        y = y0 + 70 + i * 38
        c.rr((x0 + 24, y - 5, x0 + 24 + (px - x0 - 48) * 0.22, y + 5), 5, fill=tuple(int(v * 0.5 + 255 * 0.5) for v in col))
        c.rr((x0 + 30 + (px - x0 - 48) * 0.24, y - 5, x0 + 24 + (px - x0 - 48) * lw, y + 5), 5, fill=GRIS_BARRE)
    c.d.rectangle([px * S, (y0 + 39) * S, (x1 - 2) * S, (y1 - 14) * S], fill=BLANC)
    c.line([(px, y0 + 38), (px, y1 - 2)], BLEU, 3)
    icone_metabot(c, px + 26, y0 + 19, 0.8)
    q = TX['chat_question']; fq = ajuste(q, 'Lato-Regular.ttf', 25, pw - 70)
    qw = tl(q, 'Lato-Regular.ttf', fq) + 32
    c.rr((x1 - 16 - qw, y0 + 54, x1 - 16, y0 + 100), 16, fill=BLEU_PALE)
    c.text((x1 - 16 - qw / 2, y0 + 77), q, 'Lato-Regular.ttf', fq, MARINE, 'mm')
    y = y0 + 124
    icone_metabot(c, px + 24, y + 8, 0.8)
    for i, lw in enumerate((0.78, 0.66, 0.72, 0.5, 0.6)):
        c.rr((px + 46, y + 3 + i * 24, px + 46 + (pw - 64) * lw, y + 12 + i * 24), 4, fill=GRIS_BARRE)
    c.rr((px + 14, y1 - 58, x1 - 14, y1 - 22), 10, fill=BLANC, outline=BLEU, width=2)
    c.rr((px + 28, y1 - 43, px + 28 + (pw - 60) * 0.55, y1 - 37), 3, fill=GRIS_BARRE)


# ================================================================ calques
fond = Image.open(os.path.join(SERIE, 'fin_fond.png')).convert('RGB')
dfo = ImageDraw.Draw(fond)
dfo.rectangle((0, 0, 2, H - 1), fill=FOND); dfo.rectangle((W - 3, 0, W - 1, H - 1), fill=FOND)   # filets des bords
fond.save(os.path.join(OUT, 'fond.png')); fond.save(os.path.join(OUT, 'recap_fond.png'))

# ---- plan 1 : titre
c = Calque(); metabot(c, 960, 240, 1.1); c.sauver('intro_metabot')
c = Calque(); centre(c, TX['titre'], 'Lato-Black.ttf', 100, 960, 425, MARINE); c.sauver('intro_titre')
c = Calque(); st = TX['sous_titre']
centre(c, st, 'Lato-Regular.ttf', ajuste(st, 'Lato-Regular.ttf', 44, 1500), 960, 518, (52, 86, 124)); c.sauver('intro_sous_titre')
fv = 34; VH = 84; VG = 28
VW = [tl(v, 'Lato-Bold.ttf', fv) + 120 for v, _ in TX['verbes']]
x = (W - sum(VW) - VG * (len(VW) - 1)) / 2
for k, ((verbe, pic), vw) in enumerate(zip(TX['verbes'], VW)):
    c = Calque(); b = (x, 600, x + vw, 600 + VH); x += vw + VG
    c.carte(b, VH / 2, alpha=45, flou=12)
    c.rond(b[0] + 44, 642, 28, fill=BLEU_PALE)
    picto2(c, pic, b[0] + 44, 642, BLEU, 0.78)
    c.text((b[0] + 86, 643), verbe, 'Lato-Bold.ttf', fv, MARINE, 'lm')
    c.sauver(f'verbe_{k + 1}')


# ---- plan 2 : deux façons de lui parler
def entete(nom, txt, y=130, visage=True):
    c = Calque(); ft = 56
    tw = tl(txt, 'Lato-Black.ttf', ft) + (110 if visage else 0)
    x = 960 - tw / 2
    if visage:
        metabot(c, x + 42, y, 0.38, ombre=False); x += 110
    c.text((x, y), txt, 'Lato-Black.ttf', ft, MARINE, 'lm')
    c.sauver(nom)


entete('facons_titre', TX['facons_titre'])
for nom, x, dessin in (('facon_code', 110, mini_editeur_code), ('facon_chat', 990, mini_chat)):
    t = TX[nom]; c = Calque(); b = (x, 210, x + 820, 740)
    c.carte(b, 26)
    dessin(c, (x + 30, 240, x + 790, 548))
    xx = riche(c, x + 40, 612, t['titre'], 'Lato-Black.ttf', 40, MARINE)
    riche(c, xx + 24, 612, t['touches'], 'Lato-Bold.ttf', 36, MARINE)
    c.text((x + 40, 682), t['texte'], 'Lato-Regular.ttf', 34, (52, 86, 124), 'lm')
    c.sauver(nom)

# ---- plan 3 : relire puis accepter
entete('diff_titre', TX['diff_titre'])
DX0, DX1, DY0 = 400, 1520, 220
FD, LH = 26, 50


def diff_ligne(c, i, txt, genre):
    y = DY0 + 82 + i * LH
    if genre:
        c.d.rectangle([(DX0 + 2) * S, (y - LH / 2) * S, (DX1 - 2) * S, (y + LH / 2) * S], fill=ROUGE_PALE if genre == '-' else VERT_PALE)
        c.text((DX0 + 30, y), '−' if genre == '-' else '+', 'Lato-Black.ttf', 30, ROUGE if genre == '-' else VERT_F, 'mm')
    else:
        c.text((DX0 + 30, y), str(i + 1 if i < 4 else i), MONO, 18, GRIS, 'mm')
    xe = code(c, DX0 + 60, y, txt, FD, defaut=ENCRE if not genre else (ROUGE if genre == '-' else VERT_F), couleur=not genre)
    if genre == '-':
        c.line([(DX0 + 58, y + 1), (xe + 2, y + 1)], ROUGE, 3)


c = Calque(); b = (DX0, DY0, DX1, DY0 + 40 + 5 * LH + 30)
c.carte(b, 18)
c.line([(DX0 + 2, DY0 + 40), (DX1 - 2, DY0 + 40)], TRAIT, 2)
for i in range(3):
    c.rond(DX0 + 24 + i * 18, DY0 + 20, 5, fill=GRIS_BARRE)
diff_ligne(c, 0, SQL[0], None); diff_ligne(c, 1, SQL[1], None); diff_ligne(c, 2, SQL[2], '-'); diff_ligne(c, 4, SQL[3], None)
c.sauver('diff_base')
c = Calque(); diff_ligne(c, 3, SQL_NOUVEAU, '+'); c.sauver('diff_ajout')
YB = 650; fb = 36
rw = tl(TX['relire'], 'Lato-Bold.ttf', fb) + 120
aw = tl(TX['accepter'], 'Lato-Bold.ttf', fb) + 120
GX = 130
xr = 960 - (rw + GX + aw) / 2; xa = xr + rw + GX
c = Calque(); b = (xr, YB - 40, xr + rw, YB + 40)
c.carte(b, 40, alpha=45, flou=12)
picto2(c, 'oeil', b[0] + 48, YB, BLEU, 0.95)
c.text((b[0] + 86, YB + 1), TX['relire'], 'Lato-Bold.ttf', fb, MARINE, 'lm')
c.sauver('diff_relire')
c = Calque()
fleche(c, xr + rw + 26, xa - 26, YB, BLEU, 6)
b = (xa, YB - 40, xa + aw, YB + 40)
c.ombre(b, 40, flou=12, alpha=50, dy=6, teinte=(30, 90, 160))
c.rr(b, 40, fill=BLEU)
picto2(c, 'coche', b[0] + 48, YB, BLANC, 1.0)
c.text((b[0] + 86, YB + 1), TX['accepter'], 'Lato-Bold.ttf', fb, BLANC, 'lm')
c.sauver('diff_accepter')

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
for k, (txt, pic) in enumerate(TX['recap']):
    c = Calque(); y = 300 + k * 118; b = (RX, y, 1800, y + 96)
    c.carte(b, 22, alpha=40, flou=14)
    c.rond(RX + 52, y + 48, 30, fill=BLEU_PALE)
    picto2(c, pic, RX + 52, y + 48, BLEU, 0.8)
    ft = 34
    while larg_riche(txt, 'Lato-Bold.ttf', ft) > b[2] - RX - 130:
        ft -= 1
    riche(c, RX + 104, y + 48, txt, 'Lato-Bold.ttf', ft, MARINE)
    c.sauver(f'recap_{k + 1}')
c = Calque(); y = 668; txt = TX['recap_cle']; ft = 34
pw_ = tl(txt, 'Lato-Black.ttf', ft) + 130
b = (RX, y, RX + pw_, y + 80)
c.ombre(b, 40, flou=12, alpha=50, dy=6, teinte=(30, 90, 160))
c.rr(b, 40, fill=BLEU)
picto2(c, 'oeil', RX + 50, y + 40, BLANC, 0.95)
c.text((RX + 92, y + 41), txt, 'Lato-Black.ttf', ft, BLANC, 'lm')
c.sauver('recap_cle')

# ================================================================ montage.cartes
T = TEMPS
FIN = T['FIN_INTRO'] - FONDU_FIN


def entree(nom, t, fin, fondu, fe=FONDU):
    return {"image": f"cartes/{nom}.png", "debut": round(t - 0.1 + fe, 2), "fin": round(fin, 2), "fondu": fondu,
            "fondu_entree": fe}


fin1 = T['facons_titre'] - 0.5
fin2 = T['diff_titre'] - 0.5
CARTES = [{"image": "cartes/fond.png", "debut": 0, "fin": round(FIN, 2), "fondu": FONDU_FIN, "fondu_entree": 0},
          entree('intro_metabot', T['titre'], fin1, SORTIE),
          entree('intro_titre', T['titre'] + 0.2, fin1, SORTIE),
          entree('intro_sous_titre', T['sous_titre'], fin1, SORTIE)]
CARTES += [entree(f'verbe_{k}', T[f'verbe_{k}'], fin1, SORTIE) for k in range(1, 5)]
CARTES += [entree('facons_titre', T['facons_titre'], fin2, SORTIE),
           entree('facon_code', T['code'], fin2, SORTIE),
           entree('facon_chat', T['chat'], fin2, SORTIE),
           entree('diff_titre', T['diff_titre'], FIN, FONDU_FIN),
           entree('diff_base', T['diff'], FIN, FONDU_FIN),
           entree('diff_ajout', T['diff_ajout'], FIN, FONDU_FIN),
           entree('diff_relire', T['relire'], FIN, FONDU_FIN),
           entree('diff_accepter', T['accepter'], FIN, FONDU_FIN)]
R = T['DEBUT_RECAP']
CARTES += [{"image": "cartes/recap_fond.png", "debut": round(R + FONDU_FIN, 2), "fin": T['DUREE'], "fondu": 0,
            "fondu_entree": FONDU_FIN},
           entree('recap_logo', R + 0.6, T['DUREE'], 0, 0.5),
           entree('recap_titre', R + 0.9, T['DUREE'], 0, 0.5)]
CARTES += [entree(f'recap_{k}', T[f'recap_{k}'], T['DUREE'], 0) for k in range(1, 4)]
CARTES += [entree('recap_cle', T['recap_cle'], T['DUREE'], 0)]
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


cap = os.path.join(RAC, 'projets/metabot-debutant/debug/003_t37.2_panneau.png')   # image de Metabase pour les fondus
video = Image.open(cap).convert('RGB').resize((W, H)) if os.path.exists(cap) else Image.new('RGB', (W, H), (90, 90, 90))
INSTANTS = [3.5, 7.0, 19.5, 25.5, 26.5, 163.0, 171.0, 177.0]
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
