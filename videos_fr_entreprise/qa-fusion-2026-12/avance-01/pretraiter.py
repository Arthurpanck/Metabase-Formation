#!/usr/bin/env python3
"""Pré-traitement de la vidéo livrée par la fusion, AVANT figer_ralentir.py (instants d'entrée connus), en YUV 4:2:0 brut
(aucune conversion RGB : pas d'assombrissement) :
  1. insert du schéma de 0,53 s (images 3147-3162, 1:44,9) entre deux plans Metabase -> dézoom recalculé du plan zoomé
     (image 3146) vers le plan large (image 3163) : recadrages progressifs du plan large (rectangle du zoom retrouvé par
     corrélation, ×2,08) ; puis le zoom d'origine reprend ;
  2. image 4966 (« Champs dans undefined », titre transitoire) -> image 4967 ;
  3. image 10903 (page vide « Chargement… ») -> image 10904 ;
  4. coupe [6324, 6423) (210,80-214,10 s) : « elle est distincte de la base où vivent vos données », redite de
     « La base de l'application est une base distincte… » ; images fixes et silence aux deux bords, fondus de son de 10 ms.
Sortie : mkv (x264 crf 12, son PCM) pour figer_ralentir.py.
Usage : python3 pretraiter.py entree.mp4 sortie.mkv"""
import subprocess, sys
import numpy as np, cv2
E, S = sys.argv[1:3]
W, H, FPS, SR = 1920, 1080, 30, 48000
TAILLE = W * H * 3 // 2
SCHEMA = (3147, 3162); Z, LARGE = 3146, 3163
REMPLACE = {4966: 4967, 10903: 10904}
COUPE = (6324, 6423)

def plans(b):
    y = np.frombuffer(b, np.uint8, W * H).reshape(H, W)
    u = np.frombuffer(b, np.uint8, W * H // 4, W * H).reshape(H // 2, W // 2)
    v = np.frombuffer(b, np.uint8, W * H // 4, W * H * 5 // 4).reshape(H // 2, W // 2)
    return y, u, v

def lire(n):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', E, '-vf', f'select=eq(n\\,{n})', '-frames:v', '1', '-f', 'rawvideo',
                        '-pix_fmt', 'yuv420p', '-'], capture_output=True, check=True).stdout
    return r

bz, bl = lire(Z), lire(LARGE)
yz, yl = plans(bz)[0], plans(bl)[0]
best = None
for s in np.arange(1.95, 2.25, 0.005):
    w, h = int(round(W / s)), int(round(H / s))
    t = cv2.resize(yz, (w, h), interpolation=cv2.INTER_AREA)
    r = cv2.matchTemplate(yl, t, cv2.TM_CCOEFF_NORMED); _, v, _, loc = cv2.minMaxLoc(r)
    if best is None or v > best[0]: best = (v, s, loc, w, h)
v, s, (x0, y0), w0, h0 = best
print(f'zoom retrouvé : ×{s:.3f}, rectangle {x0},{y0} {w0}×{h0} (corrélation {v:.3f})')
pl = plans(bl)
def recadre(x, y, w, h):
    out = []
    for k, p in enumerate(pl):
        f = 1 if k == 0 else 2; ww, hh = (W, H) if k == 0 else (W // 2, H // 2)
        M = np.float32([[ww / (w / f), 0, -x / f * ww / (w / f)], [0, hh / (h / f), -y / f * hh / (h / f)]])
        out.append(cv2.warpAffine(p, M, (ww, hh), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE))
    return b''.join(o.tobytes() for o in out)
n_s = SCHEMA[1] - SCHEMA[0] + 1
synth = {}
for k in range(n_s):
    u = (k + 1) / (n_s + 1); e = u * u * (3 - 2 * u)
    synth[SCHEMA[0] + k] = recadre(x0 * (1 - e), y0 * (1 - e), w0 + (W - w0) * e, h0 + (H - h0) * e)
yfirst = plans(recadre(x0, y0, w0, h0))[0]
print('écart image zoomée / recadrage de départ : %.2f niveau' % float(np.abs(yfirst.astype(int) - yz).mean()))
cache = {n: lire(n) for n in REMPLACE.values()}
# son
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', E, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
c0, c1 = COUPE[0] * SR // FPS, COUPE[1] * SR // FPS
f = int(0.01 * SR); r = np.linspace(1, 0, f)[:, None]
a[c0 - f:c0] *= r; a[c1:c1 + f] *= r[::-1]
a = np.concatenate([a[:c0], a[c1:]])
wav = S + '.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', wav], input=a.tobytes(), check=True)
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', E, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le',
                        '-shortest', S], stdin=subprocess.PIPE)
n = 0; ecrit = 0
while True:
    b = dec.stdout.read(TAILLE)
    if len(b) < TAILLE: break
    if not (COUPE[0] <= n < COUPE[1]):
        if n in synth: b = synth[n]
        elif n in REMPLACE: b = cache[REMPLACE[n]]
        enc.stdin.write(b); ecrit += 1
    n += 1
dec.wait(); enc.stdin.close(); enc.wait()
print(f'{n} images lues, {ecrit} écrites ({(n - ecrit) / FPS:.2f} s coupées) -> {S}')
