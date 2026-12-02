"""Découpe la voix livrée en clips (une réplique par clip) ; fins mesurées sur l'énergie (Whisper étire les fins de mots)."""
import json, subprocess, sys
import numpy as np
src, transcr, script, out = sys.argv[1:5]
W = [(a, b, t.strip()) for s in json.load(open(transcr))['segments'] for (a, b, t) in s['words']]
T = [r['t'] for r in json.load(open(script))['repliques']]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
H = 160  # 10 ms
rms = np.sqrt(np.convolve(a ** 2, np.ones(320) / 320, 'same')[::H] + 1e-12)
db = 20 * np.log10(rms)
VOIX = db > -45
def fin_voix(t0, t1):
    i0, i1 = int(t0 * 100), int(t1 * 100)
    idx = np.where(VOIX[i0:i1])[0]
    return (i0 + idx[-1]) / 100 if len(idx) else t0
def debut_voix(t0, t1):
    i0, i1 = int(t0 * 100), int(t1 * 100)
    idx = np.where(VOIX[i0:i1])[0]
    return (i0 + idx[0]) / 100
FEN = {11: (74.4, 74.95), 13: (90.55, 91.1), 18: (121.15, 121.6), 22: (146.25, 146.65)}
SPLIT = {11: ('people', 75.02), 13: ('State', 92.26), 18: ('relié', 121.84), 22: ('catégorie', 146.70)}
segs = []
for i, t in enumerate(T, 1):
    nxt = T[i] - 0.05 if i < len(T) else 193.9
    deb = max(0, debut_voix(t - 0.3, t + 1) - 0.1)
    if i in SPLIT:
        mot, tm = SPLIT[i]
        w0, w1 = FEN[i]
        i0, i1 = int(w0 * 100), int(w1 * 100)
        k = i0 + int(np.argmin(np.convolve(db[i0:i1], np.ones(5) / 5, 'same')))
        cut = k / 100; best = (k, k)
        print('  scission', i, 'pause', best[0] / 100, best[1] / 100)
        segs.append((deb, cut)); deb = cut
    nd = debut_voix(T[i] - 0.4, T[i] + 1) if i < len(T) else 194
    f = fin_voix(t, min(nxt, nd - 0.12))
    segs.append((deb, min(nxt, f + 0.15)))
for k, (x, y) in enumerate(segs, 1):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{x:.3f}', '-to', f'{y:.3f}', '-i', src, '-vn', '-ac', '1', '-ar', '44100',
                    '-c:a', 'libmp3lame', '-b:a', '320k', f'{out}/{k:02d}.mp3'], check=True)
    print(k, round(x, 2), round(y, 2), round(y - x, 2))
json.dump(segs, open(f'{out}/_segments.json', 'w'))
