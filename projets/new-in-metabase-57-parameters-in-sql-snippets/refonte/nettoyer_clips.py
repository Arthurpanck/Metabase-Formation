#!/usr/bin/env python3
# Repris tel quel de projets/what-is-a-metric/refonte/ (branche claude/metriques-refonte).
"""Clips propres : python3 nettoyer_clips.py <dossier>/id <dossier>/propres
 - fin de parole par fenêtres de 10 ms (> -45 dB), en ignorant les bruits isolés < 40 ms : le claquement des derniers
   échantillons des fichiers ElevenLabs (RETEX §94) est retiré ; coupe 150 ms après la dernière parole, 80 ms avant la première ;
 - fondus de 15 ms ; même sonie intégrée pour tous les clips (-18 LUFS : clips repris de l'ancienne voix et nouveaux) ;
 - sortie <id>.wav (44,1 kHz mono)."""
import json, os, re, subprocess, sys, numpy as np
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
SR = 44100
def lire(f):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).copy()
def lufs(x):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
                       input=x.tobytes(), capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', p)[-1])
for f in sorted(os.listdir(src)):
    m = re.match(r'(\d+)\.(mp3|wav)$', f)
    if not m: continue
    a = lire(os.path.join(src, f)); n = len(a) // 441
    db = 20 * np.log10(np.sqrt((a[:n * 441].reshape(n, 441) ** 2).mean(1)) + 1e-9)
    on = db > -45; runs, s = [], None
    for i, v in enumerate(list(on) + [False]):
        if v and s is None: s = i
        if not v and s is not None: runs.append((s, i)); s = None
    runs = [r for r in runs if r[1] - r[0] >= 4]
    a0, a1 = max(0, runs[0][0] - 8), min(n, runs[-1][1] + 15)
    c = a[a0 * 441:a1 * 441]
    k = int(.015 * SR); r = np.linspace(0, 1, k); c[:k] *= r; c[-k:] *= r[::-1]
    g = 10 ** ((-18 - lufs(c)) / 20); c = np.clip(c * g, -0.99, 0.99).astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', os.path.join(dst, m.group(1) + '.wav')],
                   input=c.tobytes(), check=True)
    print(m.group(1), f'{len(a)/SR:.2f} -> {len(c)/SR:.2f} s, gain {20*np.log10(g):+.1f} dB')
