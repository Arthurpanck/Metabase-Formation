#!/usr/bin/env python3
"""Transcription horodatée (mot par mot) de la voix off + découpage en répliques.
Usage : python3 transcrire.py video.mp4 sortie.json [--modele small.en|small] [--langue en]
pip install faster-whisper  (le modèle se télécharge depuis Hugging Face au 1er lancement)
Astuce : on passe un tableau numpy (et pas le chemin) à cause d'une incompatibilité PyAV récente.
"""
import json, re, subprocess, sys, wave, tempfile, os
import numpy as np
from faster_whisper import WhisperModel
v, out = sys.argv[1:3]
modele = sys.argv[sys.argv.index('--modele') + 1] if '--modele' in sys.argv else 'small.en'
langue = sys.argv[sys.argv.index('--langue') + 1] if '--langue' in sys.argv else None
wav = os.path.join(tempfile.mkdtemp(), 'a.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-vn', '-ac', '1', '-ar', '16000', wav], check=True)
w = wave.open(wav); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
segs, _ = WhisperModel(modele, device='cpu', compute_type='int8').transcribe(a, word_timestamps=True, language=langue)
segs = [{'start': s.start, 'end': s.end, 'text': s.text, 'words': [(x.start, x.end, x.word) for x in s.words]} for s in segs]
words = [x for s in segs for x in s['words']]
chunks, cur = [], []
for x in words:
    cur.append(x); txt = ''.join(y[2] for y in cur).strip()
    if re.search(r'[.,?!]$', x[2].strip()) or len(txt) > 48:
        chunks.append((cur[0][0], cur[-1][1], txt)); cur = []
if cur: chunks.append((cur[0][0], cur[-1][1], ''.join(y[2] for y in cur).strip()))
json.dump({'segments': segs, 'repliques': chunks}, open(out, 'w'), ensure_ascii=False, indent=1)
for i, (s, e, t) in enumerate(chunks): print(f'{i:2d} {s:6.2f} {e:6.2f} {t}')
