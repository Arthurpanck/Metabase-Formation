#!/usr/bin/env python3
"""Horodatage par mot de chaque clip de voix (Whisper small) -> mots.json ; à lancer depuis la racine du dépôt."""
import json, glob, os, sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
ids = [r['id'] for r in json.load(open('projets/expressions-personnalisees/script_fr.json'))['repliques']]
out = {}
for k, i in enumerate(ids, 1):
    f = f'travail/expressions-personnalisees/clips/{k:02d}.mp3'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(a, word_timestamps=True, language='fr')
    out[i] = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
json.dump(out, open('projets/expressions-personnalisees/mots.json', 'w'), ensure_ascii=False, indent=0)
print('ok', len(out))
