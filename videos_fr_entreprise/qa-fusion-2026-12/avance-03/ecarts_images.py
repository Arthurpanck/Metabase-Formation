#!/usr/bin/env python3
"""Écart moyen (niveaux) de chaque image à la précédente sur [debut, fin] : repère coupes, zooms, gels.
Usage : python3 ecarts_images.py video debut fin"""
import subprocess, sys
import numpy as np
v, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-i', v, '-t', f'{b - a:.3f}', '-vf', 'scale=192:108',
                    '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
im = np.frombuffer(r, np.uint8).reshape(-1, 108, 192).astype(float)
n0 = round(a * 30)
for i in range(1, len(im)):
    d = np.abs(im[i] - im[i - 1]).mean()
    if d > 0.3:
        print(f'{(n0 + i) / 30:8.3f}  image {n0 + i}  écart {d:5.2f}')
