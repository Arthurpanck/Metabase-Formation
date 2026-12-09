#!/usr/bin/env python3
"""Montage calculé sur les instants de la voix (temps.json) -> config.json (zooms, plan LibreOffice, encarts Excel) et
tableur/montage/config.json (cadre et zooms de la prise LibreOffice, rendue à part puis posée par plans_originaux).

Fenêtre 1600×900 posée à (160, 95) dans le cadre 1920×1080 (1 px CSS = 1,1111 px), zooms à POINT FIXE (x, y en px CSS).
Zone sans bande de fond : f = 1,4 -> x ∈ [360, 1080], y ∈ [214, 619] ; f = 1,5 -> x ∈ [288, 1152], y ∈ [171, 657] ;
f = 1,6 -> x ∈ [240, 1200], y ∈ [143, 682] ; animations : plein cadre ×1,2 autour de (720, 427,5).
La prise LibreOffice (écran 2400×1350 = 1440×810 CSS × 1,6667) a le même cadre ; ses coordonnées CSS = pixels / 1,6667.
"""
import json, math, os, re, unicodedata

ICI = os.path.dirname(os.path.abspath(__file__))
PROJET = os.path.dirname(ICI)
TP = json.load(open(os.path.join(PROJET, 'temps.json')))['phrases']
SLUG = os.path.basename(PROJET)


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
DIALOGUE = (720, 405, 1.4)


def bascule(t):   # coupe calée sur la grille 30 i/s (scenes.js : grille()) : le zoom bascule entre les deux images
    return math.ceil(30 * t - 1e-6) / 30 - 0.015


def plein(a, b):   # animation plein cadre entre deux coupes
    return [bascule(a), bascule(a) + 0.004, bascule(b), bascule(b) + 0.004, *ANIM]


def zoom(a, b, centre, entree=0.5, sortie=0.5):
    return [a, a + entree, b, b + sortie, *centre]


coupes = {'essai': T(6, -0.5), 'regles': T(10, -0.5), 'tableur': T(19, -0.4), 'import': T(30, -0.5), 'completer': T(35, -0.5),
          'asavoir': T(38, -0.5)}
fin = F(42, 1.5) + 3
t_essai = min(W(6, 'administrateur', 0, 0.2), T(7, -3.0))      # = scenes.js (clic sur l'icône d'import)
t_import = W(30, 'importe', 0, 0.1)
t_ajout = W(35, 'janvier', 0, 0.3)   # = scenes.js (completer, tI)
t_ajout2 = T(37, 0.1)
Z = [
    plein(0.03, coupes['essai']),
    zoom(t_essai + 0.2, t_essai + 2.3, DIALOGUE, 0.4, 0.4),                     # fenêtre « Ouvrir » : Téléchargements
    zoom(W(8, 'tete', 0, -0.4), F(8, -0.3), (480, 143, 1.4)),                    # en-têtes « Unnamed Column », valeurs en texte (« 25,68 € » dans le cadre)
    plein(coupes['regles'], coupes['tableur'] + 1.0),                            # règles (puis plan LibreOffice par-dessus)
    zoom(t_import + 0.2, t_import + 2.0, DIALOGUE, 0.4, 0.4),                   # fenêtre « Ouvrir » : Documents/Ventes
    zoom(T(32, -0.3), F(32, -0.1), (288, 171, 1.5)),                             # en-têtes, dates, montants
    zoom(W(33, 'Resum', 0, -0.3), T(34, -0.2), (1152, 171, 1.5)),               # panneau « Résumer »
    zoom(t_ajout + 2.0, T(36, -0.7), DIALOGUE, 0.4, 0.4),                        # « Sélectionner la destination de l'upload »
    zoom(T(36, -0.2), F(36, -0.4), (720, 405, 1.6), 0.4, 0.4),                   # « Détails de l'erreur d'import »
    zoom(t_ajout2 + 5.1, F(37, 0.4), (1200, 682, 1.6), 0.5, 0.4),               # « Affichage de 266 lignes »
    plein(coupes['asavoir'], fin + 1),
]
Z[0][0], Z[0][1] = 0, 0
for a, b in zip(Z, Z[1:]):
    assert a[3] <= b[0] + 1e-6, ('zooms qui se chevauchent', a, b)

# ---------------------------------------------------------------- prise LibreOffice (projet tableur/montage)
LO = (1.6667,)
lo_zooms = [
    zoom(W(21, 'contr', 0, 0.6), T(22, 0.3), (650, 600, 1.5), 0.5, 0.4),        # « Formatage des cellules » : code AAAA-MM-JJ
    zoom(W(23, 'montants', 0, 1.2), W(23, 'symbole', 0, -0.4), (650, 600, 1.5), 0.4, 0.4),
    zoom(W(24, 'remise', 0, 1.1), W(24, 'remise', 0, 3.0), (650, 600, 1.5), 0.4, 0.4),
    zoom(W(25, 'rechercher', 0, 0.3), F(25, -0.1), (1000, 300, 1.4), 0.5, 0.4), # « Rechercher & remplacer »
    zoom(W(27, 'enregistrer', 1, 0.6), W(27, 'confirme', 0, 1.6), (720, 420, 1.3), 0.5, 0.4),   # boîte « Enregistrer »
    zoom(W(27, 'confirme', 0, 2.0), F(28, 0.3), (700, 420, 1.5), 0.4, 0.4),     # « Export de fichiers texte »
]
for a, b in zip(lo_zooms, lo_zooms[1:]):
    assert a[3] <= b[0] + 1e-6, ('zooms LibreOffice qui se chevauchent', a, b)
lo_debut, lo_fin = coupes['tableur'] - 0.6, coupes['import'] + 0.6     # rendu de la prise LibreOffice (composer --debut/--fin)

cfg_p = os.path.join(PROJET, 'config.json')
cfg = json.load(open(cfg_p))
mt = cfg['montage']
mt['zooms'] = [[round(x, 3) if isinstance(x, float) else x for x in z] for z in Z]
mt['plans_originaux'] = [{"debut": round(coupes['tableur'], 3), "fin": round(bascule(coupes['import']) + 0.015, 3),
                          "fondu_entree": 0.4, "fondu": 0.0, "decalage": -round(lo_debut, 3),
                          "source": f"travail/{SLUG}/tableur_compose.mp4"}]
mt['cartes'] = [{"image": "cartes/excel_format.png", "debut": T(22, -0.1), "fin": F(22, 0.2), "fondu": 0.3, "fondu_entree": 0.3},
                {"image": "cartes/excel_csv.png", "debut": T(29, -0.1), "fin": F(29, -0.2), "fondu": 0.3, "fondu_entree": 0.3}]
mt['_zooms'] = __doc__.strip()
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)

lo = json.load(open(cfg_p))
lo['titre'] = 'Prise LibreOffice Calc (répliques 19-29), rendue à part avec le cadre de la vidéo puis posée par plans_originaux'
lo['chrome_ui_px'] = 0
lo['dpr'] = 2400 / 1440
lo['montage'] = {k: v for k, v in mt.items() if k in ('duree', 'fond', 'fenetre_largeur', 'fenetre_haut', 'zoom_point_fixe',
                                                      'ecart_ancres_min', 'zoom_courbe')}
lo['montage']['zooms'] = [[round(x, 3) if isinstance(x, float) else x for x in z] for z in lo_zooms]
lo['montage']['_rendu'] = {"debut": round(lo_debut, 3), "fin": round(lo_fin, 3)}
os.makedirs(os.path.join(PROJET, 'tableur', 'montage'), exist_ok=True)
json.dump(lo, open(os.path.join(PROJET, 'tableur', 'montage', 'config.json'), 'w'), ensure_ascii=False, indent=1)
for z in Z: print('MB', z)
for z in lo_zooms: print('LO', z)
print('LibreOffice : rendu', lo_debut, '→', lo_fin, '; plan', mt['plans_originaux'])
