#!/usr/bin/env python3
"""Pose chaque réplique française à l'instant de la phrase d'origine et mixe la piste voix.
- coupe les silences de début/fin de chaque clip
- si une réplique déborde sur la suivante : accélération (atempo) plafonnée (défaut 1.12, inaudible),
  puis décalage minimal de la suivante (affiché comme « drift »)
- normalisation -16 LUFS (standard web)
Usage : python3 assembler_voix.py projets/X/script_fr.json dossier_clips/ voix_fr.wav [--duree 119.9] [--tempo-max 1.12]
  --duree : par défaut montage.duree du config.json voisin du script (sinon 119,9 s, la vidéo de référence)
Les clips doivent s'appeler 01.mp3, 02.mp3… dans l'ordre des répliques.
Coupes (montage.coupes du config.json voisin, voir outils/montage/coupes.py) : les t du script sont des instants d'ORIGINE,
convertis en instants de la vidéo finale ; la piste sort sur la timeline finale (durée = duree - coupes).
"""
import json, subprocess, sys, os
script, clips_dir, out = sys.argv[1:4]
arg = lambda k, d: float(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
_cfg = os.path.join(os.path.dirname(os.path.abspath(script)), 'config.json')
_duree = json.load(open(_cfg)).get('montage', {}).get('duree', 119.9) if os.path.exists(_cfg) else 119.9
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'montage'))
from coupes import lire_projet, vers_final
COUPES = lire_projet(os.path.dirname(os.path.abspath(script)))
END, TMAX = arg('--duree', vers_final(_duree, COUPES)), arg('--tempo-max', 1.12)   # 119,9 en dur coupait les vidéos plus longues (024)
T = [vers_final(r['t'], COUPES) for r in json.load(open(script))['repliques']]   # instants de la vidéo finale
if COUPES: print('coupes', COUPES, '-> instants convertis sur la timeline finale, durée', END)
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
tmp = os.path.join(clips_dir, '_trim'); os.makedirs(tmp, exist_ok=True)
clips = []
for i in range(len(T)):
    src = os.path.join(clips_dir, f'{i + 1:02d}.mp3'); dst = os.path.join(tmp, f'{i + 1:02d}.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af',
        'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
        '-ar', '44100', '-ac', '1', dst], check=True)
    clips.append(dst)
sched, prev_end = [], -1
for i, f in enumerate(clips):
    d = dur(f)
    start = max(T[i] - 0.06, prev_end + 0.15) if i else max(T[0], 0.1)  # -0.06 : compense les 80 ms de silence conservés
    nxt = T[i + 1] if i + 1 < len(T) else END - 1.5
    avail = nxt - start - 0.12
    tempo = min(TMAX, d / max(avail, 0.1)) if d > avail else 1.0
    sched.append((f, start, tempo)); prev_end = start + d / tempo
    print(f'{i + 1:2d} cible {T[i]:6.2f} début {start:6.2f} durée {d:5.2f} tempo {tempo:4.2f} fin {prev_end:6.2f} (suivante {nxt:6.2f}) drift {start - T[i]:+.2f}')
inputs, filt = [], []
for k, (f, start, tempo) in enumerate(sched):
    inputs += ['-i', f]
    filt.append(f'[{k}:a]' + (f'atempo={tempo:.4f},' if tempo > 1.001 else '') + f'adelay={int(start * 1000)}|{int(start * 1000)}[a{k}]')
filt.append(''.join(f'[a{k}]' for k in range(len(sched))) + f'amix=inputs={len(sched)}:normalize=0,apad=whole_dur={END},atrim=0:{END},loudnorm=I=-16:TP=-1.5:LRA=11[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', out], check=True)
print('ok ->', out)
