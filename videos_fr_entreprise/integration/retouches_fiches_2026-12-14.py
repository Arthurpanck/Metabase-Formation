#!/usr/bin/env python3
"""14 décembre 2026 : retouches de fiches (descriptions YouTube) après la relecture de l'enchaînement, sans toucher aux
vidéos. Idempotent. Ensuite : generer_docs.py, controles.py --rapide.

Numérotation de l'intégration du 12 décembre (59 vidéos) :
- Débutant 16 « Créer un tableau de bord » : la vidéo montre une carte de texte en Markdown → lien vers l'article Metabase
  sur Markdown.
- Avancé 10 « Transformations » : prérequis « Paramètres SQL simples » (sans rapport) → « Metabase et votre base »
  (présente les transformations) et « Requêtes SQL : ordre des clauses, CTE, découpage » (une transformation est une
  requête SQL enregistrée en table).
Retouches de la relecture déjà présentes dans l'intégration : « à ne pas confondre avec des barres empilées » (Débutant 13),
prérequis de « Graphiques trompeurs ». Sans objet : le renvoi Power BI (vidéo retirée le 11 décembre).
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


# Débutant 16 : article Markdown, sur la ligne qui suit « Documentation Metabase »
v = S['how-to-create-a-dashboard']
ligne = f'Mettre en forme le texte avec Markdown (en anglais) : {MARKDOWN}'
if ligne not in v['description']:
    a = 'https://www.metabase.com/docs/latest/dashboards/introduction\n'
    assert v['description'].count(a) == 1
    v['description'] = v['description'].replace(a, a + ligne + '\n')
doc = v.setdefault('documentation', [])
if MARKDOWN not in doc:
    doc.append(MARKDOWN)

# Avancé 10 : prérequis
prerequis('transformations-avance', ['how-metabase-works-with-your-database', 'sql-ordre-cte-decoupage'])

json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(P, 'a').write('\n')
print('fiches retouchées')
