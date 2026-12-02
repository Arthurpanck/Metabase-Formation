"""Pour planifier.py --clips : coupe les silences comme assembler_voix.py, puis mots Whisper de chaque clip coupé."""
import json, os, subprocess, sys, numpy as np
from faster_whisper import WhisperModel
d, out_m, out_d = sys.argv[1:4]
m = WhisperModel('medium', device='cpu', compute_type='int8')
M, D = {}, {}
for f in sorted(x for x in os.listdir(d) if x.endswith('.mp3')):
    k = f[:2]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(d, f), '-af',
        'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
        '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    s, _ = m.transcribe(a, language='fr', word_timestamps=True)
    M[k] = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for x in s for w in x.words]
    D[k] = [0.08, round(len(a) / 16000, 3)]
    print(k, D[k][1], ' '.join(w[2] for w in M[k]))
json.dump(M, open(out_m, 'w'), ensure_ascii=False, indent=0); json.dump(D, open(out_d, 'w'), indent=0)
