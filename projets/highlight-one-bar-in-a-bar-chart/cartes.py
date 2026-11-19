#!/usr/bin/env python3
"""Carte de titre française (0 → 5,6 s) : image de l'original (logo à points et graphique de droite conservés),
texte anglais effacé puis réécrit en français avec les couleurs et la police (Lato) relevées sur l'original.
Usage : python3 cartes.py   (lit la vidéo d'origine, écrit cartes/titre.png)"""
import os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '../../videos_en/026_Intermediaire_Highlight_one_bar_in_a_bar_chart_Metabase_tutorial.mp4')
POL = os.path.join(HERE, '../../outils/montage/polices')
tmp = os.path.join(HERE, 'cartes/_orig.png')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '2.5', '-i', SRC, '-frames:v', '1', tmp], check=True)
im = Image.open(tmp).convert('RGB'); a = np.array(im)
FOND = tuple(int(v) for v in a[20, 20])
# couleurs du texte : pixels les plus saturés du sous-titre et les plus sombres du titre
sous = a[460:530, 95:500].reshape(-1, 3); BLEU = tuple(int(v) for v in sous[np.argmax(sous[:, 2].astype(int) - sous[:, 0])])
tit = a[570:980, 95:820].reshape(-1, 3); NUIT = tuple(int(v) for v in tit[np.argmin(tit.sum(1))])
d = ImageDraw.Draw(im)
d.rectangle([60, 400, 900, 1080], fill=FOND)          # efface « Tips & Tricks » et le titre (logo et graphique gardés)
X, LARG = 97, 790
f1 = ImageFont.truetype(os.path.join(POL, 'Lato-Bold.ttf'), 72)
LIGNES = ['Faire ressortir', 'une seule barre', 'd’un graphique']
taille = 132
while taille > 60:
    f2 = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), taille)
    if max(d.textlength(l, font=f2) for l in LIGNES) <= LARG: break
    taille -= 2
d.text((X, 528), 'Trucs et astuces', font=f1, fill=BLEU, anchor='ls')
pas = int(taille * 1.08)
for i, l in enumerate(LIGNES):
    d.text((X - 4, 680 + i * pas), l, font=f2, fill=NUIT, anchor='ls')
im.save(os.path.join(HERE, 'cartes/titre.png')); os.remove(tmp)
print('cartes/titre.png', taille, BLEU, NUIT, FOND)
