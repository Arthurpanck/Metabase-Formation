#!/usr/bin/env python3
"""Création sans original : la VOIX donne le tempo (repris de interactive-dashboards-in-depth ; ici, les sous-titres
peuvent porter un 4e élément "haut", conservé, et le storyboard est réécrit aux temps de la voix pour glossaire.py).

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
    # les phrases ont un id STABLE (scenes.js T(id)/W(id)) ; l'ordre chronologique est celui du storyboard.
    # Clips : <dossier>/id/<id>.mp3 (générés une fois) -> copiés dans <dossier>/NN.mp3 dans l'ordre (assembler_voix.py).
    clips = sys.argv[2]
    # créneaux ESTIMÉS (ecrire_script.py) : storyboard_estime.json une fois le storyboard recalé sur la voix
    SB = J('storyboard_estime.json') if os.path.exists(os.path.join(HERE, 'storyboard_estime.json')) else J('storyboard.json')
    ph = SB['phrases']
    sc = J('script_fr.json'); R = sc['repliques']
    assert [r['id'] for r in R] == [p['id'] for p in ph], 'script_fr.json et storyboard.json : ids dans le même ordre'
    import shutil
    for k, p in enumerate(ph):
        shutil.copy(os.path.join(clips, 'id', f"{p['id']}.mp3"), os.path.join(clips, f'{k + 1:02d}.mp3'))
    D = [duree_utile(os.path.join(clips, f'{k + 1:02d}.mp3')) for k in range(len(ph))]
    demo = lambda p: not p['image'].startswith('diapo')
    deb = []
    for i, p in enumerate(ph):
        if i == 0: deb.append(p['t']); continue
        q = ph[i - 1]
        ecart = 1.0 if p['partie'] != q['partie'] else 0.5
        k = 0.85 if demo(q) else 0.0
        deb.append(round(max(deb[-1] + D[i - 1] + ecart, deb[-1] + k * (q['fin'] - q['t'] + 0.3)), 2))
    fin = deb[-1] + D[-1] + 0.5
    for r, t in zip(R, deb): r['t'] = t
    ecrire('script_fr.json', sc)
    # sous-titres : source au temps du storyboard (_temps = storyboard) ; chaque bloc est rattaché à la phrase dont le
    # créneau [t, fin] le contient, puis ramené proportionnellement sur [début voix, début voix + durée du clip]
    st = J('sous_titres_fr.json')
    if st.get('_temps') == 'storyboard':
        json.dump(st, open(os.path.join(HERE, 'sous_titres_storyboard.json'), 'w'), ensure_ascii=False, indent=1)
    else:
        st = J('sous_titres_storyboard.json')
    out = []
    for a, b, txt, *o in st['sous_titres']:
        i = max(k for k, p in enumerate(ph) if p['t'] <= a + 0.05)
        p = ph[i]; s0, s1 = p['t'], max(p['fin'], b)
        f = lambda x: round(deb[i] + (x - s0) / (s1 - s0) * D[i], 2)
        out.append([f(a), f(b), txt] + o)
    st2 = {k: v for k, v in st.items() if k != 'sous_titres'}
    st2['_temps'] = 'voix'; st2['sous_titres'] = out
    ecrire('sous_titres_fr.json', st2)
    ecrire('temps.json', {str(p['id']): t for p, t in zip(ph, deb)})
    # storyboard recalé sur la voix (RETEX §90 : sinon glossaire.py compare les termes à la mauvaise réplique) ;
    # « fin » = fin de la parole ou début de la suivante ; l'original estimé est gardé dans storyboard_estime.json
    if not os.path.exists(os.path.join(HERE, 'storyboard_estime.json')): ecrire('storyboard_estime.json', SB)
    SB2 = J('storyboard_estime.json')
    for i, p in enumerate(SB2['phrases']):
        p['t'] = deb[i]; p['fin'] = round(deb[i + 1] - 0.05 if i + 1 < len(deb) else deb[i] + D[i] + 0.3, 2)
    SB2['_doc'] = 'temps de la VOIX (voix_temps.py plan) ; estimation d\'origine : storyboard_estime.json'
    ecrire('storyboard.json', SB2)
    cfg = J('config.json'); cfg['montage']['duree'] = round(fin, 2)
    # zooms définis par phrases (ecrire_script.py -> montage.zooms_phrases) : recalculés aux temps de la voix
    PT = {p['id']: (t, d) for p, t, d in zip(ph, deb, D)}
    zz = []
    for a, da, b, db, cx, cy, fz in cfg['montage'].get('zooms_phrases', []):
        t0 = PT[a][0] + da; t1 = PT[b][0] + PT[b][1] + 0.3 if db == 'fin' else PT[b][0] + db
        zz.append([round(t0, 2), round(t0 + 0.6, 2), round(t1 - 0.6, 2), round(t1, 2), cx, cy, fz])
    if zz: cfg['montage']['zooms'] = zz
    ecrire('config.json', cfg)
    for p, t, d in zip(ph, deb, D):
        print(f"{p['id']:2d} storyboard {p['t']:6.1f} -> {t:6.2f}  voix {d:4.1f} s  {'' if demo(p) else 'diapo'}")
    print('durée', round(fin, 2))

elif sys.argv[1] == 'mots':
    from faster_whisper import WhisperModel
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    import numpy as np   # tableau numpy plutôt que le chemin : incompatibilité PyAV récente (cf. transcrire.py)
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(audio, language='fr', word_timestamps=True, beam_size=5)
    mots = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    ecrire('mots.json', mots)
    print(len(mots), 'mots ->', os.path.join(HERE, 'mots.json'))
