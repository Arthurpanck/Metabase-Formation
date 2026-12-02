#!/usr/bin/env python3
"""Contrôle d'une vidéo livrée : format, sonie, dernière parole (enveloppe, seuil −40 dB sous la parole) et fin.
Usage : controle.py video.mp4"""
import sys, subprocess, json, re, numpy as np
f = sys.argv[1]
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], capture_output=True, text=True).stdout)
v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]; a = [s for s in pr['streams'] if s['codec_type'] == 'audio'][0]
dur = float(pr['format']['duration'])
print(f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']} {v['pix_fmt']} | {a['codec_name']} {a['sample_rate']} Hz | {dur:.2f} s")
e = subprocess.run(['ffmpeg', '-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('LUFS intégré', re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
h = 160; env = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) + 1e-9 for i in range(0, len(x) - h, h)])
db = 20 * np.log10(env); ref = np.percentile(db[db > -60], 90) if (db > -60).any() else -20
act = np.where(db > ref - 40)[0]
fin = (act[-1] + 1) * h / 16000 if len(act) else 0
print(f'dernière parole {fin:.2f} s, fin du fichier {dur:.2f} s : écart {dur - fin:.2f} s')
# blancs de plus de 6 s (hors 2,5 s de miniature)
sil = db < ref - 40; t = 0; i = 0; n = len(sil); out = []
while i < n:
    if sil[i]:
        j = i
        while j < n and sil[j]: j += 1
        if (j - i) * h / 16000 > 6: out.append((i * h / 16000, j * h / 16000))
        i = j
    else: i += 1
print('blancs > 6 s :', ', '.join(f'{a:.1f}-{b:.1f}' for a, b in out) or 'aucun')
