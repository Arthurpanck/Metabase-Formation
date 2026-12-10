#!/usr/bin/env python3
"""Cale toute la vidéo sur la VOIX RÉELLE (création originale : pas de vidéo d'origine).

    python3 outils_projet/temps.py <dossier_clips>     # clips 01.mp3 … 42.mp3 (un par réplique, ordre de script_fr.json)

1. Chaque clip est rogné comme le fait assembler_voix.py (silences de début/fin, -50 dB, 80 ms gardés) ; sa durée est mesurée.
2. Instants des répliques : t₁ = 0,6 s ; t(i+1) = max(fin de voix i, t(i) + durée mini des actions de la phrase i) + écart
   (0,35 s, 0,8 s au changement de scène, + PAUSE_APRES[i]). Écrit dans script_fr.json (champ t) : assembler_voix.py pose
   chaque clip à t − 0,06 s.
3. Mots horodatés : Whisper medium (fr) sur chaque clip rogné, décalé de (t − 0,06 + 0,08 ?) → temps absolus de la vidéo.
4. Écrit temps.json : {"phrases": {"<id>": {"t", "fin", "fin_voix", "mots": [{"m", "d", "f"}]}}} lu par scenes.js (W(id, motif)),
   et règle montage.duree dans config.json.
"""
import json, os, subprocess, sys, wave
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
PROJET = os.path.dirname(ICI)
sys.path.insert(0, ICI)
from phrases import PHRASES

ECART, ECART_SCENE = 0.4, 0.8
PAUSE_APRES = {2: 0.3, 4: 0.4, 5: 0.8, 8: 0.4, 11: 0.4, 13: 0.4, 15: 0.3, 16: 0.6, 18: 0.6, 22: 0.3, 25: 0.3, 28: 0.4, 29: 0.6,
               32: 0.5, 34: 1.0, 36: 0.6, 37: 0.8, 38: 0.3, 39: 0.3, 40: 0.6, 41: 0.3}   # respirations (animations lues, résultats regardés)
DECALAGE = -0.06          # assembler_voix.py : début du clip rogné = t − 0,06


def rogner(src, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af',
                    'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,'
                    'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
                    '-ar', '16000', '-ac', '1', dst], check=True)
    w = wave.open(dst)
    return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768


def main():
    clips = sys.argv[1]
    script_p = os.path.join(PROJET, 'script_fr.json')
    script = json.load(open(script_p))
    rep = script['repliques']
    assert len(rep) == len(PHRASES), (len(rep), len(PHRASES))
    from faster_whisper import WhisperModel
    modele = WhisperModel('medium', device='cpu', compute_type='int8')
    cache_p = os.path.join(clips, '_mots.json')
    cache = json.load(open(cache_p)) if os.path.exists(cache_p) else {}
    tmp = os.path.join(clips, '_trim16k'); os.makedirs(tmp, exist_ok=True)
    infos = []
    for i in range(1, len(rep) + 1):
        src = os.path.join(clips, f'{i:02d}.mp3')
        a = rogner(src, os.path.join(tmp, f'{i:02d}.wav'))
        d = len(a) / 16000
        cle = f'{i:02d}:{os.path.getsize(src)}'
        if cle not in cache:
            segs, _ = modele.transcribe(a, language='fr', word_timestamps=True)
            cache[cle] = [{'m': w.word.strip(), 'd': round(w.start, 3), 'f': round(w.end, 3)} for s in segs for w in s.words]
            json.dump(cache, open(cache_p, 'w'), ensure_ascii=False)
        infos.append((d, cache[cle]))
    t, phr = 0.6, {}
    for i, (d, mots) in enumerate(infos, 1):
        scene, _, _, _, mini = PHRASES[i - 1]
        debut = t + DECALAGE
        fin_voix = debut + d
        fin = max(fin_voix, t + mini)
        phr[str(i)] = {'t': round(t, 3), 'fin': round(fin, 3), 'fin_voix': round(fin_voix, 3), 'scene': scene,
                       'mots': [{'m': w['m'], 'd': round(debut + w['d'], 3), 'f': round(debut + w['f'], 3)} for w in mots]}
        rep[i - 1]['t'] = round(t, 3)
        if i < len(infos):
            ecart = ECART_SCENE if PHRASES[i][0] != scene else ECART
            t = fin + ecart + PAUSE_APRES.get(i, 0)
        print(f"{i:2d} {scene:10s} t {phr[str(i)]['t']:7.2f}  voix {d:5.2f}  fin {fin:7.2f}  {' '.join(w['m'] for w in mots)[:70]}")
    json.dump(script, open(script_p, 'w'), ensure_ascii=False, indent=1)
    json.dump({'_doc': __doc__.strip().split('\n')[0], 'phrases': phr}, open(os.path.join(PROJET, 'temps.json'), 'w'), ensure_ascii=False, indent=1)
    cfg_p = os.path.join(PROJET, 'config.json'); cfg = json.load(open(cfg_p))
    cfg['montage']['duree'] = round(phr[str(len(infos))]['fin'] + 2.5, 2)
    json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
    print('durée', cfg['montage']['duree'])


if __name__ == '__main__':
    main()
