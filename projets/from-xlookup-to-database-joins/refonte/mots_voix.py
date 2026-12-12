#!/usr/bin/env python3
"""Bornes de parole et mots horodatés de chaque clip de voix (travail/jr/voix/<id>.mp3) -> mots_voix.json
{id: {"debut": s, "fin": s, "duree_clip": s, "mots": [[mot, début, fin], ...]}} ; instants relatifs au DÉBUT DE PAROLE.
Bornes : fenêtres de 10 ms au-dessus de -40 dBFS, bruits isolés < 40 ms ignorés. Whisper medium, 1 s de silence devant.
  python3 mots_voix.py [dossier] [id ...]     (complète le fichier existant)"""
import json, os, subprocess, sys, numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.join(ICI, '../../..')
dos = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAC, 'travail/jr/voix')
seuls = sys.argv[2:]
sortie = os.path.join(ICI, 'mots_voix.json')
res = json.load(open(sortie)) if os.path.exists(sortie) else {}
from faster_whisper import WhisperModel
m = WhisperModel('medium', device='cpu', compute_type='int8')
for f in sorted(os.listdir(dos)):
    i = f[:-4]
    if not f.endswith('.mp3') or (seuls and i not in seuls) or (not seuls and i in res): continue
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(dos, f), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                                     capture_output=True).stdout, np.int16).astype(np.float32) / 32768
    r = 20 * np.log10(np.sqrt(np.convolve(a ** 2, np.ones(160) / 160, 'valid'))[::160] + 1e-9)
    on = r > -40
    # ignorer les îlots < 4 fenêtres
    idx = np.where(on)[0]; groupes = np.split(idx, np.where(np.diff(idx) > 1)[0] + 1)
    groupes = [g for g in groupes if len(g) >= 4]
    d0, d1 = groupes[0][0] * 0.01, (groupes[-1][-1] + 1) * 0.01
    pad = np.concatenate([np.zeros(16000, np.float32), a])
    segs, _ = m.transcribe(pad, language='fr', word_timestamps=True)
    mots = [[w.word.strip(), round(w.start - 1 - d0, 3), round(w.end - 1 - d0, 3)] for s in segs for w in s.words]
    res[i] = {"debut": round(d0, 3), "fin": round(d1, 3), "duree_clip": round(len(a) / 16000, 3), "mots": mots}
    print(i, round(d0, 2), round(d1, 2), ' '.join(w for w, _, _ in mots))
json.dump(res, open(sortie, 'w'), ensure_ascii=False, indent=0)
