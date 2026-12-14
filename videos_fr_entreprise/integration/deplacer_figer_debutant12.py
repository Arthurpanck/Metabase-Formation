#!/usr/bin/env python3
"""Déplacement du 10 décembre 2026 : la vidéo Intermédiaire 12 « Figer lignes et colonnes, séparer les séries dans
Metabase » (slug new-in-metabase-60-visualization-improvements) change de titre et passe en Débutant, n° 12.

- Nouveau titre : « Tableaux et graphiques plus lisibles dans Metabase : 2 réglages d'affichage » (l'ancien listait deux
  noms de réglages sans le bénéfice, et « séparer les séries » ne correspond pas au libellé à l'écran, « Empiler les séries »).
- Nouvelle place : Débutant 12, juste après la 11 « Personnaliser un graphique Metabase » (même geste roue dentée →
  Affichage ; la 11 ne montre ni Figer, ni Empiler les séries) et juste avant le Tableau croisé dynamique.
- Débutant 12 → 25 deviennent 13 → 26 ; Intermédiaire 13 → 19 deviennent 12 → 18 (vidéos et miniatures ; les miniatures
  passent par des noms temporaires pour éviter les collisions NN.png).
- playlists.json : entrée déplacée (playlist, rang, fichier, titre, description réécrite, prérequis), ancien titre remplacé
  partout, renvois « « Titre » (Playlist, n° NN) » recalculés partout, vidéo suivante conseillée de la Débutant 11
  (→ cette vidéo) et de l'Intermédiaire 11 (→ Cartes géographiques) ; nombres de vidéos par playlist.
- integration/renommages.json, integration/pourquoi.json, _refontes/titres_miniatures.json (entrée de cette vidéo).
La miniature et l'ouverture de la vidéo sont refaites à part (miniatures/1-debutant/12.png, voir README « Déplacement du
10 décembre 2026 »). Ensuite : python3 integration/maj_durees.py ; python3 integration/generer_docs.py ;
python3 integration/controles.py.

Usage : python3 integration/deplacer_figer_debutant12.py [--appliquer]    (sans option : affiche le plan, ne touche à rien)
"""
import json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
APPLIQUER = '--appliquer' in sys.argv
PJ = os.path.join(DOS, 'playlists.json')
d = json.load(open(PJ, encoding='utf-8'))

SLUG = 'new-in-metabase-60-visualization-improvements'
NOUVEAU_TITRE = "Tableaux et graphiques plus lisibles dans Metabase : 2 réglages d'affichage"
# (appliqué tel quel, puis ramené à 70 caractères le même jour : « Tableaux et graphiques lisibles dans Metabase :
#  2 réglages d'affichage », fichier renommé à la main ; ce script ne doit plus être relancé)
TITRE_MINIATURE = "Tableaux et graphiques\nplus lisibles"
RANG = 12                                   # nouveau rang en Débutant
RANG_INTER = 12                             # ancien rang en Intermédiaire
DEB, INT = ('Débutant', '1-debutant'), ('Intermédiaire', '2-intermediaire')


def nom_fichier(dossier, rang, titre):
    return f'{dossier}/{rang:02d} - {titre.replace(" : ", " - ").replace(":", " -")}.mp4'


def git(*a):
    print('  git', *a)
    if APPLIQUER:
        subprocess.run(['git', *a], cwd=DOS, check=True)


deb = sorted([v for v in d['videos'] if v['playlist'] == DEB[0]], key=lambda v: v['rang'])
inter = sorted([v for v in d['videos'] if v['playlist'] == INT[0]], key=lambda v: v['rang'])
mv = next(v for v in inter if v['rang'] == RANG_INTER)
assert mv['slug'] == SLUG, mv['slug']
ANCIEN_TITRE = mv['titre']
perso = next(v for v in deb if v['rang'] == RANG - 1)
assert perso['slug'] == 'customize-your-charts', perso['slug']
yoy = next(v for v in inter if v['rang'] == RANG_INTER - 1)
assert yoy['slug'] == 'year-over-year-charts', yoy['slug']
cartes = next(v for v in inter if v['rang'] == RANG_INTER + 1)
assert cartes['slug'] == 'visualizing-data-with-maps', cartes['slug']
pivot = next(v for v in deb if v['rang'] == RANG)
assert pivot['slug'] == 'pivot-tables', pivot['slug']

# ---------------------------------------------------------------- nouveaux rangs et fichiers
ren = {}                                     # ancien chemin -> nouveau
mini = []                                    # (ancienne miniature, nouvelle)
for v in deb:
    if v['rang'] >= RANG:
        n = v['rang'] + 1
        ren[v['fichier']] = nom_fichier(DEB[1], n, v['titre'])
        mini.append((f"miniatures/{DEB[1]}/{v['rang']:02d}.png", f"miniatures/{DEB[1]}/{n:02d}.png"))
        v['_rang'] = n
for v in inter:
    if v['rang'] > RANG_INTER:
        n = v['rang'] - 1
        ren[v['fichier']] = nom_fichier(INT[1], n, v['titre'])
        mini.append((f"miniatures/{INT[1]}/{v['rang']:02d}.png", f"miniatures/{INT[1]}/{n:02d}.png"))
        v['_rang'] = n
ren[mv['fichier']] = nom_fichier(DEB[1], RANG, NOUVEAU_TITRE)
mini.append((f"miniatures/{INT[1]}/{RANG_INTER:02d}.png", f"miniatures/{DEB[1]}/{RANG:02d}.png"))
mv['_rang'] = RANG

# ---------------------------------------------------------------- git mv (vidéos : noms tous distincts ; miniatures : via _tmp)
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
mv['playlist'] = DEB[0]
mv['titre'] = NOUVEAU_TITRE
mv['prerequis'] = [perso['titre']]
mv['description'] = (
    "Un tableau trop large pour l'écran, un graphique où les séries s'entassent ? Deux réglages d'affichage de Metabase "
    "les rendent lisibles en quelques clics.\n\n"
    "Dans cette vidéo :\n"
    "• Figer des colonnes et des lignes d'un tableau très large : elles restent visibles pendant le défilement\n"
    "• « Empiler les séries » : un panneau et un axe Y par série (à ne pas confondre avec des barres empilées)\n"
    "• Afficher une série en barres, une autre en aires\n\n"
    f"À voir avant : « {perso['titre']} » (Débutant, n° {RANG - 1:02d})\n"
    f"Vidéo suivante conseillée : « {pivot['titre']} » (Débutant, n° {RANG + 1:02d})\n\n"
    "Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/table ; "
    "https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts\n\n"
    "#Metabase #DataViz #Graphiques")
mv['documentation'] = ["https://www.metabase.com/docs/latest/questions/visualizations/table",
                       "https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts"]


def remplacer_suivante(v, titre):
    nv, n = re.subn(r'^Vidéo suivante conseillée : .*$', f'Vidéo suivante conseillée : « {titre} » (X, n° 0)',
                    v['description'], flags=re.M)
    assert n == 1, v['titre']
    v['description'] = nv


remplacer_suivante(perso, NOUVEAU_TITRE)
remplacer_suivante(yoy, cartes['titre'])
par_titre = {}
for v in d['videos']:
    v['description'] = v['description'].replace(ANCIEN_TITRE, NOUVEAU_TITRE)
    if 'prerequis' in v:
        v['prerequis'] = [NOUVEAU_TITRE if p == ANCIEN_TITRE else p for p in v['prerequis']]
    par_titre[v['titre']] = v


def renvoi(m):
    c = par_titre[m.group(1)]                  # KeyError = renvoi vers un titre inconnu : à corriger à la main
    return f"« {m.group(1)} » ({c['playlist']}, n° {c['rang']:02d})"


for v in d['videos']:
    v['description'] = re.sub(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé|X), n° \d+\)', renvoi, v['description'])
assert not any(ANCIEN_TITRE in json.dumps(v, ensure_ascii=False) for v in d['videos'])
for p in d['playlists']:
    p['nombre'] = sum(v['playlist'] == p['playlist'] for v in d['videos'])   # durées : maj_durees.py
d['videos'].sort(key=lambda v: (['Débutant', 'Intermédiaire', 'Avancé'].index(v['playlist']), v['rang']))

# ---------------------------------------------------------------- renommages.json (anciens liens -> fichier actuel)
RJ = os.path.join(ICI, 'renommages.json')
R = json.load(open(RJ, encoding='utf-8'))
R = {k: (ren.get(val, val) if val else val) for k, val in R.items()}
for a in ren:                                 # anciens chemins identité devenus obsolètes
    R[a] = ren[a]
for b in ren.values():
    R[b] = b
# ---------------------------------------------------------------- pourquoi.json
PQ = os.path.join(ICI, 'pourquoi.json')
Q = json.load(open(PQ, encoding='utf-8'))
Q[SLUG] = ("Juste après Personnaliser un graphique : même geste (roue dentée → Affichage), deux réglages qu'elle ne "
           "montre pas (figer lignes et colonnes, empiler les séries) ; ne demande que les graphiques en barres.")
# ---------------------------------------------------------------- _refontes/titres_miniatures.json
TJ = os.path.join(DOS, '_refontes', 'titres_miniatures.json')
T = json.load(open(TJ, encoding='utf-8'))
e = next(x for x in T['videos'] if x.get('titre') == ANCIEN_TITRE)
e.update({'fichier': mv['fichier'], 'playlist': DEB[0], 'titre': NOUVEAU_TITRE, 'titre_miniature': TITRE_MINIATURE,
          'playlist_miniature': DEB[0], 'vignette': 51.0,      # = ancienne vignette (41,14 s avant le recalage A4)
          'note': "Ouverture seule refaite le 10/12/2026 (déplacement en Débutant 12) : vignette à 51,0 s de la vidéo "
                  "habillée actuelle (= l'ancienne vignette 41,14 s, avant le recalage de l'audit A4) ; ne pas rehabiller."})

print(f"déplacée : {ANCIEN_TITRE} (Intermédiaire, n° {RANG_INTER:02d})\n"
      f"       -> {mv['fichier']}\n"
      f"{sum(1 for a in ren if a.startswith(DEB[1]))} Débutant +1, {sum(1 for a in ren if a.startswith(INT[1])) - 1} "
      f"Intermédiaire -1, plus la déplacée ; {len(mini)} miniatures\n"
      f"Débutant 11 « {perso['titre']} » : vidéo suivante -> cette vidéo\n"
      f"Intermédiaire 11 « {yoy['titre']} » : vidéo suivante -> « {cartes['titre']} »")
if APPLIQUER:
    for chemin, obj in ((PJ, d), (RJ, R), (PQ, Q), (TJ, T)):
        json.dump(obj, open(chemin, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(chemin, 'a', encoding='utf-8').write('\n')
    print('appliqué')
