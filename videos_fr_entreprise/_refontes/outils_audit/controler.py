#!/usr/bin/env python3
"""Contrôles finaux d'une vidéo livrée (audit A2) : format, LUFS, silences > 4 s, fin (dernière parole -> dernière image),
transcription Whisper (mots horodatés) et recherche des mentions interdites.
Usage : python3 controler.py video.mp4 sortie.json [--modele small]"""
import json, re, subprocess, sys, wave, tempfile, os
import numpy as np

v, out = sys.argv[1], sys.argv[2]
modele = sys.argv[sys.argv.index('--modele') + 1] if '--modele' in sys.argv else 'small'
r = {}
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels,duration',
                                '-of', 'json', v], capture_output=True, text=True).stdout)
r['flux'] = pr['streams']
e = subprocess.run(['ffmpeg', '-nostats', '-i', v, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
r['lufs'] = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
s = subprocess.run(['ffmpeg', '-nostats', '-i', v, '-af', 'silencedetect=n=-45dB:d=4', '-f', 'null', '-'], capture_output=True, text=True).stderr
r['silences_4s'] = [[float(a), float(b)] for a, b in zip(re.findall(r'silence_start: ([\d.]+)', s), re.findall(r'silence_end: ([\d.]+)', s))]
wav = os.path.join(tempfile.mkdtemp(), 'a.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-vn', '-ac', '1', '-ar', '16000', wav], check=True)
w = wave.open(wav); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
n = len(a) // 160; en = 20 * np.log10(np.sqrt((a[:n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-9)
fort = np.where(en > -40)[0]
duree = float(r['flux'][0]['duration'])
r['derniere_parole'] = round((fort[-1] + 1) / 100, 2) if len(fort) else None
r['fin_apres_parole'] = round(duree - r['derniere_parole'], 2)
from faster_whisper import WhisperModel
segs, _ = WhisperModel(modele, device='cpu', compute_type='int8').transcribe(a, word_timestamps=True, language='fr')
segs = [{'start': x.start, 'end': x.end, 'text': x.text, 'words': [(y.start, y.end, y.word) for y in x.words]} for x in segs]
r['transcription'] = segs
texte = ' '.join(x['text'] for x in segs).lower()
INTERDITS = ['nouveau dans', 'nouveauté', 'nouvelle version', 'version', 'youtube', 'abonnez', 'like', 'http', 'www', '.com',
             'cloud', 'merci d\'avoir regardé', 'merci de votre attention', 'administrat', 'admin', 'localisation', 'lien public',
             'enterprise', 'pro ', 'chaîne']
r['mentions'] = {m: [round(x['start'], 1) for x in segs if m in x['text'].lower()] for m in INTERDITS if m in texte}
json.dump(r, open(out, 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: r[k] for k in r if k != 'transcription'}, ensure_ascii=False, indent=1))
for x in segs: print(f"{x['start']:7.2f} {x['end']:7.2f} {x['text']}")
