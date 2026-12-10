#!/usr/bin/env python3
"""Voix d'abord : pose chaque réplique (clips ElevenLabs réels) à la suite de la précédente et écrit temps.json.
  python3 outils_projet/temps.py <dossier_clips>        (clips NN.mp3, NN = id de la réplique)
début_i = max(fin_voix_{i-1} + écart, début_{i-1} + durée mini des gestes_{i-1}) ; écart 0,45 s dans une scène,
0,9 s au changement de scène. Durée utile d'un clip = sans ses silences de début et de fin (mêmes réglages
qu'assembler_voix.py). Écrit temps.json {id: début, "_voix": {id: durée}, "_duree": fin de la dernière + 1,0},
met à jour les t de script_fr.json et montage.duree / fondu_fin de config.json. Ensuite : ecrire_script.py (les
sous-titres suivent alors la voix), assembler_voix.py, puis `temps.py mots voix_fr.wav` (Whisper -> mots.json)."""
import json, os, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(ICI)
sys.path.insert(0, ICI)
J = lambda f: json.load(open(os.path.join(P, f)))
def ecrire(f, d): json.dump(d, open(os.path.join(P, f), 'w'), ensure_ascii=False, indent=1)
def duree_utile(src):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af',
                          'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,'
                          'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
                          '-ar', '44100', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return len(out) / (44100 * 2)

if sys.argv[1] == 'mots':
    from faster_whisper import WhisperModel
    import numpy as np
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(audio, language='fr', word_timestamps=True, beam_size=5)
    mots = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    ecrire('mots.json', mots); print(len(mots), 'mots -> mots.json'); sys.exit()

from phrases import PHRASES
clips = sys.argv[1]
D = {i: duree_utile(os.path.join(clips, f'{i:02d}.mp3')) for (i, *_r) in PHRASES}
deb, prec = {}, None
for (i, scene, texte, oral, plan, mini) in PHRASES:
    if prec is None: deb[i] = 1.0
    else:
        j, sc_j, mini_j = prec
        ecart = 0.9 if scene != sc_j else 0.45
        deb[i] = round(max(deb[j] + D[j] + ecart, deb[j] + mini_j), 2)
    prec = (i, scene, mini)
der = PHRASES[-1][0]; duree = round(deb[der] + D[der] + 1.0, 2)
ecrire('temps.json', {**{str(i): t for i, t in deb.items()}, "_voix": {str(i): round(d, 2) for i, d in D.items()}, "_duree": duree})
sc = J('script_fr.json')
for r in sc['repliques']: r['t'] = deb[r['id']]
ecrire('script_fr.json', sc)
c = J('config.json'); c['montage']['duree'] = duree; c['montage']['fondu_fin'] = [duree + 1, duree + 2]; ecrire('config.json', c)
for (i, scene, *_r) in PHRASES: print(f'{i:2d} {deb[i]:7.2f}  voix {D[i]:4.1f} s  {scene}')
print('durée', duree)
