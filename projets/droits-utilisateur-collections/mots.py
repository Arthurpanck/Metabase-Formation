#!/usr/bin/env python3
"""Horodatage mot à mot de la voix finale (faster-whisper medium) -> mots.json [[mot, début, fin], ...] (W() de scenes.js).
  python3 mots.py <voix_fr.wav> <mots.json> <transcription.txt>
Whisper rattache un silence inséré par pauses.py au mot SUIVANT, qui commence alors trop tôt : un mot qui commence dans
un de ces silences (positions lues dans pauses.PAUSES et temps.json) est recalé à la fin du silence.
"""
import json, subprocess, sys
from faster_whisper import WhisperModel
import numpy as np
m = WhisperModel('medium', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, _ = m.transcribe(audio, language='fr', word_timestamps=True, beam_size=5)
segs = list(segs)
mots = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pauses import PAUSES
L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temps.json')))['lignes']
silences, = [[]]
for k, cs in PAUSES.items():
    dec = 0
    for c, d in cs:
        silences.append((L[k][0] + c + dec, L[k][0] + c + dec + d)); dec += d
for m in mots:
    for a, b in silences:
        if a - 0.2 <= m[1] < b: print('recalé', m[0], m[1], '->', round(b + 0.02, 3)); m[1] = round(b + 0.02, 3)
json.dump(mots, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
open(sys.argv[3], 'w').write('\n'.join(f'{s.start:7.2f} {s.text}' for s in segs))
print(len(mots), 'mots ; terminé')
