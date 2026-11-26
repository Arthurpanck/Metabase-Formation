#!/usr/bin/env python3
"""Génère la page HTML d'une grande infographie (agent infographies_b) à partir d'une spécification Python.
  python3 -I infographie_b.py <spec.py> <sortie.html>
spec.py définit IMG (chemin sous /home/user/originaux_en/), ECH (échelle de rendu : coordonnées CSS = pixels natifs / ECH),
et ITEMS = [dict(r=(x0,y0,x1,y1), t='html français', s=taille, ...)] en coordonnées CSS.
Pour chaque item : les pixels de texte de la zone r (écart > 40 à la couleur médiane du pourtour de r) donnent le masque
(boîte englobante + marge 'pad', couleur 'auto') et la ligne de base (haut de la boîte + 0,7165 × 'so', hauteur de capitale
de Lato ; 'so' = corps d'origine, défaut s). Options : x, w (bloc de texte), al (left|center|right), c (couleur), p (graisse),
lh (interligne), e (espacement), base (ligne de base imposée), m (masque imposé [x,y,w,h]), nomask, notext.
"""
import sys, json, numpy as np
from PIL import Image
spec = {}; exec(open(sys.argv[1], encoding='utf-8').read(), spec)
im = Image.open('/home/user/originaux_en/' + spec['IMG']).convert('RGB'); A = np.asarray(im).astype(int); k = spec['ECH']
W, H = round(im.width / k), round(im.height / k)
masques, blocs = [], []
for it in spec['ITEMS']:
    s = it.get('s', 21); so = it.get('so', s); pad = it.get('pad', 3)
    if 'r' in it:
        x0, y0, x1, y1 = it['r']; X0, Y0, X1, Y1 = [int(round(v * k)) for v in it['r']]
        z = A[Y0:Y1, X0:X1]; bord = np.concatenate([z[0], z[-1], z[:, 0], z[:, -1]]); bg = np.median(bord, axis=0)
        m = np.abs(z - bg).max(axis=2) > it.get('seuil', 40)
        ys, xs = np.nonzero(m)
        if len(ys) == 0: print('RIEN dans', it['r'], it.get('t', '')[:30]); continue
        bx0, by0, bx1, by1 = x0 + xs.min() / k, y0 + ys.min() / k, x0 + (xs.max() + 1) / k, y0 + (ys.max() + 1) / k
    else:
        bx0, by0, bx1, by1 = it['b']; x0, y0, x1, y1 = it['b']
    if not it.get('nomask'):
        masques.append(it.get('m', [round(bx0 - pad, 1), round(by0 - pad, 1), round(bx1 - bx0 + 2 * pad, 1), round(by1 - by0 + 2 * pad, 1), it.get('mc', 'auto')]))
    if it.get('notext'): continue
    al = it.get('al', 'left')
    base = it.get('base', round(by0 + 0.7165 * so, 1) + it.get('dy', 0))
    if al == 'center':
        x = it.get('x', x0); w = it.get('w', x1 - x0)
    else:
        x = it.get('x', round(bx0, 1)); w = it.get('w', round(x1 - x, 1))
    blocs.append([x, base, w, it['t'], s, it.get('c', spec.get('C', '#5A6072')), it.get('p', 400), al, it.get('lh', 0), it.get('e', 0)])
cfg = dict(img=spec['IMG'], W=W, H=H, masques=masques, blocs=blocs)
open(sys.argv[2], 'w', encoding='utf-8').write(
    '<!doctype html><html lang="fr"><head><meta charset="utf-8"><link rel="stylesheet" href="polices/lato.css">'
    f'<title>{spec["IMG"].rsplit("/",1)[-1]}</title><style>b{{font-weight:700}} u{{text-underline-offset:0.18em;text-decoration-thickness:0.07em}}</style></head><body>\n'
    '<script>window.CFG = ' + json.dumps(cfg, ensure_ascii=False, indent=0) + ';</script>\n<script src="infographie_b.js"></script></body></html>\n')
print(len(masques), 'masques', len(blocs), 'blocs', W, H)
