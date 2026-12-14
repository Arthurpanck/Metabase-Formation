#!/usr/bin/env python3
"""La voix donne le tempo : temps.json = début de chaque réplique, en temps LOCAL de sa partie (motion, demo, renvoi),
d'après la durée des clips propres (travail/extraits/propres/NN.wav, NN = rang dans script_fr.json) et la pause de
storyboard.json ; puis voix de chaque partie (travail/extraits/voix_<partie>.wav) et, pour la démo, mots.json (Whisper).
Usage : python3 voix_temps.py [--mots]"""
import json, os, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
W = os.path.join(RAC, 'travail/extraits')
SB = json.load(open(os.path.join(ICI, 'storyboard.json')))['phrases']
SC = json.load(open(os.path.join(ICI, 'script_fr.json')))['repliques']
rang = {r['id']: i + 1 for i, r in enumerate(SC)}
DEPART = {'motion': 0.6, 'demo': 0.8, 'renvoi': 0.5, 'reprise2': 0.05}
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
temps, durees, parties = {}, {}, {}
for p in SB:
    if p['partie'] == 'reprise': continue
    k = p['partie']; t = parties.get(k, DEPART[k])
    f = os.path.join(W, 'propres', f"{rang[p['id']]:02d}.wav"); d = dur(f)
    temps[p['id']] = round(t, 3); durees[p['id']] = {'clip': f, 'duree': round(d, 3), 'partie': k}
    parties[k] = t + d + p['pause']
fins = {k: round(v, 3) for k, v in parties.items()}
json.dump({**temps, '_durees_parties': fins}, open(os.path.join(ICI, 'temps.json'), 'w'), indent=1)
print('durées des parties :', fins)
# voix par partie
SR = 44100
import numpy as np
for k, L in fins.items():
    out = np.zeros(int((L + 0.5) * SR), np.float32)
    for id_, e in durees.items():
        if e['partie'] != k: continue
        a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', e['clip'], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
        i = int(temps[id_] * SR); out[i:i + len(a)] += a[:len(out) - i]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', os.path.join(W, f'voix_{k}.wav')], input=out.tobytes(), check=True)
if '--mots' in sys.argv:
    from faster_whisper import WhisperModel
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    mots = {}
    for k in fins:
        a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(W, f'voix_{k}.wav'), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
        segs, _ = m.transcribe(a, language='fr', word_timestamps=True)
        mots[k] = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    json.dump(mots['demo'], open(os.path.join(ICI, 'mots.json'), 'w'), ensure_ascii=False)
    json.dump(mots, open(os.path.join(ICI, 'mots_parties.json'), 'w'), ensure_ascii=False)
    print('mots :', {k: len(v) for k, v in mots.items()})
