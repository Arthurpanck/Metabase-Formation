#!/usr/bin/env python3
"""Place les répliques s2-s8 dans la prise et cale les gestes de scenes.js (timing.json) sur les mots des clips.
Entrée : ../mots_nouveaux.json (mots horodatés de chaque clip de ../voix, Whisper medium, 1 s de silence devant, retirée ;
clés « travail/c3/clips/NN.mp3 » : chemin des clips au moment de la mesure).
Sortie : timing.json (instants des gestes) et placement.json (début de chaque clip dans la prise).
Usage : python3 caler_T.py"""
import json, os, unicodedata
H = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(H, '../mots_nouveaux.json')))
CLIP = {'s2': '04', 's3': '05', 's4': '06', 's5': '07', 's6': '08', 's7': '09', 's8': '10'}
clip = lambda k: M[f'travail/c3/clips/{CLIP[k]}.mp3']
n = lambda s: unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()
# début de chaque réplique dans la prise (s) : ≈ 0,6 s de respiration, plus le temps des gestes là où il en faut
DEBUT = {'s2': 0.8, 's3': 11.3, 's4': 16.0, 's5': 20.8, 's6': 27.0, 's7': 30.2, 's8': 36.0}
def mot(k, debut_mot, i=0):
    """instant (prise) du i-ème mot de la réplique k qui commence par debut_mot"""
    t = [w for w in clip(k)['mots'] if n(w[2]).strip(" ,.;:'").startswith(n(debut_mot))]
    return DEBUT[k] + max(0.0, t[i][0])
fin = lambda k: DEBUT[k] + clip(k)['duree']
T = {
  'crayon': mot('s3', 'mode') + 0.1, 'entonnoir': mot('s3', 'ajoute') + 0.3, 'rt': mot('s3', 'temporel'),
  'selectionner': mot('s4', 'connecte') - 0.1, 'periode': mot('s4', 'periode') + 0.3,
  'defaut': mot('s5', 'donne'), 'mois': mot('s5', 'defaut') - 0.2,
  'sauvegarder': mot('s6', 'sauvegarde'),
  'puce1': DEBUT['s7'] - 0.2, 'trimestre': mot('s7', 'trimestre') + 0.3,
  'puce2': DEBUT['s8'] - 0.4, 'annee': mot('s8', 'annee') + 0.33,
  'fin': fin('s8') + 2.3,
}
T = {k: round(v, 2) for k, v in T.items()}
json.dump(T, open(os.path.join(H, 'timing.json'), 'w'), indent=1)
json.dump({k: {'clip': f'travail/c3/clips/{CLIP[k]}.mp3', 't': v, 'fin': round(fin(k), 2)} for k, v in DEBUT.items()},
          open(os.path.join(H, 'placement.json'), 'w'), indent=1)
for k in DEBUT: print(k, DEBUT[k], '->', round(fin(k), 2))
print(T)
