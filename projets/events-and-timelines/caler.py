#!/usr/bin/env python3
"""Création sans vidéo d'origine : la VOIX donne le tempo.
1. coupe les silences de chaque clip (même filtre qu'assembler_voix.py) ;
2. horodatage des mots de chaque clip (Whisper medium) -> mots/NN.json [{mot, debut, fin}] (relatif au début du clip coupé),
   lu par scenes.js (T(i, 'mot')) ;
3. pose les répliques à la suite : t[i] = fin[i-1] + pause (PAUSE, plus longue aux changements de segment et après les
   gestes longs : PAUSE_APRES) ; écrit t / fin dans script_fr.json, storyboard.json et montage.duree.
Usage : python3 caler.py travail/events-and-timelines/clips [--sans-whisper]
"""
import json, os, subprocess, sys, wave, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
clips = sys.argv[1]
PAUSE, PAUSE_SEGMENT = 0.45, 0.9
# pause supplémentaire APRÈS la réplique n (1-based) : temps des gestes que la voix ne couvre pas
PAUSE_APRES = {5: 0.6, 35: 0.6, 1: 0.3, 3: 0.4, 4: 0.4, 12: 1.2, 13: 0.3, 15: 0.4, 16: 0.8, 17: 0.6, 18: 1.6, 19: 1.2, 20: 0.4, 22: 0.6,
               24: 0.4, 25: 1.4, 26: 0.5, 27: 1.4, 28: 1.0, 29: 0.6, 31: 0.3, 32: 0.6, 33: 0.8, 34: 0.4}
DEBUT = 0.4
sp = os.path.join(HERE, 'script_fr.json')
script = json.load(open(sp))
R = script['repliques']
tmp = os.path.join(clips, '_trim'); os.makedirs(tmp, exist_ok=True)
os.makedirs(os.path.join(HERE, 'mots'), exist_ok=True)


def duree(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))


modele = None
if '--sans-whisper' not in sys.argv:
    import numpy as np
    from faster_whisper import WhisperModel
    modele = WhisperModel('medium', device='cpu', compute_type='int8')
D = []
for i, r in enumerate(R, 1):
    src, dst = os.path.join(clips, f'{i:02d}.mp3'), os.path.join(tmp, f'{i:02d}.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af',
                    'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
                    '-ar', '44100', '-ac', '1', dst], check=True)
    D.append(duree(dst))
    fm = os.path.join(HERE, 'mots', f'{i:02d}.json')
    if modele and not (os.path.exists(fm) and os.path.getmtime(fm) > os.path.getmtime(src)):   # clip inchangé : mots déjà faits
        w16 = os.path.join(tempfile.mkdtemp(), 'a.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', dst, '-ac', '1', '-ar', '16000', w16], check=True)
        w = wave.open(w16); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        segs, _ = modele.transcribe(a, word_timestamps=True, language='fr')
        mots = [{'mot': x.word.strip(), 'debut': round(x.start, 2), 'fin': round(x.end, 2)} for s in segs for x in s.words]
        json.dump(mots, open(os.path.join(HERE, 'mots', f'{i:02d}.json'), 'w'), ensure_ascii=False)
        print(f'{i:2d} {D[-1]:5.2f}s', ' '.join(m['mot'] for m in mots)[:110])
t = DEBUT
for i, r in enumerate(R):
    if i:
        t += PAUSE + (PAUSE_SEGMENT - PAUSE if r.get('segment') != R[i - 1].get('segment') else 0) + PAUSE_APRES.get(i, 0)
    r['t'] = round(t, 2); r['fin'] = round(t + D[i], 2)
    t = r['fin']
json.dump(script, open(sp, 'w'), ensure_ascii=False, indent=1)
sbp = os.path.join(HERE, 'storyboard.json'); sb = json.load(open(sbp))
for p, r in zip(sb['phrases'], R):
    p['t'], p['fin'] = r['t'], r['fin']
sb['duree'] = round(t + 0.5, 2); json.dump(sb, open(sbp, 'w'), ensure_ascii=False, indent=1)
cp = os.path.join(HERE, 'config.json'); c = json.load(open(cp))
c['montage']['duree'] = round(t + 0.5, 2); json.dump(c, open(cp, 'w'), ensure_ascii=False, indent=1)
print('durée', round(t + 0.5, 2))
for r in R: print(f"{r['segment']} {r['t']:7.2f} {r['fin']:7.2f} {r['texte'][:70]}")
