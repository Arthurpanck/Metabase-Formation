#!/usr/bin/env python3
"""Création sans original : la VOIX donne le tempo (méthode de interactive-dashboards-in-depth).

Étape 1 (clips générés, avant l'assemblage) :
  python3 voix_temps.py plan <dossier_clips>        (clips NN.mp3 dans l'ordre de script_fr.json)
    durée utile de chaque clip (silences retirés comme assembler_voix.py) -> début de chaque réplique :
      début_i = max(fin_{i-1} + écart, début_{i-1} + geste_{i-1})
      écart = 0,5 s dans une partie, 0,9 s au changement de partie ; geste = temps minimal laissé aux gestes de la
      démonstration (storyboard « geste », 0 pour le motion design, qui suit la voix).
    écrit temps.json ({id: début}), les t de script_fr.json, storyboard_voix.json (t/fin de la voix, pour glossaire.py)
    et montage.duree de config.json (fin de la dernière réplique + 0,5 s).
Étape 2 (après assembler_voix.py) :
  python3 voix_temps.py mots <voix_fr.wav>
    Whisper medium, horodatage par mot -> mots.json [[mot, début, fin], ...] (W() de scenes.js et construire.py).
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda f: json.load(open(os.path.join(HERE, f)))
def ecrire(f, d): json.dump(d, open(os.path.join(HERE, f), 'w'), ensure_ascii=False, indent=1)


def duree_utile(src):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af',
                          'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,'
                          'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
                          '-ar', '44100', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return len(out) / (44100 * 2)


if sys.argv[1] == 'plan':
    clips = sys.argv[2]
    SB = J('storyboard.json'); ph = SB['phrases']
    sc = J('script_fr.json'); R = sc['repliques']
    assert [r['id'] for r in R] == [p['id'] for p in ph], 'script_fr.json et storyboard.json : ids dans le même ordre'
    D = [duree_utile(os.path.join(clips, f'{k + 1:02d}.mp3')) for k in range(len(ph))]
    deb = []
    for i, p in enumerate(ph):
        if i == 0: deb.append(p['t']); continue
        q = ph[i - 1]
        ecart = 1.0 if p['partie'] != q['partie'] else (0.5 if q['image'].startswith('demo') else 0.7)
        deb.append(round(max(deb[-1] + D[i - 1] + ecart + q.get('pause', 0), deb[-1] + q.get('geste', 0)), 2))
    fin = deb[-1] + D[-1] + 0.5
    for r, t in zip(R, deb): r['t'] = t
    ecrire('script_fr.json', sc)
    ecrire('temps.json', {p['id']: t for p, t in zip(ph, deb)})
    sv = json.loads(json.dumps(SB))
    for i, p in enumerate(sv['phrases']):
        p['t'] = deb[i]; p['fin'] = round(deb[i] + D[i], 2)
    ecrire('storyboard_voix.json', sv)
    cfg = J('config.json'); cfg['montage']['duree'] = round(fin, 2); ecrire('config.json', cfg)
    for p, t, d in zip(ph, deb, D):
        print(f"{p['id']:>4} storyboard {p['t']:6.1f} -> {t:6.2f}  voix {d:4.1f} s  geste {p.get('geste', 0):4.1f}")
    print('durée', round(fin, 2))

elif sys.argv[1] == 'mots':
    from faster_whisper import WhisperModel
    import numpy as np
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(audio, language='fr', word_timestamps=True, beam_size=5)
    mots = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    ecrire('mots.json', mots)
    print(len(mots), 'mots ->', os.path.join(HERE, 'mots.json'))
