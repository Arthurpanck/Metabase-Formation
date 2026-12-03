#!/usr/bin/env python3
"""Horodatage par mot de la voix, réplique par réplique, pour accrocher les gestes de scenes.js (W(id, 'mot')) et les
cartes de montage.py aux mots réellement prononcés.

Transcrit chaque clip découpé par assembler_voix.py (clips/_trim/NN.wav, silences de bord retirés) avec Whisper
`medium` (fr) et place ses mots sur la piste : début du clip dans voix_fr.wav = t de la réplique - 0,06 s
(assembler_voix.py, plan.py --voix garantit qu'aucune réplique ne chevauche la suivante, tempo 1).
Sortie : travail/customize-your-charts/mots.json  {id: [{"w": mot, "s": début, "e": fin}, …]}
Usage : python3 mots.py
"""
import json, os, wave
import numpy as np
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__))
TRAV = os.path.join(HERE, '../../travail/customize-your-charts')
sb = json.load(open(os.path.join(HERE, 'storyboard.json')))
modele = WhisperModel('medium', device='cpu', compute_type='int8')
out = {}
for p in sb['phrases']:
    f = os.path.join(TRAV, 'clips', '_trim', f"{p['n']:02d}.wav")
    w = wave.open(f); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    if w.getframerate() != 16000:
        x = np.arange(0, len(a), w.getframerate() / 16000); a = np.interp(x, np.arange(len(a)), a).astype(np.float32)
    segs, _ = modele.transcribe(a, word_timestamps=True, language='fr')
    base = p['t'] - 0.06
    out[p['id']] = [{'w': x.word.strip(), 's': round(base + x.start, 2), 'e': round(base + x.end, 2)} for s in segs for x in s.words]
    print(p['n'], p['id'], ' '.join(m['w'] for m in out[p['id']]))
json.dump(out, open(os.path.join(TRAV, 'mots.json'), 'w'), ensure_ascii=False, indent=0)
