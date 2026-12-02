#!/usr/bin/env python3
"""Version 2 : écrit config.json > montage (durée, carte de titre, zooms) à partir de script_fr.json (nouvelle ligne
de temps), avec les mêmes repères que scenes.js : T(n) début de la réplique n, W(n, mot, k) instant d'un mot.
  python3 v2/montage.py
Zooms : [début entrée, fin entrée, début sortie, fin sortie, cx|"auto", cy|null, facteur] (px CSS du viewport 1600×900).
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
PROJET = os.path.dirname(HERE)
S = json.load(open(os.path.join(PROJET, 'script_fr.json')))
R = S['repliques']


def norm(s):
    return re.sub(r'[«»"“”,.!?…:;()]', '', re.sub(r"^['’-]+", '', s.lower())).strip()


def T(n): return R[n - 1]['t']
def FIN(n): return R[n - 1]['fin']


def W(n, mot, k=0):
    m = norm(mot); pre = m.endswith('*'); c = m[:-1] if pre else m
    l = [x for x in R[n - 1]['mots'] if (norm(x[1]).startswith(c) if pre else norm(x[1]) == c)]
    return round(T(n) + l[k][0], 2)


def zoom(a, b, cx, cy, f, tr=0.45):
    return [round(a - tr, 2), round(a, 2), round(b, 2), round(b + tr, 2), cx, cy, f]


ZOOMS = [
    zoom(W(4, 'récents') - 0.2, FIN(4) + 0.3, 800, 300, 1.6),            # palette : récents puis actions
    zoom(W(9, 'droite') - 0.3, W(10, 'modification') + 1.0, 1120, 270, 1.662),   # colonne de filtres (comme v1)
    zoom(W(13, 'données') - 0.3, W(14, 'clic') + 0.7, 'auto', None, 2.0),   # barre latérale « Données »
    zoom(W(25, 'puis') - 0.2, W(25, 'savoir') + 0.8, 'auto', None, 2.0),    # icône livre de la tuile Orders
    zoom(W(27, 'pourquoi') - 0.4, FIN(27), 880, 330, 1.8),                 # page Détails
    zoom(T(30) - 0.2, FIN(30) + 0.2, 1100, 230, 1.8),                      # en-têtes Nom du champ / Type de champ / Type de données
    zoom(W(45, 'trois') - 0.6, W(45, 'épinglez') + 0.9, 'auto', None, 1.8),  # menu « … » -> Épingler ceci
    zoom(W(48, 'barre') - 0.5, FIN(49) + 0.2, 'auto', None, 2.0),           # Favoris dans la barre latérale
]

cfg_p = os.path.join(PROJET, 'config.json')
cfg = json.load(open(cfg_p))
m = cfg['montage']
m['duree'] = S['duree']
m['fondu_fin'] = [S['duree'] + 1, S['duree'] + 2]   # pas de fondu : la vidéo s'arrête ≈ 1 s après le dernier mot
m['cartes'] = [{"image": "intro_fr.png", "debut": 0, "fin": round(T(2) - 0.6, 2), "fondu": 1.0,
                "_note": "carte de titre (carte_intro.py, logo de l'original = vrai motif Metabase), dite sur la réplique 1"}]
m['zooms'] = ZOOMS
cfg['source'] = cfg.get('source')
cfg['_v2'] = "v2 (playlist Débutant, édition communautaire) : ligne de temps de la vidéo finale ; montage écrit par v2/montage.py"
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
print('durée', m['duree'], '| zooms :'); [print(' ', z) for z in ZOOMS]
