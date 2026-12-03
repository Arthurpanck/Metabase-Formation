#!/usr/bin/env python3
"""Efface la tache laissée par le gommage (inpaint) du curseur de départ du trajet « Commandes nettoyées » →
« Ventes par jour » (sortie 99,77-100,52 s de v1) : le texte sous le curseur est repris d'une image nette de la même
liste (entrée 83,8 s, ligne non survolée), recolorée au fond « survolé » de l'image t0 (entrée 86,7 s) ; les pixels où
passe le curseur en mouvement sont gardés. Image seule (le son est recopié).
Ajoute aussi un fondu enchaîné de 9 images à la coupe franche « Nombre par Category » → liste des transformations
(coupe du scénario, sans navigation ; QA indépendante) : les images de part et d'autre sont fixes.
Usage : python3 tache_100.py livree.mp4 v1.mp4 sortie.mp4 S0 S1 COUPE
  S0-S1 : sortie du trajet dans v1 (journal de figer_ralentir.py) ; COUPE : instant de la 1re image après la coupe"""
import subprocess, sys, numpy as np, cv2
src, v1, out = sys.argv[1:4]
S0, S1, COUPE = map(float, sys.argv[4:7])
def img(v, t):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, t - 1):.3f}', '-i', v, '-ss', f'{min(1, t):.3f}',
                        '-frames:v', '1', '-sws_flags', 'accurate_rnd+full_chroma_int+bitexact', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1080, 1920, 3).astype(np.int16)
X0, X1, Y0, Y1 = 618, 668, 376, 436
ref, t0, fin = img(src, 83.8), img(src, 86.7), img(v1, S1 - 0.04)
delta = (t0[Y0:Y1, 700:712].mean(1) - ref[Y0:Y1, 700:712].mean(1))[:, None, :]     # fond survolé - fond normal, par ligne
patch = np.clip(ref[Y0:Y1, X0:X1] + delta, 0, 255)
d = np.abs(fin[Y0:Y1, X0:X1] - patch).sum(2)
yy, xx = np.mgrid[Y0:Y1, X0:X1]
tache = (d > 18) & ~((xx < 636) & (yy < 394))         # sans le curseur arrivé en b (614, 358)
tache = cv2.dilate(tache.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
print('pixels de tache :', int(tache.sum()))
F0, F1 = round(S0 * 30), round(S1 * 30)                # images de sortie touchées par la tache
NC = round(COUPE * 30); K = 9                          # fondu : images NC-4 .. NC+4
avant, apres = img(v1, (NC - 5) / 30 + 0.001), img(v1, (NC + 5) / 30 + 0.001)
def sans_curseur(im, x0, x1, y0, y1):
    # curseur posé sur un fond uni : la boîte est remplie par la couleur médiane de son bord
    bord = np.concatenate([im[y0, x0:x1], im[y1, x0:x1], im[y0:y1, x0], im[y0:y1, x1]])
    im[y0:y1, x0:x1] = np.median(bord, 0)
# QA indépendante (2e passe) : deux curseurs visibles pendant le fondu → aucun curseur pendant le fondu
sans_curseur(avant, 712, 748, 118, 168); sans_curseur(apres, 855, 892, 506, 552)
SWS = ['-sws_flags', 'accurate_rnd+full_chroma_int+bitexact']    # sans cela, l'aller-retour RVB assombrit d'un niveau
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', v1] + SWS + [ '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1080', '-r', '30',
                      '-i', '-', '-i', v1] + SWS + ['-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                      '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
n = 0
while True:
    b = p.stdout.read(1920 * 1080 * 3)
    if len(b) < 1920 * 1080 * 3: break
    if NC - 4 <= n <= NC + 4:
        k = (n - (NC - 5)) / (K + 1)
        b = np.clip(avant * (1 - k) + apres * k + 0.5, 0, 255).astype(np.uint8).tobytes()
    if F0 <= n <= F1:
        im = np.frombuffer(b, np.uint8).reshape(1080, 1920, 3).copy()
        zone = im[Y0:Y1, X0:X1].astype(np.int16)
        bouge = cv2.dilate((np.abs(zone - fin[Y0:Y1, X0:X1]).sum(2) > 60).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
        m = tache & ~bouge
        zone[m] = patch[m]
        im[Y0:Y1, X0:X1] = zone.astype(np.uint8)
        b = im.tobytes()
    q.stdin.write(b); n += 1
q.stdin.close(); q.wait(); print(n, 'images ->', out)
