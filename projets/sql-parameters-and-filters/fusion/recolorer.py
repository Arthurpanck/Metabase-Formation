#!/usr/bin/env python3
"""Section IN (ex-05, « New in Metabase 56 », fond bleu uni #4C99E1 des shorts) : fond bleu -> fond clair de la vidéo
des paramètres (dégradé vertical relevé sur la vidéo livrée), avec l'ombre portée de composer.py sous la fenêtre.

Fond = pixels « bleu du fond » CONNECTÉS AU BORD de l'image, en composantes de plus de 20 000 px (les boutons bleus de
Metabase coupés par le bord d'une vue zoomée sont plus petits, ceux de l'intérieur de la fenêtre ne touchent pas le bord).
Anneau anticrénelé (3 px autour du fond) : part de bleu a estimée par projection sur le segment bleu -> blanc du cadre.

Usage : python3 recolorer.py source.mp4 debut fin reference.mp4 t_ref sortie.mp4
  reference.mp4 / t_ref : image de la vidéo des paramètres dont les colonnes 0-110 sont du fond (sert au dégradé).
"""
import subprocess, sys
import numpy as np, cv2

W, H, FPS = 1920, 1080, 30
src, d0, d1, ref, tref, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], float(sys.argv[5]), sys.argv[6]


def image(p, t):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', p, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                       capture_output=True, check=True).stdout
    return np.frombuffer(r, np.uint8).reshape(H, W, 3).astype(np.float32)


# dégradé du fond : médiane par ligne des 110 premières colonnes, lissée
R = image(ref, tref)
lig = np.median(R[:, :110], axis=1)
lig = cv2.GaussianBlur(lig[:, None, :], (0, 0), sigmaX=0.3, sigmaY=25)[:, 0, :]
FOND = np.broadcast_to(lig[:, None, :], (H, W, 3)).astype(np.float32)
FOND = FOND + np.random.default_rng(0).uniform(-0.6, 0.6, (H, W, 1)).astype(np.float32)   # tramage (comme composer.py)
BLEU = np.array([76, 153, 225], np.float32)
BLANC = np.array([252, 254, 251], np.float32)
OMBRE = np.array([50, 70, 90], np.float32)
seg = BLANC - BLEU; n2 = float(seg @ seg)
K3 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))

dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{d0:.3f}', '-i', src, '-t', f'{d1 - d0:.3f}', '-an', '-vf', f'fps={FPS}',
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-ss', f'{d0:.3f}', '-t', f'{d1 - d0:.3f}', '-i', src, '-map', '0:v', '-map', '1:a',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', out],
                       stdin=subprocess.PIPE)
n = W * H * 3; k = 0; stats = []
while True:
    b = dec.stdout.read(n)
    if len(b) < n: break
    p = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    pf = p.astype(np.float32)
    r, g, bl = pf[..., 0], pf[..., 1], pf[..., 2]
    strict = ((bl - r) > 95) & (bl > 180) & (g > 125) & (g < 172) & (r < 110)
    m8 = strict.astype(np.uint8)
    nb, lab, st, _ = cv2.connectedComponentsWithStats(m8, connectivity=4)
    bords = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])).tolist()) - {0}
    garde = [i for i in bords if st[i, cv2.CC_STAT_AREA] > 20000]
    if not garde:
        enc.stdin.write(p.tobytes()); k += 1; stats.append(0); continue
    fond = np.isin(lab, garde)
    anneau = cv2.dilate(fond.astype(np.uint8), K3).astype(bool) & ~fond
    a = np.zeros((H, W), np.float32); a[fond] = 1
    q = pf[anneau]
    a[anneau] = np.clip(((BLANC - q) @ seg) / n2, 0, 1)
    plein = anneau & ((bl - r) > 60)          # bord encore nettement bleu (ombre bleue foncée, sous-échantillonnage) : fond
    fond = fond | plein; a[plein] = 1
    # ombre portée (composer.py : rectangle flou, décalé de 14 px vers le bas, sigma 36 px, 16 %)
    fen = cv2.resize(1 - a, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    fen = np.roll(fen, 14 // 4, axis=0); fen[:14 // 4] = 0
    sh = cv2.resize(cv2.GaussianBlur(fen, (0, 0), 9), (W, H))[..., None] * 0.16
    nouveau = FOND * (1 - sh) + OMBRE * sh
    A = a[..., None]
    o = pf + A * (nouveau - BLEU)
    o[fond] = nouveau[fond]
    enc.stdin.write(np.clip(o + 0.5, 0, 255).astype(np.uint8).tobytes())
    stats.append(int(fond.sum())); k += 1
enc.stdin.close(); enc.wait(); dec.wait()
st = np.array(stats)
print(f'{k} images, fond remplacé sur {int((st > 0).sum())} ; aucune composante gardée sur {int((st == 0).sum())}')
