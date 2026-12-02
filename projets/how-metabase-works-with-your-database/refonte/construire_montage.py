#!/usr/bin/env python3
"""Écrit refonte/config.json > montage (durée, zooms) d'après minutage.json, comme ../construire_montage.py :
schéma plein cadre (fenêtre 1518×844 agrandie ×1080/844 autour de son centre), passage du Studio de données en fenêtre
sur le fond clair de la série (#ECF5FA), avec deux zooms : la requête SQL, puis la table lue par une question."""
import json, math, os
H = os.path.dirname(os.path.abspath(__file__))
MIN = json.load(open(os.path.join(H, 'minutage.json')))
cfg = json.load(open(os.path.join(H, 'config.json')))
f = round(1080 / 844, 4)
fin = lambda i: MIN['clips'][i]['debut'] + MIN['clips'][i]['duree']


def mot(i, m, d=0.0):
    c = MIN['clips'][i]
    return c['debut'] + next(w[1] for w in c['mots'] if w[0].lower().strip(" ,.:;?!«»").startswith(m)) + d


grille = lambda t: round((math.ceil(t * 30 - 1e-6) - 1) / 30 + 0.01, 4)    # entre la dernière image avant la coupe et la 1re après
c1, c2, duree = grille(fin('N7') + 0.35), grille(fin('N8c') + 0.4), MIN['fin']
sql = mot('N8a', 'requête')
on = mot('N8b', 'on')
q = mot('N8c', 'question')
sa = mot('N8c', 'sa')
cfg['montage']['duree'] = duree
cfg['montage']['fondu_fin'] = [duree + 5, duree + 6]   # pas de fondu de fin ici : la fin commune vient d'ajouter_fin.py
cfg['montage']['zooms'] = [
    [-0.02, -0.02, c1, c1, 759, 422, f],                                        # schéma plein cadre
    # Studio : un seul zoom ×1,7 qui glisse de la requête SQL à l'exécution, à la cible, puis à la table lue par une question
    [round(sql - 0.8, 3), round(sql - 0.1, 3), c2, c2, 900, 252, 1.7,
     {"pan": [[round(on + 0.3, 3), round(on + 0.9, 3), 1080, 260], [round(sa + 0.2, 3), round(sa + 0.8, 3), 820, 450],
              [round(q + 0.6, 3), round(q + 1.2, 3), 300, 200]]}],
    [c2, c2, duree + 1, duree + 1, 759, 422, f],                                # retour au schéma plein cadre
]
json.dump(cfg, open(os.path.join(H, 'config.json'), 'w'), ensure_ascii=False, indent=2)
print('durée', duree, 'coupes', c1, c2); print(cfg['montage']['zooms'])
