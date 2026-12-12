#!/usr/bin/env python3
"""Retrait du 11 décembre 2026 : la vidéo Avancé 12 « De Power BI à Metabase : retrouver vos habitudes étape par étape »
est supprimée de la playlist (jugée inutile par l'utilisateur). C'est la dernière : aucune vidéo n'est renumérotée.
L'Avancé 11 « Transformations » devient la dernière vidéo du parcours ; description de la playlist, playlists.json,
renommages.json, pourquoi.json mis à jour. La traduction d'origine reste dans videos_fr/ et le projet dans
projets/from-power-bi-to-metabase/.
Ensuite : python3 integration/maj_durees.py ; python3 integration/generer_docs.py ; python3 integration/controles.py.

Usage : python3 integration/retrait_avance12.py [--appliquer]    (sans option : affiche le plan, ne touche à rien)
"""
import json, os, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
APPLIQUER = '--appliquer' in sys.argv
PJ = os.path.join(DOS, 'playlists.json')
d = json.load(open(PJ, encoding='utf-8'))
PL, DOSSIER, RANG = 'Avancé', '3-avance', 12
av = sorted([v for v in d['videos'] if v['playlist'] == PL], key=lambda v: v['rang'])
retiree = av[-1]
assert retiree['rang'] == RANG and retiree['slug'] == 'from-power-bi-to-metabase', retiree['slug']
avant = av[-2]


def git(*a):
    print('  git', *a)
    if APPLIQUER:
        subprocess.run(['git', *a], cwd=DOS, check=True)


git('rm', '-q', retiree['fichier'], f"miniatures/{DOSSIER}/{RANG:02d}.png")

# ---------------------------------------------------------------- playlists.json
ancien = f"Vidéo suivante conseillée : « {retiree['titre']} » (Avancé, n° {RANG:02d})"
assert ancien in avant['description'], avant['description']
avant['description'] = avant['description'].replace(ancien, "Dernière vidéo du parcours.")
d['videos'] = [v for v in d['videos'] if v is not retiree]
for v in d['videos']:
    if 'prerequis' in v:
        v['prerequis'] = [p for p in v['prerequis'] if p != retiree['titre']]
assert not any(retiree['titre'] in v['description'] for v in d['videos'])
pl = next(p for p in d['playlists'] if p['playlist'] == PL)
fin = " ; en bonus, passer de Power BI à Metabase."
assert pl['description'].endswith(fin), pl['description']
pl['description'] = pl['description'][:-len(fin)] + "."
pl['nombre'] -= 1                                              # durées : maj_durees.py

# ---------------------------------------------------------------- renommages.json (anciens liens -> None = supprimée)
RJ = os.path.join(ICI, 'renommages.json')
R = json.load(open(RJ, encoding='utf-8'))
R = {k: (None if val == retiree['fichier'] else val) for k, val in R.items()}
R[retiree['fichier']] = None
# ---------------------------------------------------------------- pourquoi.json
PQ = os.path.join(ICI, 'pourquoi.json')
Q = json.load(open(PQ, encoding='utf-8'))
Q.pop(retiree['slug'], None)
Q[avant['slug']] = Q[avant['slug']].replace(", avant le bonus Power BI.", " ; clôt la playlist.")

print(f"supprimée : {retiree['fichier']}\n"
      f"{avant['rang']:02d} « {avant['titre']} » : dernière vidéo du parcours\n"
      f"description de la playlist : {pl['description']}")
if APPLIQUER:
    for chemin, obj in ((PJ, d), (RJ, R), (PQ, Q)):
        json.dump(obj, open(chemin, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(chemin, 'a', encoding='utf-8').write('\n')
    print('appliqué')
