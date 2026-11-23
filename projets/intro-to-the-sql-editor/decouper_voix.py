#!/usr/bin/env python3
"""Après QA, sans crédit ElevenLabs : la réplique 13 (« J'enregistre : … dans « Ventes », puis « Sauvegarder ». ») disait
« puis Sauvegarder » 1,6 s avant le clic. Le clip déjà payé est coupé dans son silence après « Ventes, » (4,82-5,19 s du
clip, silencedetect -40 dB) et sa fin devient une réplique à part, posée à l'instant du clic (script_fr.json, t = 50,9).
Construit travail/<slug>/clips_v2/ (01..15.mp3) à partir de travail/<slug>/clips/ (01..14.mp3, tels que générés).
Usage : python3 decouper_voix.py   puis   assembler_voix.py script_fr.json travail/<slug>/clips_v2 voix_fr.wav
"""
import os, shutil, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '../../travail/intro-to-the-sql-editor/clips')
DST = os.path.join(HERE, '../../travail/intro-to-the-sql-editor/clips_v2')
COUPE = 4.95   # dans le silence 4,82-5,19 après « Ventes, »
os.makedirs(DST, exist_ok=True)
for i in range(1, 13):
    shutil.copy(os.path.join(SRC, f'{i:02d}.mp3'), os.path.join(DST, f'{i:02d}.mp3'))
c = os.path.join(SRC, '13.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', c, '-t', str(COUPE), '-c:a', 'libmp3lame', '-q:a', '2', os.path.join(DST, '13.mp3')], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(COUPE), '-i', c, '-c:a', 'libmp3lame', '-q:a', '2', os.path.join(DST, '14.mp3')], check=True)
shutil.copy(os.path.join(SRC, '14.mp3'), os.path.join(DST, '15.mp3'))
print('clips_v2 ->', DST)
