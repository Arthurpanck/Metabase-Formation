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


def bascule(t):   # coupe calée sur la grille 30 i/s (scenes.js : grille()) : le zoom bascule entre les deux images
    import math
    return math.ceil(30 * t - 1e-6) / 30 - 0.015


def plein(a, b):   # animation plein cadre entre deux coupes
    return [bascule(a), bascule(a) + 0.004, bascule(b), bascule(b) + 0.004, *ANIM]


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
    # découpage : panoramique vers le pied de page (compteur aligné à droite : point fixe x = 1200, limite sans bande à ×1,6) pour les compteurs « 1 746 » et « 752 » (QA), retour au code entre-temps
    zoom(T(31, 0.0), F(38, -0.3), EDIT) + [{"pan": [[W(33, '1', 0, -0.9), W(33, '1', 0, -0.3), 1200, 682],
                                                [T(34, -0.4), T(34, 0.2), 240, 330],
                                                [T(36, -0.5), T(36, 0.1), 1200, 682],
                                                [T(37, -0.3), T(37, 0.3), 240, 330]]}],
    zoom(T(40, 0.0), F(40, -0.2), EDIT),
    plein(coupes['recap'], fin + 1),
]
Z[0][0], Z[0][1] = 0, 0
cfg_p = os.path.join(PROJET, 'config.json')
cfg = json.load(open(cfg_p))
cfg['montage']['zooms'] = [[round(x, 3) if isinstance(x, float) else x for x in z] for z in Z]
for z in cfg['montage']['zooms']:
    if len(z) > 7: z[7]['pan'] = [[round(v, 3) for v in p] for p in z[7]['pan']]
cfg['montage']['_zooms'] = __doc__.strip()
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
for z in Z: print(z)
