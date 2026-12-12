#!/usr/bin/env python3
"""La VOIX donne le tempo (création sans original, méthode de interactive-dashboards-in-depth / models-single-source-of-truth).
  python3 voix_temps.py plan <clips>     # <clips>/propres/<id>.wav (nettoyer_clips.py) -> <clips>/NN.mp3 dans l'ordre,
      début_i = fin_{i-1} + pause_{i-1} (storyboard, temps laissé aux gestes) + 0,6 s au changement de partie ;
      écrit temps.json {id: début}, les t de script_fr.json, storyboard_voix.json (storyboard aux temps de la voix, pour
      glossaire.py) et montage.duree de config.json (fin de la dernière réplique + 0,5 s).
  python3 voix_temps.py mots <voix_fr.wav>   # Whisper medium mot à mot -> mots.json (W() de scenes.js et anim.html)
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda f: json.load(open(os.path.join(HERE, f)))
def ecrire(f, d): json.dump(d, open(os.path.join(HERE, f), 'w'), ensure_ascii=False, indent=1)
def duree(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))

def inserer(src, cuts, dst):
    import numpy as np
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(pcm, np.float32); SR = 44100; out, prec = [], 0
    for tc, sil in sorted(cuts):
        c0, c1 = int(max(0, tc - 0.3) * SR), int(min(len(a) / SR, tc + 0.3) * SR)
        e = [float(np.sqrt((a[i:i + 882] ** 2).mean())) for i in range(c0, max(c0 + 1, c1 - 882), 220)]
        i = c0 + 220 * int(np.argmin(e)) + 441 if e else int(tc * SR)
        out += [a[prec:i], np.zeros(int(sil * SR), np.float32)]; prec = i
    out.append(a[prec:])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', '-', dst], input=np.concatenate(out).tobytes(), check=True)
    return dst


if sys.argv[1] == 'plan':
    clips = sys.argv[2]
    SB = J('storyboard.json'); ph = SB['phrases']; sc = J('script_fr.json'); R = sc['repliques']
    assert [r['id'] for r in R] == [p['id'] for p in ph]
    # coupures.json {id: [[t_clip, silence], ...]} : silence inséré DANS la réplique, au creux d'énergie le plus proche de
    # t_clip (avant le mot dont le geste arrive en retard) : la suite de la phrase attend le geste, sans crédit
    CP = J('coupures.json') if os.path.exists(os.path.join(HERE, 'coupures.json')) else {}
    os.makedirs(os.path.join(clips, 'coupes'), exist_ok=True)
    D = []
    for k, p in enumerate(ph):
        w = os.path.join(clips, 'propres', f"{p['id']}.wav")
        if str(p['id']) in CP:
            w = inserer(w, CP[str(p['id'])], os.path.join(clips, 'coupes', f"{p['id']}.wav"))
        D.append(duree(w) - 0.23)   # 80 + 150 ms de marge du nettoyage
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'libmp3lame', '-q:a', '0', os.path.join(clips, f'{k + 1:02d}.mp3')], check=True)
    deb = []
    for i, p in enumerate(ph):
        if i == 0: deb.append(0.6); continue
        q = ph[i - 1]
        deb.append(round(deb[-1] + D[i - 1] + q['pause'] + (0.6 if p['partie'] != q['partie'] else 0), 2))
    fin = deb[-1] + D[-1] + 0.5
    for r, t in zip(R, deb): r['t'] = t
    ecrire('script_fr.json', sc)
    sv = json.loads(json.dumps(SB))
    for p, t, d in zip(sv['phrases'], deb, D): p['t'], p['fin'] = t, round(t + d, 2)
    ecrire('storyboard_voix.json', sv)
    ecrire('temps.json', {str(p['id']): t for p, t in zip(ph, deb)})
    cfg = J('config.json'); cfg['montage']['duree'] = round(fin, 2); ecrire('config.json', cfg)
    for p, t, d in zip(ph, deb, D): print(f"{p['id']:2d} {p['partie']:9s} {t:7.2f}  voix {d:4.1f}  {p['image']}")
    print('durée', round(fin, 2))
elif sys.argv[1] == 'mots':
    from faster_whisper import WhisperModel
    import numpy as np
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(audio, language='fr', word_timestamps=True, beam_size=5)
    mots = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    ecrire('mots.json', mots); print(len(mots), 'mots')
