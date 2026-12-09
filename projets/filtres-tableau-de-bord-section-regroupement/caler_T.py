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
DEBUT = {1: 0.5, 2: 8.5, 3: 17.2, 4: 22.6, 5: 29.1, 6: 36.1, 7: 43.1, 8: 46.8, 9: 50.5, 10: 54.0, 11: 56.4, 12: 62.2, 13: 66.2, 14: 72.7}
def mot(i, debut_mot, k=0):
    """instant (section) du k-ième mot de la réplique i qui commence par debut_mot"""
    trouves = [w for w in clip(i)['mots'] if n(w[2]).strip(" ,.;:'").startswith(n(debut_mot))]
    return round(DEBUT[i] + trouves[k][0], 2)
fin = lambda i: round(DEBUT[i] + clip(i)['duree'], 2)
T = {
  'survol_barre': mot(1, 'ici') - 0.2, 'quitter_barre': fin(1) + 0.2,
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
  'puce2': DEBUT[13] - 1.3, 'annee': mot(13, 'annee') - 0.2,
  'defil': mot(13, 'barre') + 0.6, 'defil_retour': fin(13) + 0.4,
  'fin': fin(14) + 1.6,
}
T = {k: round(v, 2) for k, v in T.items()}
json.dump(T, open(os.path.join(H, 'timing.json'), 'w'), indent=1)
s = json.load(open(os.path.join(H, 'script_fr.json')))
for i, r in enumerate(s['repliques'], 1):
    if i in DEBUT: r['t'] = DEBUT[i]
json.dump(s, open(os.path.join(H, 'script_fr.json'), 'w'), ensure_ascii=False, indent=1)
# storyboard.json (intention anglaise, pour glossaire.py verifier) : mêmes instants, sinon les termes sont comparés à la mauvaise réplique
b = json.load(open(os.path.join(H, 'storyboard.json')))
for r, ph in zip(s['repliques'], b['phrases']): ph['t'] = r['t']
json.dump(b, open(os.path.join(H, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
for i in DEBUT: print(i, DEBUT[i], '->', fin(i))
print(T)
