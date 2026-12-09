#!/usr/bin/env python3
"""Minutage de la section à partir de la voix réelle (aucune vidéo d'origine : la voix fait le tempo).

  python3 temps.py mots  <dossier_clips>     # Whisper (mots horodatés) de chaque clip NN.mp3 (rang de la réplique, comme generer_voix_api.py) -> mots.json
  python3 temps.py plan  <dossier_clips>     # début de chaque réplique, instants des animations (E) et des gestes (D) -> temps.json,
                                             # t de chaque réplique dans script_fr.json (pour assembler_voix.py)

script_fr.json > repliques[] : {id, partie: "motion"|"metabase", texte, texte_oral?, apres?: silence après la réplique (s),
                                min?: durée minimale du plan (s, gestes à caser)}
evenements.json : {"E": {nom: [id_réplique, "mot" (regex, début du mot) | null (début de la réplique) | "fin", décalage s]},
                   "D": {…même forme…}}
"""
import json, os, re, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(ICI, 'script_fr.json')
DEBUT = 0.45            # silence avant la 1ʳᵉ réplique (raccord avec le plan SQL)
PAUSE = 0.55            # respiration par défaut entre deux répliques


def duree(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                capture_output=True, text=True).stdout)


TRIM = ('silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,'
        'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse')   # comme assembler_voix.py


def rogne(clips, i):
    """clip i rogné de ses silences (début et fin, 80 ms gardés) -> _trim/NN.wav (mots et durées mesurés sur ce fichier)"""
    os.makedirs(os.path.join(clips, '_trim'), exist_ok=True)
    dst = os.path.join(clips, '_trim', f'{i:02d}.wav')
    if not os.path.exists(dst):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(clips, f'{i:02d}.mp3'), '-af', TRIM, '-ar', '44100', '-ac', '1', dst], check=True)
    return dst


def mots(clips):
    import numpy as np
    from faster_whisper import WhisperModel
    m = WhisperModel('small', compute_type='int8')
    out = {}
    for i, r in enumerate(json.load(open(SCRIPT))['repliques'], 1):
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', rogne(clips, i), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), language='fr', word_timestamps=True)
        out[r['id']] = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
        print(r['id'], ' '.join(w[0] for w in out[r['id']]))
    json.dump(out, open(os.path.join(ICI, 'mots.json'), 'w'), ensure_ascii=False, indent=0)


def plan(clips):
    sc = json.load(open(SCRIPT))
    M = json.load(open(os.path.join(ICI, 'mots.json')))
    t, debut, fin = DEBUT, {}, {}
    rep = sc['repliques']
    for i, r in enumerate(rep):
        d = duree(rogne(clips, i + 1))
        # le clip commence par un court silence : l'attaque réelle est le 1er mot (Whisper)
        debut[r['id']] = round(t, 3)
        fin[r['id']] = round(t + d, 3)
        r['t'] = round(t, 3)
        t += max(d + r.get('apres', PAUSE), r.get('min', 0))
        # changement de partie : la démo Metabase commence par un plan sans voix (mise en place visible)
    total = round(t + 0.3, 3)

    def instant(spec):
        rid, mot, dt = spec
        if mot is None:
            return debut[rid] + dt
        if mot == 'fin':
            return fin[rid] + dt
        for w in M[rid]:
            if re.search(mot, w[0], re.I):
                return debut[rid] + w[1] + dt
        raise SystemExit(f'mot introuvable : {mot!r} dans {rid} ({" ".join(w[0] for w in M[rid])})')

    ev = json.load(open(os.path.join(ICI, 'evenements.json')))
    E = {k: round(instant(v), 3) for k, v in ev['E'].items()}
    D = {k: round(instant(v), 3) for k, v in ev['D'].items()}
    demo = [r for r in rep if r['partie'] == 'metabase']
    out = {"debut": debut, "fin": fin, "duree": total, "E": E, "D": D,
           "motion_fin": D['debut'], "demo_debut": D['debut']}
    json.dump(out, open(os.path.join(ICI, 'temps.json'), 'w'), indent=1)
    json.dump(sc, open(SCRIPT, 'w'), ensure_ascii=False, indent=1)
    print(f'durée de la section {total:.2f} s ; motion 0-{D["debut"]:.2f} ; démo {D["debut"]:.2f}-{total:.2f} ({len(demo)} répliques)')


def lufs(f):
    """sonie intégrée d'un fichier (ebur128)"""
    e = subprocess.run(['ffmpeg', '-nostats', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[0-9.]+) LUFS', e)[-1])


def voix(clips):
    """piste voix de la section : clips rognés posés à leur début (temps.json), normalisée à -16 LUFS -> argv[3]"""
    tp = json.load(open(os.path.join(ICI, 'temps.json')))
    rep = json.load(open(SCRIPT))['repliques']
    entrees, filtres = [], []
    for i, r in enumerate(rep, 1):
        entrees += ['-i', rogne(clips, i)]
        # même niveau pour chaque réplique (QA : p08 à -18,2 LUFS contre -16 pour les autres) : gain vers -16 LUFS
        g = -16 - lufs(rogne(clips, i))
        filtres.append(f'[{i - 1}]volume={g:.2f}dB,adelay={int(round(tp["debut"][r["id"]] * 1000))}:all=1[a{i}]')
    f = ';'.join(filtres) + ';' + ''.join(f'[a{i}]' for i in range(1, len(rep) + 1)) + \
        f'amix=inputs={len(rep)}:normalize=0,apad,atrim=0:{tp["duree"]},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[o]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + entrees + ['-filter_complex', f, '-map', '[o]', '-ac', '1', sys.argv[3]], check=True)
    print('voix ->', sys.argv[3])


if __name__ == '__main__':
    {'mots': mots, 'plan': plan, 'voix': voix}[sys.argv[1]](sys.argv[2])
