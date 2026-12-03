#!/usr/bin/env python3
"""Mesure de la fin : écart (niveaux, 0-255) de chaque image des N dernières secondes à l'image du clip de fin commun
alignée sur la fin de la vidéo, et écart à l'image précédente (repère du passage au bleu).
Usage : python3 fin_mesure.py video.mp4 [--fenetre 4.5]"""
import subprocess, sys
import numpy as np
CLIP = 'outils/montage/fin/fin_logo_metabase.mp4'
v = sys.argv[1]
fen = float(sys.argv[sys.argv.index('--fenetre') + 1]) if '--fenetre' in sys.argv else 4.5
W, H = 192, 108
def images(p, ss=None):
    a = ['ffmpeg', '-v', 'error'] + (['-ss', f'{ss:.3f}'] if ss is not None else []) + ['-i', p, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    r = subprocess.run(a, capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(-1, H, W, 3).astype(float)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout)
vid = images(v, dur - fen)
clip = images(CLIP)
n, m = len(vid), len(clip)
t0 = dur - n / 30
for i in range(n):
    j = i - (n - m)
    dc = np.abs(vid[i] - clip[j]).mean() if j >= 0 else float('nan')
    dp = np.abs(vid[i] - vid[i - 1]).mean() if i else 0
    b = vid[i][..., 2].mean() - vid[i][..., 0].mean()
    print(f'{t0 + i / 30:8.3f}  clip#{j:4d}  ecart_clip={dc:6.2f}  ecart_prec={dp:5.2f}  bleu-rouge={b:6.1f}')
