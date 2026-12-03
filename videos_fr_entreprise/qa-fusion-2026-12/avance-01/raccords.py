#!/usr/bin/env python3
"""Contrôle des coupes de blancs d'une vidéo remontée : pour chaque saut relevé par aligner.py (image i de la remontée
précédée d'une image source non contiguë), écart par blocs (max des moyennes de blocs 10×10 sur l'image 320×180) entre les
deux images du raccord, écart naturel de la source à cet endroit, et niveau du son autour de la coupe.
Usage : python3 raccords.py nouvelle.mp4 source.mp4 map.json sortie.json"""
import json, subprocess, sys
import numpy as np
nv, src, mp, out = sys.argv[1:5]
def petites(f):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'scale=320:180:flags=area,format=gray', '-f', 'rawvideo', '-'],
                       capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, 180, 320)
def bloc(x, y): return float(np.abs(x.astype(np.int16) - y).reshape(18, 10, 32, 10).mean((1, 3)).max())
A = petites(nv); B = petites(src)
m = json.load(open(mp))['map']
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', nv, '-vn', '-ac', '1', '-ar', '48000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
def db(t0, t1):
    s = x[max(0, int(t0 * 48000)):int(t1 * 48000)]
    return round(float(20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9)), 1) if len(s) else -99
res = []
for i in range(1, len(m)):
    if m[i] < 0 or m[i - 1] < 0 or m[i] - m[i - 1] <= 1: continue
    j0, j1 = m[i - 1], m[i]
    r = {'t': round(i / 30, 3), 'source': [round(j0 / 30, 3), round(j1 / 30, 3)], 'retire': j1 - j0 - 1,
         'ecart_raccord': round(bloc(A[i - 1], A[i]), 2),
         'ecart_source_avant': round(bloc(B[j0], B[j0 + 1]), 2), 'ecart_source_apres': round(bloc(B[j1 - 1], B[j1]), 2),
         'ecart_bords_coupe': round(bloc(B[j0], B[j1]), 2),
         'contenu_retire': round(max([min(bloc(B[k], B[j0]), bloc(B[k], B[j1])) for k in range(j0 + 1, j1)] or [0]), 2),
         'son_db': db(i / 30 - 0.1, i / 30 + 0.1), 'fond': round(float(A[i].mean()), 1)}
    res.append(r)
json.dump(res, open(out, 'w'), indent=1)
for r in res: print(r)
