#!/usr/bin/env python3
"""Vérifie qu'un passage de voix est identique entre deux vidéos (déplacé seulement) : corrélation sur le mélange mono
48 kHz, décalage trouvé, résidu en dB sous le signal.
Usage : python3 comparer_son.py avant.mp4 debut fin apres.mp4 debut_approx"""
import subprocess, sys
import numpy as np
def son(v, a, d):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-t', f'{d:.3f}', '-i', v, '-ac', '1', '-ar', '48000',
                        '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.int16).astype(float)
v1, a, b, v2, c = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], float(sys.argv[5])
x = son(v1, a, b - a); y = son(v2, c - 1, b - a + 2)
best = max(range(0, len(y) - len(x)), key=lambda k: np.dot(x, y[k:k + len(x)]) / (np.linalg.norm(y[k:k + len(x)]) + 1e-9))
r = y[best:best + len(x)] - x
print(f'décalage trouvé : {c - 1 + best / 48000:.3f} s ; résidu {20 * np.log10(np.linalg.norm(r) / np.linalg.norm(x) + 1e-12):.1f} dB')
