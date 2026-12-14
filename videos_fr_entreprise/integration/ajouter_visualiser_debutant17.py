#!/usr/bin/env python3
"""Ajout du 10 décembre 2026 : nouvelle vidéo Débutant n° 17 « Visualiser autrement dans Metabase : une question,
plusieurs vues » (projet projets/une-question-plusieurs-vues/, nouvelle prise, Metabase 0.65.9.2).

C'est la 1re partie de l'Intermédiaire 15 « Combiner des graphiques dans un tableau de bord Metabase » (ancienne
annonce « Nouveautés de Metabase 55 »), refaite en vidéo Débutant autonome : depuis le tableau de bord, en mode
édition, « Visualiser autrement » change le type d'une carte (aires, courbe, camembert) et retire une dimension, sans
modifier la question ni en créer une nouvelle. L'Intermédiaire 15 n'est PAS touchée (elle reste en place jusqu'à son
remplacement par la vidéo « combiner des séries » d'une autre session).

Place : juste après la 16 « Enregistrer une question dans un tableau de bord Metabase » (même mode édition du tableau
de bord) et avant les filtres de tableau de bord. Les Débutant 17 → 26 deviennent 18 → 27 (vidéos et miniatures ; les
miniatures ne portent pas de numéro : pas de nouveau rendu ; elles passent par des noms temporaires).

- vidéo : travail/une-question-plusieurs-vues/hab/finale.mp4 (habillée : miniature, fin animée commune) copiée au nom
  final ; miniature : travail/une-question-plusieurs-vues/hab/mini.png -> miniatures/1-debutant/17.png ;
- playlists.json : entrée complète, vidéo suivante conseillée de la 16 (-> cette vidéo), renvois
  « « Titre » (Playlist, n° NN) » recalculés partout, nombre de vidéos par playlist ;
- integration/renommages.json, integration/pourquoi.json, _refontes/titres_miniatures.json.
Ensuite : python3 integration/maj_durees.py ; python3 integration/generer_docs.py ; python3 integration/controles.py.

Usage : python3 integration/ajouter_visualiser_debutant17.py [--appliquer]   (sans option : affiche le plan, ne touche à rien)
"""
import json, os, re, shutil, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
RACINE = os.path.abspath(os.path.join(DOS, '..'))
APPLIQUER = '--appliquer' in sys.argv
PJ = os.path.join(DOS, 'playlists.json')
d = json.load(open(PJ, encoding='utf-8'))

SLUG = 'une-question-plusieurs-vues'
TITRE = "Visualiser autrement dans Metabase : une question, plusieurs vues"
TITRE_MINIATURE = "Une question,\nplusieurs vues"
RANG = 17
PL, DOSSIER = 'Débutant', '1-debutant'
SRC_VIDEO = os.path.join(RACINE, 'travail', SLUG, 'hab', 'finale.mp4')
SRC_MINI = os.path.join(RACINE, 'travail', SLUG, 'hab', 'mini.png')
assert len(TITRE) <= 70, len(TITRE)


def nom_fichier(rang, titre):
    return f'{DOSSIER}/{rang:02d} - {titre.replace(" : ", " - ").replace(":", " -")}.mp4'


def git(*a):
    print('  git', *a)
    if APPLIQUER:
        subprocess.run(['git', *a], cwd=DOS, check=True)


assert not any(v['slug'] == SLUG for v in d['videos']), 'déjà intégrée'
deb = sorted([v for v in d['videos'] if v['playlist'] == PL], key=lambda v: v['rang'])
avant = next(v for v in deb if v['rang'] == RANG - 1)
assert avant['slug'] == 'new-in-metabase-53-save-questions-in-dashboards', avant['slug']
apres = next(v for v in deb if v['rang'] == RANG)
assert apres['slug'] == 'how-to-use-dashboard-filters', apres['slug']
creer = next(v for v in deb if v['slug'] == 'how-to-create-a-dashboard')

# ---------------------------------------------------------------- Débutant 17..26 -> 18..27 (vidéos, miniatures)
ren, mini = {}, []
for v in deb:
    if v['rang'] >= RANG:
        n = v['rang'] + 1
        ren[v['fichier']] = nom_fichier(n, v['titre'])
        mini.append((f"miniatures/{DOSSIER}/{v['rang']:02d}.png", f"miniatures/{DOSSIER}/{n:02d}.png"))
        v['_rang'] = n
for a, b in sorted(ren.items(), key=lambda x: x[0], reverse=True):      # du dernier au premier : noms tous distincts
    git('mv', a, b)
for a, _ in mini:
    git('mv', a, a.replace('.png', '_tmp_deplacement.png'))
for a, b in mini:
    git('mv', a.replace('.png', '_tmp_deplacement.png'), b)
FICHIER = nom_fichier(RANG, TITRE)
print(f'  copie {os.path.relpath(SRC_VIDEO, RACINE)} -> {FICHIER}')
print(f'  copie {os.path.relpath(SRC_MINI, RACINE)} -> miniatures/{DOSSIER}/{RANG:02d}.png')
if APPLIQUER:
    shutil.copyfile(SRC_VIDEO, os.path.join(DOS, FICHIER))
    shutil.copyfile(SRC_MINI, os.path.join(DOS, f'miniatures/{DOSSIER}/{RANG:02d}.png'))
    git('add', FICHIER, f'miniatures/{DOSSIER}/{RANG:02d}.png')

# ---------------------------------------------------------------- playlists.json
for v in d['videos']:
    if '_rang' in v:
        v['rang'] = v.pop('_rang')
        v['fichier'] = ren[v['fichier']]
DOC = ["https://www.metabase.com/docs/latest/dashboards/introduction",
       "https://www.metabase.com/docs/latest/dashboards/multiple-series"]
HASH = ["#Metabase", "#TableauDeBord", "#DataViz"]
nouvelle = {
    "playlist": PL, "rang": RANG, "fichier": FICHIER, "titre": TITRE,
    "description": (
        "Barres, aires, courbe ou camembert ? Dans un tableau de bord Metabase, « Visualiser autrement » change "
        "l'affichage d'une carte sans toucher à sa question, et sans en créer une nouvelle.\n\n"
        "Dans cette vidéo :\n"
        "• Ouvrir « Visualiser autrement » : mode édition du tableau de bord, barre d'outils de la carte\n"
        "• Changer le type de graphique : barres, aires, courbe\n"
        "• Retirer une dimension (la date) pour une autre vue : la part de chaque catégorie en camembert\n"
        "• Renommer la carte et sauvegarder\n"
        "• Ce qui est enregistré : la carte du tableau de bord ; la question d'origine reste inchangée\n\n"
        f"À voir avant : « {creer['titre']} » (Débutant, n° {creer['rang']:02d})\n"
        f"Vidéo suivante conseillée : « {apres['titre']} » (Débutant, n° {apres['rang']:02d})\n\n"
        "Documentation Metabase (en anglais) : " + " ; ".join(DOC) + "\n\n" + " ".join(HASH)),
    "hashtags": HASH, "duree_s": 0.0, "duree": "0:00",     # maj_durees.py
    "ancien_nom": "(nouvelle vidéo, 1re partie de l'Intermédiaire 15)",
    "slug": SLUG, "documentation": DOC, "prerequis": [creer['titre']], "pro_enterprise": False,
    "creation": "10 décembre 2026 : 1re partie de l'Intermédiaire 15 « Combiner des graphiques dans un tableau de bord "
                "Metabase » refaite en vidéo Débutant autonome (nouvelle prise, projets/une-question-plusieurs-vues/)",
}
d['videos'].append(nouvelle)
nv, n = re.subn(r'^Vidéo suivante conseillée : .*$', f'Vidéo suivante conseillée : « {TITRE} » (X, n° 0)',
                avant['description'], flags=re.M)
assert n == 1
avant['description'] = nv
d['videos'].sort(key=lambda v: (['Débutant', 'Intermédiaire', 'Avancé'].index(v['playlist']), v['rang']))
par_titre = {v['titre']: v for v in d['videos']}


def renvoi(m):
    c = par_titre[m.group(1)]                  # KeyError = renvoi vers un titre inconnu : à corriger à la main
    return f"« {m.group(1)} » ({c['playlist']}, n° {c['rang']:02d})"


for v in d['videos']:
    v['description'] = re.sub(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé|X), n° \d+\)', renvoi, v['description'])
for p in d['playlists']:
    p['nombre'] = sum(v['playlist'] == p['playlist'] for v in d['videos'])

# ---------------------------------------------------------------- renommages.json (anciens liens -> fichier actuel)
RJ = os.path.join(ICI, 'renommages.json')
R = json.load(open(RJ, encoding='utf-8'))
R = {k: (ren.get(val, val) if val else val) for k, val in R.items()}
for a, b in ren.items():
    R[a] = b
for b in ren.values():
    R[b] = b
R[FICHIER] = FICHIER
# ---------------------------------------------------------------- pourquoi.json
PQ = os.path.join(ICI, 'pourquoi.json')
Q = json.load(open(PQ, encoding='utf-8'))
Q[SLUG] = ("Juste après Enregistrer une question dans un tableau de bord : même mode édition, et une question peut "
           "s'afficher de plusieurs façons sans être dupliquée ; avant les filtres de tableau de bord.")
# ---------------------------------------------------------------- _refontes/titres_miniatures.json
TJ = os.path.join(DOS, '_refontes', 'titres_miniatures.json')
T = json.load(open(TJ, encoding='utf-8'))
T['videos'].append({"fichier": FICHIER, "playlist": PL, "titre": TITRE, "titre_miniature": TITRE_MINIATURE,
                    "playlist_miniature": PL, "fin": "remplacer", "coupe": 56.93, "vignette": 19.97, "habiller": False,
                    "note": "Habillée le 10/12/2026 depuis travail/une-question-plusieurs-vues/video.mp4 (--mode remplacer "
                            "--coupe 56.93 : en mode contenu, l'image figée était celle d'avant le dernier geste du "
                            "curseur), puis ajouter_fin.py --depuis-carte ; ne pas rehabiller."})

print(f"ajoutée : {FICHIER}\n{len(ren)} vidéos Débutant +1 ; {len(mini)} miniatures\n"
      f"Débutant {avant['rang']:02d} « {avant['titre']} » : vidéo suivante -> cette vidéo")
if APPLIQUER:
    for chemin, obj in ((PJ, d), (RJ, R), (PQ, Q), (TJ, T)):
        json.dump(obj, open(chemin, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(chemin, 'a', encoding='utf-8').write('\n')
    print('appliqué')
