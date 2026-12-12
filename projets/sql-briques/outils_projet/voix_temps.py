#!/usr/bin/env python3
"""La VOIX donne le tempo (méthode de what-is-a-metric/refonte, adaptée).
  python3 voix_temps.py plan <clips>     # <clips>/propres/NN.wav (nettoyer_clips.py) -> <clips>/NN.mp3 dans l'ordre ;
      début_i = fin_{i-1} + pause_{i-1} (storyboard + pauses_en_plus.json) + 0,6 s au changement de partie ;
      écrit temps.json {id: début, fin_id: fin de voix}, les t de script_fr.json, storyboard_voix.json (pour glossaire.py)
      et montage.duree de config.json (fin de la dernière réplique + 1,8 s : assembler_voix.py garde une marge).
  python3 voix_temps.py mots <voix_fr.wav> <clips>   # Whisper medium mot à mot -> mots.json (W() de scenes.js et anim.html)
"""
import json, os, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(ICI, '..')
J = lambda f: json.load(open(os.path.join(P, f)))
def ecrire(f, d): json.dump(d, open(os.path.join(P, f), 'w'), ensure_ascii=False, indent=1)
def duree(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))

def inserer(src, cuts, dst):
    """silence inséré DANS la réplique, au creux d'énergie le plus proche de t_clip (repris de what-is-a-metric/refonte)"""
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
    ph = J('storyboard.json')['phrases']; sc = J('script_fr.json'); R = sc['repliques']
    plus = J('pauses_en_plus.json') if os.path.exists(os.path.join(P, 'pauses_en_plus.json')) else {}
    assert [r['id'] for r in R] == [p['id'] for p in ph]
    # coupures.json {id: [[t_clip, silence], ...]} : silence inséré à une ponctuation de la réplique (geste plus long que la phrase)
    CP = J('coupures.json') if os.path.exists(os.path.join(P, 'coupures.json')) else {}
    os.makedirs(os.path.join(clips, 'coupes'), exist_ok=True)
    D = []
    for k, p in enumerate(ph):
        w = os.path.join(clips, 'propres', f"{p['id']:02d}.wav")
        if str(p['id']) in CP:
            w = inserer(w, CP[str(p['id'])], os.path.join(clips, 'coupes', f"{p['id']:02d}.wav"))
        D.append(duree(w) - 0.23)   # 80 + 150 ms de marge du nettoyage
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'libmp3lame', '-q:a', '0', os.path.join(clips, f'{k + 1:02d}.mp3')], check=True)
    deb = []
    for i, p in enumerate(ph):
        if i == 0: deb.append(0.6); continue
        q = ph[i - 1]
        deb.append(round(deb[-1] + D[i - 1] + q['pause'] + plus.get(str(q['id']), 0) + (0.6 if p['partie'] != q['partie'] else 0), 2))
    fin = deb[-1] + D[-1] + 1.8
    for r, t in zip(R, deb): r['t'] = t
    ecrire('script_fr.json', sc)
    sv = J('storyboard.json')
    for p, t, d in zip(sv['phrases'], deb, D): p['t'], p['fin'] = t, round(t + d, 2)
    ecrire('storyboard_voix.json', sv)
    tp = {str(p['id']): t for p, t in zip(ph, deb)}
    tp.update({f"fin_{p['id']}": round(t + d, 2) for p, t, d in zip(ph, deb, D)})
    ecrire('temps.json', tp)
    cfg = J('config.json'); cfg['montage']['duree'] = round(fin, 2); ecrire('config.json', cfg)
    for p, t, d in zip(ph, deb, D): print(f"{p['id']:2d} {p['partie']:11s} {t:7.2f}  voix {d:4.1f}  {p['image']}")
    print('durée', round(fin, 2))
elif sys.argv[1] == 'mots':
    from faster_whisper import WhisperModel
    import numpy as np
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(audio, language='fr', word_timestamps=True, beam_size=5)
    mots = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    # Whisper saute parfois une fin de réplique sur le fichier long (RETEX §82) : une réplique dont moins de 70 % des mots
    # sont retrouvés est retranscrite seule (son clip, décalé de son début) et ses mots remplacent ceux de sa fenêtre
    tp = J('temps.json'); clips = sys.argv[3] if len(sys.argv) > 3 else None
    for r in J('script_fr.json')['repliques']:
        n = r['id']; a, b = tp[str(n)] - 0.3, tp[f'fin_{n}'] + 0.3
        trouves = [m for m in mots if a <= m[1] <= b]
        attendus = len((r.get('texte_oral') or r['texte']).split())
        if clips and len(trouves) < 0.7 * attendus:
            w = os.path.join(clips, 'coupes', f'{n:02d}.wav')
            w = w if os.path.exists(w) else os.path.join(clips, 'propres', f'{n:02d}.wav')
            pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', w, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
            au = np.concatenate([np.zeros(8000, np.float32), np.frombuffer(pcm, np.int16).astype(np.float32) / 32768])
            sg, _ = m.transcribe(au, language='fr', word_timestamps=True, beam_size=5)
            d0 = tp[str(n)] - 0.08 - 0.5
            nouveaux = [[x.word.strip(), round(x.start + d0, 3), round(x.end + d0, 3)] for q in sg for x in q.words]
            mots = [m_ for m_ in mots if not (a <= m_[1] <= b)] + nouveaux
            print(f'réplique {n} retranscrite seule : {len(trouves)} -> {len(nouveaux)} mots')
    mots.sort(key=lambda x: x[1])
    ecrire('mots.json', mots); print(len(mots), 'mots')
