"""Whisper small (fr) mot à mot sur un extrait : extrait.py video debut fin"""
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
f, t0, t1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(t1 - t0), '-i', f, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
segs, _ = WhisperModel('small', device='cpu', compute_type='int8').transcribe(a, word_timestamps=True, language='fr')
for s in segs:
    print(' '.join(f'{t0 + w.start:.2f}-{t0 + w.end:.2f}:{w.word.strip()}' for w in s.words))
