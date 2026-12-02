#!/usr/bin/env python3
"""Écran titre FR (0 → 8 s de l'original) : même mise en page que l'original (logo, « Getting started », titre en 3 lignes,
capture de la page « Bases de données > Sample Database » dans un panneau arrondi), avec le texte français et une
capture de Metabase 0.65 en français. Le logo est repris de l'image d'origine (même marque, même position).

  python3 carte_intro.py <capture_bases_de_donnees_dpr2.png> [titres_fr.json]
  -> intro_fr.png (1920x1080), utilisé par composer.py via config.json > montage.cartes
titres_fr.json (facultatif) : {"intro_surtitre": "Bien démarrer", "intro_titre": ["Explorer", "les données", "dans Metabase"]}
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
LATO = os.path.join(RACINE, 'travail/how-to-explore-data-in-metabase/polices/Lato')  # extrait de metabase.jar (OFL)
POLICES = os.path.join(RACINE, 'outils/montage/polices')   # repli (même Lato, dans le dépôt)
def lato(poids):
    f = os.path.join(LATO, f'lato-v16-latin-{poids}.ttf')
    return f if os.path.exists(f) else os.path.join(POLICES, {'700': 'Lato-Bold.ttf', '900': 'Lato-Black.ttf'}[poids])
cap = sys.argv[1]
txt = {"intro_surtitre": "Bien démarrer", "intro_titre": ["Explorer", "les données", "dans Metabase"]}
if len(sys.argv) > 2 and os.path.exists(sys.argv[2]):
    txt.update(json.load(open(sys.argv[2])))

BG = (235, 244, 251)
W, H = 1920, 1080
# logo de l'original (image à 3 s)
src = os.path.join(RACINE, 'travail/how-to-explore-data-in-metabase/intro/f3.png')
os.makedirs(os.path.dirname(src), exist_ok=True)
if not os.path.exists(src):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '3', '-i', os.path.join(RACINE, 'videos_en/002_Debutant_How_to_explore_data_in_Metabase_Getting_started_with_Metabase.mp4'),
                    '-frames:v', '1', src], check=True)
orig = Image.open(src).convert('RGB')
im = Image.new('RGB', (W, H), BG)
im.paste(orig.crop((80, 70, 210, 220)), (80, 70))

# panneau : capture FR (DPR 2), zone de contenu à droite de la barre latérale
shot = Image.open(cap).convert('RGB')
crop = shot.crop((848, 112, 2096, 1056))                    # titre, fil d'Ariane, 2 colonnes de tables (coupée à droite)
k = 1.27 / 1.6                                              # capture DPR 2 (3200x1800)
crop = crop.resize((int(crop.width * k), int(crop.height * k)), Image.LANCZOS)
PX, PY, PW, PH = 932, 122, W - 932 + 40, 836
panel = Image.new('RGB', (PW, PH), (249, 250, 252))
panel.paste(crop, (0, 50))
masque = Image.new('L', (PW, PH), 0)
ImageDraw.Draw(masque).rounded_rectangle((0, 0, PW - 1, PH - 1), radius=48, fill=255)
ombre = Image.new('L', (W, H), 0)
ImageDraw.Draw(ombre).rounded_rectangle((PX, PY + 14, PX + PW, PY + PH + 14), radius=48, fill=70)
ombre = ombre.filter(ImageFilter.GaussianBlur(28))
im = Image.composite(Image.new('RGB', (W, H), (150, 170, 195)), im, ombre)
im.paste(panel, (PX, PY), masque)

d = ImageDraw.Draw(im)
f_sur = ImageFont.truetype(lato('700'), 72)
d.text((97, 532), txt['intro_surtitre'], font=f_sur, fill=(80, 158, 227), anchor='ls')
lignes = txt['intro_titre']
taille = 150
while taille > 60:
    f_t = ImageFont.truetype(lato('900'), taille)
    if max(d.textlength(l, font=f_t) for l in lignes) <= 800: break
    taille -= 4
pas = int(taille * 0.97)
y = 680 + (150 - taille) // 2
for i, l in enumerate(lignes):
    d.text((97, y + i * pas), l, font=f_t, fill=(17, 57, 98), anchor='ls')
im.save(os.path.join(HERE, 'intro_fr.png'))
print('intro_fr.png', taille)
