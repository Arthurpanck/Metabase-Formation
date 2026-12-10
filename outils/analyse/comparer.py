#!/usr/bin/env python3
"""Contrôle qualité : planche « original | traduit » aux mêmes instants (tempo, contenu, zooms).
Usage : python3 comparer.py original.mp4 traduit.mp4 sortie_prefixe [--pas 4] [--projet projets/X]
  --projet : applique montage.coupes du projet (outils/montage/coupes.py) : l'original est lu PRIVÉ de ses coupes,
             les planches sont alignées sur la vidéo finale.
"""
import glob, json, os, subprocess, sys, tempfile
import cv2, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'montage'))
from coupes import lire_projet
o, n, pre = sys.argv[1:4]
pas = int(sys.argv[sys.argv.index('--pas') + 1]) if '--pas' in sys.argv else 4
d = tempfile.mkdtemp()
COUPES = lire_projet(sys.argv[sys.argv.index('--projet') + 1]) if '--projet' in sys.argv else []
if COUPES:   # original privé des coupes (fichier temporaire), même timeline que la vidéo finale
    garde, t = [], 0.0
    for a, b in COUPES:
        garde.append(f'between(t,{t},{a})'); t = b
    garde.append(f'gte(t,{t})')
    oc = os.path.join(d, 'original_coupe.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', o, '-vf', f"select='{'+'.join(garde)}',setpts=N/FRAME_RATE/TB",
                    '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', oc], check=True)
    o = oc
# taille des vignettes d'après les proportions de l'original (vidéo verticale : 270x480 au lieu de 480x270)
lh = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                              '-of', 'csv=p=0', o], text=True).strip().split(',')
TAILLE = '270:480' if int(lh[1]) > int(lh[0]) else '480:270'
for tag, v in (('o', o), ('n', n)):
    os.makedirs(f'{d}/{tag}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '1', '-i', v, '-vf', f'fps=1/{pas},scale={TAILLE}', f'{d}/{tag}/%03d.png'], check=True)
O, N = sorted(glob.glob(f'{d}/o/*.png')), sorted(glob.glob(f'{d}/n/*.png'))
pairs = []
for i, (a, b) in enumerate(zip(O, N)):
    a, b = cv2.imread(a), cv2.imread(b); t = 1 + pas * i
    cv2.putText(a, f'{t}s orig', (8, 24), 0, .7, (0, 0, 255), 2); cv2.putText(b, f'{t}s trad', (8, 24), 0, .7, (0, 0, 255), 2)
    pairs.append(np.hstack([a, b]))
while len(pairs) % 2: pairs.append(np.zeros_like(pairs[0]))
rows = [np.hstack(pairs[i:i + 2]) for i in range(0, len(pairs), 2)]
for k in range(0, len(rows), 8):
    cv2.imwrite(f'{pre}_{k // 8 + 1}.png', np.vstack(rows[k:k + 8])); print(f'{pre}_{k // 8 + 1}.png')
