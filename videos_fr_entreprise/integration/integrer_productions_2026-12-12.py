#!/usr/bin/env python3
"""Intégration du 12 décembre 2026 : les livraisons des 10, 11 et 12 décembre entrent dans les playlists (61 → 59 vidéos,
dont la Power BI déjà retirée le 11 décembre par retrait_avance12.py : 60 → 59 ici).

Débutant (29 → 29) :
- 18 « Visualiser autrement » : ouverture en motion design (1:03 → 1:23), même titre, même miniature ;
- 19 « Filtres de tableau de bord Metabase : les 7 types, créer et relier » (version longue, 8:33), nouveau titre,
  nouvelle miniature (remplace « … : créer, relier et configurer », même slug).
Intermédiaire (20 → 20) :
- 05 « Jointures Metabase : relier plusieurs tables et choisir le bon type » (refonte, 4:56) ; elle absorbe l'ancienne
  06 « Jointure sur une expression personnalisée dans Metabase », RETIRÉE ;
- Modèles 07 → 06 ; 07 NOUVELLE « Métadonnées d'un modèle Metabase : noms, descriptions et types » (2:19) ;
- 08 « Métriques Metabase : créer, réutiliser et ventiler un calcul officiel » (refonte, 4:57) ;
- 16 « Graphique complexe dans Metabase : au-delà du graphique combiné » (même vidéo, ouverture refaite, 4:33) ;
- 17 « Filtrage croisé et filtres liés dans un tableau de bord Metabase » (4:32) REMPLACE « Explorer et filtrer un
  tableau de bord Metabase : clic et filtres liés ».
Avancé (11 → 10) :
- 01 motion design refait (même titre, même miniature) ; 02 Éditeur SQL corrigé ; 03 NOUVELLE « Les briques du SQL » ;
  04 Requêtes SQL allégée ; 05 « Filtres de champ et regroupement temporel en SQL dans Metabase » (fusion ex-06 +
  ex-07, l'ex-07 « Regroupement temporel en SQL » est RETIRÉE) ; 06 « Paramètres SQL simples dans Metabase : listes,
  filtres facultatifs, IN » (fusion ex-04 + ex-05, l'ex-05 « Variable SQL à plusieurs valeurs avec IN » est RETIRÉE) ;
  07 Relier un filtre de tableau de bord (allégée + regroupement temporel) ; 08 « Extraits SQL Metabase : écrire une
  fois, réutiliser partout » (refaite) ; 09 Metabot et SQL ; 10 Transformations (ouverture enrichie).

Toutes les vidéos sont prises telles que livrées (aucun rendu, aucun crédit ElevenLabs).
Met à jour : vidéos et miniatures (git rm / mv / copie), playlists.json (entrées, « À voir avant » reconstruit depuis
les prérequis, « Vidéo suivante conseillée » = vidéo suivante du parcours, renvois « « Titre » (Playlist, n° NN) »
recalculés partout, titres remplacés, description et nombre des playlists), renommages.json, pourquoi.json,
_refontes/titres_miniatures.json. Ensuite : maj_durees.py ; generer_docs.py ; controles.py.

Usage : python3 integration/integrer_productions_2026-12-12.py [--appliquer]   (sans option : plan seul)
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
DATE = '12 décembre 2026'


def fiche(chemin):
    return json.load(open(R_(chemin), encoding='utf-8'))


def nom_fichier(pl, rang, titre):
    return f'{DOSSIERS[pl]}/{rang:02d} - {re.sub(r"\s*:\s*", " - ", titre)}.mp4'


def mini(pl, rang):
    return f'miniatures/{DOSSIERS[pl]}/{rang:02d}.png'


def git(*a):
    print('  git', *a)
    if APPLIQUER:
        subprocess.run(['git', *a], cwd=DOS, check=True)


par_slug = {v['slug']: v for v in d['videos']}
AVANT = {s: dict(fichier=v['fichier'], mini=mini(v['playlist'], v['rang']), titre=v['titre'], rang=v['rang'])
         for s, v in par_slug.items()}
assert len(d['videos']) == 60, len(d['videos'])

# ------------------------------------------------------------------------------------------- livraisons
# slug -> {fiche, src (vidéo livrée), mini (PNG livré ou None = garder l'actuelle), note, champs repris de la fiche}
P = 'projets/'
L = {}


def livraison(slug, f, src, mini_src, note, titre_mini=None, nouveau_slug=None, garder_description=False):
    L[slug] = dict(f=f, src=src, mini=mini_src, note=note, titre_mini=titre_mini or (f or {}).get('titre_miniature'),
                   nouveau_slug=nouveau_slug, garder_description=garder_description)


V = P + 'une-question-plusieurs-vues/motion/'
livraison('une-question-plusieurs-vues', fiche(V + 'fiche.json'),
          V + '18 - Visualiser autrement dans Metabase - une question, plusieurs vues.mp4', None,
          f"{DATE} (livrée le 11) : ouverture en motion design (« Pourquoi Visualiser autrement ? »), 1re phrase retirée, "
          "démonstration inchangée ; 1:03 → 1:23 (projets/une-question-plusieurs-vues/motion/)")
F = P + 'filtres-tableau-de-bord-section-regroupement/types/'
livraison('how-to-use-dashboard-filters', fiche(F + 'fiche.json'),
          F + 'Filtres de tableau de bord Metabase - les 7 types, créer et relier.mp4', F + 'miniature.png',
          f"{DATE} (livrée le 11) : version longue, les 7 types de filtres démontrés (Emplacement, Nombre, Booléen, ID "
          "ajoutés) et diapositive récapitulative ; nouveau titre, nouvelle miniature ; 7:04 → 8:33 "
          "(projets/filtres-tableau-de-bord-section-regroupement/types/)")
J = P + 'from-xlookup-to-database-joins/refonte/'
livraison('from-xlookup-to-database-joins', fiche(J + 'fiche.json'),
          J + 'Jointures Metabase - relier plusieurs tables et choisir le bon type.mp4',
          J + 'Jointures Metabase - relier plusieurs tables et choisir le bon type - miniature.png',
          f"{DATE} : refonte (pourquoi joindre, la clé, la démonstration, les 4 types) ; absorbe l'ancienne Intermédiaire 06 "
          "« Jointure sur une expression personnalisée dans Metabase » (partie « Pour aller plus loin ») ; nouveau titre, "
          "nouvelle miniature (projets/from-xlookup-to-database-joins/refonte/)")
M = P + 'metadonnees-modele/'
livraison('metadonnees-modele', fiche(M + 'fiche.json'),
          M + "Métadonnées d'un modèle Metabase - noms, descriptions et types.mp4",
          M + "Métadonnées d'un modèle Metabase - noms, descriptions et types - miniature.png",
          f"{DATE} (livrée le 11) : création originale (projets/metadonnees-modele/), voix Clémence, motion design + "
          "démonstration réelle (Metabase 0.65.9.3), QA indépendante")
MT = P + 'what-is-a-metric/refonte/'
livraison('what-is-a-metric', fiche(MT + 'fiche.json'),
          MT + 'Métriques Metabase - créer, réutiliser et ventiler un calcul officiel.mp4',
          MT + 'Métriques Metabase - créer, réutiliser et ventiler un calcul officiel - miniature.png',
          f"{DATE} (livrée le 11) : refonte complète (ouverture motion design, création d'une métrique et d'un taux, "
          "ventilations, bonnes pratiques) ; nouveau titre, nouvelle miniature ; 1:26 → 4:57 "
          "(projets/what-is-a-metric/refonte/)")
C = P + 'combiner-series-sans-sql/complexe/'
livraison('combiner-series-sans-sql', fiche(C + 'fiche.json'),
          C + 'Graphique complexe dans Metabase - au-delà du graphique combiné.mp4', C + 'miniature.png',
          f"{DATE} (livrée le 11) : ouverture en motion design (graphique combiné / graphique complexe), redites retirées ; "
          "nouveau titre, nouvelle miniature ; 4:06 → 4:33 (projets/combiner-series-sans-sql/complexe/)")
X = P + 'interactive-dashboards-in-depth/filtrage_croise/'
livraison('interactive-dashboards-explorer-filtrer', fiche(X + 'fiche.json'),
          X + 'Filtrage croisé et filtres liés dans un tableau de bord Metabase.mp4',
          X + 'Filtrage croisé et filtres liés dans un tableau de bord Metabase - miniature.png',
          f"{DATE} (livrée le 11) : remplace « Explorer et filtrer un tableau de bord Metabase : clic et filtres liés » ; "
          "recentrée sur le filtrage croisé et les filtres liés (exploration au clic retirée, déjà en Débutant), "
          "ouverture en motion design ; 5:30 → 4:32 (projets/interactive-dashboards-in-depth/filtrage_croise/)",
          nouveau_slug='interactive-dashboards-filtrage-croise')
livraison('how-metabase-works-with-your-database', None,
          P + 'how-metabase-works-with-your-database/motion2/01 - Metabase et votre base - SQL, cache, modèles et '
              'transformations.mp4', None,
          f"{DATE} (livrée le 11) : motion design refait (même voix, même durée, même miniature) "
          "(projets/how-metabase-works-with-your-database/motion2/)", garder_description=True)
livraison('intro-to-the-sql-editor', fiche(P + 'intro-to-the-sql-editor/correctifs/fiche.json'),
          P + 'intro-to-the-sql-editor/correctifs/video.mp4', None,
          f"{DATE} : remontage (carte des autorisations « Créer des requêtes », renvoi final vers « Les briques du SQL ») ; "
          "1:08 → 1:22 (projets/intro-to-the-sql-editor/correctifs/)")
B = P + 'sql-briques/livraison/'
livraison('sql-briques', fiche(B + 'fiche.json'),
          B + 'Les briques du SQL dans Metabase - WHERE, GROUP BY, JOIN, CASE WHEN.mp4',
          B + 'Les briques du SQL dans Metabase - WHERE, GROUP BY, JOIN, CASE WHEN - miniature.png',
          f"{DATE} : création originale (projets/sql-briques/), voix Clémence, Metabase 0.65.9.4, QA indépendante")
livraison('sql-ordre-cte-decoupage', fiche(P + 'sql-ordre-cte-decoupage/correctifs/fiche.json'),
          P + 'sql-ordre-cte-decoupage/correctifs/video.mp4', None,
          f"{DATE} : allégée (s'appuie sur « Les briques du SQL »), carte « modèle » ajoutée ; 6:57 → 6:19 "
          "(projets/sql-ordre-cte-decoupage/correctifs/)")
FC = P + 'field-filters-smart-filters-for-sql-questions/fusion/'
livraison('field-filters-smart-filters-for-sql-questions', fiche(FC + 'fiche.json'),
          FC + '05 - Filtres de champ et regroupement temporel en SQL dans Metabase.mp4', FC + 'miniature.png',
          f"{DATE} : fusion de l'ex-06 « Filtres de champ Metabase : des filtres intelligents pour le SQL » et de l'ex-07 "
          "« Regroupement temporel en SQL dans Metabase : année, trimestre, mois » (retirée) ; nouveau titre, nouvelle "
          "miniature (projets/field-filters-smart-filters-for-sql-questions/fusion/)")
SP = P + 'sql-parameters-and-filters/fusion/'
livraison('sql-parameters-and-filters', fiche(SP + 'fiche.json'), SP + 'video.mp4', SP + 'miniature.png',
          f"{DATE} : fusion de l'ex-04 « Paramètres SQL dans Metabase : variables, listes, filtres facultatifs » et de "
          "l'ex-05 « Variable SQL à plusieurs valeurs dans Metabase avec IN » (retirée) ; nouveau titre, nouvelle miniature "
          "(projets/sql-parameters-and-filters/fusion/)")
livraison('how-to-set-up-dashboard-filters-for-sql-queries',
          fiche(P + 'how-to-set-up-dashboard-filters-for-sql-queries/allegee/fiche.json'),
          P + 'how-to-set-up-dashboard-filters-for-sql-queries/allegee/video.mp4', None,
          f"{DATE} : allégée (introduction remplacée par un rappel des deux vidéos précédentes) et section « Regroupement "
          "temporel » filmée en 0.65.9.4 ; 6:39 → 5:17 (projets/how-to-set-up-dashboard-filters-for-sql-queries/allegee/)")
EX = P + 'new-in-metabase-57-parameters-in-sql-snippets/refonte/'
livraison('new-in-metabase-57-parameters-in-sql-snippets', fiche(EX + 'fiche.json'),
          EX + 'Extraits SQL Metabase - écrire une fois, réutiliser partout.mp4',
          EX + 'Extraits SQL Metabase - écrire une fois, réutiliser partout - miniature.png',
          f"{DATE} : refaite (pourquoi un extrait, créer, insérer, modifier une fois, puis la démonstration des paramètres "
          "reprise) ; nouveau titre, nouvelle miniature ; 0:54 → 2:54 (projets/new-in-metabase-57-parameters-in-sql-snippets/refonte/)")
TR = P + 'transformations-avance/motion_ouverture/'
livraison('transformations-avance', fiche(TR + 'fiche.json'),
          TR + '11 - Transformations Metabase - créer, enchaîner, planifier, accélérer.mp4', None,
          f"{DATE} (livrée le 11) : ouverture en motion design (pourquoi transformer, la contrepartie) à la place de la "
          "carte de titre ; reste inchangé, même miniature ; 3:35 → 4:06 (projets/transformations-avance/motion_ouverture/)")
for s, l in L.items():
    assert os.path.isfile(R_(l['src'])), l['src']
    if l['mini']:
        assert os.path.isfile(R_(l['mini'])), l['mini']
NOUVELLES = {'metadonnees-modele': 'Intermédiaire', 'sql-briques': 'Avancé'}
for s in NOUVELLES:
    assert s not in par_slug, ('déjà intégrée', s)

RETIREES = {  # slug retiré -> slug (final) qui reprend son contenu
    'new-in-metabase-56-joins-with-custom-expressions': 'from-xlookup-to-database-joins',
    'new-in-metabase-56-select-multiple-values-in-sql-variables': 'sql-parameters-and-filters',
    'new-in-metabase-56-time-grouping-parameters-in-sql': 'field-filters-smart-filters-for-sql-questions',
}
REMPLACEES = {'interactive-dashboards-explorer-filtrer': 'interactive-dashboards-filtrage-croise'}

# ------------------------------------------------------------------------------------------- ordre final (slugs)
ORDRE = {
    'Débutant': [v['slug'] for v in sorted((v for v in d['videos'] if v['playlist'] == 'Débutant'), key=lambda v: v['rang'])],
    'Intermédiaire': ['expressions-personnalisees', 'new-in-metabase-54-custom-expression-ui-and-new-functions',
                      'fonction-if-et-case', 'new-in-metabase-56-reference-already-defined-aggregations',
                      'from-xlookup-to-database-joins', 'models-single-source-of-truth', 'metadonnees-modele',
                      'what-is-a-metric', 'new-in-metabase-51-add-more-context-in-your-tooltips',
                      'highlight-one-bar-in-a-bar-chart', 'year-over-year-charts', 'visualizing-data-with-maps',
                      'sankey-charts', 'carte-arborescente', 'new-in-metabase-59-boxplot-charts', 'combiner-series-sans-sql',
                      'interactive-dashboards-filtrage-croise', 'interactive-dashboards-naviguer', 'events-and-timelines',
                      'graphiques-trompeurs-et-axes'],
    'Avancé': ['how-metabase-works-with-your-database', 'intro-to-the-sql-editor', 'sql-briques', 'sql-ordre-cte-decoupage',
               'field-filters-smart-filters-for-sql-questions', 'sql-parameters-and-filters',
               'how-to-set-up-dashboard-filters-for-sql-queries', 'new-in-metabase-57-parameters-in-sql-snippets',
               'metabot-sql-avance', 'transformations-avance'],
}
assert len(ORDRE['Débutant']) == 29 and len(ORDRE['Intermédiaire']) == 20 and len(ORDRE['Avancé']) == 10

# ------------------------------------------------------------------------------------------- titres
T_ANCIEN = {s: v['titre'] for s, v in par_slug.items()}
T = {}                                                     # slug final -> titre final
for pl in ORDRE_PL:
    for s in ORDRE[pl]:
        src = {v: k for k, v in REMPLACEES.items()}.get(s, s)
        T[s] = L[src]['f']['titre'] if src in L and L[src]['f'] else T_ANCIEN[src]
REMPL_TITRE = {}                                           # ancien titre -> titre final
for s, t in T_ANCIEN.items():
    cible = REMPLACEES.get(s) or RETIREES.get(s) or s
    if t != T[cible]:
        REMPL_TITRE[t] = T[cible]
REMPL_TITRE['Les briques du SQL'] = T['sql-briques']     # titre court cité par des fiches
REMPL_TITRE['De Power BI à Metabase : retrouver vos habitudes étape par étape'] = None   # retirée le 11 décembre
for a, b in REMPL_TITRE.items():
    print(f'  titre : « {a} » → « {b} »')
for t in T.values():
    assert len(t) <= 70, (t, len(t))

# ------------------------------------------------------------------------------------------- entrées playlists.json
par_slug_final = {}
for s in list(par_slug):
    if s in RETIREES:
        continue
    v = par_slug[s]
    if s in REMPLACEES:
        v = dict(v)
    par_slug_final[REMPLACEES.get(s, s)] = v


def appliquer_fiche(v, l, s):
    f = l['f']
    v['titre'] = f['titre']
    if not l['garder_description']:
        v['description'] = f['description'].rstrip()
        v['hashtags'] = f['hashtags']
        v['documentation'] = f.get('documentation', v.get('documentation', []))
        v['pro_enterprise'] = f.get('pro_enterprise', False)


for s, l in L.items():
    cible = REMPLACEES.get(s, s)
    if s in NOUVELLES:
        f = l['f']
        v = {"playlist": NOUVELLES[s], "rang": 0, "fichier": "", "titre": f['titre'], "description": '', "hashtags": [],
             "duree_s": 0.0, "duree": "0:00", "ancien_nom": "(nouvelle vidéo)", "slug": s, "documentation": [],
             "prerequis": [], "pro_enterprise": False, "creation": l['note']}
        par_slug_final[s] = v
    else:
        v = par_slug_final[cible]
        if s in REMPLACEES:
            v['slug'] = cible
            v['ancien_nom'] = '(nouvelle vidéo)'
            v.pop('creation', None)
            v['creation'] = l['note']
        else:
            v['refonte'] = l['note'] + (f" ; avant : {v['refonte']}" if v.get('refonte') else '')
    if l['f']:
        appliquer_fiche(v, l, s)
assert set(par_slug_final) == {s for pl in ORDRE_PL for s in ORDRE[pl]}, set(par_slug_final) ^ {s for pl in ORDRE_PL for s in ORDRE[pl]}

# prérequis explicites (les fiches citent parfois des titres provisoires)
PREREQ = {
    'sql-ordre-cte-decoupage': [T['sql-briques']],
    'sql-parameters-and-filters': [T['field-filters-smart-filters-for-sql-questions']],
    'how-to-set-up-dashboard-filters-for-sql-queries': [T['field-filters-smart-filters-for-sql-questions'],
                                                        T['sql-parameters-and-filters'], T['how-to-use-dashboard-filters']],
    'new-in-metabase-57-parameters-in-sql-snippets': [T['field-filters-smart-filters-for-sql-questions'],
                                                      T['sql-parameters-and-filters']],
}
for s, v in par_slug_final.items():
    if s in PREREQ:
        v['prerequis'] = PREREQ[s]
    elif (REMPLACEES_INV := {b: a for a, b in REMPLACEES.items()}).get(s, s) in L and L[REMPLACEES_INV.get(s, s)]['f']:
        v['prerequis'] = list(L[REMPLACEES_INV.get(s, s)]['f'].get('prerequis', []))
    nv = []
    for p in v.get('prerequis', []):
        p = REMPL_TITRE.get(p, p)
        if p and p not in nv:
            nv.append(p)
    v['prerequis'] = nv

# ------------------------------------------------------------------------------------------- rangs, fichiers
FINAL = []
for pl in ORDRE_PL:
    for n, s in enumerate(ORDRE[pl], 1):
        v = par_slug_final[s]
        v['playlist'], v['rang'] = pl, n
        v['fichier'] = nom_fichier(pl, n, v['titre'])
        FINAL.append(v)
par_titre = {v['titre']: v for v in FINAL}
for v in FINAL:
    for p in v['prerequis']:
        assert p in par_titre, (v['slug'], p)
        assert FINAL.index(par_titre[p]) < FINAL.index(v), (v['slug'], 'prérequis après', p)

# ------------------------------------------------------------------------------------------- opérations sur les fichiers
ren, mini_ren, a_supprimer, copies = {}, {}, [], []
REMPLACANTE = {}                                           # ancien fichier -> fichier final (renommages.json)
for s in RETIREES:
    a = AVANT[s]
    a_supprimer += [a['fichier'], a['mini']]
    REMPLACANTE[a['fichier']] = RETIREES[s]
for v in FINAL:
    s = v['slug']
    src_slug = {b: a for a, b in REMPLACEES.items()}.get(s, s)
    a = AVANT.get(src_slug)
    l = L.get(src_slug)
    if l:
        copies.append((l['src'], v['fichier']))
        if a:
            a_supprimer.append(a['fichier'])
            REMPLACANTE[a['fichier']] = s
        if l['mini']:
            copies.append((l['mini'], mini(v['playlist'], v['rang'])))
            if a:
                a_supprimer.append(a['mini'])
        else:
            assert a, s
            if a['mini'] != mini(v['playlist'], v['rang']):
                mini_ren[a['mini']] = mini(v['playlist'], v['rang'])
    else:
        if a['fichier'] != v['fichier']:
            ren[a['fichier']] = v['fichier']
            REMPLACANTE[a['fichier']] = s
        if a['mini'] != mini(v['playlist'], v['rang']):
            mini_ren[a['mini']] = mini(v['playlist'], v['rang'])
for p in a_supprimer:
    assert os.path.isfile(os.path.join(DOS, p)), p
print('\nfichiers :')
for p in a_supprimer:
    git('rm', '-q', p)
tous = list(ren.items()) + list(mini_ren.items())
for a, _ in tous:                                          # deux temps : aucun nom ne se recouvre en cours de route
    git('mv', a, a + '.tmp_deplacement')
for a, b in tous:
    git('mv', a + '.tmp_deplacement', b)
for src, dst in copies:
    print(f'  copie {src} -> {dst}')
    if APPLIQUER:
        shutil.copyfile(R_(src), os.path.join(DOS, dst))
        git('add', dst)

# ------------------------------------------------------------------------------------------- descriptions
seq = FINAL


def ref(t):
    c = par_titre[t]
    return f"« {t} » ({c['playlist']}, n° {c['rang']:02d})"


def renvoi(m):
    t = REMPL_TITRE.get(m.group(1), m.group(1))
    assert t, ('renvoi vers une vidéo retirée sans remplaçante', m.group(0))
    return ref(t)                                          # KeyError = renvoi vers un titre inconnu : à corriger à la main


for i, v in enumerate(seq):
    desc = v['description']
    av = ' ; '.join(ref(p) for p in v['prerequis']) if v['prerequis'] else (ref(seq[i - 1]['titre']) if i else '')
    desc, n = re.subn(r'^À voir avant : .*$', lambda m: f'À voir avant : {av}', desc, flags=re.M)
    assert n == 1, (v['slug'], 'À voir avant')
    su = f"Vidéo suivante conseillée : {ref(seq[i + 1]['titre'])}" if i + 1 < len(seq) else 'Dernière vidéo du parcours.'
    desc, n = re.subn(r'^(Vidéo suivante conseillée : .*|Dernière vidéo du parcours\.)$', lambda m: su, desc, flags=re.M)
    assert n == 1, (v['slug'], 'Vidéo suivante')
    desc = re.sub(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé)(?:, n° \d+)?\)', renvoi, desc)
    for t, nt in REMPL_TITRE.items():
        assert f'« {t} »' not in desc, (v['slug'], t)
    assert '[titre' not in desc and 'la vidéo sur' not in desc, (v['slug'], 'renvoi provisoire', desc)
    v['description'] = desc

# ------------------------------------------------------------------------------------------- playlists
DESC_PL = {
    'Débutant': (
        "Prendre Metabase en main quand on débute, sans SQL : vue d'ensemble, poser une question, filtrer, "
        "résumer, types de colonnes, importer et préparer un fichier Excel ou CSV, choisir et personnaliser "
        "ses graphiques, construire un tableau de bord et le filtrer (les 7 types de filtres), exporter et "
        "partager, abonnements et alertes, collections et droits, documents, mode Recherche de l'IA et "
        "Metabot, puis trouver ses données."),
    'Intermédiaire': (
        "Devenir un analyste autonome dans Metabase : expressions personnalisées et conditions, jointures, "
        "modèles et leurs métadonnées, métriques, réglages et visualisations avancées, graphique complexe, "
        "filtrage croisé et filtres liés, navigation entre tableaux de bord, événements, et esprit critique "
        "sur les graphiques."),
    'Avancé': (
        "Pour le SQL et l'équipe data : comment Metabase parle à votre base (modèles et transformations "
        "compris), l'éditeur SQL, les briques du SQL (WHERE, GROUP BY, JOIN, CASE WHEN), l'ordre des clauses "
        "et les CTE, les filtres de champ et le regroupement temporel, les paramètres simples, les filtres de "
        "tableau de bord et les extraits, Metabot pour écrire et corriger le SQL, puis les transformations."),
}
for p in d['playlists']:
    p['nombre'] = sum(v['playlist'] == p['playlist'] for v in FINAL)
    if p['playlist'] in DESC_PL:
        p['description'] = DESC_PL[p['playlist']]
d['videos'] = FINAL

# ------------------------------------------------------------------------------------------- renommages.json
RJ = os.path.join(ICI, 'renommages.json')
R = json.load(open(RJ, encoding='utf-8'))
par_slug_f = {v['slug']: v for v in FINAL}
tout = {a: par_slug_f[s]['fichier'] for a, s in REMPLACANTE.items()}
R = {k: (tout.get(val, val) if val else val) for k, val in R.items()}
R.update(tout)
for v in FINAL:
    R[v['fichier']] = v['fichier']

# ------------------------------------------------------------------------------------------- pourquoi.json
PQ = os.path.join(ICI, 'pourquoi.json')
Q = json.load(open(PQ, encoding='utf-8'))
for s in list(RETIREES) + list(REMPLACEES):
    Q.pop(s, None)
for s, l in L.items():
    f = l['f'] or {}
    pq = f.get('pourquoi_ici') or f.get('pourquoi')
    if pq:
        Q[REMPLACEES.get(s, s)] = pq
for s in par_slug_f:
    assert s in Q, ('pourquoi.json sans entrée', s)
Q = {s: Q[s] for s in [v['slug'] for v in FINAL]} | {k: x for k, x in Q.items() if k not in par_slug_f}

# ------------------------------------------------------------------------------------------- titres_miniatures.json
TJ = os.path.join(DOS, '_refontes', 'titres_miniatures.json')
TM = json.load(open(TJ, encoding='utf-8'))
anciens = {T_ANCIEN[s] for s in list(RETIREES) + list(REMPLACEES)} | {T_ANCIEN[s] for s in L if s in T_ANCIEN}
anciens_f = {a['fichier'] for a in AVANT.values()}
TM['videos'] = [x for x in TM['videos'] if not (x.get('titre') in anciens and x.get('fichier') in anciens_f)]
connus = {x['fichier'] for x in TM['videos']}
for x in TM['videos']:                                     # vidéos seulement renumérotées
    if x['fichier'] in ren:
        x['fichier'] = ren[x['fichier']]
for s, l in L.items():
    v = par_slug_f[REMPLACEES.get(s, s)]
    TM['videos'] = [x for x in TM['videos'] if x['fichier'] != v['fichier']]
    TM['videos'].append({"fichier": v['fichier'], "playlist": v['playlist'], "titre": v['titre'],
                         "titre_miniature": l['titre_mini'] or next(
                             (x['titre_miniature'] for x in json.load(open(TJ, encoding='utf-8'))['videos']
                              if x.get('titre') == T_ANCIEN.get(s)), v['titre']),
                         "playlist_miniature": v['playlist'], "habiller": False,
                         "note": f"Livrée habillée ({os.path.dirname(l['src'])}/) le {DATE} ; ne pas rehabiller."})

# ------------------------------------------------------------------------------------------- bilan
for pl in ORDRE_PL:
    print(f"\n{pl} ({sum(v['playlist'] == pl for v in FINAL)}) :")
    for v in FINAL:
        if v['playlist'] == pl:
            s = v['slug']
            src = {b: a for a, b in REMPLACEES.items()}.get(s, s)
            etat = ('NOUVELLE' if s in NOUVELLES else 'REMPLACÉE' if src != s else 'livrée' if src in L
                    else ('renumérotée' if AVANT[src]['rang'] != v['rang'] else ''))
            print(f"  {v['rang']:02d} {etat:11s} {v['titre']}")
print('\nretirées :', ' ; '.join(T_ANCIEN[s] for s in list(RETIREES) + list(REMPLACEES)))
if APPLIQUER:
    for chemin, obj in ((PJ, d), (RJ, R), (PQ, Q), (TJ, TM)):
        json.dump(obj, open(chemin, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(chemin, 'a', encoding='utf-8').write('\n')
    print('appliqué')
