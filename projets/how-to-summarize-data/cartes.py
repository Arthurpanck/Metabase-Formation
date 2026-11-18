#!/usr/bin/env python3
"""Cartes plein cadre (1920x1080) propres à CETTE vidéo, posées par composer.py (montage.cartes) :
  cartes/titre.png       carte d'ouverture « Bien démarrer / Comment résumer des données » + capture FR du menu Résumer
  cartes/question_N.png  questions bleues incrustées au centre de l'écran (PNG transparent)
  cartes/fin.png         carte de fin (logo Metabase seul), image de l'original
Entrées : titres_fr.json (traducteur voyant), travail/<slug>/menu_fr.png (capture DPR 3 du menu, voir capture_menu.js),
          la vidéo d'origine (logo, fond, carte de fin), Lato extraite de l'image Metabase (outils/i18n : même image).
Usage : python3 projets/how-to-summarize-data/cartes.py
"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
TRAV = os.path.join(RACINE, 'travail/how-to-summarize-data')
cfg = json.load(open(os.path.join(HERE, 'config.json')))
VIDEO = os.path.join(RACINE, cfg['source'])
POL = os.path.join(TRAV, 'polices')
OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080

if not os.path.exists(os.path.join(POL, 'lato-v16-latin-900.ttf')):
    os.makedirs(POL, exist_ok=True)
    subprocess.run("docker run --rm --entrypoint sh mirror.gcr.io/metabase/metabase:latest -c \"cd /tmp && unzip -o -q "
                   "/app/metabase.jar 'frontend_client/app/fonts/Lato/lato-v16-latin-*.ttf' && tar c -C frontend_client/app/fonts/Lato .\""
                   f" | tar x -C {POL}", shell=True, check=True)
lato = lambda poids, taille: ImageFont.truetype(os.path.join(POL, f'lato-v16-latin-{poids}.ttf'), taille)


def image_originale(t):
    f = os.path.join(TRAV, f'orig_{t}.png')
    if not os.path.exists(f):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', VIDEO, '-frames:v', '1', f], check=True)
    return Image.open(f).convert('RGB')


T = json.load(open(os.path.join(HERE, 'titres_fr.json')))

# ---------- carte de titre ----------
orig = image_originale(1.0)
fond = np.array(orig, np.float32)
# fond : dégradé de l'original (colonne de gauche, sans texte) étendu à toute la largeur
col = fond[:, 20:60].mean(axis=1, keepdims=True)
carte = Image.fromarray(np.repeat(col, W, axis=1).astype(np.uint8))
carte.paste(orig.crop((80, 70, 215, 215)), (80, 70))                      # logo Metabase de l'original
d = ImageDraw.Draw(carte)
d.text((96, 455), T['carte_titre']['surtitre'], font=lato(700, 72), fill=(86, 157, 225))
y = 560
titre_lignes = T['carte_titre']['titre'].split('\n')
ft = lato(900, 136 if max(len(l) for l in titre_lignes) <= 11 else 112)
for ligne in titre_lignes:
    d.text((92, y), ligne, font=ft, fill=(18, 61, 107)); y += int(ft.size * 1.07)
# panneau de droite : capture FR réelle (pastille « Somme de Total » + menu « Fonctions de base »)
menu = Image.open(os.path.join(TRAV, 'menu_fr.png')).convert('RGB')
pw, ph = W - 930, 836
k = max(pw / menu.width, ph / menu.height)
menu = menu.resize((int(menu.width * k), int(menu.height * k)), Image.LANCZOS).crop((0, 0, pw, ph))
masque = Image.new('L', (pw + 60, ph), 0); ImageDraw.Draw(masque).rounded_rectangle((0, 0, pw + 59, ph - 1), 44, fill=255)
ombre = Image.new('L', (W, H), 0); ImageDraw.Draw(ombre).rounded_rectangle((930, 140, W + 60, 140 + ph), 44, fill=90)
ombre = ombre.filter(ImageFilter.GaussianBlur(28))
carte = Image.composite(Image.new('RGB', (W, H), (120, 135, 160)), carte, ombre)
carte.paste(menu, (930, 122), masque.crop((0, 0, pw, ph)))
carte.save(os.path.join(OUT, 'titre.png'))

# ---------- questions incrustées (transparentes) ----------
for i, q in enumerate(T['questions'], 1):
    lignes = q['texte'].split('\n')
    taille = 104
    while True:   # la ligne la plus longue tient dans 1640 px (fenêtre de 1494 px + débord du halo, comme l'original)
        f = lato('regular', taille)
        tailles = [d.textbbox((0, 0), l, font=f) for l in lignes]
        if max(b[2] - b[0] for b in tailles) <= 1640 or taille <= 60: break
        taille -= 2
    hl = int(f.size * 1.12)
    th = hl * len(lignes)
    yc = cfg['montage'].get('questions_y', 515)
    halo = Image.new('L', (W, H), 0); dh = ImageDraw.Draw(halo)
    larg = max(b[2] - b[0] for b in tailles)
    dh.rounded_rectangle(((W - larg) // 2 - 70, yc - th // 2 - 40, (W + larg) // 2 + 70, yc + th // 2 + 50), 90, fill=248)
    halo = halo.filter(ImageFilter.GaussianBlur(18))
    txt = Image.new('L', (W, H), 0); dt = ImageDraw.Draw(txt)
    for j, (l, b) in enumerate(zip(lignes, tailles)):
        dt.text(((W - (b[2] - b[0])) // 2 - b[0], yc - th // 2 + j * hl), l, font=f, fill=255)
    a_halo = np.asarray(halo, np.float32) / 255; a_txt = np.asarray(txt, np.float32) / 255
    rgb = np.ones((H, W, 3), np.float32) * 255 * (1 - a_txt[..., None]) + np.array([88, 150, 208], np.float32) * a_txt[..., None]
    alpha = np.maximum(a_halo, a_txt)
    Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA').save(os.path.join(OUT, f'question_{i}.png'))

# ---------- carte de fin : image de l'original (logo seul, pas de texte) ----------
image_originale(266.0).save(os.path.join(OUT, 'fin.png'))
print('cartes ->', OUT, sorted(os.listdir(OUT)))

# ---------- annotations dessinées de l'original (flèches, ellipse), aux positions de l'écran FR ----------
# Coordonnées en px de la vidéo finale : x = 213 + 0,934 × x_css, y = 120 + 0,934 × y_css hors zoom ;
# pendant le zoom 1 (centre 1250,196 ×1,441) : x = -233 + 1,346 × x_css, y = 1,346 × y_css.
BLEU = (74, 144, 226, 255)


def courbe(d, p0, p1, p2, larg=6, n=40):
    pts = [((1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0],
            (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]) for u in np.linspace(0, 1, n)]
    d.line(pts, fill=BLEU, width=larg, joint='curve')
    return pts


def fleche(nom, depart, pointe, controle):
    S = 2  # suréchantillonnage pour un trait lisse
    im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    sc = lambda p: (p[0] * S, p[1] * S)
    pts = courbe(d, sc(depart), sc(controle), sc(pointe), larg=5 * S)
    (ax, ay), (bx, by) = pts[-6], pts[-1]
    ang = np.arctan2(by - ay, bx - ax)
    for da in (2.6, -2.6):
        d.line([(bx, by), (bx + 26 * S * np.cos(ang + da), by + 26 * S * np.sin(ang + da))], fill=BLEU, width=5 * S)
    im.resize((W, H), Image.LANCZOS).save(os.path.join(OUT, nom + '.png'))


def ellipse(nom, centre, rx, ry):
    S = 2
    im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx, cy = centre
    d.ellipse(((cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S), outline=BLEU, width=5 * S)
    im.resize((W, H), Image.LANCZOS).save(os.path.join(OUT, nom + '.png'))


css = lambda x, y: (213 + 0.934 * x, 120 + 0.934 * y)
zoom1 = lambda x, y: (-233 + 1.346 * x, 1.346 * y)
def vers_bas(nom, cible):   # flèche qui descend depuis le haut à droite sur un libellé (style de l'original)
    x, y = cible
    fleche(nom, (x + 55, y - 75), (x + 4, y - 8), (x + 10, y - 62))
vers_bas('fleche_orders', css(268, 74))
vers_bas('fleche_total', css(602, 126))
vers_bas('fleche_active', css(1051, 126))
vers_bas('fleche_country', css(1519, 126))
for nom, (x, y) in (('fleche_resumer_par', zoom1(1366, 153)), ('fleche_regrouper_par', zoom1(1366, 270))):
    fleche(nom, (x + 150, y - 6), (x + 12, y), (x + 80, y + 6))
ellipse('ellipse_pic', css(585, 420), 34, 92)
print('annotations ok')
