#!/usr/bin/env python3
"""Zooms de « Metabase en 3 minutes » recalculés depuis temps.json (instants des gestes) -> config.json > montage.zooms.
Chaque zoom : [début entrée, fin entrée, début sortie, fin sortie, centre x | "auto", centre y, facteur], 0,4 s de rampe.
Mêmes règles que la prise 4 (S1) ; QA v5 : la sortie du zoom des types de graphique suit « Sauvegarder » (plus de « Terminé »).
  python3 zooms.py [--ecrire]
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, 'temps.json')))
R = 0.4
Z = [  # (clé d'entrée, décalage, clé de sortie, décalage, cx, cy, facteur)
    ('total', -0.5, 'somme', 0.3, 'auto', None, 1.6),            # menu de la colonne Total
    ('visu', 0.2, 'sauver1', -1.2, 585, 380, 1.3),               # types de graphique
    ('sauver1', 0.2, 'ok1', 0.2, 760, 390, 1.32),                # fenêtres d'enregistrement de la courbe
    ('nouveau', -0.3, 'question', 0.3, 1330, 130, 1.8),          # menu Nouveau
    ('question', 0.8, 'visualiser', -0.3, 300, 393, 1.5),        # éditeur graphique (point fixe en haut à gauche)
    ('texas', -0.4, 'texas', 2.8, 'auto', None, 1.6),            # infobulle du Texas
    ('sauver2', 0.2, 'ok2', 0.2, 760, 390, 1.32),                # enregistrement de la carte
    ('f_sel', -0.9, 'f_auto', 0.3, 486, 395, 1.3),              # QA v5 : colonne du filtre + « Connexion automatique » ; la
    # liste des colonnes s'ouvre VERS LE HAUT et la notification est en bas à gauche : toute la hauteur doit rester visible.
    # Point fixe (486, 395) px CSS à ×1,3 : bords gauche/haut/bas de la fenêtre juste hors cadre (pas de bande de fond),
    # visible x 0-1393, y 0-786 (×1,6 coupait le haut de la liste et le début de la notification)
    ('tx_clic', -0.3, 'category', 0.3, 'auto', None, 1.5),       # menus d'exploration du Texas
    ('gizmo', -0.3, 'voir', 0.3, 'auto', None, 1.5),             # menu de la barre Gizmo
    ('date_widget', -0.3, 'date_12', 0.5, 240, 180, 1.6),        # filtre de date
    ('part', -0.2, 'lien', 1.4, 'auto', None, 1.6),              # menu de partage
    ('abo', 0.3, 'jours', 1.0, 1250, 300, 1.6),                  # panneau d'abonnement
]
t = lambda k: T[k][0] if isinstance(T[k], list) else T[k]
zooms = []
for ki, di, ko, do, cx, cy, f in Z:
    a, b = round(t(ki) + di, 2), round(t(ko) + do, 2)
    zooms.append([a, round(a + R, 2), b, round(b + R, 2), cx, cy, f])
for i in range(1, len(zooms)):
    assert zooms[i][0] >= zooms[i - 1][3], f'zooms {i} et {i + 1} se chevauchent : {zooms[i - 1]} {zooms[i]}'
for z in zooms: print(z)
if '--ecrire' in sys.argv:
    p = os.path.join(HERE, 'config.json'); c = json.load(open(p))
    c['montage']['zooms'] = zooms; c['montage']['duree'] = round(T['fin'] + 0.1, 2)
    json.dump(c, open(p, 'w'), ensure_ascii=False, indent=1); print('écrit : config.json (zooms, durée', c['montage']['duree'], ')')
