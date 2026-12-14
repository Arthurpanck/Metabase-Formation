#!/usr/bin/env python3
"""Diapositive de transition « Changer l'échelle de temps » (section regroupement temporel), dans le style exact de la
carte animée d'origine (../anim/anim.html : même feuille de style, polices Lato, fond, carte blanche à bandeau).
Page 1700×940 CSS rendue à l'échelle de la vidéo livrée (1 px CSS = 1,147 px, décalage −14 px : mesuré sur la carte
« Deux types de variables SQL », cartes à x = 112 et 984 px pour 110 et 870 CSS), puis recadrée en 1920×1080.
Sortie : diapos/a_titre.png (titre seul), diapos/b_carte.png (titre + carte). Usage : python3 diapos.py"""
import os, re, subprocess
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(H, '../../..'))
POL = os.path.join(RACINE, 'outils/montage/polices')
src = open(os.path.join(H, '../anim/anim.html'), encoding='utf-8').read()
css = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
css = re.sub(r"url\(/app/fonts/Lato/lato-v16-latin-regular\.woff2\) format\('woff2'\)", f"url(file://{POL}/Lato-Regular.ttf)", css)
css = re.sub(r"url\(/app/fonts/Lato/lato-v16-latin-700\.woff2\) format\('woff2'\)", f"url(file://{POL}/Lato-Bold.ttf)", css)
css = re.sub(r"url\(/app/fonts/Lato/lato-v16-latin-900\.woff2\) format\('woff2'\)", f"url(file://{POL}/Lato-Black.ttf)", css)
HORLOGE = '''<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#5E9A2E" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>'''
FLECHE = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#8A94A3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>'
PLUS = '''
.carte.m { left: 490px; top: 300px; height: 400px; } .carte.m::before { background: var(--vert); }
.m .pastille { background: #EEF6E6; }
.m .code b { color: #5E9A2E; }
.unites { margin-top: 40px; display: flex; align-items: center; gap: 18px; }
.unites .chip { font-size: 28px; height: 58px; padding: 0 24px; }
'''
def page(carte, titre='Changer l’échelle de temps'):
    corps = f'''<div class="titre" style="top:96px">{titre}<span class="sous"></span></div>'''
    if carte:
        corps += f'''<div class="carte m"><div class="entete"><div class="pastille">{HORLOGE}</div><div class="nom">Regroupement temporel</div></div>
  <div class="code">group by <b>{{{{periode}}}}</b></div>
  <div class="unites"><span class="chip">Mois</span>{FLECHE}<span class="chip">Trimestre</span>{FLECHE}<span class="chip">Année</span></div></div>'''
    return f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>{css}{PLUS}</style></head>
<body><div id="points"></div><section class="scene on">{corps}</section></body></html>'''
os.makedirs(os.path.join(H, 'diapos'), exist_ok=True)
RENDU = """const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1700, height: 942 }, deviceScaleFactor: 1.147 });
  for (const [html, png] of JSON.parse(process.argv[1])) { await pg.goto('file://' + html); await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(300); await pg.screenshot({ path: png }); } await b.close(); })();"""
travaux = []
# c_titre_ouverture : titre de remplacement de la carte animée d'origine « Deux types de variables SQL » (faux : la
# vidéo montre aussi le regroupement temporel, et Metabase a d'autres types de variables), incrusté par monter.py
NOMS = (('a_titre', False, None), ('b_carte', True, None), ('c_titre_ouverture', False, 'Deux façons de filtrer en SQL'))
for nom, carte, titre in NOMS:
    f = os.path.join(H, 'diapos', nom + '.html'); open(f, 'w', encoding='utf-8').write(page(carte, titre) if titre else page(carte))
    travaux.append((f, os.path.join(H, 'diapos', nom + '_brut.png')))
import json
subprocess.run(['node', '-e', RENDU, json.dumps(travaux)], check=True, cwd=RACINE)   # Playwright de Node (préinstallé)
for (f, tmp), nom in zip(travaux, [n[0] for n in NOMS]):
    im = Image.open(tmp).convert('RGB').crop((14, 0, 14 + 1920, 1080)); im.save(os.path.join(H, 'diapos', nom + '.png'))
    os.remove(tmp); os.remove(f); print(nom, im.size)
# incrustation RGBA : seule la bande du titre (y 95-240 px) est opaque, fondue sur 12 px en haut et en bas
import numpy as np
# la vidéo livrée est ≈ 1,7 niveau plus sombre que le rendu direct (ancienne conversion YUV, RETEX §104) : mesuré sur le
# fond autour du titre (236,3 / 242,2 / 250,2 contre 237,9 / 243,9 / 251,9), compensé pour que la bande ne se voie pas
im = np.asarray(Image.open(os.path.join(H, 'diapos', 'c_titre_ouverture.png')).convert('RGB')).astype(float)
im = np.clip(im - np.array([1.6, 1.7, 1.7]), 0, 255).round().astype(np.uint8)
a = np.zeros(im.shape[:2], np.uint8); y0, y1, r = 95, 240, 12
a[y0:y1] = 255; a[y0:y0 + r] = np.linspace(0, 255, r)[:, None]; a[y1 - r:y1] = np.linspace(255, 0, r)[:, None]
Image.fromarray(np.dstack([im, a])).save(os.path.join(H, 'diapos', 'c_titre_ouverture_incrust.png'))
