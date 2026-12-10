#!/usr/bin/env python3
"""Déplacement du 10 décembre 2026 (2) : « Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase »
(slug graphiques-trompeurs-et-axes) passe de l'Intermédiaire 15 à la dernière place de la playlist (n° 18).

Ordre final de la fin de playlist : 12 Cartes géographiques, 13 Sankey, 14 Boîte à moustaches, 15 Combiner des
graphiques, 16 Tableaux de bord interactifs, 17 Événements, 18 Graphiques trompeurs. Raisons : vidéo surtout
conceptuelle (≈ 8 min sur les 6 pièges, l'interface n'arrive qu'à ~8:04) qui vaut pour tout ce qui a été vu, tableaux
de bord compris ; elle vient après « Combiner des graphiques » (barres + courbe à deux axes), dont elle montre les
dangers ; elle clôt la playlist par l'esprit critique avant l'Avancé.

- git mv des vidéos et des miniatures (miniatures via des noms temporaires ; elles ne portent pas de numéro : pas de
  nouveau rendu) ;
- playlists.json : rangs, fichiers, « Vidéo suivante conseillée » recalculée pour les vidéos touchées (Boîte à
  moustaches → Combiner ; Événements → Graphiques trompeurs ; Graphiques trompeurs → Avancé 01), renvois
  « « Titre » (Playlist, n° NN) » recalculés partout ;
- integration/renommages.json, integration/pourquoi.json (Graphiques trompeurs, Événements).
Ensuite : python3 integration/maj_durees.py ; python3 integration/generer_docs.py ; python3 integration/controles.py.

Usage : python3 integration/deplacer_trompeurs_inter18.py [--appliquer]    (sans option : affiche le plan, ne touche à rien)
"""
import json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
APPLIQUER = '--appliquer' in sys.argv
PJ = os.path.join(DOS, 'playlists.json')
d = json.load(open(PJ, encoding='utf-8'))
PL, DOSSIER = 'Intermédiaire', '2-intermediaire'
SLUG = 'graphiques-trompeurs-et-axes'
FIN_ATTENDUE = ['visualizing-data-with-maps', 'sankey-charts', 'new-in-metabase-59-boxplot-charts',
                'new-in-metabase-55-new-ways-to-visualize', 'interactive-dashboards-in-depth', 'events-and-timelines',
                SLUG]


def git(*a):
    print('  git', *a)
    if APPLIQUER:
        subprocess.run(['git', *a], cwd=DOS, check=True)


def nom_fichier(rang, titre):
    return f'{DOSSIER}/{rang:02d} - {titre.replace(" : ", " - ").replace(":", " -")}.mp4'


inter = sorted([v for v in d['videos'] if v['playlist'] == PL], key=lambda v: v['rang'])
mv = next(v for v in inter if v['slug'] == SLUG)
ordre = [v for v in inter if v is not mv] + [mv]
assert [v['slug'] for v in ordre[-7:]] == FIN_ATTENDUE, [v['slug'] for v in ordre[-7:]]

ren, mini, touches = {}, [], []
for n, v in enumerate(ordre, 1):
    if v['rang'] != n:
        ren[v['fichier']] = nom_fichier(n, v['titre'])
        mini.append((f"miniatures/{DOSSIER}/{v['rang']:02d}.png", f"miniatures/{DOSSIER}/{n:02d}.png"))
        touches.append((v['rang'], n, v['titre']))
        v['_rang'] = n
for a, b in ren.items():
    git('mv', a, b)
for a, _ in mini:
    git('mv', a, a.replace('.png', '_tmp_deplacement.png'))
for a, b in mini:
    git('mv', a.replace('.png', '_tmp_deplacement.png'), b)

# ---------------------------------------------------------------- playlists.json
for v in d['videos']:
    if '_rang' in v:
        v['rang'] = v.pop('_rang')
        v['fichier'] = ren[v['fichier']]
d['videos'].sort(key=lambda v: (['Débutant', 'Intermédiaire', 'Avancé'].index(v['playlist']), v['rang']))
par_titre = {v['titre']: v for v in d['videos']}
suivante = {id(a): b for a, b in zip(d['videos'], d['videos'][1:])}


def remplacer_suivante(v):
    s = suivante[id(v)]
    nv, n = re.subn(r'^Vidéo suivante conseillée : .*$',
                    f"Vidéo suivante conseillée : « {s['titre']} » ({s['playlist']}, n° {s['rang']:02d})",
                    v['description'], flags=re.M)
    assert n == 1, v['titre']
    if nv != v['description']:
        print(f"  {v['playlist']} {v['rang']:02d} « {v['titre']} » : vidéo suivante -> « {s['titre']} »")
    v['description'] = nv


for v in ordre[-7:]:
    remplacer_suivante(v)
boite = next(v for v in d['videos'] if v['slug'] == 'new-in-metabase-59-boxplot-charts')
remplacer_suivante(boite)


def renvoi(m):
    c = par_titre[m.group(1)]
    return f"« {m.group(1)} » ({c['playlist']}, n° {c['rang']:02d})"


for v in d['videos']:
    v['description'] = re.sub(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé), n° \d+\)', renvoi, v['description'])

# ---------------------------------------------------------------- renommages.json
RJ = os.path.join(ICI, 'renommages.json')
R = json.load(open(RJ, encoding='utf-8'))
R = {k: (ren.get(val, val) if val else val) for k, val in R.items()}
for a, b in ren.items():
    R[a] = b
for b in ren.values():
    R[b] = b
# ---------------------------------------------------------------- pourquoi.json
PQ = os.path.join(ICI, 'pourquoi.json')
Q = json.load(open(PQ, encoding='utf-8'))
Q[SLUG] = ("Clôt la playlist : esprit critique sur tout ce qui a été construit (doubles axes, axes tronqués, moyennes, "
           "paradoxe de Simpson), puis les réglages d'axes dans l'interface.")
Q['events-and-timelines'] = ("Du contexte sur les graphiques (événements, chronologies) pour expliquer un pic ou un "
                             "creux, avant la vidéo de clôture sur l'esprit critique.")

for a, n, t in touches:
    print(f"{PL} {a:02d} -> {n:02d} : {t}")
if APPLIQUER:
    for chemin, obj in ((PJ, d), (RJ, R), (PQ, Q)):
        json.dump(obj, open(chemin, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(chemin, 'a', encoding='utf-8').write('\n')
    print('appliqué')
