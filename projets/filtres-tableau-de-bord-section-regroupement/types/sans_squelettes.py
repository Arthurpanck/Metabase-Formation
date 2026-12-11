#!/usr/bin/env python3
"""Retire les images de chargement (squelettes, cartes à moitié dessinées) qui suivent les clics qui rechargent les cartes
(« Sauvegarder », « Ajouter un filtre », « Effacer ») : chaque image entre le 1er changement et la 1re image stable
(écart < 0,4 sur 2 images, 240×135 gris) dans les 0,5 s qui suivent le clic est remplacée par cette image stable
(flux BGR, une seule passe d'encodage). Usage : python3 sans_squelettes.py prise.mp4 sortie.mp4 [--plages a-l:c,…]
  --plages : images a..l remplacées par l'image c, données à la main (pas de détection ; QA : rechargement d'une seule
             carte, trop petit pour le seuil de détection)"""
import json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__))
src, dst = sys.argv[1], sys.argv[2]
T = json.load(open(os.path.join(H, 'timing.json')))
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', 'scale=240:135', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
F = np.frombuffer(r, np.uint8).reshape(-1, 135, 240).astype(float)
d = np.r_[0, [abs(F[i] - F[i - 1]).mean() for i in range(1, len(F))]]
plages = []
MAIN = [tuple(map(int, x.replace('-', ':').split(':'))) for x in sys.argv[sys.argv.index('--plages') + 1].split(',')] if '--plages' in sys.argv else None
for k, t in ([] if MAIN else sorted(T.items(), key=lambda x: x[1])):
    if not k.startswith(('sauver', 'ajout', 'efface')): continue
    i0 = int(round(t * 30)); fin = i0 + 15
    ch = [i for i in range(i0, fin) if d[i] > 0.8]
    if not ch: continue
    a = ch[0]; b = a
    while b < fin + 15 and not (d[b + 1] < 0.4 and d[b + 2] < 0.4): b += 1
    # a..b-1 : transitoires ; b = 1re image stable (d[b+1] faible). a = 1re image changée : la garder seulement si elle
    # est déjà l'état final (aucun changement ensuite)
    if b > a:
        plages.append((a, b - 1, b)); print(f'{k:9s} {t:6.2f} : images {a}-{b - 1} ({(b - a)} im.) -> image {b}')
plages = MAIN or plages
# remplacement image par image (flux BGR, conversions exactes comme remonter.py)
SWS = ['-sws_flags', 'accurate_rnd+full_chroma_int']
rempl = {i: c for a, l, c in plages for i in range(a, l + 1)}
W, Hh = 1920, 1080; n = W * Hh * 3
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, *SWS, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{Hh}', '-r', '30', '-i', '-',
                        *SWS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', dst], stdin=subprocess.PIPE)
i, attente = 0, 0
while True:
    b = dec.stdout.read(n)
    if len(b) < n: break
    if i in rempl: attente += 1
    else:
        enc.stdin.write(b * (attente + 1) if attente and i == rempl.get(i - 1, -1) else b); attente = 0
    i += 1
enc.stdin.close(); enc.wait(); dec.wait()
if not MAIN: json.dump(plages, open(os.path.join(H, 'squelettes.json'), 'w')); print('ok', dst)
