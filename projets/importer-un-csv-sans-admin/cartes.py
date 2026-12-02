#!/usr/bin/env python3
"""Cartes FR de la vidéo 022 (habillage de l'original, hors interface Metabase), 1920x1080 :
  titre.png          0-5,4 s : carte titre (remplace la face cam plein cadre)
  fond_blanc.png     fond uni des cartes 1-2 (5,4-39,9 s)
  c1_*.png           carte 1 « Vérifier avant d'importer » et ses puces (PNG transparents posés sur fond_blanc)
  c2..c5.png         cartes de section opaques ; c6.png : section 6 sur voile blanc translucide (l'original pâlit l'écran)
  fin_fr.png         carte de fin : fond de l'original (257,9 s), « Subscribe » effacé et réécrit « Abonnez-vous »
Couleurs relevées sur l'original : fond #FAFAFB, texte (49,59,65), pastille bleue (52,137,216), coche verte (128,185,69).
La petite télé triste (illustration de l'original, 29,5-33 s) est reprise telle quelle.
Usage : python3 cartes.py"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(HERE, '../../outils/montage/polices')
SRC = os.path.join(HERE, '../..', cfg['source'])
W, H = 1920, 1080
FOND, TEXTE, BLEU, VERT = (250, 250, 251), (49, 59, 65), (52, 137, 216), (128, 185, 69)
BLEU_DATE = (55, 138, 214)
f = lambda n, t: ImageFont.truetype(os.path.join(POL, n), t)
GRAS, NORMAL = f('Lato-Bold.ttf', 84), f('Lato-Regular.ttf', 76)   # tailles relevées sur l'original (puce 75 px, pastille 135 px)

def image_source(t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', SRC, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3).copy()

def toile(opaque=True):
    return Image.new('RGBA', (W, H), FOND + (255,) if opaque else (0, 0, 0, 0))

def pastille(d, x, y, r, n):
    d.ellipse((x - r, y - r, x + r, y + r), fill=BLEU)
    fn = f('Lato-Bold.ttf', int(r * 1.25)); w = d.textlength(n, font=fn)
    d.text((x - w / 2, y - r * 0.80), n, font=fn, fill=(255, 255, 255))

def coche(d, x, y, r=27):
    d.ellipse((x - r, y - r, x + r, y + r), fill=VERT)
    d.line([(x - r * 0.45, y + r * 0.02), (x - r * 0.1, y + r * 0.38), (x + r * 0.5, y - r * 0.35)], fill=(255, 255, 255), width=5, joint='curve')

def section(n, texte, opaque=True, voile=None):
    im = toile(opaque)
    if voile is not None:
        im = Image.new('RGBA', (W, H), FOND + (voile,))
    d = ImageDraw.Draw(im); w = d.textlength(texte, font=GRAS); r = 66
    x0 = (W - (2 * r + 34 + w)) / 2
    pastille(d, x0 + r, 540, r, n)
    d.text((x0 + 2 * r + 34, 540 - 52), texte, font=GRAS, fill=TEXTE)
    return im

def puce(lignes, y, couleur2=BLEU_DATE):
    """lignes : [(texte noir, texte bleu)] ; une coche verte devant la 1re ligne, bloc centré"""
    im = toile(False); d = ImageDraw.Draw(im)
    for i, (a, b) in enumerate(lignes):
        wa, wb = d.textlength(a, font=NORMAL), d.textlength(b, font=NORMAL) if b else 0
        x0 = (W - (wa + wb + (84 if i == 0 else 0))) / 2
        if i == 0: coche(d, x0 + 27, y + 46); x0 += 84
        d.text((x0, y), a, font=NORMAL, fill=TEXTE)
        if b: d.text((x0 + wa, y), b, font=NORMAL, fill=couleur2)
        y += 96
    return im

def ligne_date(texte_noir, texte_bleu, y):
    im = toile(False); d = ImageDraw.Draw(im)
    wa, wb = d.textlength(texte_noir, font=NORMAL), d.textlength(texte_bleu, font=NORMAL)
    x0 = 300   # même bord gauche pour les deux lignes de dates (comme l'original)
    coche(d, x0 + 27, y + 46); d.text((x0 + 84, y), texte_noir, font=NORMAL, fill=TEXTE)
    d.text((x0 + 84 + wa, y), texte_bleu, font=NORMAL, fill=BLEU_DATE)
    return im

def sauver(im, nom):
    im.save(os.path.join(HERE, nom)); print(nom)

# carte titre (face cam remplacée)
im = toile(); d = ImageDraw.Draw(im)
t1 = 'Travailler avec des CSV'; t2 = 'dans Metabase'; ft = f('Lato-Black.ttf', 110)
for t, y in [(t1, 385), (t2, 520)]:
    d.text(((W - d.textlength(t, font=ft)) / 2, y), t, font=ft, fill=TEXTE)
d.rounded_rectangle((W / 2 - 70, 680, W / 2 + 70, 689), 4, fill=BLEU)
sauver(im, 'titre.png')
sauver(toile(), 'fond_blanc.png')
# carte 1 : titre puis puces une à une
im = toile(False); d = ImageDraw.Draw(im); t = "Vérifier avant d'importer"; w = d.textlength(t, font=GRAS); r = 66
x0 = (W - (2 * r + 34 + w)) / 2; pastille(d, x0 + r, 540, r, '1'); d.text((x0 + 2 * r + 34, 488), t, font=GRAS, fill=TEXTE)
sauver(im, 'c1_titre.png')
sauver(puce([('En-tête avec les noms des colonnes', '')], 492), 'c1_entete.png')
sauver(puce([('Fichier de moins de 50 Mo', '')], 492), 'c1_taille.png')
sauver(puce([('Types de données cohérents', ''), ('(pas de mélange de texte et de nombres)', '')], 444), 'c1_types.png')
# petite télé triste de l'original (29,5-33 s), découpée sur son fond
src = image_source(30.5); zone = src[130:385, 760:1160].astype(int)
masque = (np.abs(zone - np.array(FOND)).sum(2) > 30)
ys, xs = np.nonzero(masque); y0, y1, x0b, x1b = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
tv = np.zeros((y1 - y0, x1b - x0b, 4), np.uint8); tv[..., :3] = zone[y0:y1, x0b:x1b]
tv[..., 3] = np.clip((np.abs(zone[y0:y1, x0b:x1b] - np.array(FOND)).sum(2) - 10) * 6, 0, 255)
im = toile(False); im.alpha_composite(Image.fromarray(tv, 'RGBA'), (760 + x0b, 130 + y0)); sauver(im, 'c1_tv.png')
sauver(ligne_date('Date : ', 'yyyy-MM-dd', 432), 'c1_date.png')
sauver(ligne_date('Date et heure : ', 'yyyy-MM-ddTHH:mm:ss.SSS', 562), 'c1_date2.png')
# sections
sauver(section('2', 'Importer votre CSV'), 'c2.png')
sauver(section('3', 'Ce que Metabase crée'), 'c3.png')
sauver(section('4', 'Ajouter ou remplacer des lignes'), 'c4.png')
sauver(section('5', 'Définir les bonnes autorisations'), 'c5.png')
sauver(section('6', 'Connecter Google Sheets', opaque=False, voile=215), 'c6.png')
# carte de fin : fond de l'original, « Subscribe » effacé puis réécrit
fin = image_source(263)
def effacer(x0, y0, x1, y1):
    haut, bas = fin[y0 - 1, x0:x1].astype(float), fin[y1, x0:x1].astype(float)
    for y in range(y0, y1):
        k = (y - y0) / (y1 - y0); fin[y, x0:x1] = (haut * (1 - k) + bas * k).astype(np.uint8)
effacer(850, 540, 1100, 622)
img = Image.fromarray(fin); d = ImageDraw.Draw(img); fs = f('Lato-Bold.ttf', 44)
t = 'Abonnez-vous'; d.text((1062 - d.textlength(t, font=fs), 556), t, font=fs, fill=(255, 255, 255))
img.save(os.path.join(HERE, 'fin_fr.png')); print('fin_fr.png')
