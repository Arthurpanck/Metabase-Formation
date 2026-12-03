"""Décalage du son corrigé / livré par fenêtres de 10 s (corrélation, 48 kHz) et résidu après recalage : vérifie qu'aucune
voix n'a bougé (décalage 0 ou constant après une coupe) et que la différence n'est que celle d'un réencodage AAC.
Usage : python3 decalage_son.py original.mp4 corrige.mp4 fin_s [--coupes a-b,…]"""
import sys, subprocess, numpy as np
O, C, TF = sys.argv[1], sys.argv[2], float(sys.argv[3])
coupes = [tuple(float(x) for x in s.split('-')) for s in sys.argv[sys.argv.index('--coupes') + 1].split(',')] if '--coupes' in sys.argv else []
o2c = lambda t: t - sum(min(b, t) - a for a, b in coupes if t > a)
son = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', '48000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
a, b = son(O), son(C); SR = 48000; res = []
for t in np.arange(3, TF - 10, 10):
    if any(x - 10 < t < y for x, y in coupes): continue
    x = a[int(t * SR):int((t + 10) * SR)]; j = int(o2c(t) * SR)
    if (x ** 2).mean() < 1e-6: continue
    best = max(range(-480, 481, 4), key=lambda L: float(np.dot(x, b[j + L:j + L + len(x)])) if j + L >= 0 else -1e9)
    y = b[j + best:j + best + len(x)]; r = 10 * np.log10(((x - y) ** 2).mean() / (x ** 2).mean())
    res.append((round(t), best, round(r, 1)))
if "-v" in sys.argv: print([x for x in res if x[2] > -30])
dec = sorted({d for _, d, _ in res}); print(C.split('/')[-1][:2], 'fenêtres', len(res), 'décalages (échantillons 48 kHz)', dec, 'résidu max', max(r for *_, r in res), 'dB')
