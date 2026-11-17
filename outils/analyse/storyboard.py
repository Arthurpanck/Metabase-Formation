#!/usr/bin/env python3
"""Brouillon AUTOMATIQUE de storyboard (aucune validation humaine) à partir de la vidéo d'origine.

Entrées : la vidéo, la transcription Whisper (transcrire.py : {"segments": [...]} ou liste brute de segments
avec "words"), la sortie de detecter_zooms.py.
Sortie : storyboard.json
  phrases[]           {t, fin, texte_en}          — voix off (instants de référence)
  zooms[]             [a, b, c, d, facteur]       — copiés de detecter_zooms (+ centres_fenetre)
  fondus[]            [debut, fin]
  changements_ecran[] t                           — coupes / changements d'écran (différence d'images)
  actions[]           {t, type, cible, ecran, phrase?} — À COMPLÉTER PAR L'AGENT en lisant les planches
                                                    (vision) ; t = instant où le curseur ARRIVE sur la cible.

Usage : python3 storyboard.py video.mp4 transcription.json zooms.json storyboard.json [--seuil 6]
"""
import json, subprocess, sys
import numpy as np

a = sys.argv[1:]
if len(a) < 4:
    sys.exit(__doc__)
VIDEO, TRANS, ZOOMS, OUT = a[:4]
SEUIL = float(a[a.index('--seuil') + 1]) if '--seuil' in a else 6.0
FPS, W = 5.0, 192

# --- phrases (tolérant : liste brute de segments ou {"segments": [...]})
tr = json.load(open(TRANS))
segs = tr['segments'] if isinstance(tr, dict) else tr
words = [w for s in segs for w in s.get('words', [])]
phrases, cur = [], []
for w in words:                      # une phrase = jusqu'à . ? ! (les segments Whisper coupent parfois au milieu)
    cur.append(w)
    if w[2].strip()[-1:] in '.?!':
        phrases.append({'t': round(cur[0][0], 2), 'fin': round(cur[-1][1], 2), 'texte_en': ''.join(x[2] for x in cur).strip()})
        cur = []
if cur:
    phrases.append({'t': round(cur[0][0], 2), 'fin': round(cur[-1][1], 2), 'texte_en': ''.join(x[2] for x in cur).strip()})
if not words:                        # transcription sans horodatage par mot
    phrases = [{'t': round(s['start'], 2), 'fin': round(s['end'], 2), 'texte_en': s['text'].strip()} for s in segs]

# --- zooms
zj = json.load(open(ZOOMS))
zooms = zj.get('zooms', [])

# --- changements d'écran : différence moyenne entre images successives (fenêtre seulement)
o = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                             'stream=width,height:format=duration', '-of', 'json', VIDEO])
info = json.loads(o)
VW, VH = info['streams'][0]['width'], info['streams'][0]['height']
duree = float(info['format']['duration'])
H = int(round(W * VH / VW / 2) * 2)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VIDEO, '-vf', f'fps={FPS},scale={W}:{H}', '-f', 'rawvideo',
                      '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
g = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
g[:, int(H * 0.70):, int(W * 0.82):] = 0         # face cam
g = g[:, :int(H * 0.88)]                          # sous-titres incrustés
d = np.abs(np.diff(g, axis=0)).mean(axis=(1, 2))
t_d = (np.arange(len(d)) + 1) / FPS


def en_transition(t):
    for z in zooms:
        if z[0] - 0.2 <= t <= z[1] + 0.2 or z[2] - 0.2 <= t <= z[3] + 0.2:
            return True
    for f in zj.get('fondus', []):
        if f[0] - 0.3 <= t <= f[1]:
            return True
    return False


coupes = []
for i in np.where(d > SEUIL)[0]:
    t = round(float(t_d[i]), 2)
    if en_transition(t):
        continue
    if coupes and t - coupes[-1] < 0.6:          # même changement sur plusieurs images
        continue
    coupes.append(t)

sb = {
    'source': VIDEO, 'duree': round(duree, 2),
    'phrases': phrases,
    'zooms': zooms, 'centres_fenetre': zj.get('centres_fenetre'), 'fondus': zj.get('fondus', []),
    'fenetre_ref': zj.get('fenetre_ref'),
    'changements_ecran': coupes,
    'actions': [],
    '_doc': ("actions[] = {t, type: clic|survol|saisie|glisser|attente, cible: description de l'élément, "
             "ecran: écran courant, phrase: indice de la phrase dite} à compléter par l'agent en lisant les planches "
             "(outils/analyse/planches.sh) ; t = instant où le curseur ARRIVE sur la cible dans l'original ; "
             "pas de validation humaine : la vidéo d'origine fait foi."),
}
json.dump(sb, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(f'{len(phrases)} phrases, {len(zooms)} zooms, {len(coupes)} changements d\'écran -> {OUT}')
