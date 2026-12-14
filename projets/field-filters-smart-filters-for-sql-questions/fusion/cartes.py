#!/usr/bin/env python3
"""Cartes de la fusion « Filtres de champ + regroupement temporel » (Avancé 05), 1920×1080, style des refontes récentes :
fond clair dégradé de la vidéo (relevé sur l'ex-06 : les cartes se fondent avec les démos), logo de points, Lato,
bleu Metabase #509EE3, texte marine, panneaux blancs arrondis à ombre douce, captures RÉELLES de Metabase.

  python3 cartes.py            -> cartes/*.png + cartes/controle.png

Images (complètes et opaques, sauf titre.png ; les suites _0, _1… sont cumulatives, enchaînées en fondu par monter.py) :
  titre.png              carte de titre de l'ex-06 (capture du menu « Catégorie de produit ») avec le nouveau titre
  alias_0 / alias_1      « Le piège le plus courant : l'alias de table » ; sans alias (SQL + erreur réelle), puis avec
                         (panneau « Alias de table et de champ » = p.CATEGORY, résultat Gizmo 51) — Metabase 0.65.9.4
  section_0 / section_1  « Regroupement temporel » : il ne filtre pas, il change l'échelle ; capture du menu de l'ex-07
  deux_0 … deux_3        « Pourquoi deux fois ? » : SQL, SELECT -> affiche, GROUP BY -> regroupe, résultat réel
  fin_0 … fin_2          « En résumé » : deux variables reliées à une colonne, puis « À suivre »
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../../outils/montage/polices')
MONO = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Medium.ttf'
MONO_B = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf'
CAP = os.path.join(HERE, 'captures')
OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080
BLEU, BLEU_F, MARINE, TEXTE, GRIS = (80, 158, 227), (35, 112, 196), (22, 61, 107), (46, 53, 59), (105, 120, 140)
PALE, BLANC, ROUGE, VERT = (214, 232, 248), (255, 255, 255), (214, 69, 65), (60, 150, 90)
F = lambda n, s: ImageFont.truetype(n if n.startswith('/') else os.path.join(POL, n), s)
NOIR, GRAS, REG = 'Lato-Black.ttf', 'Lato-Bold.ttf', 'Lato-Regular.ttf'
LOGO = ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]   # vrai logo Metabase (composer.py, LOGO_METABASE)

# fond : dégradé vertical relevé sur l'ex-06 (colonnes 1-5, image à 300 s), légèrement lissé
ref = np.asarray(Image.open(os.path.join(CAP, 'ex06_300s.png')).convert('RGB'), np.float32)
prof = ref[:, 1:6].mean(axis=1)
k = np.ones(31) / 31; prof = np.stack([np.convolve(np.pad(prof[:, c], 15, mode='edge'), k, 'valid') for c in range(3)], 1)
FOND = Image.fromarray(np.broadcast_to(prof[:, None, :], (H, W, 3)).round().astype(np.uint8)).convert('RGBA')


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def logo(d, x, y, pas=12, r=4):
    for j, l in enumerate(LOGO):
        for i, c in enumerate(l):
            if c == '.': continue
            d.ellipse((x + i * pas - r, y + j * pas - r, x + i * pas + r, y + j * pas + r), fill=BLEU if c == 'x' else (186, 214, 242))


def panneau(c, box, r=24, ombre=True):
    x0, y0, x1, y1 = box
    if ombre:
        sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).rounded_rectangle((x0, y0 + 10, x1, y1 + 10), r, fill=60)
        sh = sh.filter(ImageFilter.GaussianBlur(18))
        c.alpha_composite(Image.merge('RGBA', (Image.new('L', (W, H), 40),) * 3 + (sh,)))
    ImageDraw.Draw(c).rounded_rectangle(box, r, fill=BLANC)


def coller(c, im, xy, r=14, bord=None):
    """capture collée à coins arrondis (et liseré facultatif)"""
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.size[0] - 1, im.size[1] - 1), r, fill=255)
    c.paste(im.convert('RGBA'), xy, m)
    if bord: ImageDraw.Draw(c).rounded_rectangle((xy[0], xy[1], xy[0] + im.size[0] - 1, xy[1] + im.size[1] - 1), r, outline=bord, width=2)


def capture(nom, box, ech):
    im = Image.open(os.path.join(CAP, nom)).convert('RGB').crop(box)
    return im.resize((round(im.size[0] * ech), round(im.size[1] * ech)), Image.LANCZOS)


def entete(d, titre, sur=None):
    logo(d, 110, 86)
    if sur: d.text((200, 66), sur, font=F(NOIR, 30), fill=BLEU)
    d.text((200, 104 if sur else 82), titre, font=F(NOIR, 56), fill=MARINE)


def pastille(d, xy, txt, coul, f=None, signe=None):
    """pastille pleine ; signe 'non' (croix) ou 'oui' (coche) dessiné devant le texte (Lato n'a pas ces glyphes)"""
    f = f or F(NOIR, 32); x, y = xy; l = d.textlength(txt, font=f); dx = 44 if signe else 0
    d.rounded_rectangle((x, y, x + l + 56 + dx, y + 56), 28, fill=coul)
    if signe == 'non':
        d.line((x + 28, y + 17, x + 50, y + 39), fill=BLANC, width=6); d.line((x + 50, y + 17, x + 28, y + 39), fill=BLANC, width=6)
    elif signe == 'oui':
        d.line((x + 26, y + 29, x + 35, y + 39), fill=BLANC, width=6); d.line((x + 35, y + 39, x + 53, y + 17), fill=BLANC, width=6)
    d.text((x + 28 + dx, y + 9), txt, font=f, fill=BLANC)
    return x + l + 56 + dx


def pile(couches, nom):
    b = FOND.copy()
    for c in couches: b.alpha_composite(c)
    b.convert('RGB').save(os.path.join(OUT, nom)); return nom


def centre(d, cx, y, txt, f, fill):
    d.text((cx - d.textlength(txt, font=f) / 2, y), txt, font=f, fill=fill)


# ------------------------------------------------------------------ carte de titre (remplace celle de l'ex-06)
def titre():
    im = np.asarray(Image.open(os.path.join(CAP, 'ex06_carte_titre.png')).convert('RGB'), np.float32).copy()
    # zone de texte (sur-titre « Avancé », titre, résidu pâle de l'ancien sur-titre) repeinte avec le fond : interpolation,
    # ligne par ligne, entre le fond à gauche (x 56-58) et à droite (x 944-946, déjà dans l'ombre de la capture)
    xa, xb = 58, 944
    u = (np.arange(xa, xb, dtype=np.float32) - xa) / (xb - xa)
    gauche, droite = im[400:960, xa - 2:xa + 1].mean(axis=1, keepdims=True), im[400:960, xb:xb + 3].mean(axis=1, keepdims=True)
    im[400:960, xa:xb] = gauche * (1 - u[None, :, None]) + droite * u[None, :, None]
    im[400:960, xa:xb] += np.random.default_rng(0).uniform(-0.6, 0.6, (560, xb - xa, 1))   # tramage de composer.py
    t = Image.fromarray(im.round().astype(np.uint8))
    d = ImageDraw.Draw(t)
    # mise en page de composer.py (montage.intro) : x 98, sur-titre Lato Bold 62 à y 470, titre Lato Black 92, pas 1,08
    y = 470 - 35
    d.text((98, y), 'Avancé', font=F(GRAS, 62), fill=BLEU); y += int(62 * 1.35)
    for l in ['Filtres de champ', 'et regroupement', 'temporel en SQL']:
        d.text((98, y), l, font=F(NOIR, 92), fill=(22, 61, 107)); y += int(92 * 1.08)
    t.save(os.path.join(OUT, 'titre.png'))


# ------------------------------------------------------------------ alias de table
def alias():
    tete = calque(); d = ImageDraw.Draw(tete)
    entete(d, "Le piège le plus courant : l'alias de table", 'LIMITE DES FILTRES DE CHAMP')
    couches = [tete]
    # gauche : sans alias (capture réelle du SQL et du titre de l'erreur ; message d'erreur réel recopié en grand)
    c = calque(); panneau(c, (90, 215, 930, 1040)); d = ImageDraw.Draw(c)
    pastille(d, (130, 240), 'Sans alias déclaré', ROUGE, signe='non')
    sql = capture('alias_sans_erreur.png', (0, 258, 470, 490), 1.45)          # lignes 1 à 9 du SQL (~29 px)
    coller(c, sql, (140, 318), bord=PALE)
    err = capture('alias_sans_erreur.png', (600, 840, 1270, 900), 1.05)       # « Une erreur s'est produite… »
    coller(c, err, (140, 680))
    d.rounded_rectangle((140, 745, 880, 860), 14, fill=(253, 240, 239), outline=(240, 190, 188), width=2)
    d.text((168, 760), 'no such column:', font=F(MONO, 32), fill=ROUGE)
    d.text((168, 806), 'PRODUCTS.CATEGORY', font=F(MONO_B, 32), fill=ROUGE)
    d.text((140, 892), 'Metabase écrit PRODUCTS.CATEGORY,', font=F(GRAS, 32), fill=TEXTE)
    d.text((140, 936), 'mais la table s\'appelle p ici.', font=F(REG, 32), fill=TEXTE)
    couches.append(c); n0 = pile(couches, 'alias_0.png')
    # droite : avec alias
    c = calque(); panneau(c, (990, 215, 1830, 1040)); d = ImageDraw.Draw(c)
    pastille(d, (1030, 240), 'Avec l\'alias', VERT, signe='oui')
    e = 1.35
    pan = capture('alias_avec_panneau.png', (1880, 600, 2390, 880), e)       # Champ à associer + Alias = p.CATEGORY
    coller(c, pan, (1040, 318), bord=PALE)
    d.rounded_rectangle((1040 + int(22 * e), 318 + int(205 * e), 1040 + int(488 * e), 318 + int(270 * e)), 10, outline=BLEU, width=5)
    res = capture('alias_avec_panneau.png', (40, 640, 420, 750), e)          # résultat : CATEGORY Gizmo / nombre 51
    coller(c, res, (1040, 712), bord=PALE)
    d.text((1040, 892), 'Avec l\'alias, Metabase écrit', font=F(GRAS, 32), fill=TEXTE)
    d.text((1040, 936), 'p.CATEGORY = \'Gizmo\' : ça marche.', font=F(REG, 32), fill=TEXTE)
    couches.append(c); n1 = pile(couches, 'alias_1.png')
    return [n0, n1]


# ------------------------------------------------------------------ section regroupement temporel
def section():
    tete = calque(); d = ImageDraw.Draw(tete)
    logo(d, 110, 86)
    d.text((150, 300), 'UN AUTRE TYPE DE VARIABLE', font=F(NOIR, 32), fill=BLEU)
    d.text((150, 350), 'Regroupement', font=F(NOIR, 92), fill=MARINE)
    d.text((150, 450), 'temporel', font=F(NOIR, 92), fill=MARINE)
    d.text((150, 590), 'Relié à une colonne de date,', font=F(REG, 40), fill=TEXTE)
    d.text((150, 640), 'il ne filtre pas : il change l\'échelle.', font=F(GRAS, 40), fill=TEXTE)
    c = calque(); panneau(c, (1010, 150, 1830, 930), 26)
    menu = capture('ex07_menu.png', (130, 145, 720, 725), 1.25)
    coller(c, menu, (1050, 190))
    couches = [tete, c]; n0 = pile(couches, 'section_0.png')
    c2 = calque(); d = ImageDraw.Draw(c2); x = 150
    for i, m in enumerate(['Jour', 'Mois', 'Trimestre', 'Année']):
        x = pastille(d, (x, 740), m, BLEU if i < 3 else BLEU_F) + 18
    couches.append(c2); n1 = pile(couches, 'section_1.png')
    return [n0, n1]


# ------------------------------------------------------------------ pourquoi deux fois ?
def deux_fois():
    tete = calque(); d = ImageDraw.Draw(tete)
    entete(d, 'Pourquoi {{date}} deux fois ?', 'REGROUPEMENT TEMPOREL')
    c = calque(); panneau(c, (110, 250, 1000, 820)); d = ImageDraw.Draw(c)
    fm, fb = F(MONO, 46), F(MONO_B, 46)
    lignes = [('SELECT', None), ('  count(*),', None), ('  {{date}}', 'sel'), ('FROM', None), ('  products', None),
              ('GROUP BY', None), ('  {{date}}', 'grp')]
    pos = {}
    for i, (l, tag) in enumerate(lignes):
        y = 300 + i * 70
        if tag:
            x0 = 160 + d.textlength('  ', font=fm); x1 = x0 + d.textlength('{{date}}', font=fb)
            d.rounded_rectangle((x0 - 10, y - 6, x1 + 10, y + 58), 10, fill=(229, 240, 251), outline=BLEU, width=3)
            d.text((160, y), l, font=fb, fill=BLEU_F); pos[tag] = (x1 + 10, y + 26)
        else:
            mot = l.strip().split(' ')[0]
            d.text((160, y), l, font=fm, fill=(80, 90, 170) if mot.isupper() else TEXTE)
    couches = [tete, c]; noms = [pile(couches, 'deux_0.png')]

    def fleche(cc, a, b):
        dd = ImageDraw.Draw(cc); dd.line((a, b), fill=BLEU, width=6)
        dd.polygon([(b[0], b[1]), (b[0] - 22, b[1] - 13), (b[0] - 22, b[1] + 13)], fill=BLEU)
    c1 = calque(); fleche(c1, (pos['sel'][0] + 14, pos['sel'][1]), (1080, pos['sel'][1])); d = ImageDraw.Draw(c1)
    d.text((1100, pos['sel'][1] - 50), 'Dans le SELECT', font=F(NOIR, 40), fill=MARINE)
    d.text((1100, pos['sel'][1] + 2), 'affiche la date arrondie', font=F(REG, 36), fill=TEXTE)
    couches.append(c1); noms.append(pile(couches, 'deux_1.png'))
    c2 = calque(); fleche(c2, (pos['grp'][0] + 14, pos['grp'][1]), (1080, pos['grp'][1])); d = ImageDraw.Draw(c2)
    d.text((1100, pos['grp'][1] - 50), 'Dans le GROUP BY', font=F(NOIR, 40), fill=MARINE)
    d.text((1100, pos['grp'][1] + 2), 'un groupe par période', font=F(REG, 36), fill=TEXTE)
    couches.append(c2); noms.append(pile(couches, 'deux_2.png'))
    c3 = calque(); d = ImageDraw.Draw(c3)
    d.text((110, 870), 'Même expression aux deux endroits.', font=F(GRAS, 36), fill=TEXTE)
    d.text((110, 922), 'Avec « Année » : une ligne par année.', font=F(REG, 36), fill=TEXTE)
    # résultat réel de l'ex-07 avec « Année » (capture ex07_resultat.png : 54 / 75 / 53 / 18), recopié en grand
    panneau(c3, (1100, 830, 1830, 1050), 20); d = ImageDraw.Draw(c3)
    d.text((1140, 845), 'date_trunc', font=F(GRAS, 30), fill=BLEU); d.text((1660, 845), 'count', font=F(GRAS, 30), fill=BLEU)
    for i, (an, n) in enumerate([('2025', 54), ('2026', 75), ('2027', 53), ('2028', 18)]):
        y = 890 + i * 39
        d.text((1140, y), f'janvier 1, {an}', font=F(REG, 30), fill=TEXTE); d.text((1680, y), str(n), font=F(GRAS, 30), fill=TEXTE)
    couches.append(c3); noms.append(pile(couches, 'deux_3.png'))
    return noms


# ------------------------------------------------------------------ fin
def fin():
    tete = calque(); d = ImageDraw.Draw(tete)
    entete(d, 'En résumé : deux variables reliées à une colonne')
    couches = [tete]; noms = [pile(couches, 'fin_0.png')]
    lignes = [('Filtre de champ', 'filtre sur une vraie colonne : liste de valeurs, dates'),
              ('Regroupement temporel', 'change l\'échelle : jour, mois, trimestre, année')]
    c = calque()
    for i, (a, b) in enumerate(lignes):
        y = 260 + i * 150
        panneau(c, (150, y, 1770, y + 120), 24); d = ImageDraw.Draw(c)
        d.text((200, y + 34), a, font=F(NOIR, 44), fill=MARINE)
        d.line((760, y + 60, 820, y + 60), fill=BLEU, width=6)
        d.polygon([(836, y + 60), (816, y + 47), (816, y + 73)], fill=BLEU)
        d.text((870, y + 38), b, font=F(REG, 38), fill=TEXTE)
    couches.append(c); noms.append(pile(couches, 'fin_1.png'))
    c = calque(); d = ImageDraw.Draw(c)
    d.text((150, 610), 'À SUIVRE', font=F(NOIR, 32), fill=BLEU)
    for i, (a, b) in enumerate([('Vidéo suivante', 'les paramètres simples, quand il n\'y a pas de vraie colonne'),
                                 ('Ensuite', 'relier ces variables à un filtre de tableau de bord')]):
        y = 670 + i * 110
        x = pastille(d, (150, y), a, BLEU if i == 0 else BLEU_F)
        d.text((x + 28, y + 9), b, font=F(GRAS, 36), fill=MARINE)
    couches.append(c); noms.append(pile(couches, 'fin_2.png'))
    return noms


# ------------------------------------------------------------------ encadré « variable » (posé sur l'image figée de l'ex-06)
def variable():
    """calque RGBA posé sur l'image figée de l'ex-06 à 108,2 s pendant « Ce bloc entre doubles accolades, c'est une
    variable. » : la ligne 6 du SQL (WHERE {{category_filter}}, ≈ 10 px à l'écran) agrandie, variable surlignée, flèche
    vers sa place réelle dans l'éditeur (x ≈ 305-428, y ≈ 346-361)"""
    c = calque(); d = ImageDraw.Draw(c)
    d.rounded_rectangle((300, 342, 432, 365), 6, outline=BLEU, width=3)            # repère sur la ligne réelle
    panneau(c, (560, 560, 1330, 820), 24); d = ImageDraw.Draw(c)
    fm, fb = F(MONO, 44), F(MONO_B, 44)
    x0, y0 = 610, 600
    d.text((x0, y0), 'WHERE', font=fm, fill=(80, 90, 170))
    xv = x0 + d.textlength('WHERE ', font=fm); lv = d.textlength('{{category_filter}}', font=fb)
    d.rounded_rectangle((xv - 10, y0 - 6, xv + lv + 10, y0 + 58), 10, fill=(229, 240, 251), outline=BLEU, width=3)
    d.text((xv, y0), '{{category_filter}}', font=fb, fill=BLEU_F)
    d.text((x0, 700), 'Entre doubles accolades :', font=F(REG, 38), fill=TEXTE)
    d.text((x0 + d.textlength('Entre doubles accolades : ', font=F(REG, 38)), 698), 'une variable', font=F(NOIR, 40), fill=MARINE)
    d.text((x0, 752), 'Metabase la remplace par la valeur choisie.', font=F(REG, 32), fill=GRIS)
    d.line((560, 600, 440, 372), fill=BLEU, width=5)
    d.polygon([(436, 364), (433, 392), (456, 380)], fill=BLEU)
    c.save(os.path.join(OUT, 'variable.png'))


titre()
variable()
noms = ['titre.png', 'variable.png'] + alias() + section() + deux_fois() + fin()
ctrl = Image.new('RGB', (1920, 1080 * 4 // 3 + 360), 'white')
sel = ['titre.png', 'alias_1.png', 'section_1.png', 'deux_3.png', 'fin_2.png', 'alias_0.png']
for i, n in enumerate(sel):
    ctrl.paste(Image.open(os.path.join(OUT, n)).convert('RGB').resize((640, 360)), ((i % 3) * 640, (i // 3) * 360))
ctrl.save(os.path.join(OUT, 'controle.png'))
print(len(noms), 'images :', ', '.join(noms))
