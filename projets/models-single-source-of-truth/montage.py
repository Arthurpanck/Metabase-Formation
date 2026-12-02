#!/usr/bin/env python3
"""Écrit dans config.json le montage qui dépend de la voix (temps.json, mots.json) et du motion design rendu :
  - montage.plans_originaux : les segments de motion design (travail/r6/anim/segments.json, anim/rendre.js --segments),
    posés plein cadre par-dessus la prise Metabase, fondus enchaînés de 0,4 s vers la démo ;
  - montage.zooms : zooms caméra calés sur les mots de la voix (points fixes en px CSS du viewport 1600×900).
Relu juste avant l'écriture ; aucune autre clé n'est modifiée.  Usage : python3 montage.py
"""
import json, os, re, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(ICI, '../..')
J = lambda f: json.load(open(f))
SB = J(os.path.join(ICI, 'storyboard.json'))
TEMPS = J(os.path.join(ICI, 'temps.json'))
MOTS = J(os.path.join(ICI, 'mots.json')) if os.path.exists(os.path.join(ICI, 'mots.json')) else []
ORDRE = [p['id'] for p in SB['phrases']]
nrm = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()


def T(n, d=0.0):
    return TEMPS[str(n)] + d


def fin(n):
    k = ORDRE.index(n)
    return TEMPS[str(ORDRE[k + 1])] if k + 1 < len(ORDRE) else None


def W(n, motif, d=0.0):
    a, b = T(n) - 0.3, (fin(n) or 1e9) + 0.3
    for w, s, e in MOTS:
        if a <= s <= b and re.search(motif, nrm(w)):
            return s
    print(f'mot {motif} absent de {n} : défaut')
    return T(n, d)


def zoom(a, c, cx, cy, f=1.5, entree=0.6):
    return [round(a, 2), round(a + entree, 2), round(c, 2), round(c + entree, 2), cx, cy, f]


ZOOMS = [
    # 22 : condition de jointure Feedback (Account ID = Account ID)
    zoom(W(22, r'identifiant', 4.0) - 0.8, T(23, 0.2), 860, 600, 1.45),
    # 26 : l'expression « Compte à forte valeur »
    zoom(T(26, 0.0), T(27, 0.2), 380, 380, 1.6),
    # 27 : l'expression « Client satisfait » (éditeur ouvert au-dessus)
    zoom(T(27, 0.7), fin(27) - 0.6, 560, 560, 1.5),
    # 43 : la fenêtre « Transformer ceci en modèle »
    zoom(T(43, 0.0), fin(43) - 0.5, 800, 450, 1.35),
    # 51-54 : panneau des métadonnées
    zoom(T(51, 0.3), fin(54) - 0.7, 1400, 250, 1.5),
    # 58 : description au survol dans la liste des colonnes
    zoom(W(58, r'description', 4.0) - 0.6, fin(58) - 0.4, 260, 170, 1.6),
    # 63 : le SQL de la question
    zoom(W(63, r'sql', 3.4) + 0.9, fin(63) - 0.5, 1390, 380, 1.55),
]

segs = J(os.path.join(RAC, 'travail/r6/anim/segments.json'))
PLANS = []
for s in segs:
    PLANS.append({'debut': s['debut'], 'fin': s['fin'], 'source': s['fichier'], 'decalage': round(-s['debut'], 3),
                  'fondu_entree': 0 if s['debut'] <= 0.01 else 0.4, 'fondu': 0.4})
cfg_p = os.path.join(ICI, 'config.json')
cfg = J(cfg_p)
cfg['montage']['plans_originaux'] = PLANS
cfg['montage']['zooms'] = ZOOMS
cfg['montage']['_plans'] = 'motion design (anim/anim.html rendu par anim/rendre.js --segments), montage.py'
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
print(len(PLANS), 'plans de motion design,', len(ZOOMS), 'zooms ; durée', cfg['montage']['duree'])
for z in ZOOMS: print('  zoom', z)
