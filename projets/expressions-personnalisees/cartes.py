#!/usr/bin/env python3
"""Diapositives de « Les expressions personnalisées » (montage.cartes), images 1920×1080, style de la série :
fond blanc, logo de points et paysage au trait de la vidéo 015 (repris de projets/how-to-create-custom-columns/cartes/
diapo1_0.png, titre effacé), Lato, bleu Metabase ; code en DejaVu Sans Mono (polices/), couleurs de l'éditeur d'expressions.

  intro_formule_{1,2}.png   « Une formule, comme dans un tableur » (+ ligne « calculée à chaque exécution »)
  intro_usages_{0..4}.png   « Que faire avec les expressions ? » : titre puis 4 lignes
  intro_lieux_{0..4}.png    « Trois types, trois endroits » : titre, 3 cartes (nom, rôle, formule, « Où : » cliquer dans
                            l'éditeur), puis la ligne du reste du plan
  section_{1..4}.png        cartes de section (numéro, titre, sous-titre)
  pratiques_{0..6}.png      « Bonnes pratiques et erreurs fréquentes » : titre puis 6 puces
  retenir_{1..3}.png        « À retenir » : 3 lignes
Textes : cartes_fr.json (rédacteur voyant) s'il existe, sinon les valeurs par défaut ci-dessous.
Le placement dans le temps (config.json > montage.cartes) est écrit par montage.py à partir de storyboard.json.
Usage : python3 projets/expressions-personnalisees/cartes.py
"""
import json, os, re
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
POL = os.path.join(RACINE, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080
LATO = {'regular': 'Lato-Regular.ttf', 'bold': 'Lato-Bold.ttf', 'black': 'Lato-Black.ttf'}
lato = lambda p, s: ImageFont.truetype(os.path.join(POL, LATO[p]), s)
mono = lambda s, gras=False: ImageFont.truetype(os.path.join(HERE, 'polices', 'DejaVuSansMono-Bold.ttf' if gras else 'DejaVuSansMono.ttf'), s)
TEXTE = (61, 66, 82)          # texte des diapositives de 015
GRIS = (116, 131, 142)
BLEU = (80, 158, 227)         # bleu Metabase (#509EE3)
MARINE = (18, 61, 107)
CLAIR = (238, 245, 252)
BORD = (214, 228, 243)
C_COL = (80, 158, 227)        # éditeur d'expressions : colonnes [ ] en bleu
C_STR = (76, 136, 52)         # chaînes en vert
C_NUM = (199, 80, 80)         # nombres en rouge
C_FCT = (61, 66, 82)

TX = {
    "formule_titre": "Une formule, comme dans un tableur",
    "formule_expr": "[Discount] / [Subtotal]",
    "formule_col": "Taux de remise",
    "formule_note": "Recalculée à chaque exécution : la base de données n'est pas modifiée.",
    "usages_titre": "Que faire avec les expressions ?",
    "usages": ["Calculer : un ratio, un pourcentage, un montant", "Classer avec une logique si-alors",
               "Travailler le texte : assembler, nettoyer, chercher", "Filtrer et résumer sur mesure"],
    "lieux_titre": "Trois types d'expressions personnalisées, trois endroits dans l'éditeur",
    # ou (facultatif) : où cliquer dans l'éditeur, ligne grise en bas de la carte (coupée entre « … » si trop longue)
    "lieux": [{"nom": "Colonne personnalisée", "role": "une valeur par ligne", "expr": "[Discount] / [Subtotal]",
               "ou": "Où : bouton « Colonne personnalisée »"},
              {"nom": "Filtre personnalisé", "role": "vrai ou faux", "expr": "[Total] > 100 OR [Quantity] > 4",
               "ou": "Où : « Filtre » › « Expression personnalisée »"},
              {"nom": "Agrégation personnalisée", "role": "un résultat par groupe", "expr": "CountIf([Discount] > 0)",
               "ou": "Où : « Résumer » › « Expression personnalisée »"}],
    "lieux_suite": "En chemin : bien écrire une expression, bonnes pratiques, récapitulatif",
    "sections": [{"titre": "La colonne personnalisée", "sous_titre": "une valeur pour chaque ligne"},
                 {"titre": "Bien écrire une expression", "sous_titre": "crochets, guillemets, aide et erreurs"},
                 {"titre": "Le filtre personnalisé", "sous_titre": "vrai ou faux, ET ou OU"},
                 {"titre": "L'agrégation personnalisée", "sous_titre": "un résultat par groupe"}],
    "pratiques_titre": "Bonnes pratiques et erreurs fréquentes",
    "pratiques": [["Colonnes entre crochets, texte entre guillemets", "[Subtotal] > 50, \"Moyenne\""],
                  ["Des parenthèses dès que ET et OU se mélangent", "([Total] > 100) OR ([Quantity] > 4)"],
                  ["Valeurs vides : les remplacer", "coalesce([Discount], 0)"],
                  ["Sum, Count… : dans « Résumer », pas dans une colonne", ""],
                  ["Des noms clairs ; un calcul à réutiliser : modèle ou métrique", ""],
                  ["Les dates : regroupement par période et filtres relatifs, sans formule", ""]],
    "retenir_titre": "À retenir",
    "retenir": [{"nom": "Colonne personnalisée", "role": "ligne par ligne", "expr": "case(…)  coalesce(…)  [A] / [B]"},
                {"nom": "Filtre personnalisé", "role": "vrai ou faux, permet le OU", "expr": "(…) OR (…)"},
                {"nom": "Agrégation personnalisée", "role": "un résultat par groupe", "expr": "CountIf  Distinct  Share  Sum(…) / Sum(…)"}],
}
p = os.path.join(HERE, 'cartes_fr.json')
if os.path.exists(p):
    TX.update({k: v for k, v in json.load(open(p, encoding='utf-8')).items() if not k.startswith('_')})


def typo(s):
    return s.replace("'", '’')


# ---------------------------------------------------------------- fond : diapo de 015, titre effacé
FOND = Image.open(os.path.join(RACINE, 'projets/how-to-create-custom-columns/cartes/diapo1_0.png')).convert('RGB')
ImageDraw.Draw(FOND).rectangle((120, 185, 1800, 320), fill=(255, 255, 255))


def neuf():
    return FOND.copy()


def titre(d, txt, y=250, taille=66):
    f = lato('bold', taille)
    while d.textlength(typo(txt), font=f) > 1640: f = lato('bold', f.size - 2)
    d.text((960, y), typo(txt), font=f, fill=TEXTE, anchor='mm')


def code(d, x, y, txt, taille=40, ancre='lm', gras=False):
    """expression colorée comme l'éditeur : [colonnes] bleues, "texte" vert, nombres rouges, le reste foncé"""
    f = mono(taille, gras)
    jetons = re.findall(r'\[[^\]]*\]|"[^"]*"|\b\d+\b|[^\["\d]+|.', txt)
    larg = sum(d.textlength(j, font=f) for j in jetons)
    if ancre == 'mm': x -= larg / 2
    for j in jetons:
        c = C_COL if j.startswith('[') else C_STR if j.startswith('"') else C_NUM if j.isdigit() else C_FCT
        d.text((x, y), j, font=f, fill=c, anchor='lm')
        x += d.textlength(j, font=f)
    return larg


def puce_num(d, cx, cy, n, r=34, taille=40):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=BLEU)
    d.text((cx, cy + 2), str(n), font=lato('black', taille), fill=(255, 255, 255), anchor='mm')


def sauver(im, nom):
    im.save(os.path.join(OUT, nom))


# ---------------------------------------------------------------- 1. une formule, comme dans un tableur
def formule(n):
    im = neuf(); d = ImageDraw.Draw(im)
    titre(d, TX['formule_titre'])
    # mini-tableau : Discount | Subtotal | Taux de remise
    cols = [('Discount', ['6,42', '', '3,59']), ('Subtotal', ['52,72', '110,93', '77,40']),
            (typo(TX['formule_col']), ['12,2 %', '', '4,6 %'])]
    x0, y0, cw, rh = 450, 425, 340, 58
    for k, (nom, vals) in enumerate(cols):
        x = x0 + k * (cw + 10)
        neuf_col = k == 2
        d.rounded_rectangle((x, y0, x + cw, y0 + rh * 4), 14, fill=CLAIR if neuf_col else (250, 251, 252),
                            outline=BLEU if neuf_col else BORD, width=3 if neuf_col else 2)
        d.text((x + cw / 2, y0 + rh / 2), nom, font=lato('bold', 32), fill=BLEU if neuf_col else TEXTE, anchor='mm')
        d.line((x + 12, y0 + rh, x + cw - 12, y0 + rh), fill=BORD, width=2)
        for i, v in enumerate(vals):
            d.text((x + cw - 30, y0 + rh * (i + 1.5)), v, font=lato('regular', 32), fill=TEXTE, anchor='rm')
    # la formule au-dessus de la nouvelle colonne
    xf = x0 + 2 * (cw + 10) + cw / 2
    f = mono(34)
    lw = d.textlength(TX['formule_expr'], font=f)
    d.rounded_rectangle((xf - lw / 2 - 24, 365 - 30, xf + lw / 2 + 24, 365 + 30), 12, fill=(255, 255, 255), outline=BLEU, width=2)
    code(d, xf, 365, TX['formule_expr'], 34, 'mm')
    if n >= 2:
        d.text((960, 725), typo(TX['formule_note']), font=lato('regular', 38), fill=GRIS, anchor='mm')
    sauver(im, f'intro_formule_{n}.png')


# ---------------------------------------------------------------- 2. que faire avec les expressions ?
def usages(n):
    im = neuf(); d = ImageDraw.Draw(im)
    titre(d, TX['usages_titre'])
    for i, l in enumerate(TX['usages'][:n]):
        y = 395 + i * 82
        puce_num(d, 500, y, i + 1, r=26, taille=30)
        d.text((550, y), typo(l), font=lato('regular', 46), fill=TEXTE, anchor='lm')
    sauver(im, f'intro_usages_{n}.png')


# ---------------------------------------------------------------- 3. trois endroits
def lignes(d, txt, f, larg):
    """coupe txt en lignes de largeur ≤ larg, sans couper un libellé « … »"""
    out, cur = [], ''
    for m in re.findall(r'«[^»]*»|\S+', typo(txt)):
        essai = (cur + ' ' + m).strip()
        if cur and d.textlength(essai, font=f) > larg:
            out.append(cur); cur = m
        else:
            cur = essai
    return out + ([cur] if cur else [])


def lieux(n):
    im = neuf(); d = ImageDraw.Draw(im)
    titre(d, TX['lieux_titre'])
    cw, g, y = 540, 30, 318
    x0 = (W - 3 * cw - 2 * g) / 2
    f_ou = lato('regular', 28)
    ou = [lignes(d, l.get('ou', ''), f_ou, cw - 80) if l.get('ou') else [] for l in TX['lieux']]
    n_ou = max(len(o) for o in ou)
    ch = 224 + (20 + 34 * n_ou if n_ou else 0)      # hauteur commune aux trois cartes : bas alignés
    for i, l in enumerate(TX['lieux'][:min(n, 3)]):
        x = x0 + i * (cw + g)
        d.rounded_rectangle((x, y, x + cw, y + ch), 22, fill=CLAIR, outline=BORD, width=2)
        puce_num(d, x + 56, y + 54, i + 1)
        d.text((x + 108, y + 54), typo(l['nom']), font=lato('black', 34), fill=MARINE, anchor='lm')
        d.text((x + 40, y + 116), typo(l['role']), font=lato('regular', 34), fill=TEXTE, anchor='lm')
        f = 28
        while mono(f).getlength(l['expr']) > cw - 80: f -= 1
        code(d, x + 40, y + 172, l['expr'], f)
        if ou[i]:
            d.line((x + 40, y + 212, x + cw - 40, y + 212), fill=BORD, width=2)
            for k, t in enumerate(ou[i]):
                d.text((x + 40, y + 246 + 34 * k), t, font=f_ou, fill=GRIS, anchor='lm')
    if n >= 4:
        d.text((960, y + ch + 50), typo(TX['lieux_suite']), font=lato('regular', 36), fill=GRIS, anchor='mm')
    sauver(im, f'intro_lieux_{n}.png')


# ---------------------------------------------------------------- 4. cartes de section
def section(k):
    im = neuf(); d = ImageDraw.Draw(im)
    s = TX['sections'][k - 1]
    puce_num(d, 960, 330, k, r=62, taille=74)
    f = lato('black', 84)
    d.text((960, 480), typo(s['titre']), font=f, fill=MARINE, anchor='mm')
    d.text((960, 575), typo(s['sous_titre']), font=lato('regular', 44), fill=GRIS, anchor='mm')
    sauver(im, f'section_{k}.png')


# ---------------------------------------------------------------- 5. bonnes pratiques
def pratiques(n):
    im = neuf(); d = ImageDraw.Draw(im)
    titre(d, TX['pratiques_titre'], y=235, taille=60)
    for i, (txt, ex) in enumerate(TX['pratiques'][:n]):
        y = 335 + i * 62
        d.ellipse((268, y - 9, 286, y + 9), fill=BLEU)
        f = lato('regular', 38)
        d.text((310, y), typo(txt), font=f, fill=TEXTE, anchor='lm')
        if ex:
            code(d, 310 + d.textlength(typo(txt), font=f) + 34, y + 2, ex, 30)
    sauver(im, f'pratiques_{n}.png')


# ---------------------------------------------------------------- 6. à retenir
def retenir(n):
    im = neuf(); d = ImageDraw.Draw(im)
    titre(d, TX['retenir_titre'])
    for i, l in enumerate(TX['retenir'][:n]):
        y = 375 + i * 105
        d.rounded_rectangle((250, y - 44, 1670, y + 44), 18, fill=CLAIR, outline=BORD, width=2)
        puce_num(d, 300, y, i + 1, r=28, taille=32)
        d.text((350, y - 14), typo(l['nom']), font=lato('black', 34), fill=MARINE, anchor='lm')
        d.text((350, y + 22), typo(l['role']), font=lato('regular', 28), fill=GRIS, anchor='lm')
        f = 30
        while mono(f).getlength(l['expr']) > 760: f -= 1
        code(d, 1630 - mono(f).getlength(l['expr']), y, l['expr'], f)
    sauver(im, f'retenir_{n}.png')


for n in (1, 2): formule(n)
for n in range(0, 5): usages(n)
for n in range(0, 5): lieux(n)
for k in range(1, 5): section(k)
for n in range(0, 7): pratiques(n)
for n in range(1, 4): retenir(n)
print('cartes ->', OUT, len(os.listdir(OUT)), 'images')
