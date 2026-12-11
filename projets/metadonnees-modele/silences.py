#!/usr/bin/env python3
"""Insère un silence dans un clip payé, juste après un mot suivi d'une virgule (aucun crédit) : laisse aux gestes de la
démonstration le temps d'un trajet lisible sans décaler la voix des gestes qu'elle annonce (RETEX metriques-refonte :
couper à une ponctuation, jamais au milieu d'un groupe de mots).
  python3 silences.py <dossier_clips>     (clips NN.mp3 ; originaux gardés dans <dossier>/orig/)
Le point de coupe = milieu du creux entre la fin du mot repère et le début du mot suivant (Whisper medium sur le clip).
"""
import json, os, re, shutil, subprocess, sys, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__))
COUPES = {'d4': (r'^client', 1.6), 'd5': (r'^affaires', 1.4), 'd6': (r'^crm', 1.4, 1)}   # id: (mot repère, s[, k-ième])
nrm = lambda s: re.sub(r"[^a-z0-9']", '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).lstrip("'d")
clips = sys.argv[1]; orig = os.path.join(clips, 'orig'); os.makedirs(orig, exist_ok=True)
ids = [r['id'] for r in json.load(open(os.path.join(ICI, 'script_fr.json')))['repliques']]
from faster_whisper import WhisperModel
import numpy as np
m = WhisperModel('medium', device='cpu', compute_type='int8')
for id_, c in COUPES.items():
    motif, sil = c[0], c[1]; k = c[2] if len(c) > 2 else 0
    n = ids.index(id_) + 1; dst = os.path.join(clips, f'{n:02d}.mp3'); src = os.path.join(orig, f'{n:02d}.mp3')
    if not os.path.exists(src): shutil.copy(dst, src)
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    W = [w for s in m.transcribe(a, language='fr', word_timestamps=True, beam_size=5)[0] for w in s.words]
    idx = [i for i, w in enumerate(W) if re.search(motif, nrm(w.word))][k]
    assert ',' in W[idx].word or idx + 1 < len(W), 'mot repère sans suite'
    t = (W[idx].end + W[idx + 1].start) / 2
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex',
                    f'[0:a]atrim=0:{t:.3f},asetpts=PTS-STARTPTS[a];[0:a]atrim={t:.3f},asetpts=PTS-STARTPTS[b];'
                    f'anullsrc=r=44100:cl=mono,atrim=0:{sil}[s];[a][s][b]concat=n=3:v=0:a=1[o]', '-map', '[o]',
                    '-ar', '44100', '-ac', '1', '-b:a', '128k', dst], check=True)
    print(f'{id_} ({n:02d}) : {sil} s de silence après « {W[idx].word.strip()} » à {t:.2f} s (avant « {W[idx + 1].word.strip()} »)')
