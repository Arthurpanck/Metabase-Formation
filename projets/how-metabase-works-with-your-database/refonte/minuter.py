#!/usr/bin/env python3
"""Minutage de la prise de la refonte : place les répliques N3…N12 (nouvelles) et L55-L57 (reprises de la vidéo de départ)
à la suite, avec des pauses courtes, et relève l'horodatage de chaque mot (Whisper) -> minutage.json (lu par scenes.js).

  python3 minuter.py travail/avance01/clips            # clips <id>.mp3 / <id>.wav ; un clip absent est estimé (14 car./s)
Les instants sont relatifs à la 1ʳᵉ image de la prise (coupe depuis le passage Metabase des modèles).
"""
import json, os, re, subprocess, sys
import numpy as np

H = os.path.dirname(os.path.abspath(__file__))
CLIPS = sys.argv[1] if len(sys.argv) > 1 else os.path.join(H, '../../../travail/avance01/clips')
script = {r['id']: r for r in json.load(open(os.path.join(H, 'script_refonte.json')))['repliques']}
# textes des répliques reprises telles quelles de la vidéo de départ
script.update({'L55': {'texte': "Voilà un aperçu rapide des façons dont Metabase travaille avec votre base."},
               'L56': {'texte': "La documentation de Metabase détaille chacun de ces processus."},
               'L57': {'texte': "À bientôt !"}})
# (id, pause avant) ; N8a suit une coupe vers le Studio, N9 le retour au schéma
ORDRE = [('N3', 0.55), ('N4', 0.45), ('N5', 0.45), ('N6', 0.6), ('N7', 0.45), ('N8a', 1.0), ('N8b', 0.45), ('N8c', 0.45),
         ('N9', 0.95), ('N10', 0.55), ('N11', 0.4), ('N12', 0.5), ('L55', 0.75), ('L56', 0.5), ('L57', 0.5)]
EXEC = 6.3      # durée laissée à l'exécution réelle de la transformation (clic -> « Exécuté avec succès ») avant N8c


def audio(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def bornes(a):
    """début / fin de la parole (énergie > -45 dB par trames de 10 ms)"""
    n = len(a) // 160; e = np.array([np.sqrt(np.mean(a[i * 160:(i + 1) * 160] ** 2)) + 1e-9 for i in range(n)])
    v = np.where(20 * np.log10(e) > -45)[0]
    return (v[0] * 0.01, (v[-1] + 1) * 0.01) if len(v) else (0, len(a) / 16000)


_M = None


def mots(a):
    global _M
    if _M is None:
        from faster_whisper import WhisperModel
        _M = WhisperModel('medium', device='cpu', compute_type='int8')
    s, _ = _M.transcribe(a, language='fr', word_timestamps=True)
    return [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for x in s for w in x.words]


clips, t = {}, 0.0
for cid, pause in ORDRE:
    f = next((os.path.join(CLIPS, cid + e) for e in ('.wav', '.mp3') if os.path.exists(os.path.join(CLIPS, cid + e))), None)
    if f:
        a = audio(f); d0, d1 = bornes(a)
        m = [[w, round(s - d0, 3), round(e - d0, 3)] for w, s, e in mots(a)]
        c = {'fichier': os.path.relpath(f, H), 'coupe_debut': round(d0, 3), 'duree': round(d1 - d0, 3), 'mots': m}
    else:   # estimation : 14 caractères par seconde, mots répartis au prorata de leur longueur
        txt = script[cid].get('texte_oral', script[cid]['texte']).replace('«', '').replace('»', '')
        ws = txt.split(); tot = sum(len(w) + 1 for w in ws); d = tot / 14; m, x = [], 0.0
        for w in ws: m.append([w, round(x, 3), round(x + len(w) / 14, 3)]); x += (len(w) + 1) / 14
        c = {'fichier': None, 'coupe_debut': 0, 'duree': round(d, 3), 'mots': m, 'estime': True}
    debut = t + pause
    if cid == 'N8c':
        clic = clips['N8b']['debut'] + next(w[1] for w in clips['N8b']['mots'] if re.sub(r'\W', '', w[0].lower()).startswith('maintenant'))
        debut = max(debut, clic + EXEC)
    c['debut'] = round(debut, 3)
    clips[cid] = c; t = debut + c['duree']
fin = round(t + 1.2, 3)
json.dump({'clips': clips, 'fin': fin}, open(os.path.join(H, 'minutage.json'), 'w'), ensure_ascii=False, indent=1)
print(f"{len(clips)} répliques, fin de la prise à {fin:.2f} s")
for cid, c in clips.items(): print(f"  {cid:4} {c['debut']:7.2f} → {c['debut'] + c['duree']:7.2f}{'  (estimé)' if c.get('estime') else ''}")
