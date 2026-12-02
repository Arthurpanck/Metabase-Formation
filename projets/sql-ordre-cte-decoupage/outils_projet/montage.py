#!/usr/bin/env python3
"""Zooms du montage calculés sur les instants de la voix (temps.json) -> config.json > montage.zooms.

Fenêtre 1600×900 posée à (160, 95) dans le cadre 1920×1080 (1 px CSS = 1,1111 px), zooms à POINT FIXE (x, y en px CSS) :
- animations : plein cadre, ×1,2 autour de (720, 427,5) (le bord de la page touche exactement le bord du cadre) ;
- éditeur SQL : ×1,6 autour de (240, 330) : CSS visible x 0-1080, y 70-678 (code, résultats, message d'erreur) ;
- panneau « SQL pour cette question » : ×1,5 autour de (1152, 171) : CSS visible x 288-1440, y 0-648.
Points choisis dans la zone sans bandes de fond (PIÈGES v59) : f = 1,6 -> x ≥ 240, y ∈ [142, 682] ; f = 1,5 -> x ≤ 1152, y ≥ 171.
"""
import json, os, re, unicodedata

ICI = os.path.dirname(os.path.abspath(__file__))
PROJET = os.path.dirname(ICI)
TP = json.load(open(os.path.join(PROJET, 'temps.json')))['phrases']


def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()


T = lambda i, o=0: round(TP[str(i)]['t'] + o, 3)
F = lambda i, o=0: round(TP[str(i)]['fin'] + o, 3)


def W(i, motif, k=0, o=0):
    m = [w for w in TP[str(i)]['mots'] if re.search(norm(motif), norm(w['m']), re.I)]
    if len(m) <= k:
        print('MOT INTROUVABLE', i, motif); return T(i, o)
    return round(m[k]['d'] + o, 3)


ANIM = (720, 427.5, 1.2)
EDIT = (240, 330, 1.6)


def plein(a, b):   # animation plein cadre entre deux coupes (ancres de coupe : t − 0,03 / t)
    return [a - 0.03, a - 0.025, b - 0.035, b - 0.03, *ANIM]


def zoom(a, b, centre, entree=0.5, sortie=0.5):
    return [a, a + entree, b, b + sortie, *centre]


coupes = {'graphique': T(2, -0.6), 'ordre': T(7, -0.5), 'pas': T(15, -0.4), 'cte': T(24, -0.5), 'decoupage': T(31, -0.5),
          'bonus': T(39, -0.5), 'bonus2': T(40, -0.4), 'recap': T(41, -0.5)}
fin = F(42, 1.5) + 3
Z = [
    plein(0.03, coupes['graphique']),
    zoom(W(3, 'SQL', 0, 0.7), F(4, 0.2), (1152, 171, 1.5)),
    plein(coupes['ordre'], coupes['pas']),
    zoom(T(16, -0.3), F(23, -0.6), EDIT),
    plein(coupes['cte'], coupes['decoupage']),
    zoom(T(31, 0.0), T(36, -0.4), EDIT),
    zoom(T(40, 0.0), F(40, -0.2), EDIT),
    plein(coupes['recap'], fin + 1),
]
Z[0][0], Z[0][1] = 0, 0
cfg_p = os.path.join(PROJET, 'config.json')
cfg = json.load(open(cfg_p))
cfg['montage']['zooms'] = [[round(x, 3) if isinstance(x, float) else x for x in z] for z in Z]
cfg['montage']['_zooms'] = __doc__.strip()
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
for z in Z: print(z)
