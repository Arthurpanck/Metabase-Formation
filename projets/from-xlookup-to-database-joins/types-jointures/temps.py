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


def mots(clips):
    from faster_whisper import WhisperModel
    m = WhisperModel('small', compute_type='int8')
    out = {}
    for i, r in enumerate(json.load(open(SCRIPT))['repliques'], 1):
        segs, _ = m.transcribe(os.path.join(clips, f'{i:02d}.mp3'), language='fr', word_timestamps=True)
        out[r['id']] = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
        print(r['id'], ' '.join(w[0] for w in out[r['id']]))
    json.dump(out, open(os.path.join(ICI, 'mots.json'), 'w'), ensure_ascii=False, indent=0)


def plan(clips):
    sc = json.load(open(SCRIPT))
    M = json.load(open(os.path.join(ICI, 'mots.json')))
    t, debut, fin = DEBUT, {}, {}
    rep = sc['repliques']
    for i, r in enumerate(rep):
        d = duree(os.path.join(clips, f'{i + 1:02d}.mp3'))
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


if __name__ == '__main__':
    {'mots': mots, 'plan': plan}[sys.argv[1]](sys.argv[2])
