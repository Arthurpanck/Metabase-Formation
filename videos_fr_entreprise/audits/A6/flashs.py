#!/usr/bin/env python3
"""Repère les images isolées (« flashs » d'1 à 2 images) : l'image i diffère fortement de i-1 alors que i-1 et i+1
(ou i+2) se ressemblent. Usage : flashs.py video.mp4 [seuil=12]"""
import sys, subprocess, numpy as np
f = sys.argv[1]; S = float(sys.argv[2]) if len(sys.argv) > 2 else 12
w, h = 240, 135
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
fr = []
while True:
    b = p.stdout.read(w * h)
    if len(b) < w * h: break
    fr.append(np.frombuffer(b, np.uint8).astype(np.int16))
d = lambda a, b: float(np.abs(fr[a] - fr[b]).mean())
for i in range(1, len(fr) - 3):
    a = d(i - 1, i)
    if a < S: continue
    for k in (1, 2):
        r = d(i - 1, i + k)
        if r < a / 4 and d(i, i + k) > S:
            print(f'{i/30:8.3f} s  image {i}  ({k} image(s))  écart {a:.1f} / retour {r:.1f}'); break
