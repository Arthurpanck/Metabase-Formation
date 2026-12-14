#!/usr/bin/env python3
"""14 décembre 2026 : retouches de fiches (descriptions YouTube) après la relecture de l'enchaînement, sans toucher aux
vidéos. Idempotent. Ensuite : generer_docs.py, controles.py --rapide.

- Débutant 14 : la vidéo montre une carte de texte en Markdown → lien vers l'article Metabase sur Markdown.
- Intermédiaire 13 : « Empiler les séries » sépare les séries ; ne pas confondre avec les barres empilées.
- Intermédiaire 17 : prérequis « Figer lignes et colonnes » (sans rapport) → « Personnaliser un graphique » (réglages d'axes
  et de séries montrés dans la vidéo).
- Avancé 11 : prérequis « Paramètres SQL » → « Metabase et votre base » (présente les transformations) et « Requêtes SQL ».
- Avancé 12 : prérequis + « Tableaux de bord interactifs » (comportement au clic) ; renvoi « Vous venez de Power BI ? »
  ajouté aux fiches de Débutant 01 et 02.
Les lignes « À voir avant » suivent les prérequis, comme integrer.py.
"""
import json, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
P = os.path.abspath(os.path.join(ICI, '..', 'playlists.json'))
d = json.load(open(P, encoding='utf-8'))
S = {v['slug']: v for v in d['videos']}
ref = lambda s: f"« {S[s]['titre']} » ({S[s]['playlist']}, n° {S[s]['rang']:02d})"
MARKDOWN = 'https://www.metabase.com/learn/metabase-basics/querying-and-dashboards/dashboards/markdown'


def prerequis(slug, slugs):
    v = S[slug]
    v['prerequis'] = [S[s]['titre'] for s in slugs]
    v['description'] = re.sub(r'^À voir avant : .*$', 'À voir avant : ' + ' ; '.join(ref(s) for s in slugs),
                              v['description'], count=1, flags=re.M)


def inserer_avant(slug, debut_ligne, texte):
    v = S[slug]
    if texte in v['description']:
        return
    l = v['description'].split('\n')
    k = next(j for j, x in enumerate(l) if x.startswith(debut_ligne))
    l[k:k] = texte.split('\n')
    v['description'] = '\n'.join(l)


def remplacer(slug, a, b):
    v = S[slug]
    if b not in v['description']:
        assert a in v['description'], (slug, a)
        v['description'] = v['description'].replace(a, b, 1)


# Débutant 14 : lien Markdown promis par la voix
inserer_avant('how-to-create-a-dashboard', '#Metabase',
              f'Mettre en forme le texte avec Markdown (en anglais) : {MARKDOWN}\n')
doc = S['how-to-create-a-dashboard'].setdefault('documentation', [])
if MARKDOWN not in doc:
    doc.append(MARKDOWN)
# la ligne doit suivre directement « Documentation Metabase » (pas de ligne vide entre les deux)
remplacer('how-to-create-a-dashboard', 'dashboards/introduction\n\nMettre en forme', 'dashboards/introduction\nMettre en forme')

# Intermédiaire 13 : « Empiler les séries » ≠ barres empilées
remplacer('new-in-metabase-60-visualization-improvements',
          '• « Empiler les séries » : un espace et un axe Y par série\n',
          '• « Empiler les séries » : un espace et un axe Y par série (à ne pas confondre avec les barres empilées)\n')

# prérequis
prerequis('graphiques-trompeurs-et-axes', ['choose-the-best-chart', 'customize-your-charts'])
prerequis('transformations-avance', ['how-metabase-works-with-your-database', 'sql-ordre-cte-decoupage'])
prerequis('from-power-bi-to-metabase', ['how-to-use-dashboard-filters', 'interactive-dashboards-in-depth'])

# Power BI : signalé dès le début du parcours
for s in ('metabase-en-3-minutes', 'metabase-concepts'):
    inserer_avant(s, 'À voir avant :', f"Vous venez de Power BI ? Voir aussi {ref('from-power-bi-to-metabase')}\n")

json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(P, 'a').write('\n')
print('fiches retouchées')
