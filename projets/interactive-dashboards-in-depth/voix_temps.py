#!/usr/bin/env python3
"""Création sans original : la VOIX donne le tempo.

Étape 1 (après génération des clips, avant l'assemblage) :
  python3 voix_temps.py plan <dossier_clips>
    durée utile de chaque clip (silences retirés comme assembler_voix.py) -> nouveau début de chaque réplique :
      début_i = max(fin_{i-1} + écart, début_{i-1} + k × créneau_storyboard_{i-1})
      écart = 0,35 s dans une partie, 0,9 s au passage d'une partie à la suivante (fondu de diapositive) ;
      k = 0,85 pour une phrase de démonstration (les gestes ont besoin de leur temps), 0 pour une phrase de diapositive.
    écrit temps.json ({id: début}), met à jour les t de script_fr.json et sous_titres_fr.json (décalés avec leur
    réplique) et montage.duree de config.json (fin de la dernière réplique + 0,5 s, consigne REFONTE §7).
Étape 2 (après assembler_voix.py) :
  python3 voix_temps.py mots <voix_fr.wav>
    Whisper medium, horodatage par mot -> mots.json [[mot, début, fin], ...] (W() de scenes.js cale les clics dessus).
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda f: json.load(open(os.path.join(HERE, f)))
def ecrire(f, d): json.dump(d, open(os.path.join(HERE, f), 'w'), ensure_ascii=False, indent=1)


def duree_utile(src):
    """durée du clip sans ses silences de début et de fin (mêmes réglages que assembler_voix.py)"""
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af',
                          'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,'
                          'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
                          '-ar', '44100', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return len(out) / (44100 * 2)


if sys.argv[1] == 'plan':
    clips = sys.argv[2]
    SB = J('storyboard.json'); ph = SB['phrases']
    sc = J('script_fr.json'); R = sc['repliques']
    assert len(R) == len(ph)
    D = [duree_utile(os.path.join(clips, f'{i + 1:02d}.mp3')) for i in range(len(ph))]
    demo = lambda p: not p['image'].startswith('diapo')
    deb = []
    for i, p in enumerate(ph):
        if i == 0: deb.append(p['t']); continue
        q = ph[i - 1]
        ecart = 0.9 if p['partie'] != q['partie'] else 0.35
        k = 0.85 if demo(q) else 0.0
        deb.append(round(max(deb[-1] + D[i - 1] + ecart, deb[-1] + k * (p['t'] - q['t'])), 2))
    fin = deb[-1] + D[-1] + 0.5
    ancien = [r['t'] for r in R]
    for r, t in zip(R, deb): r['t'] = t
    ecrire('script_fr.json', sc)
    st = J('sous_titres_fr.json')
    def decale(x):
        j = max([k for k, a in enumerate(ancien) if a <= x + 0.05] or [0]); return round(x - ancien[j] + deb[j], 2)
    st['sous_titres'] = [[decale(a), decale(b) if b < ancien[-1] + 30 else round(fin, 2), t] for a, b, t in st['sous_titres']]
    ecrire('sous_titres_fr.json', st)
    ecrire('temps.json', {str(p['id']): t for p, t in zip(ph, deb)})
    cfg = J('config.json'); cfg['montage']['duree'] = round(fin, 2); ecrire('config.json', cfg)
    for p, t, d in zip(ph, deb, D):
        print(f"{p['id']:2d} storyboard {p['t']:6.1f} -> {t:6.2f}  voix {d:4.1f} s  {'' if demo(p) else 'diapo'}")
    print('durée', round(fin, 2))

elif sys.argv[1] == 'mots':
    from faster_whisper import WhisperModel
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(sys.argv[2], language='fr', word_timestamps=True, beam_size=5)
    mots = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    ecrire('mots.json', mots)
    print(len(mots), 'mots ->', os.path.join(HERE, 'mots.json'))
