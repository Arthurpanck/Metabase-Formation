#!/usr/bin/env python3
"""Cartes plein cadre (1920x1080) propres à CETTE vidéo (015), posées par composer.py (montage.cartes) :
  cartes/titre.png            carte d'ouverture « Premiers pas / Colonnes personnalisées » + capture FR de l'éditeur d'expression
  cartes/diapo1_0..4.png      diapo « Que faire avec les colonnes personnalisées ? » : titre seul, puis 1 à 4 lignes
  cartes/diapo2_1..3.png      diapo à puces : 1 à 3 puces (mots en gras comme l'original)
Entrées : titres_fr.json (traducteur voyant), travail/<slug>/editeur_fr.png (capture DPR 3, voir capture_titre.js),
          images de la vidéo d'origine (fond, logo, illustration du phare), polices Lato de outils/montage/polices.
Usage : python3 projets/how-to-create-custom-columns/cartes.py
"""
import json, os, re, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
TRAV = os.path.join(RACINE, 'travail/how-to-create-custom-columns')
cfg = json.load(open(os.path.join(HERE, 'config.json')))
VIDEO = os.path.join(RACINE, cfg['source'])
POL = os.path.join(RACINE, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080
lato = lambda poids, taille: ImageFont.truetype(os.path.join(POL, {'regular': 'Lato-Regular.ttf', 'bold': 'Lato-Bold.ttf', 'black': 'Lato-Black.ttf'}[poids]), taille)
T = json.loads(open(os.path.join(HERE, 'titres_fr.json')).read().replace("'", '’'))   # apostrophe typographique


def image_originale(t):
    f = os.path.join(TRAV, f'orig_{t}.png')
    if not os.path.exists(f):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', VIDEO, '-frames:v', '1', f], check=True)
    return Image.open(f).convert('RGB')


# ---------- carte de titre ----------
orig = image_originale(1.0)
fond = np.array(orig, np.float32)
col = fond[:, 20:60].mean(axis=1, keepdims=True)                         # dégradé de l'original, sans texte
carte = Image.fromarray(np.repeat(col, W, axis=1).astype(np.uint8))
carte.paste(orig.crop((80, 70, 215, 215)), (80, 70))                      # logo Metabase de l'original
d = ImageDraw.Draw(carte)
d.text((96, 600), T['carte_titre']['surtitre'], font=lato('bold', 72), fill=(86, 157, 225))
lignes = T['carte_titre']['titre'].split('\n')
taille = 136
while max(d.textlength(l, font=lato('black', taille)) for l in lignes) > 790: taille -= 2
ft = lato('black', taille)
y = 700 + (136 - taille)
for ligne in lignes:
    d.text((92, y), ligne, font=ft, fill=(18, 61, 107)); y += int(taille * 1.07)
# panneau de droite : capture FR réelle (étape « Colonne personnalisée » + éditeur et liste des fonctions)
ed = Image.open(os.path.join(TRAV, 'editeur_fr.png')).convert('RGB')
pw, ph = W - 930, 836
k = max(pw / ed.width, ph / ed.height)
ed = ed.resize((int(ed.width * k), int(ed.height * k)), Image.LANCZOS).crop((0, 0, pw, ph))
masque = Image.new('L', (pw + 60, ph), 0); ImageDraw.Draw(masque).rounded_rectangle((0, 0, pw + 59, ph - 1), 44, fill=255)
ombre = Image.new('L', (W, H), 0); ImageDraw.Draw(ombre).rounded_rectangle((930, 140, W + 60, 140 + ph), 44, fill=90)
ombre = ombre.filter(ImageFilter.GaussianBlur(28))
carte = Image.composite(Image.new('RGB', (W, H), (120, 135, 160)), carte, ombre)
carte.paste(ed, (930, 122), masque.crop((0, 0, pw, ph)))
carte.save(os.path.join(OUT, 'titre.png'))

# ---------- diapositives : fond de l'original (logo + phare), titre de l'original effacé ----------
fond_d = image_originale(9.0)
ImageDraw.Draw(fond_d).rectangle((150, 200, 1500, 300), fill=(255, 255, 255))
TEXTE = (61, 66, 82)
d1 = T['diapo1']
for n in range(len(d1['lignes']) + 1):
    im = fond_d.copy(); d = ImageDraw.Draw(im)
    ft = lato('bold', 63)
    while d.textlength(d1['titre'], font=ft) > 1600: ft = lato('bold', ft.size - 2)
    d.text((187, 223 + int(ft.size * 0.72)), d1['titre'], font=ft, fill=TEXTE, anchor='ls')
    for i, l in enumerate(d1['lignes'][:n]):
        d.text((187, 412 + 117 * i + 45), l, font=lato('regular', 63), fill=TEXTE, anchor='ls')
    im.save(os.path.join(OUT, f'diapo1_{n}.png'))


def puce(d, y, segments, x0=183, xmax=1800, taille=62, interligne=85):
    """écrit une puce (segments [texte, gras]) avec retour à la ligne au mot ; y = haut des majuscules ; renvoie le y suivant"""
    d.ellipse((136, y + 16, 156, y + 36), fill=TEXTE)
    jetons = [(m, gras) for texte, gras in segments for m in re.findall(r'\S+|\s+', texte)]
    x, yy, espace = x0, y, False
    base = lambda yy: yy + int(taille * 0.72)        # ligne de base = haut des majuscules + hauteur de capitale (Lato)
    for m, gras in jetons:
        if m.isspace(): espace = True; continue
        f = lato('bold' if gras else 'regular', taille)
        esp = d.textlength(' ', font=lato('regular', taille)) if espace and x > x0 else 0
        if x + esp + d.textlength(m, font=f) > xmax and x > x0:
            x, yy, esp = x0, yy + interligne, 0
        d.text((x + esp, base(yy)), m, font=f, fill=TEXTE, anchor='ls')
        x += esp + d.textlength(m, font=f); espace = False
    return yy + interligne


fond_2 = fond_d.copy()
for n in range(1, len(T['diapo2']['puces']) + 1):
    im = fond_2.copy(); d = ImageDraw.Draw(im)
    y = 300
    for segs in T['diapo2']['puces'][:n]:
        y = puce(d, y, segs) + 65
    im.save(os.path.join(OUT, f'diapo2_{n}.png'))
print('cartes ->', OUT, sorted(os.listdir(OUT)))
