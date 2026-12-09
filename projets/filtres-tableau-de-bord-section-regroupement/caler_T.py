#!/usr/bin/env python3
"""Place les répliques (script_fr.json, t) et cale les gestes de scenes.js (timing.json) sur les mots des clips.
Entrée : travail/rg15/mots.json (mots horodatés de chaque clip, Whisper small). Usage : python3 caler_T.py"""
import json, os, re, unicodedata
H = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(H, '../../travail/rg15')
M = json.load(open(os.path.join(R, 'mots.json')))
clip = lambda i: M[f'travail/rg15/clips/{i:02d}.mp3']
n = lambda s: unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()
# début de chaque réplique dans la section (s) : écart ≈ 0,6 s, plus le temps des gestes là où il en faut
DEBUT = {1: 0.5, 2: 5.7, 3: 12.2, 4: 16.9, 5: 23.2, 6: 30.2, 7: 37.2, 8: 40.9, 9: 44.6, 10: 48.0, 11: 50.5, 12: 56.4, 13: 60.2, 14: 66.0}
def mot(i, debut_mot, k=0):
    """instant (section) du k-ième mot de la réplique i qui commence par debut_mot"""
    trouves = [w for w in clip(i)['mots'] if n(w[2]).strip(" ,.;:'").startswith(n(debut_mot))]
    return round(DEBUT[i] + trouves[k][0], 2)
fin = lambda i: round(DEBUT[i] + clip(i)['duree'], 2)
T = {
  'survol_barre': mot(1, 'toutes') - 0.3,
  'crayon': mot(3, 'modifie') - 0.1, 'entonnoir': mot(3, 'liste'),
  't_date': DEBUT[4] - 0.1, 't_rt': mot(4, 'regroupement') - 0.1,
  't_empl': DEBUT[5] - 0.1, 't_texte': mot(5, 'texte') - 0.1,
  't_nombre': DEBUT[6] - 0.1, 't_bool': mot(6, 'boul') - 0.1, 't_id': mot(6, 'id') - 0.1,
  'rt': mot(7, 'regroupement') - 0.1,
  'selectionner': mot(8, 'choisi') - 0.1, 'created': fin(8) + 0.1,
  'auto': mot(9, 'connexion') + 0.1,
  'sauvegarder': mot(10, 'sauvegarde') - 0.2,
  'puce1': DEBUT[11] - 0.3, 'jour': mot(11, 'jour'), 'semaine': mot(11, 'semaine'), 'mois': mot(11, 'mois'),
  'trimestre_vu': mot(11, 'trimestre'), 'annee_vue': mot(11, 'annee'),
  'trimestre': mot(12, 'trimestre') - 0.2,
  'puce2': DEBUT[13] - 1.0, 'annee': mot(13, 'annee') - 0.2,
  'defil': mot(13, 'barre') + 0.2, 'defil_retour': fin(13) + 0.4,
  'fin': fin(14) + 1.6,
}
T = {k: round(v, 2) for k, v in T.items()}
json.dump(T, open(os.path.join(H, 'timing.json'), 'w'), indent=1)
s = json.load(open(os.path.join(H, 'script_fr.json')))
for i, r in enumerate(s['repliques'], 1):
    if i in DEBUT: r['t'] = DEBUT[i]
json.dump(s, open(os.path.join(H, 'script_fr.json'), 'w'), ensure_ascii=False, indent=1)
for i in DEBUT: print(i, DEBUT[i], '->', fin(i))
print(T)
