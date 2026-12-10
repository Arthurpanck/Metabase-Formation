#!/usr/bin/env python3
"""Fusion du 10 décembre 2026 des cinq branches du 9 décembre, qui avaient chacune modifié les playlists à partir du même
main (0c3921b) :
- `claude/inter01-trois-types-expressions` : Intermédiaire 01, réplique « trois types d'expressions » (durée seule) ;
- `claude/inter05-types-jointures` : Intermédiaire 05, section « types de jointure » (durée, description) ;
- `claude/modest-knuth-db1qky` : Débutant 17 « Filtres sur les cartes et les titres » remplacée par
  « Filtres Metabase à 3 niveaux : tableau de bord, section, question » ;
- `claude/intelligent-cori-mfl97t` : Débutant 16 « Regroupement temporel » fondue dans la 15 « Filtres de tableau de
  bord » (supprimée, 17 → 26 deviennent 16 → 25) ;
- `claude/determined-lamport-46czkl` : « Importer un fichier Excel ou CSV » refaite (« préparer ses données ») et
  déplacée de la 25 à la 06.

Chaque branche renumérotait la playlist Débutant à sa façon : git ne peut pas les réunir. Ce script reconstruit l'état
final depuis l'ordre ci-dessous :
- chaque entrée de playlists.json est prise dans la branche qui l'a changée sur le fond (description comparée en
  neutralisant les « (Débutant, n° N) ») ; deux branches qui changent la même entrée = arrêt ;
- vidéo et miniature : le contenu (blob git) de la branche qui l'a modifié, sinon celui de main ;
- titres renommés remplacés partout, renvois « « Titre » (Playlist, n° N) » recalculés ;
- pourquoi.json : valeur changée par une branche, sinon main ; renommages.json : tout ancien chemin connu → fichier actuel.
Ensuite : maj_durees.py, generer_docs.py, controles.py.

Usage (racine du dépôt) : python3 videos_fr_entreprise/integration/fusion_2026-12-10.py [--appliquer]
"""
import json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
RACINE = os.path.abspath(os.path.join(DOS, '..'))
APPLIQUER = '--appliquer' in sys.argv
BASE = '0c3921bd8635d9b38b552362797f3dda6d6a326f'
BRANCHES = ['origin/claude/inter01-trois-types-expressions', 'origin/claude/inter05-types-jointures',
            'origin/claude/modest-knuth-db1qky', 'origin/claude/intelligent-cori-mfl97t',
            'origin/claude/determined-lamport-46czkl']
DEBUTANT = ['metabase-en-3-minutes', 'metabase-concepts', 'how-to-ask-a-question-in-the-query-builder',
            'how-to-filter-data', 'how-to-summarize-data', 'importer-csv-preparer-ses-donnees', 'choose-the-best-chart',
            'creating-bar-charts', 'how-to-build-a-donut-chart-in-less-than-45-seconds', 'how-to-create-better-pie-charts',
            'customize-your-charts', 'pivot-tables', 'kpi-cards', 'how-to-create-a-dashboard',
            'new-in-metabase-53-save-questions-in-dashboards', 'how-to-use-dashboard-filters',
            'filtres-tableau-section-question', 'how-to-download-data-from-metabase-dashboards',
            'whats-in-metabase-63-dashboard-subscriptions-get-pdf-attachments', 'create-an-alert',
            'documents-metabase-debutant', 'mode-recherche-ia-partager', 'metabot-debutant',
            'how-to-explore-data-in-metabase', 'new-in-metabase-55-keyboard-shortcuts-everywhere']
# vidéo retirée -> vidéo qui reprend son contenu
RETIREES = {'new-in-metabase-51-add-time-grouping-to-your-dashboards': 'how-to-use-dashboard-filters',
            'new-in-metabase-56-filters-on-dashboard-cards-and-in-headings': 'filtres-tableau-section-question',
            'importer-un-fichier-csv': 'importer-csv-preparer-ses-donnees'}


def git(*a, binaire=False):
    r = subprocess.run(['git', *a], cwd=RACINE, capture_output=True, check=True)
    return r.stdout if binaire else r.stdout.decode()


def charger(ref, chemin):
    return json.loads(git('show', f'{ref}:videos_fr_entreprise/{chemin}'))


def blob(ref, chemin):
    out = git('ls-tree', ref, '--', f'videos_fr_entreprise/{chemin}').split()
    return out[2] if out else None


def neutre(txt):
    return re.sub(r'\((Débutant|Intermédiaire|Avancé), n° \d+\)', r'(\1, n° #)', txt)


REFS = [BASE] + BRANCHES
PL = {r: charger(r, 'playlists.json') for r in REFS}
VID = {r: {v['slug']: v for v in PL[r]['videos']} for r in REFS}
base = VID[BASE]


def source_entree(slug):
    """branche qui a changé l'entrée sur le fond (hors renvois numérotés, rang, fichier, durée)"""
    if slug not in base:
        srcs = [r for r in BRANCHES if slug in VID[r]]
        assert len(srcs) == 1, (slug, srcs)
        return srcs[0]
    cles = lambda v: {k: (neutre(x) if k == 'description' else x) for k, x in v.items()
                      if k not in ('rang', 'fichier', 'duree', 'duree_s')}
    srcs = [r for r in BRANCHES if slug in VID[r] and cles(VID[r][slug]) != cles(base[slug])]
    if len(srcs) > 1:
        sys.exit(f'{slug} : changé par {srcs}, à fusionner à la main')
    return srcs[0] if srcs else BASE


def source_contenu(slug, quoi):
    """(ref, chemin) du fichier vidéo ou de la miniature : la branche qui en a changé le contenu, sinon main"""
    def chemin(r):
        v = VID[r][slug]
        return v['fichier'] if quoi == 'video' else f"miniatures/{v['fichier'].split('/')[0]}/{v['rang']:02d}.png"
    ref0 = BASE if slug in base else None
    b0 = blob(BASE, chemin(BASE)) if ref0 else None
    srcs = [(r, chemin(r)) for r in BRANCHES if slug in VID[r] and blob(r, chemin(r)) != b0]
    srcs = list({blob(r, c): (r, c) for r, c in srcs}.values())
    if len(srcs) > 1:
        sys.exit(f'{slug} {quoi} : contenus différents dans {srcs}')
    return srcs[0] if srcs else (BASE, chemin(BASE))


# ---------------------------------------------------------------- entrées finales
finales, origine = [], {}
for pl in ('Débutant', 'Intermédiaire', 'Avancé'):
    slugs = DEBUTANT if pl == 'Débutant' else [v['slug'] for v in sorted(PL[BASE]['videos'], key=lambda v: v['rang'])
                                                if v['playlist'] == pl]
    for n, slug in enumerate(slugs, 1):
        src = source_entree(slug)
        v = json.loads(json.dumps(VID[src][slug]))
        origine[slug] = (src, source_contenu(slug, 'video'), source_contenu(slug, 'miniature'), v['fichier'], v['rang'])
        v['rang'] = n
        dossier = v['fichier'].split('/')[0]
        v['fichier'] = f"{dossier}/{n:02d} - {re.sub(r'\s*:\s*', ' - ', v['titre'])}.mp4"
        finales.append(v)
par_slug = {v['slug']: v for v in finales}
assert not set(RETIREES) & set(par_slug)

# titres renommés ou retirés -> titre actuel
TITRES = {}
for r in REFS:
    for slug, v in VID[r].items():
        actuel = par_slug.get(slug) or par_slug[RETIREES[slug]]
        if v['titre'] != actuel['titre']:
            TITRES[v['titre']] = actuel['titre']
par_titre = {v['titre']: v for v in finales}


def renvois(txt):
    for ancien, nouveau in TITRES.items():
        txt = txt.replace(f'« {ancien} »', f'« {nouveau} »')
    def num(m):
        c = par_titre.get(m.group(1))
        if not c:
            print('  renvoi inconnu :', m.group(0)); return m.group(0)
        return f"« {c['titre']} » ({c['playlist']}, n° {c['rang']:02d})"
    return re.sub(r'« ([^»]+) » \((Débutant|Intermédiaire|Avancé), n° (\d+)\)', num, txt)


for v in finales:
    v['description'] = renvois(v['description'])
    if v.get('prerequis'):
        v['prerequis'] = list(dict.fromkeys(TITRES.get(p, p) for p in v['prerequis']))

# ---------------------------------------------------------------- pourquoi.json, renommages.json
PQ = {r: charger(r, 'integration/pourquoi.json') for r in REFS}
pourquoi = {}
for slug in par_slug:
    vals = {PQ[r][slug] for r in BRANCHES if slug in PQ[r] and PQ[r][slug] != PQ[BASE].get(slug)}
    if len(vals) > 1:
        sys.exit(f'pourquoi {slug} : {vals}')
    pourquoi[slug] = vals.pop() if vals else PQ[BASE][slug]
autres = {k: x for k, x in PQ[BASE].items() if k not in par_slug and k not in RETIREES}
pourquoi.update(autres)

chemin_slug = {}
for r in REFS:
    for slug, v in VID[r].items():
        chemin_slug[v['fichier']] = slug
REN = {}
for r in REFS:
    for k, x in charger(r, 'integration/renommages.json').items():
        REN.setdefault(k, x)


def actuel(chemin):
    slug = chemin_slug.get(chemin)
    if slug is None:
        return chemin
    return (par_slug.get(slug) or par_slug[RETIREES[slug]])['fichier']


REN = {k: (actuel(x) if x else x) for k, x in REN.items()}
for c in chemin_slug:
    REN[c] = actuel(c)

# ---------------------------------------------------------------- plan
print('Débutant :')
for v in finales:
    src, (rv, cv), (rm, cm), f0, r0 = origine[v['slug']]
    nom = lambda r: 'main' if r == BASE else r.split('/')[-1]
    marque = '' if (src, rv, rm) == (BASE, BASE, BASE) else f"   entrée {nom(src)}, vidéo {nom(rv)}, miniature {nom(rm)}"
    if v['playlist'] == 'Débutant' or marque:
        print(f"  {v['playlist'][:5]} {v['rang']:02d} {v['titre'][:70]}{marque}")
print('Titres remplacés :', json.dumps(TITRES, ensure_ascii=False, indent=1))

if not APPLIQUER:
    sys.exit(0)

# ---------------------------------------------------------------- fichiers
for dossier in ('1-debutant', '2-intermediaire', '3-avance'):
    for f in os.listdir(os.path.join(DOS, dossier)):
        os.remove(os.path.join(DOS, dossier, f))
    for f in os.listdir(os.path.join(DOS, 'miniatures', dossier)):
        os.remove(os.path.join(DOS, 'miniatures', dossier, f))
for v in finales:
    src, (rv, cv), (rm, cm), f0, r0 = origine[v['slug']]
    dossier = v['fichier'].split('/')[0]
    open(os.path.join(DOS, v['fichier']), 'wb').write(git('show', f'{rv}:videos_fr_entreprise/{cv}', binaire=True))
    open(os.path.join(DOS, 'miniatures', dossier, f"{v['rang']:02d}.png"), 'wb').write(
        git('show', f'{rm}:videos_fr_entreprise/{cm}', binaire=True))

d = {'playlists': PL[BASE]['playlists'], 'videos': finales}
for p in d['playlists']:
    for r in BRANCHES:                                  # descriptions de playlist changées par une branche
        q = next(x for x in PL[r]['playlists'] if x['playlist'] == p['playlist'])
        if q['description'] != p['description']:
            p['description'] = q['description']
    p['nombre'] = sum(1 for v in finales if v['playlist'] == p['playlist'])
for nom, obj in (('playlists.json', d), ('integration/pourquoi.json', pourquoi), ('integration/renommages.json', REN)):
    p = os.path.join(DOS, nom)
    json.dump(obj, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(p, 'a').write('\n')
print('appliqué')
