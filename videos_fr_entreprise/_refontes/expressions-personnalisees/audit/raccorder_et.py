#!/usr/bin/env python3
"""A1, 2e livraison : insère la nouvelle prise de la partie 3 (on VISUALISE le résultat des deux filtres, un ET) dans la
vidéo déjà corrigée par l'audit (421,80 s).

Usage : python3 raccorder_et.py video_actuelle.mp4 passage.mp4 voix_origine.mp4 sortie.mp4
  passage.mp4      : rendu composer.py --debut 223.5 --fin 241.5 de la prise partielle (travail/audit-a1/, scenes.js modifié :
                     « Visualiser », tableau filtré zoomé ×1,5 sur Total…Quantity, « Éditeur », f5 refait) ;
  voix_origine.mp4 : vidéo de R1 après la coupe des dates (même chronologie que la livraison de R1 avant 360,7 s) :
                     on y prend f4 et le début de f5, aux silences.
Raccords (images identiques, vérifiées) :
  A : image 7305 de la vidéo actuelle (popup « Quantity » qui vient de se fermer) = image 19 du passage ;
  B : image 7632 de la vidéo actuelle (menu des colonnes défilé, curseur sur « User ») = image 481 du passage.
Image : actuelle[0..7304] + passage[19..480] + actuelle[7632..]. Son : actuelle[0, 243,25 s] (« Mais » commence à 243,30 :
coupe dans le silence), puis silence, f4 et f5 posés sur leurs gestes, puis actuelle[254,40 s..] (silence numérique de
254,00 à 254,50, puis « Expression personnalisée »).
"""
import subprocess, sys, wave, tempfile, os
import numpy as np

ACT, PAS, ORIG, S = sys.argv[1:5]
W, H, FPS, SR = 1920, 1080, 30, 48000
A_ACT, A_PAS, B_PAS, B_ACT = 7305, 19, 481, 7632
T_PAS0 = 223.5                      # instant cible de l'image 0 du passage (composer --debut)
A_OUT = A_ACT / FPS                 # 243,5 s : début du passage dans la sortie
cible = lambda t: A_OUT + (t - (T_PAS0 + A_PAS / FPS))   # instant cible du passage -> instant de sortie
# morceaux de voix (instants de la voix d'origine) et leur décalage dans la prise partielle (D4 = 2,0 s, D = 3,7 s)
MORCEAUX = [(224.50, 231.20, 2.0),   # f4 « Mais deux filtres se cumulent : … C'est un ET. »
            (231.65, 233.80, 3.7),   # f5 « Pour un OU, supprimons-les, »
            (234.10, 235.20, 3.7)]   # f5 « puis Filtre, »


def wav(p):
    t = os.path.join(tempfile.mkdtemp(), 'a.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-vn', '-ac', '1', '-ar', str(SR), t], check=True)
    w = wave.open(t); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)


act, orig = wav(ACT), wav(ORIG)
s = lambda t: int(round(t * SR))
fin_pas = A_OUT + (B_PAS - A_PAS) / FPS            # 258,9 s
out = np.zeros(s(fin_pas), np.float32)
out[:s(243.25)] = act[:s(243.25)]
for a, b, d in MORCEAUX:
    o = s(cible(a + d)); seg = orig[s(a):s(b)]
    out[o:o + len(seg)] += seg
    print(f'voix {a:.2f}-{b:.2f} -> sortie {cible(a + d):.2f}-{cible(b + d):.2f}')
out = np.concatenate([out, act[s(B_ACT / FPS):]])
tmp = tempfile.mkdtemp(); wout = os.path.join(tmp, 'b.wav')
o = wave.open(wout, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
o.writeframes(np.clip(out, -32768, 32767).astype(np.int16).tobytes()); o.close()


def lecteur(p):
    return subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)


enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                        '-i', '-', '-i', wout, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR), '-ac', '1', '-shortest', S],
                       stdin=subprocess.PIPE)
N = W * H * 3
la, lp = lecteur(ACT), lecteur(PAS)
n = 0
while n < A_ACT:                                    # actuelle [0, 7305[
    enc.stdin.write(la.stdout.read(N)); n += 1
k = 0
while True:                                         # passage [19, 481[
    b = lp.stdout.read(N)
    if len(b) < N or k >= B_PAS: break
    if k >= A_PAS: enc.stdin.write(b)
    k += 1
lp.kill()
while n < B_ACT:                                    # actuelle : on saute jusqu'à 7632
    la.stdout.read(N); n += 1
while True:
    b = la.stdout.read(N)
    if len(b) < N: break
    enc.stdin.write(b); n += 1
enc.stdin.close(); enc.wait(); la.wait()
print('sortie', S, f'({A_ACT + (B_PAS - A_PAS) + (n - B_ACT)} images)')
