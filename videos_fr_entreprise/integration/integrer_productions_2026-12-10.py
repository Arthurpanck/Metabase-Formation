#!/usr/bin/env python3
"""Intégration du 10 décembre 2026 (soir) : six vidéos produites (voix Clémence, habillées) entrent dans les playlists.

Débutant (27 -> 29) :
- 06 « Types de colonnes dans Metabase : type de données et type sémantique » (création, projets/types-de-colonnes/)
  entre Résumer (05) et l'import CSV (06 -> 07) ;
- 24 « Collections et droits Metabase : ranger et partager son travail » (création,
  projets/droits-utilisateur-collections/) après l'Alerte (22 -> 23), avant Documents (23 -> 25).
Intermédiaire (18 -> 20) :
- 14 « Carte arborescente dans Metabase : la part de chaque élément d'un tout » (création, projets/carte-arborescente/)
  après Sankey (13) ; Boîte à moustaches 14 -> 15 ;
- 16 « Répartition et total sur un même graphique Metabase, sans SQL » (création, projets/combiner-series-sans-sql/)
  REMPLACE « Combiner des graphiques dans un tableau de bord Metabase » (ancienne 15, retirée : sa 1re partie est
  devenue Débutant 17 « Visualiser autrement », la 3e partie, l'entonnoir, est abandonnée) ;
- 17 « Explorer et filtrer un tableau de bord Metabase : clic et filtres liés » et 18 « Naviguer entre tableaux de bord
  Metabase : de la liste à la fiche » REMPLACENT « Tableaux de bord interactifs Metabase : explorer, filtrer, naviguer »
  (ancienne 16, coupée en deux par remontage, projets/interactive-dashboards-in-depth/en_deux/) ;
- Événements 17 -> 19, Graphiques trompeurs 18 -> 20.

Met à jour : vidéos et miniatures (git mv / rm / copie), playlists.json (entrées, « Vidéo suivante conseillée » des
voisines, renvois « « Titre » (Playlist, n° NN) » recalculés partout, prérequis, nombre), renommages.json (anciens
chemins -> fichier actuel ; vidéos remplacées -> leur remplaçante), pourquoi.json, _refontes/titres_miniatures.json.
Ensuite : maj_durees.py ; generer_docs.py ; controles.py.

Usage : python3 integration/integrer_productions_2026-12-10.py [--appliquer]   (sans option : plan seul)
"""
import json, os, re, shutil, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
RACINE = os.path.abspath(os.path.join(DOS, '..'))
APPLIQUER = '--appliquer' in sys.argv
PJ = os.path.join(DOS, 'playlists.json')
d = json.load(open(PJ, encoding='utf-8'))
DOSSIERS = {'Débutant': '1-debutant', 'Intermédiaire': '2-intermediaire', 'Avancé': '3-avance'}
ORDRE_PL = ['Débutant', 'Intermédiaire', 'Avancé']
R_ = lambda *p: os.path.join(RACINE, *p)


def fiche(chemin):
    return json.load(open(R_(chemin), encoding='utf-8'))


def nom_fichier(pl, rang, titre):
    return f'{DOSSIERS[pl]}/{rang:02d} - {titre.replace(" : ", " - ").replace(":", " -")}.mp4'


def git(*a):
    print('  git', *a)
    if APPLIQUER:
        subprocess.run(['git', *a], cwd=DOS, check=True)


par_slug = {v['slug']: v for v in d['videos']}
ANCIEN_COMBINER = par_slug['new-in-metabase-55-new-ways-to-visualize']
ANCIEN_INTERACTIFS = par_slug['interactive-dashboards-in-depth']
assert ANCIEN_COMBINER['rang'] == 15 and ANCIEN_INTERACTIFS['rang'] == 16

# ------------------------------------------------------------------------------------------- nouvelles vidéos
NOUV = []


def nouvelle(f, slug, source_video, source_mini, titre_mini, creation, pourquoi, coupe_note, extra=None):
    e = {"playlist": f['playlist'], "titre": f['titre'], "description": f['description'].rstrip(),
         "hashtags": f['hashtags'], "duree_s": 0.0, "duree": "0:00", "ancien_nom": "(nouvelle vidéo)", "slug": slug,
         "documentation": f['documentation'], "prerequis": f.get('prerequis', []),
         "pro_enterprise": f.get('pro_enterprise', False), "creation": creation}
    if extra:
        e.update(extra)
    assert len(e['titre']) <= 70, (e['titre'], len(e['titre']))
    e['_src'], e['_mini'], e['_tm'], e['_pq'], e['_note'] = source_video, source_mini, titre_mini, pourquoi, coupe_note
    NOUV.append(e)
    return e


fT = fiche('videos_fr_entreprise/_refontes/types-de-colonnes/fiche.json')
TYPES = nouvelle(fT, 'types-de-colonnes', 'videos_fr_entreprise/_refontes/types-de-colonnes/video.mp4',
                 'videos_fr_entreprise/_refontes/types-de-colonnes/miniature.png', fT['titre_miniature'],
                 "10 décembre 2026 : création originale (projets/types-de-colonnes/), voix Clémence, 2 passes de QA",
                 "Juste après Filtrer et Résumer : explique pourquoi leurs options changent d'une colonne à l'autre "
                 "(type de données, type sémantique) ; prépare l'import CSV, où Metabase devine le type des colonnes.",
                 "Habillée par la session de production (miniature 2,5 s, carte et fin animée communes) ; ne pas rehabiller.")
fD = fiche('videos_fr_entreprise/_refontes/droits-utilisateur-collections/fiche.json')
DROITS = nouvelle(fD, 'droits-utilisateur-collections', fD['fichier'], fD['miniature'], fD['titre_miniature'],
                  "10 décembre 2026 : création originale, point de vue utilisateur non administrateur "
                  "(projets/droits-utilisateur-collections/), voix Clémence, QA indépendante",
                  "Clôt le bloc « partager » (export, abonnement, alerte) : qui voit quoi selon la collection où l'on "
                  "range ; réutilise l'enregistrement dans un tableau de bord.",
                  "Habillée par la session de production ; ne pas rehabiller.")
fA = fiche('projets/carte-arborescente/fiche.json')
ARBO = nouvelle(fA, 'carte-arborescente', fA['fichier'], fA['miniature'], fA['titre_miniature'],
                "10 décembre 2026 : création originale (projets/carte-arborescente/), voix Clémence",
                fA['pourquoi'] + ' ' + fA['pourquoi_ici'],
                "Habillée par la session de production (habiller.py --mode contenu puis ajouter_fin.py --depuis-carte) ; "
                "ne pas rehabiller.")
fC = fiche('projets/combiner-series-sans-sql/fiche.json')
REPART = nouvelle(fC, 'combiner-series-sans-sql', fC['fichier_livre'], fC['miniature'], fC['titre_miniature'],
                  "10 décembre 2026 : création originale (projets/combiner-series-sans-sql/), remplace « Combiner des "
                  "graphiques dans un tableau de bord Metabase » (sa 1re partie est devenue Débutant « Visualiser "
                  "autrement »)", fC['pourquoi'],
                  "Habillée par la session de production ; ne pas rehabiller.")
E2 = 'projets/interactive-dashboards-in-depth/en_deux/'
f1, f2 = fiche(E2 + 'fiche_1.json'), fiche(E2 + 'fiche_2.json')
EXPLO = nouvelle(f1, 'interactive-dashboards-explorer-filtrer', E2 + os.path.basename(f1['fichier_propose']),
                 E2 + 'miniature_1.png', f1['titre_miniature'],
                 "10 décembre 2026 : 1re moitié de « Tableaux de bord interactifs Metabase : explorer, filtrer, naviguer » "
                 "(remontage sans nouvelle prise, voir en_deux/RAPPORT.md)", f1['pourquoi_ici'],
                 "Remontée et habillée par la session « interactifs en deux » ; ne pas rehabiller.")
NAVIG = nouvelle(f2, 'interactive-dashboards-naviguer', E2 + os.path.basename(f2['fichier_propose']),
                 E2 + 'miniature_2.png', f2['titre_miniature'],
                 "10 décembre 2026 : 2e moitié de « Tableaux de bord interactifs Metabase : explorer, filtrer, naviguer » "
                 "(remontage sans nouvelle prise, voir en_deux/RAPPORT.md)", f2['pourquoi_ici'],
                 "Remontée et habillée par la session « interactifs en deux » ; ne pas rehabiller.")
for e in NOUV:
    assert os.path.isfile(R_(e['_src'])), e['_src']
    assert os.path.isfile(R_(e['_mini'])), e['_mini']
    assert e['slug'] not in par_slug, ('déjà intégrée', e['slug'])

# ------------------------------------------------------------------------------------------- ordre voulu (slugs)
cur = {pl: [v['slug'] for v in sorted((v for v in d['videos'] if v['playlist'] == pl), key=lambda v: v['rang'])]
       for pl in ORDRE_PL}
deb = cur['Débutant']
deb.insert(deb.index('how-to-summarize-data') + 1, TYPES['slug'])
deb.insert(deb.index('create-an-alert') + 1, DROITS['slug'])
inter = cur['Intermédiaire']
inter.insert(inter.index('sankey-charts') + 1, ARBO['slug'])
i = inter.index(ANCIEN_COMBINER['slug']); inter[i:i + 1] = [REPART['slug']]
i = inter.index(ANCIEN_INTERACTIFS['slug']); inter[i:i + 1] = [EXPLO['slug'], NAVIG['slug']]
assert inter[-2:] == ['events-and-timelines', 'graphiques-trompeurs-et-axes'], inter[-2:]
assert deb[5] == 'types-de-colonnes' and deb[23] == 'droits-utilisateur-collections', (deb[5], deb[23])
assert inter[13:18] == ['carte-arborescente', 'new-in-metabase-59-boxplot-charts', 'combiner-series-sans-sql',
                        'interactive-dashboards-explorer-filtrer', 'interactive-dashboards-naviguer'], inter[13:18]

# ------------------------------------------------------------------------------------------- fichiers
ren = {}                                 # ancien chemin -> nouveau (vidéos)
mini = []                                # (ancien png, nouveau png)
RETIREES = [ANCIEN_COMBINER, ANCIEN_INTERACTIFS]
REMPLACANTE = {ANCIEN_COMBINER['fichier']: None, ANCIEN_INTERACTIFS['fichier']: None}
for v in RETIREES:
    git('rm', '-q', v['fichier'], f"miniatures/{DOSSIERS[v['playlist']]}/{v['rang']:02d}.png")
d['videos'] = [v for v in d['videos'] if v not in RETIREES]
par_slug = {v['slug']: v for v in d['videos']}
for e in NOUV:
    par_slug[e['slug']] = e
for pl in ORDRE_PL:
    for n, slug in enumerate(cur[pl], 1):
        v = par_slug[slug]
        if '_src' in v:
            v['rang'], v['fichier'] = n, nom_fichier(pl, n, v['titre'])
        elif v['rang'] != n:
            nf = nom_fichier(pl, n, v['titre'])
            assert nf != v['fichier']
            ren[v['fichier']] = nf
            mini.append((f"miniatures/{DOSSIERS[pl]}/{v['rang']:02d}.png", f"miniatures/{DOSSIERS[pl]}/{n:02d}.png"))
            v['_rang'] = n
for a in ren:                                   # deux temps : aucun nom ne se recouvre en cours de route
    git('mv', a, a + '.tmp_deplacement')
for a, b in ren.items():
    git('mv', a + '.tmp_deplacement', b)
for a, _ in mini:
    git('mv', a, a.replace('.png', '_tmp_deplacement.png'))
for a, b in mini:
    git('mv', a.replace('.png', '_tmp_deplacement.png'), b)
for e in NOUV:
    m = f"miniatures/{DOSSIERS[e['playlist']]}/{e['rang']:02d}.png"
    print(f"  copie {e['_src']} -> {e['fichier']}\n  copie {e['_mini']} -> {m}")
    if APPLIQUER:
        shutil.copyfile(R_(e['_src']), os.path.join(DOS, e['fichier']))
        shutil.copyfile(R_(e['_mini']), os.path.join(DOS, m))
        git('add', e['fichier'], m)
for v in d['videos']:
    if '_rang' in v:
        v['rang'] = v.pop('_rang')
        v['fichier'] = ren[v['fichier']]
REMPLACANTE[ANCIEN_COMBINER['fichier']] = REPART['fichier']
REMPLACANTE[ANCIEN_INTERACTIFS['fichier']] = EXPLO['fichier']

# ------------------------------------------------------------------------------------------- playlists.json
PQ = os.path.join(ICI, 'pourquoi.json')
Q = json.load(open(PQ, encoding='utf-8'))
TJ = os.path.join(DOS, '_refontes', 'titres_miniatures.json')
T = json.load(open(TJ, encoding='utf-8'))
T['videos'] = [x for x in T['videos'] if x.get('titre') not in (ANCIEN_COMBINER['titre'], ANCIEN_INTERACTIFS['titre'])]
for e in NOUV:
    Q[e['slug']] = e.pop('_pq')
    T['videos'].append({"fichier": e['fichier'], "playlist": e['playlist'], "titre": e['titre'],
                        "titre_miniature": e.pop('_tm'), "playlist_miniature": e['playlist'], "habiller": False,
                        "note": e.pop('_note')})
    e.pop('_src'); e.pop('_mini')
    d['videos'].append(e)
Q.pop(ANCIEN_COMBINER['slug'], None)
Q.pop(ANCIEN_INTERACTIFS['slug'], None)
d['videos'].sort(key=lambda v: (ORDRE_PL.index(v['playlist']), v['rang']))
par_slug = {v['slug']: v for v in d['videos']}
par_titre = {v['titre']: v for v in d['videos']}
REMPL_TITRE = {ANCIEN_COMBINER['titre']: REPART['titre'], ANCIEN_INTERACTIFS['titre']: EXPLO['titre']}


def suivante(slug, cible):
    v, c = par_slug[slug], par_slug[cible]
    nv, n = re.subn(r'^Vidéo suivante conseillée : .*$', f"Vidéo suivante conseillée : « {c['titre']} » (X, n° 0)",
                    v['description'], flags=re.M)
    assert n == 1, slug
    v['description'] = nv


for a, b in [('how-to-summarize-data', 'types-de-colonnes'), ('types-de-colonnes', 'importer-csv-preparer-ses-donnees'),
             ('create-an-alert', 'droits-utilisateur-collections'),
             ('droits-utilisateur-collections', 'documents-metabase-debutant'),
             ('sankey-charts', 'carte-arborescente'), ('carte-arborescente', 'new-in-metabase-59-boxplot-charts'),
             ('new-in-metabase-59-boxplot-charts', 'combiner-series-sans-sql'),
             ('combiner-series-sans-sql', 'interactive-dashboards-explorer-filtrer'),
             ('interactive-dashboards-explorer-filtrer', 'interactive-dashboards-naviguer'),
             ('interactive-dashboards-naviguer', 'events-and-timelines')]:
    suivante(a, b)


def renvoi(m):
    t = REMPL_TITRE.get(m.group(1), m.group(1))
    c = par_titre[t]                           # KeyError = renvoi vers un titre inconnu : à corriger à la main
    return f"« {t} » ({c['playlist']}, n° {c['rang']:02d})"


for v in d['videos']:
    v['description'] = re.sub(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé|X)(?:, n° \d+)?\)', renvoi,
                              v['description'])
    if 'prerequis' in v:
        v['prerequis'] = [REMPL_TITRE.get(p, p) for p in v['prerequis']]
        for p in v['prerequis']:
            assert p in par_titre, (v['slug'], p)
    for t in REMPL_TITRE:
        assert t not in v['description'], (v['slug'], t)
for p in d['playlists']:
    p['nombre'] = sum(v['playlist'] == p['playlist'] for v in d['videos'])

# ------------------------------------------------------------------------------------------- renommages.json
RJ = os.path.join(ICI, 'renommages.json')
R = json.load(open(RJ, encoding='utf-8'))
tout = dict(ren); tout.update(REMPLACANTE)
R = {k: (tout.get(val, val) if val else val) for k, val in R.items()}
for a, b in tout.items():
    R[a] = b
for v in d['videos']:
    R[v['fichier']] = v['fichier']

for pl in ORDRE_PL:
    print(f"\n{pl} ({sum(v['playlist'] == pl for v in d['videos'])}) :")
    for v in d['videos']:
        if v['playlist'] == pl and (v['slug'] in [e['slug'] for e in NOUV] or v['fichier'] in ren.values()):
            print(f"  {v['rang']:02d} {'NOUVELLE ' if v['slug'] in [e['slug'] for e in NOUV] else ''}{v['titre']}")
print(f"\nretirées : {ANCIEN_COMBINER['titre']} ; {ANCIEN_INTERACTIFS['titre']}")
if APPLIQUER:
    for chemin, obj in ((PJ, d), (RJ, R), (PQ, Q), (TJ, T)):
        json.dump(obj, open(chemin, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(chemin, 'a', encoding='utf-8').write('\n')
    print('appliqué')
