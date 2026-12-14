#!/usr/bin/env python3
"""Insère la section « colonnes » dans la NOUVELLE Intermédiaire 05 (refonte du 12 décembre, 4:58).

  python3 inserer_refonte.py <refonte livrée 4:58> <vidéo de ce matin 6:15 (section déjà insérée)> <sortie.mp4>

Pourquoi ça marche sans nouvelle prise : la démo des 4 types de la refonte (bloc D, `../refonte/montage.json`) est la
vidéo livrée de 5:38, 266,367-315,433 s, reprise image et voix. Sa dernière image pure (image 7329 = 244,300 s de la
refonte) est donc la même que l'image de départ de la section rendue ce matin (image 9463 de la vidéo de 6:15 ;
PSNR 58 dB). La section (images 9463-10585, 37,433 s, voix comprise) est reprise TELLE QUELLE de la vidéo de 6:15.

Montage (images à 30 i/s) :
  refonte [0, 7330) + section [9463, 10586) + fondu recalculé (12 images, 7330-7341) + refonte [7342, fin)
Le fondu enchaîné de 0,4 s (remonter.py) partait de la démo à 7 colonnes vers la carte « Pour aller plus loin » ;
il doit maintenant partir de la dernière image de la section (5 colonnes). La démo étant immobile pendant le fondu
(curseur arrêté), chaque image vaut X = w·D + (1-w)·E ; on remplace D par la dernière image de la section S :
X' = X + w·(S - D), avec w = 1 - i/12 (i = 1..12) : rampe linéaire du xfade, vérifiée sur les contours horizontaux
(0,915 0,829 0,743 0,657 0,572 0,500 0,428 …). Une estimation sur les niveaux bruts (fond de la carte qui s'anime)
sous-estimait w et laissait un fantôme de la table à 7 colonnes (1er essai).
Son : refonte [0, 244,3333) + section [315,4333, 352,8667) + refonte [244,3333, fin) ; les deux jonctions tombent dans
des silences (refonte : silence numérique 244,05-244,70 ; section : silence au début 0-0,6 s et à la fin ≈ 1,07 s).
Encodage comme le reste : x264 crf 17 (preset medium), AAC 48 kHz stéréo 160 kb/s.
"""
import os, subprocess, sys, tempfile
import numpy as np

src, matin, out = sys.argv[1:4]
K = 7330            # 1re image du fondu démo -> carte dans la refonte (7329 = dernière image pure de la démo)
NF = 12             # images du fondu (7330-7341 ; 7342 = carte pure)
S0, S1 = 9463, 10586  # section dans la vidéo de 6:15 (coupe franche vers « RECHERCHEX » à 10586)
W, H = 1920, 1080


def images(f, n0, n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'select=between(n\\,{n0}\\,{n0 + n - 1})', '-vsync', '0',
                          '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)


L = images(src, K - 1, NF + 1)                 # 7329 .. 7341
D = L[0]
S = images(matin, S1 - 1, 1)[0]                 # dernière image de la section
tmp = tempfile.mkdtemp(prefix='fondu_')
ws = []
for i in range(1, NF + 1):
    X = L[i]
    w = 1 - i / NF; ws.append(round(w, 3))
    Y = np.clip(X + w * (S - D), 0, 255).astype(np.uint8)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-i', '-',
                    os.path.join(tmp, f'{i:02d}.png')], input=Y.tobytes(), check=True)
print('poids de la démo dans le fondu :', ws)

ta, ts0, ts1 = K / 30, S0 / 30, S1 / 30
f = (f"[0:v]trim=end_frame={K},setpts=PTS-STARTPTS[v0];"
     f"[1:v]trim=start_frame={S0}:end_frame={S1},setpts=PTS-STARTPTS[v1];"
     f"[2:v]fps=30,format=yuv420p,setsar=1,setpts=PTS-STARTPTS[v2];"
     f"[0:v]trim=start_frame={K + NF},setpts=PTS-STARTPTS[v3];"
     f"[v0][v1][v2][v3]concat=n=4:v=1:a=0[v];"
     f"[0:a]atrim=end={ta:.6f},asetpts=PTS-STARTPTS[a0];"
     f"[1:a]atrim=start={ts0:.6f}:end={ts1:.6f},asetpts=PTS-STARTPTS[a1];"
     f"[0:a]atrim=start={ta:.6f},asetpts=PTS-STARTPTS[a2];"
     f"[a0][a1][a2]concat=n=3:v=0:a=1[a]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', matin, '-framerate', '30', '-i', os.path.join(tmp, '%02d.png'),
                '-filter_complex', f, '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30',
                '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out], check=True)
print(f'section de {(S1 - S0) / 30:.3f} s insérée à {ta:.3f} s ->', out)
