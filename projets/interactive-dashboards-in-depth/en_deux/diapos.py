#!/usr/bin/env python3
"""Diapositives des deux vidéos issues de « Tableaux de bord interactifs » (remontage décembre 2026).

Même style que ../cartes.py (dont on réutilise les fonctions de dessin) ; chaque image est COMPLÈTE (fond + calques),
prête à servir de segment « image » de outils/montage/remonter.py. Les apparitions successives (puces du plan,
panneaux d'une partie) sont des images cumulatives enchaînées en fondu.

  python3 diapos.py            -> en_deux/diapos/*.png + controle.png
Vidéo 1 « Explorer et filtrer » : plan (3 fonctions + bonus), parties 1-3 (fil de 3 pastilles), bonus, résumé.
Vidéo 2 « Naviguer » : plan (2 étapes), étapes 1-2 (fil de 2), résumé.
Les « Bon à savoir » ne sont plus sur les diapositives : ils passent après la démonstration (../cartes/pK_bon.png
posé sur l'image figée de fin de démo).
"""
import json, os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.dirname(HERE)
ns = {'__file__': os.path.join(PROJ, 'cartes.py')}
src = open(os.path.join(PROJ, 'cartes.py')).read()
exec(src[:src.index('# ------------------------------------------------------------------ fond')], ns)
g = ns
W, H, F, NOIR, GRAS, REG = g['W'], g['H'], g['F'], g['NOIR'], g['GRAS'], g['REG']
BLEU, MARINE, TEXTE, GRIS, PALE, BLANC = g['BLEU'], g['MARINE'], g['TEXTE'], g['GRIS'], g['PALE'], g['BLANC']
calque, centre, ajuste, panneau, pastille_num, coupe, largeur = (g[k] for k in
    ('calque', 'centre', 'ajuste', 'panneau', 'pastille_num', 'coupe', 'largeur'))
OUT = os.path.join(HERE, 'diapos'); os.makedirs(OUT, exist_ok=True)
FOND = Image.open(os.path.join(PROJ, 'cartes', 'fond.png')).convert('RGBA')
TX = json.load(open(os.path.join(PROJ, 'cartes_fr.json')))
P = {p['numero']: p for p in TX['parties']}
P[1] = dict(P[1], ou="Aucun réglage, actif par défaut sur chaque graphique")   # audit A1 : pas de double deux-points
# apostrophes typographiques partout (audit A1 : apostrophes droites sur les diapositives de R2)
_t, _l = ImageDraw.ImageDraw.text, ImageDraw.ImageDraw.textlength
ImageDraw.ImageDraw.text = lambda self, xy, txt, *a, **k: _t(self, xy, txt.replace("'", "’"), *a, **k)
ImageDraw.ImageDraw.textlength = lambda self, txt, *a, **k: _l(self, txt.replace("'", "’"), *a, **k)
X0 = 410   # plan centré (bloc de 1100 px)


def pile(calques, nom):
    b = FOND.copy()
    for c in calques: b.alpha_composite(c)
    b.convert('RGB').save(os.path.join(OUT, nom)); return nom


# ------------------------------------------------------------------ plan
def plan(nom, titre, question, items, bonus=None):
    """titre, question (pastille bleue), items numérotés en colonne, puis la ligne bonus ; images cumulatives"""
    tete = calque(); d = ImageDraw.Draw(tete)
    d.text((X0, 120), titre, font=ajuste(d, titre, NOIR, 80, 1520), fill=MARINE)
    fp = F(GRAS, 34); lp = largeur(d, question, fp)
    d.rounded_rectangle((X0, 245, X0 + lp + 60, 305), 30, fill=BLEU)
    d.text((X0 + 30, 253), question, font=fp, fill=BLANC)
    couches = [tete]; noms = [pile(couches, f'{nom}_0.png')]
    lignes = list(items) + ([bonus] if bonus else [])
    for i, it in enumerate(lignes):
        c = calque(); x, y = X0, 380 + i * 140
        panneau(c, (x, y, x + 1100, y + 110), 24); d = ImageDraw.Draw(c)
        if bonus and i == len(lignes) - 1:
            d.rounded_rectangle((x + 30, y + 30, x + 170, y + 80), 25, fill=(255, 248, 225), outline=(241, 180, 52), width=3)
            centre(d, x + 100, y + 37, 'BONUS', F(NOIR, 26), (170, 110, 0))
            d.text((x + 200, y + 30), it, font=ajuste(d, it, GRAS, 40, 860), fill=MARINE)
        else:
            pastille_num(d, x + 70, y + 55, 34, i + 1)
            d.text((x + 130, y + 30), it, font=ajuste(d, it, GRAS, 40, 930), fill=MARINE)
        couches.append(c); noms.append(pile(couches, f'{nom}_{i + 1}.png'))
    return noms


# ------------------------------------------------------------------ parties
def fil(d, k, n, bonus=False):
    """n pastilles reliées (la k-ième pleine) ; bonus : une pastille « + » de plus, pleine si k == 'bonus'"""
    tot = n + (1 if bonus else 0); pasx, yfil = 120, 90
    x0 = 960 - (tot - 1) / 2 * pasx
    d.line((x0, yfil, x0 + (tot - 1) * pasx, yfil), fill=PALE, width=6)
    for j in range(tot):
        cx = x0 + j * pasx; num = j + 1; est_bonus = bonus and j == n
        if (k == num and not est_bonus) or (k == 'bonus' and est_bonus):
            if est_bonus:
                d.ellipse((cx - 30, yfil - 30, cx + 30, yfil + 30), fill=BLEU, outline=BLEU, width=4)
                centre(d, cx, yfil - 22, '+', F(NOIR, 38), BLANC)
            else: pastille_num(d, cx, yfil, 30, num, True)
            continue
        fait = (k == 'bonus') or (isinstance(k, int) and num < k and not est_bonus)
        d.ellipse((cx - 22, yfil - 22, cx + 22, yfil + 22), fill=PALE if fait else BLANC, outline=BLEU if fait else PALE, width=4)
        s = '+' if est_bonus else str(num); f = F(GRAS, 24 if not est_bonus else 30); bb = d.textbbox((0, 0), s, font=f)
        d.text((cx - (bb[2] - bb[0]) / 2 - bb[0], 90 - (bb[3] - bb[1]) / 2 - bb[1]), s, font=f, fill=BLEU if fait else GRIS)


def partie(nom, pa, k, n, etiquette, bonus=False):
    """images cumulatives : tête, + « À quoi ça sert », + « Quand l'utiliser », + « Où » (sans « Bon à savoir »)"""
    tete = calque(); d = ImageDraw.Draw(tete)
    fil(d, k, n, bonus)
    centre(d, 960, 175, etiquette, F(NOIR, 30), BLEU if etiquette != 'BONUS' else (190, 125, 0))
    centre(d, 960, 225, pa['titre'], ajuste(d, pa['titre'], NOIR, 84, 1600), MARINE)
    fa = F(REG, 40)
    for i, l in enumerate(coupe(d, pa['accroche'], fa, 1500)[:2]):
        centre(d, 960, 345 + i * 52, l, fa, TEXTE)
    couches = [tete]; noms = [pile(couches, f'{nom}_tete.png')]
    for cle, x in (('a_quoi', 160), ('quand', 1000)):
        c = calque(); panneau(c, (x, 470, x + 760, 830)); d = ImageDraw.Draw(c)
        titre = "À quoi ça sert" if cle == 'a_quoi' else "Quand l'utiliser"
        coul = BLEU if cle == 'a_quoi' else MARINE
        d.rounded_rectangle((x, 470, x + 760, 548), 26, fill=coul); d.rectangle((x, 520, x + 760, 548), fill=coul)
        d.text((x + 44, 488), titre, font=F(NOIR, 38), fill=BLANC)
        fb = F(REG, 34); yy = 580
        for b in pa[cle][:2]:
            d.ellipse((x + 44, yy + 14, x + 60, yy + 30), fill=BLEU)
            for l in coupe(d, b, fb, 640)[:2]:
                d.text((x + 82, yy), l, font=fb, fill=TEXTE); yy += 43
            yy += 18
        couches.append(c); noms.append(pile(couches, f'{nom}_{cle.replace("_", "")}.png'))
    c = calque(); d = ImageDraw.Draw(c)
    fo = F(GRAS, 34); txt = pa['ou']; lo = largeur(d, 'Où :  ' + txt, fo); xo = 960 - (lo + 70) / 2
    d.rounded_rectangle((xo, 855, xo + lo + 70, 917), 31, fill=BLANC, outline=BLEU, width=3)
    d.text((xo + 35, 865), 'Où :', font=F(NOIR, 34), fill=BLEU)
    d.text((xo + 35 + largeur(d, 'Où :  ', F(NOIR, 34)), 865), txt, font=fo, fill=MARINE)
    couches.append(c); noms.append(pile(couches, f'{nom}_ou.png'))
    return noms


# ------------------------------------------------------------------ résumé
def resume(nom, lignes, suite=None):
    tete = calque(); d = ImageDraw.Draw(tete)
    centre(d, 960, 90, 'En résumé', F(NOIR, 80), MARINE)
    fh = F(NOIR, 30)
    d.text((330, 225), "VOTRE BESOIN", font=fh, fill=BLEU); d.text((1060, 225), "LA FONCTION", font=fh, fill=BLEU)
    couches = [tete]; noms = [pile(couches, f'{nom}_0.png')]
    for i, (besoin, fonc) in enumerate(lignes):
        c = calque(); y = 275 + i * 112
        panneau(c, (230, y, 1690, y + 92), 22); d = ImageDraw.Draw(c)
        if fonc.startswith('+'):
            fonc = fonc[1:]
            d.ellipse((262, y + 18, 318, y + 74), fill=(241, 180, 52)); centre(d, 290, y + 22, '+', F(NOIR, 40), BLANC)
        else: pastille_num(d, 290, y + 46, 28, i + 1)
        d.text((340, y + 24), besoin, font=ajuste(d, besoin, REG, 38, 590), fill=TEXTE)
        ya = y + 46
        d.line((960, ya, 1010, ya), fill=BLEU, width=5); d.polygon([(1022, ya), (1004, ya - 12), (1004, ya + 12)], fill=BLEU)
        d.text((1060, y + 24), fonc, font=ajuste(d, fonc, GRAS, 38, 600), fill=MARINE)
        couches.append(c); noms.append(pile(couches, f'{nom}_{i + 1}.png'))
    if suite:
        c = calque(); d = ImageDraw.Draw(c)
        y = 275 + len(lignes) * 112 + 40
        f1, f2 = F(NOIR, 32), F(GRAS, 32)
        l = largeur(d, 'À suivre :  ', f1) + largeur(d, suite, f2); x = 960 - (l + 70) / 2
        d.rounded_rectangle((x, y, x + l + 70, y + 64), 32, fill=BLEU)
        d.text((x + 35, y + 12), 'À suivre :', font=f1, fill=BLANC)
        d.text((x + 35 + largeur(d, 'À suivre :  ', f1), y + 12), suite, font=f2, fill=BLANC)
        couches.append(c); noms.append(pile(couches, f'{nom}_suite.png'))
    return noms


# ================================================================== vidéo 1
plan('v1_plan', 'Explorer et filtrer', 'Un chiffre étonne : que cache-t-il ?',
     ['Explorer un graphique', 'Filtrage croisé', 'Filtres liés'], 'Appliquer plusieurs filtres d\'un coup')
for k in (1, 2, 3):
    partie(f'v1_p{k}', P[k], k, 3, f'FONCTION {k}', bonus=True)
b = dict(P[6]); b['titre'] = 'Appliquer les filtres d\'un coup'
partie('v1_bonus', b, 'bonus', 3, 'BONUS', bonus=True)
resume('v1_resume', [["Comprendre un chiffre, ponctuellement", "Explorer un graphique"],
                     ["Piloter la page d'un clic", "Filtrage croisé"],
                     ["Proposer des choix cohérents", "Filtres liés"],
                     ["Régler plusieurs filtres d'un coup", "+Bouton « Appliquer »"]],
       suite="naviguer entre tableaux de bord")

# ================================================================== vidéo 2
plan('v2_plan', 'Naviguer entre tableaux de bord', 'De la vue d\'ensemble à la fiche produit, et retour',
     ['Destination personnalisée : aller à la fiche', 'Carte de lien : revenir à la vue d\'ensemble'])
partie('v2_e1', P[4], 1, 2, 'ÉTAPE 1')
partie('v2_e2', P[5], 2, 2, 'ÉTAPE 2')
resume('v2_resume', [["Ouvrir la fiche de l'élément cliqué", "Destination personnalisée"],
                     ["Revenir à la vue d'ensemble", "Carte de lien"]])

# ------------------------------------------------------------------ planche de contrôle
noms = ['v1_plan_4.png', 'v1_p1_ou.png', 'v1_p3_ou.png', 'v1_bonus_ou.png', 'v1_resume_suite.png',
        'v2_plan_2.png', 'v2_e1_ou.png', 'v2_e2_ou.png', 'v2_resume_2.png']
ctrl = Image.new('RGB', (1920, 1620), 'white')
for i, n in enumerate(noms):
    ctrl.paste(Image.open(os.path.join(OUT, n)).resize((640, 360)), ((i % 3) * 640, (i // 3) * 360 + (i // 3) * 0))
ctrl.save(os.path.join(OUT, 'controle.png'))
print(len(os.listdir(OUT)), 'images dans', OUT)
