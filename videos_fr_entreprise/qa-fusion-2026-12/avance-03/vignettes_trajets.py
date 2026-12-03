#!/usr/bin/env python3
"""Contrôle des trajets recomposés : pour chaque trajet de la spec, une ligne de 8 vignettes pleine résolution (crop
480×270 centré sur le curseur attendu, interpolé de a à b), de 2 images avant à 2 images après le trajet dans la vidéo
produite. Repère un bout d'écran emporté par le curseur, un curseur double ou absent.
Usage : python3 vignettes_trajets.py spec.json video_sortie.mp4 dossier [n1 n2 ...]   (n = numéros de trajet, 0 = premier)"""
import json, os, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'outils' / 'montage'))
from figer_ralentir import Carte, duree
spec, vid, out = sys.argv[1:4]
sel = [int(x) for x in sys.argv[4:]]
os.makedirs(out, exist_ok=True)
S = json.load(open(spec))
C = Carte(S.get('gels', []), S.get('ralentis', []), duree(S['entree']), S.get('trajets', []))
W, H = 480, 270
def image(t):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, t - 1):.3f}', '-i', vid, '-ss', f'{min(t, 1):.3f}',
                        '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return Image.frombytes('RGB', (1920, 1080), r)
for k, T in enumerate(S['trajets']):
    if sel and k not in sel:
        continue
    o0, d = C.M(T['t0']), T['duree']
    ts = [o0 - 2 / 30, o0] + [o0 + d * f for f in (0.2, 0.4, 0.6, 0.8)] + [o0 + d, o0 + d + 2 / 30]
    ligne = Image.new('RGB', (W * len(ts), H + 22), 'white')
    for i, t in enumerate(ts):
        f = min(1, max(0, (t - o0) / d))
        x = T['a'][0] + (T['b'][0] - T['a'][0]) * f; y = T['a'][1] + (T['b'][1] - T['a'][1]) * f
        x0 = int(min(max(0, x - W / 2), 1920 - W)); y0 = int(min(max(0, y - H / 2), 1080 - H))
        ligne.paste(image(t).crop((x0, y0, x0 + W, y0 + H)), (i * W, 22))
        ImageDraw.Draw(ligne).text((i * W + 4, 4), f'{t:.2f}', fill='red')
    ligne.save(f'{out}/trajet_{k:02d}_{T["t0"]:.2f}.png')
    print(k, f'{T["t0"]:.2f}', f'sortie {o0:.2f}-{o0 + d:.2f}')
