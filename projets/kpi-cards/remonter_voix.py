#!/usr/bin/env python3
"""Piste voix de la v2 (gestes calmes) à partir de la voix de la v1, sans regénérer : chaque réplique de script_fr.json
porte `source_v1` = [début, fin] (s) dans la piste voix de la vidéo v1 (fragments coupés dans les silences < -40 dB,
marges -0,06 / +0,08 s) et `t` = instant v2 ; les répliques `nouvelle` viennent de clips/NN.mp3 (NN = rang dans le script).
Usage : python3 projets/kpi-cards/remonter_voix.py VIDEO_V1.mp4 travail/kpi-cards/clips_v2 travail/kpi-cards/voix_fr.wav
Niveau : chaque nouveau clip est amené au niveau de parole des fragments (moyenne des 10 % de fenêtres de 20 ms les plus
fortes), puis toute la piste passe à -16 LUFS (loudnorm), comme assembler_voix.py. Fondu de 12 ms à chaque bord.
"""
import json, os, subprocess, sys, tempfile, wave
import numpy as np
v1, clips, out = sys.argv[1:4]
ICI = os.path.dirname(os.path.abspath(__file__))
SR = 48000
rep = json.load(open(os.path.join(ICI, 'script_fr.json')))['repliques']
duree = json.load(open(os.path.join(ICI, 'config.json')))['montage']['duree']


def lire(f, debut=None, fin=None):
    tmp = tempfile.mktemp(suffix='.wav')
    cmd = ['ffmpeg', '-v', 'error', '-y'] + (['-ss', f'{debut:.3f}', '-to', f'{fin:.3f}'] if debut is not None else []) + \
          ['-i', f, '-vn', '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', tmp]
    subprocess.run(cmd, check=True)
    w = wave.open(tmp); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    os.remove(tmp); return a


def niveau(a):
    n = SR // 50; r = np.sqrt(np.mean(a[:len(a) // n * n].reshape(-1, n) ** 2, axis=1))
    return float(np.mean(np.sort(r)[-max(1, len(r) // 10):]))


def fondu(a, ms=12):
    k = min(len(a) // 2, SR * ms // 1000); r = np.linspace(0, 1, k, dtype=np.float32)
    a = a.copy(); a[:k] *= r; a[-k:] *= r[::-1]; return a


piste = np.zeros(int(duree * SR), dtype=np.float32)
frags, ref, fin_prec = [], [], -1
for i, r in enumerate(rep, 1):
    if 'source_v1' in r:
        a = lire(v1, *r['source_v1']); ref.append(niveau(a))
    else:
        a = lire(os.path.join(clips, f'{i:02d}.mp3'))
        nz = np.nonzero(np.abs(a) > 10 ** (-45 / 20))[0]          # silences de bord du clip ElevenLabs retirés
        a = a[max(0, nz[0] - SR // 50): nz[-1] + SR // 20]
    frags.append((r, a))
cible = float(np.median(ref))
for r, a in frags:
    if 'source_v1' not in r:
        a = a * (cible / niveau(a))
    s = int(r['t'] * SR); a = fondu(a)
    if r['t'] < fin_prec - 0.01:
        print(f"  CHEVAUCHEMENT {r['t']:.2f} < fin précédente {fin_prec:.2f}")
    fin_prec = r['t'] + len(a) / SR
    piste[s:s + len(a)] += a[:len(piste) - s]
    print(f"{r['t']:7.2f} → {fin_prec:7.2f}  {'NOUVELLE ' if 'source_v1' not in r else ''}{r['texte']}")
brut = tempfile.mktemp(suffix='.wav')
w = wave.open(brut, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(piste, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', brut, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(SR),
                '-c:a', 'pcm_s16le', out], check=True)
os.remove(brut)
print('ok ->', out, f'(dernier mot à {fin_prec:.2f} s, durée {duree} s)')
