#!/usr/bin/env python3
"""Remplace des suites d'images d'une vidéo rendue par un fondu enchaîné linéaire entre l'image juste avant et l'image
juste après (utile quand un élément animé, corrigé sur son plateau, laisserait une double image pendant son entrée).
Usage : fondus.py entree.mp4 sortie.mp4 de:a [de:a ...]     (numéros d'images, inclus ; son copié)"""
import sys, subprocess, numpy as np
E, S = sys.argv[1], sys.argv[2]
R = [tuple(map(int, x.split(':'))) for x in sys.argv[3:]]
W, H = 1920, 1080
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', E, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-i', E, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt',
                        'yuv420p', '-r', '30', '-c:a', 'copy', '-movflags', '+faststart', S], stdin=subprocess.PIPE)
n, avant, attente = 0, None, None
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    r = next(((a, z) for a, z in R if a <= n <= z), None)
    if r:
        attente = (attente or []) + [b]
    else:
        if attente:
            A = np.frombuffer(avant, np.uint8).astype(np.float32); B = np.frombuffer(b, np.uint8).astype(np.float32)
            m = len(attente)
            for q in range(m):
                x = (q + 1) / (m + 1)
                enc.stdin.write((A * (1 - x) + B * x).round().astype(np.uint8).tobytes())
            print(f'fondu de {m} images avant l\'image {n}')
            attente = None
        enc.stdin.write(b); avant = b
    n += 1
enc.stdin.close(); enc.wait(); dec.wait()
