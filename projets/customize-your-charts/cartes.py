#!/usr/bin/env python3
"""Cartes de « Paramétrer et personnaliser un graphique » (montage.cartes), calques 1920×1080 dans le style clair des
cartes de section de la formation (fond #FAFAFB, texte (49,59,65), pastilles bleu Metabase, Lato) :

  fond.png              fond clair opaque, commun à toutes les cartes
  aa_titre.png          titre du schéma « avant / après »
  aa_avant.png          graphique brut (barres vertes, axe « Somme de Montant », sans unité) + légende
  aa_fleche.png         flèche
  aa_apres.png          graphique soigné (axe en €, série « Commandes » en courbe, ligne d'objectif) + légende
  plan_titre.png        « Au programme »
  plan_1..6.png         les six parties (pastille numérotée + intitulé), révélées sur la voix
  ex.png                l'exemple : vignette du tableau de bord réel + phrase
  s1..s6.png            cartes de section : grosse pastille numérotée, titre, puces
  recap_titre.png, recap_1..N.png   récapitulatif, puces révélées sur la voix

Les montants des schémas sont ceux de la base d'exemple filmée (ventes mensuelles de décembre 2025 à novembre 2026).
Textes : cartes_fr.json (rédacteur voyant) ; valeurs par défaut ci-dessous.
Usage : python3 cartes.py [capture_tdb.png]
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080
FOND, TEXTE, BLEU, VERT = (250, 250, 251), (49, 59, 65), (52, 137, 216), (128, 185, 69)
GRIS, GRIS_C, BLANC = (116, 131, 143), (226, 231, 236), (255, 255, 255)
VERT_MB, BLEU_F, BLEU_C = (136, 191, 77), (34, 127, 210), (80, 158, 227)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
NOIR, GRAS, NORMAL = 'Lato-Black.ttf', 'Lato-Bold.ttf', 'Lato-Regular.ttf'
TX = {
    "avant_apres": {"titre": "Quelques réglages, et tout devient clair", "avant": "Le graphique par défaut", "apres": "Le même, personnalisé"},
    "plan_titre": "Au programme",
    "plan": ["Où sont les réglages", "Le format des nombres", "Séries et couleurs", "Axes et repères",
             "Tableaux : mise en forme conditionnelle", "Camembert et nombre"],
    "exemple": "Exemple : la revue mensuelle des ventes, sur la base d'exemple de Metabase",
    "sections": [
        {"titre": "Où sont les réglages", "points": ["La roue dentée", "Des onglets selon le graphique", "Le menu « … » de chaque série"]},
        {"titre": "Le format des nombres", "points": ["Devise et unité", "Décimales, séparateurs", "Pourcentage"]},
        {"titre": "Séries et couleurs", "points": ["Ajouter une série", "Nom, type, axe, couleur", "Empiler à 100 %"]},
        {"titre": "Axes et repères", "points": ["Ligne d'objectif", "Courbe de tendance", "Libellés, plage, échelle"]},
        {"titre": "Tableaux", "points": ["Masquer une colonne", "Mini diagramme en barres", "Mise en forme conditionnelle"]},
        {"titre": "Camembert et nombre", "points": ["Couleurs et pourcentages", "Couleurs conditionnelles"]}],
    "recap_titre": "En résumé",
    "recap": ["La roue dentée ouvre les réglages", "Les onglets dépendent du graphique",
              "Le menu « … » d'une série : nom, couleur, type, nombres", "« Affichage » : objectif, tendance, valeurs",
              "Tableau : mise en forme conditionnelle", "L'euro par défaut : Administration, Localisation"],
}
p = os.path.join(HERE, 'cartes_fr.json')
if os.path.exists(p):
    j = json.load(open(p))
    for k, v in j.items():
        if k in TX and isinstance(TX[k], dict) and isinstance(v, dict): TX[k].update(v)
        elif k in TX: TX[k] = v


def calque(): return Image.new('RGBA', (W, H), (0, 0, 0, 0))
def sauver(im, nom): im.save(os.path.join(OUT, nom)); return nom
def centre(d, x, y, txt, font, fill):
    w = d.textlength(txt, font=font); d.text((x - w / 2, y), txt, font=font, fill=fill)


def ombre(im, boite, rayon=22, flou=22, alpha=40, dy=10):
    o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x0, y0, x1, y1 = boite
    ImageDraw.Draw(o).rounded_rectangle((x0, y0 + dy, x1, y1 + dy), rayon, fill=(20, 40, 70, alpha))
    im.alpha_composite(o.filter(ImageFilter.GaussianBlur(flou)))


def panneau(im, boite, rayon=22):
    ombre(im, boite, rayon); ImageDraw.Draw(im).rounded_rectangle(boite, rayon, fill=BLANC, outline=GRIS_C, width=2)


def pastille(d, cx, cy, r, txt, font, fond=BLEU, fg=BLANC):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=fond)
    bb = d.textbbox((0, 0), txt, font=font)
    d.text((cx - (bb[0] + bb[2]) / 2, cy - (bb[1] + bb[3]) / 2), txt, font=font, fill=fg)


def coupe(d, txt, font, largeur):
    mots, lignes, cur = txt.split(), [], ''
    for m in mots:
        essai = (cur + ' ' + m).strip()
        if d.textlength(essai, font=font) <= largeur: cur = essai
        else: lignes.append(cur); cur = m
    return lignes + [cur]


# ventes mensuelles réelles (12 mois) et commandes, pour les deux mini-graphiques
CA = [9068, 11095, 11244, 14116, 13014, 15721, 15518, 18571, 18977, 19139, 20555, 22578]
CMD = [165, 205, 206, 256, 238, 271, 264, 325, 333, 346, 354, 394]


def graphe(im, x0, y0, w, h, soigne):
    d = ImageDraw.Draw(im)
    panneau(im, (x0, y0, x0 + w, y0 + h))
    gx0, gy0, gx1, gy1 = x0 + 120, y0 + (90 if soigne else 60), x0 + w - (95 if soigne else 40), y0 + h - 80
    fa, fl = F(NORMAL, 20), F(GRAS, 21)
    vmax = 25000
    for k in range(6):
        v = k * 5000; y = gy1 - (gy1 - gy0) * v / vmax
        d.line((gx0, y, gx1, y), fill=(236, 239, 242), width=2)
        lab = (f"{v:,} €".replace(',', ' ') if soigne else f"{v:,}".replace(',', ' '))
        d.text((gx0 - 14 - d.textlength(lab, font=fa), y - 12), lab, font=fa, fill=GRIS)
    n = len(CA); pas = (gx1 - gx0) / n; bw = pas * 0.62
    coul = BLEU_F if soigne else VERT_MB
    for i, v in enumerate(CA):
        x = gx0 + i * pas + (pas - bw) / 2; y = gy1 - (gy1 - gy0) * v / vmax
        d.rounded_rectangle((x, y, x + bw, gy1), 3, fill=coul)
    d.line((gx0, gy1, gx1, gy1), fill=(200, 206, 212), width=2)
    if not soigne:
        lab = 'Somme de Montant'; fy = F(NORMAL, 20)
        t = Image.new('RGBA', (int(d.textlength(lab, font=fy)) + 4, 28), (0, 0, 0, 0))
        ImageDraw.Draw(t).text((0, 0), lab, font=fy, fill=GRIS); t = t.rotate(90, expand=True)
        im.alpha_composite(t, (x0 + 22, int((gy0 + gy1) / 2 - t.height / 2)))
        centre(d, (gx0 + gx1) / 2, gy1 + 22, 'Date de commande: Mois', fy, GRIS)
        return
    # objectif 20 000 €
    yo = gy1 - (gy1 - gy0) * 20000 / vmax
    for x in range(int(gx0), int(gx1), 18): d.line((x, yo, x + 10, yo), fill=(90, 100, 112), width=3)
    d.text((gx0 + 8, yo - 30), 'Objectif mensuel', font=F(GRAS, 20), fill=(90, 100, 112))
    # commandes en courbe, axe de droite (0-400)
    pts = [(gx0 + i * pas + pas / 2, gy1 - (gy1 - gy0) * c / 400) for i, c in enumerate(CMD)]
    d.line(pts, fill=BLEU_C, width=5, joint='curve')
    for x, y in pts: d.ellipse((x - 6, y - 6, x + 6, y + 6), fill=BLANC, outline=BLEU_C, width=3)
    for k in range(5):
        v = k * 100; y = gy1 - (gy1 - gy0) * v / 400
        d.text((gx1 + 14, y - 12), str(v), font=fa, fill=GRIS)
    # légende
    lx, ly = gx0, y0 + 30
    for nom, c in (("Chiffre d'affaires", BLEU_F), ('Commandes', BLEU_C)):
        d.ellipse((lx, ly + 4, lx + 18, ly + 22), fill=c); d.text((lx + 26, ly), nom, font=fl, fill=TEXTE)
        lx += 52 + d.textlength(nom, font=fl)
    centre(d, (gx0 + gx1) / 2, gy1 + 22, 'Mois', F(NORMAL, 20), GRIS)


def main():
    sauver(Image.new('RGBA', (W, H), FOND + (255,)), 'fond.png')
    # --- avant / après ---
    aa = TX['avant_apres']
    im = calque(); d = ImageDraw.Draw(im); centre(d, W / 2, 110, aa['titre'], F(NOIR, 64), TEXTE); sauver(im, 'aa_titre.png')
    for nom, x0, soigne, leg in (('aa_avant.png', 110, False, aa['avant']), ('aa_apres.png', 1030, True, aa['apres'])):
        im = calque(); graphe(im, x0, 280, 780, 560, soigne); d = ImageDraw.Draw(im)
        centre(d, x0 + 390, 880, leg, F(GRAS, 38), BLEU if soigne else GRIS)
        sauver(im, nom)
    im = calque(); d = ImageDraw.Draw(im)
    d.line((912, 560, 1000, 560), fill=BLEU, width=10); d.polygon([(1008, 560), (982, 538), (982, 582)], fill=BLEU)
    sauver(im, 'aa_fleche.png')
    # --- plan ---
    im = calque(); d = ImageDraw.Draw(im); centre(d, W / 2, 110, TX['plan_titre'], F(NOIR, 72), TEXTE); sauver(im, 'plan_titre.png')
    for i, txt in enumerate(TX['plan']):
        im = calque(); d = ImageDraw.Draw(im)
        col, lig = i % 2, i // 2
        x, y = 210 + col * 820, 300 + lig * 210
        panneau(im, (x, y, x + 740, y + 150), 26); d = ImageDraw.Draw(im)
        pastille(d, x + 85, y + 75, 46, str(i + 1), F(NOIR, 48))
        fl = F(GRAS, 40); lignes = coupe(d, txt, fl, 560)
        if len(lignes) > 1: fl = F(GRAS, 34); lignes = coupe(d, txt, fl, 580)
        hy = y + 75 - len(lignes) * 22
        for k, l in enumerate(lignes): d.text((x + 160, hy + k * 44), l, font=fl, fill=TEXTE)
        sauver(im, f'plan_{i + 1}.png')
    # --- exemple : vignette du tableau de bord réel ---
    im = calque(); d = ImageDraw.Draw(im)
    vign = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'tdb_capture.png')
    if os.path.exists(vign):
        v = Image.open(vign).convert('RGBA'); vw = 1240; v = v.resize((vw, int(v.height * vw / v.width)))
        if v.height > 680: v = v.crop((0, 0, vw, 680))
        bx, by = (W - vw) // 2, 120
        panneau(im, (bx - 16, by - 16, bx + vw + 16, by + v.height + 16), 18); im.alpha_composite(v, (bx, by))
        ty = by + v.height + 60
    else: ty = 500
    fl = F(GRAS, 44)
    for k, l in enumerate(coupe(d, TX['exemple'], fl, 1500)): centre(d, W / 2, ty + k * 56, l, fl, TEXTE)
    sauver(im, 'ex.png')
    # --- sections ---
    for i, s in enumerate(TX['sections']):
        im = calque(); d = ImageDraw.Draw(im)
        pastille(d, 520, 540, 150, str(i + 1), F(NOIR, 190))
        ft = F(NOIR, 76); lignes = coupe(d, s['titre'], ft, 980)
        y = 420 - (len(lignes) - 1) * 44
        for k, l in enumerate(lignes): d.text((760, y + k * 88), l, font=ft, fill=TEXTE)
        y += len(lignes) * 88 + 40
        fp = F(NORMAL, 44)
        for pt in s.get('points', []):
            d.ellipse((768, y + 18, 788, y + 38), fill=VERT); d.text((812, y), pt, font=fp, fill=TEXTE); y += 66
        sauver(im, f's{i + 1}.png')
    # --- récapitulatif ---
    im = calque(); d = ImageDraw.Draw(im); centre(d, W / 2, 100, TX['recap_titre'], F(NOIR, 72), TEXTE); sauver(im, 'recap_titre.png')
    n = len(TX['recap']); pas = min(118, 780 / n)
    for i, txt in enumerate(TX['recap']):
        im = calque(); d = ImageDraw.Draw(im); y = 250 + i * pas
        panneau(im, (330, y, 1590, y + pas - 22), 20); d = ImageDraw.Draw(im)
        cy = y + (pas - 22) / 2
        d.ellipse((370, cy - 24, 418, cy + 24), fill=VERT)
        d.line((382, cy, 392, cy + 11, 408, cy - 11), fill=BLANC, width=7, joint='curve')
        d.text((450, cy - 24), txt, font=F(GRAS, 40), fill=TEXTE)
        sauver(im, f'recap_{i + 1}.png')
    # planche de contrôle
    fond = Image.open(os.path.join(OUT, 'fond.png')).convert('RGBA')
    def pile(noms):
        b = fond.copy()
        for nme in noms: b.alpha_composite(Image.open(os.path.join(OUT, nme)))
        return b.convert('RGB').resize((640, 360))
    vues = [pile(['aa_titre.png', 'aa_avant.png', 'aa_fleche.png', 'aa_apres.png']),
            pile(['plan_titre.png'] + [f'plan_{i}.png' for i in range(1, 7)]), pile(['ex.png']),
            pile(['s1.png']), pile(['s5.png']), pile(['recap_titre.png'] + [f'recap_{i}.png' for i in range(1, n + 1)])]
    pl = Image.new('RGB', (1280, 1080), BLANC)
    for k, v in enumerate(vues): pl.paste(v, ((k % 2) * 640, (k // 2) * 360))
    pl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)


main()
