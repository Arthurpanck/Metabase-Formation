#!/usr/bin/env python3
"""Cartes du montage de 057 (1920×1080), dans le style de la carte de fin de l'original (fond bleu pâle, paysage au phare).

- fond_clair.png : carte de fin de l'original (image à 100 s) sans « Thanks for watching! », sans le disque et le cadre
  vides (emplacements de l'écran de fin YouTube) et sans « Subscribe » ni sa flèche (consigne : aucune invitation à
  s'abonner).
- intro_a/b/c.png : carte de titre qui remplace la face cam (0-11,45 s), construite en trois temps sur la voix :
  titre, puis « source de vérité », puis l'offre Pro et Enterprise.
- fin_fr.png : carte de fin « Merci d'avoir regardé ! » (disque et cadre de l'original conservés, sans « Subscribe »).
Rendu des textes par Chromium (Playwright) avec les polices Lato de outils/montage/polices (OFL).
Usage : python3 cartes.py
"""
import json, os, subprocess, base64
import numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(HERE, '../..')
cfg = json.load(open(os.path.join(HERE, 'config.json')))
POL = os.path.join(R, 'outils/montage/polices')
OUT = os.path.join(HERE, 'cartes'); os.makedirs(OUT, exist_ok=True)
T = json.load(open(os.path.join(HERE, 'cartes_fr.json')))

raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '100', '-i', os.path.join(R, cfg['source']), '-frames:v', '1',
                      '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
fin = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3).copy()


def remplir_lignes(im, x0, y0, x1, y1):
    """remplit un rectangle en interpolant chaque ligne entre ses pixels de gauche et de droite (fond doux)"""
    g, d = im[y0:y1, x0 - 2].astype(float), im[y0:y1, x1 + 1].astype(float)
    for x in range(x0, x1):
        k = (x - x0) / (x1 - x0); im[y0:y1, x] = (g * (1 - k) + d * k).astype(np.uint8)


def inpaint_bleu(im, x0, y0, x1, y1):
    """efface un tracé bleu saturé (« Subscribe », flèche) posé sur le paysage pâle"""
    z = im[y0:y1, x0:x1]; hsv = cv2.cvtColor(z, cv2.COLOR_BGR2HSV)
    m = ((hsv[..., 1] > 60) & (hsv[..., 2] > 80)).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((7, 7), np.uint8))
    im[y0:y1, x0:x1] = cv2.inpaint(z, m, 6, cv2.INPAINT_TELEA)


# carte de fin FR : titre effacé (réécrit en HTML), « Subscribe » et flèche effacés
fin_fr = fin.copy()
remplir_lignes(fin_fr, 990, 225, 1625, 320)
inpaint_bleu(fin_fr, 320, 680, 600, 815)
cv2.imwrite(os.path.join(OUT, 'fond_fin.png'), fin_fr)
# fond clair : sans disque ni cadre (au-dessus du paysage, sur fond uni)
clair = fin_fr.copy()
remplir_lignes(clair, 270, 380, 595, 705)
remplir_lignes(clair, 985, 345, 1640, 720)
cv2.imwrite(os.path.join(OUT, 'fond_clair.png'), clair)


def b64(p):
    return 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()


def police(n):
    return 'data:font/ttf;base64,' + base64.b64encode(open(os.path.join(POL, n), 'rb').read()).decode()


CSS = f"""
@font-face{{font-family:Lato;font-weight:400;src:url({police('Lato-Regular.ttf')})}}
@font-face{{font-family:Lato;font-weight:700;src:url({police('Lato-Bold.ttf')})}}
@font-face{{font-family:Lato;font-weight:900;src:url({police('Lato-Black.ttf')})}}
html,body{{margin:0;width:1920px;height:1080px;overflow:hidden;font-family:Lato}}
.fond{{position:absolute;inset:0;background-size:cover}}
.bloc{{position:absolute;left:0;right:0;top:250px;text-align:center}}
.sur{{display:inline-flex;align-items:center;gap:14px;color:#509EE3;font-weight:700;font-size:34px;letter-spacing:.5px}}
.titre{{color:#002F54;font-weight:900;font-size:118px;margin:14px 0 0;letter-spacing:-1px}}
.sous{{color:#2D4D6B;font-weight:400;font-size:44px;margin-top:22px}}
.badge{{display:inline-flex;align-items:center;gap:12px;margin-top:40px;padding:12px 26px 12px 20px;border-radius:999px;
  background:#fff;color:#509EE3;font-weight:700;font-size:30px;box-shadow:0 6px 24px rgba(0,47,84,.12);border:2px solid #D3E6F7}}
.cache{{visibility:hidden}}
.merci{{position:absolute;left:930px;width:760px;top:232px;text-align:center;color:#002F54;font-weight:700;font-size:60px;letter-spacing:-.5px;white-space:nowrap}}
"""
LOGO = """<svg width="38" height="50" viewBox="0 0 66 85" fill="#509EE3"><g>
<circle cx="33" cy="8" r="5" opacity=".35"/>
<circle cx="8" cy="22.2" r="5"/>
<circle cx="20.5" cy="22.2" r="5" opacity=".35"/>
<circle cx="33" cy="22.2" r="5" opacity=".35"/>
<circle cx="45.5" cy="22.2" r="5" opacity=".35"/>
<circle cx="58" cy="22.2" r="5"/>
<circle cx="8" cy="36.4" r="5"/>
<circle cx="20.5" cy="36.4" r="5"/>
<circle cx="33" cy="36.4" r="5" opacity=".35"/>
<circle cx="45.5" cy="36.4" r="5"/>
<circle cx="58" cy="36.4" r="5"/>
<circle cx="8" cy="50.6" r="5"/>
<circle cx="20.5" cy="50.6" r="5" opacity=".35"/>
<circle cx="33" cy="50.6" r="5"/>
<circle cx="45.5" cy="50.6" r="5" opacity=".35"/>
<circle cx="58" cy="50.6" r="5"/>
<circle cx="8" cy="64.8" r="5"/>
<circle cx="20.5" cy="64.8" r="5" opacity=".35"/>
<circle cx="33" cy="64.8" r="5" opacity=".35"/>
<circle cx="45.5" cy="64.8" r="5" opacity=".35"/>
<circle cx="58" cy="64.8" r="5"/>
<circle cx="33" cy="79" r="5" opacity=".35"/></g></svg>"""  # vrai motif Metabase (5 × 6)
GEM = """<svg width="30" height="30" viewBox="0 0 16 16" fill="#509EE3"><path d="M4 1.5h8l3.5 4L8 15 .5 5.5zM2.6 5.5h3.1L7.2 12zM8 12.9 6.1 5.5h3.8zM10.3 5.5h3.1L8.8 12zM5 2.5 3 4.6h2.4zm6 0-.4 2.1H13zm-1.5-.1h-3L6 4.6h4z"/></svg>"""


def page(corps, fond):
    return f'<html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="fond" style="background-image:url({b64(fond)})"></div>{corps}</body></html>'


def intro(etape):
    c = lambda n: '' if etape >= n else ' cache'
    return page(f"""<div class="bloc"><div class="sur">{LOGO}<span>{T['surtitre']}</span></div>
      <div class="titre">{T['titre']}</div><div class="sous{c(2)}">{T['sous_titre']}</div>
      <div class="badge{c(3)}">{GEM}<span>{T['badge']}</span></div></div>""", os.path.join(OUT, 'fond_clair.png'))


# rendu par le Playwright de Node (préinstallé), pages HTML temporaires dans travail/
TMP = os.path.join(R, 'travail/new-in-metabase-59-library/cartes_html'); os.makedirs(TMP, exist_ok=True)
pages = {n: intro(i) for i, n in ((1, 'intro_a'), (2, 'intro_b'), (3, 'intro_c'))}
pages['fin_fr'] = page(f'<div class="merci">{T["merci"]}</div>', os.path.join(OUT, 'fond_fin.png'))
for n, html in pages.items():
    open(os.path.join(TMP, n + '.html'), 'w', encoding='utf-8').write(html)
js = """const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const n of %s) { await p.goto('file://%s/' + n + '.html'); await p.waitForTimeout(300);
    await p.screenshot({ path: '%s/' + n + '.png' }); console.log(n); }
  await b.close(); })();""" % (json.dumps(list(pages)), TMP, OUT)
subprocess.run(['node', '-e', js], check=True)
noir = np.zeros((1080, 1920, 3), np.uint8); cv2.imwrite(os.path.join(OUT, 'noir.png'), noir)
