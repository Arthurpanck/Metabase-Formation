#!/usr/bin/env python3
"""Carte récapitulative fixe (pas de motion design pour l'instant) de « Les types de colonnes dans Metabase ».
cartes/recap.png, 1920×1080, posée par montage.cartes sur les deux dernières répliques. Fond bleu de la série (#4F9CE2),
deux panneaux blancs : type de données / type sémantique, avec les exemples vus dans la vidéo."""
import os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
W, H = 1920, 1080
BLEU, MARINE, BLANC, GRIS, BLEU_MB = (79, 156, 226), (16, 58, 104), (255, 255, 255), (96, 110, 130), (80, 158, 227)
im = Image.new('RGB', (W, H), BLEU); d = ImageDraw.Draw(im)
def centre(txt, f, cx, y, fill):
    d.text((cx - d.textlength(txt, font=f) / 2, y), txt, font=f, fill=fill)
centre("En résumé", F('Lato-Black.ttf', 76), W / 2, 70, BLANC)
PANNEAUX = [
    ("Type de données", "ce que votre base stocke", ["Texte", "Nombre", "Date", "Booléen"],
     ["les filtres proposés (Entre, Contient…)", "les calculs (Somme de…)", "les regroupements (par mois…)"]),
    ("Type sémantique", "ce que la colonne veut dire", ["Devise", "E-mail", "Clé étrangère", "État"],
     ["l’affichage ($, liens, degrés)", "le lien vers une autre table", "les cartes géographiques"]),
]
L, top, haut, larg = 150, 190, 570, 780
for k, (titre, sous, puces, decide) in enumerate(PANNEAUX):
    x = L + k * (larg + 60)
    d.rounded_rectangle((x, top, x + larg, top + haut), radius=28, fill=BLANC)
    d.text((x + 50, top + 45), titre, font=F('Lato-Black.ttf', 54), fill=MARINE)
    d.text((x + 50, top + 115), sous, font=F('Lato-Regular.ttf', 36), fill=GRIS)
    px = x + 50; py = top + 190
    fp = F('Lato-Bold.ttf', 32)
    for p in puces:
        w = d.textlength(p, font=fp) + 40
        if px + w > x + larg - 40: px, py = x + 50, py + 62
        d.rounded_rectangle((px, py, px + w, py + 50), radius=25, fill=(230, 241, 252))
        d.text((px + 20, py + 7), p, font=fp, fill=BLEU_MB); px += w + 16
    py += 95
    d.text((x + 50, py), "Il décide :", font=F('Lato-Bold.ttf', 38), fill=MARINE); py += 62
    for l in decide:
        d.ellipse((x + 58, py + 17, x + 70, py + 29), fill=BLEU_MB)
        d.text((x + 88, py), l, font=F('Lato-Regular.ttf', 36), fill=MARINE); py += 56
centre("Une option manque ? Une valeur s’affiche mal ? Regardez d’abord le type de la colonne.",
       F('Lato-Bold.ttf', 38), W / 2, top + haut + 40, BLANC)
im.save(os.path.join(HERE, 'cartes', 'recap.png')); print('cartes/recap.png')
