#!/usr/bin/env python3
"""Fusion du 9 décembre 2026 : la vidéo Débutant 16 « Regroupement temporel » devient une section de la 15
« Filtres de tableau de bord » (plus un tour des 7 types de filtres). La 16 est supprimée, les Débutant 17 → 26
deviennent 16 → 25 (vidéos, miniatures), et playlists.json, renommages.json, pourquoi.json sont mis à jour.
Ensuite : python3 integration/generer_docs.py ; python3 integration/controles.py.

Usage : python3 integration/fusion_15_16.py [--appliquer]    (sans option : affiche le plan, ne touche à rien)
La nouvelle vidéo 15 est copiée à part (travail/rg15/v15_fusion.mp4 -> 1-debutant/15 - …), voir maj_debutant/filtres-regroupement.md.
"""
import json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
APPLIQUER = '--appliquer' in sys.argv
PJ = os.path.join(DOS, 'playlists.json')
d = json.load(open(PJ, encoding='utf-8'))
deb = sorted([v for v in d['videos'] if v['playlist'] == 'Débutant'], key=lambda v: v['rang'])
v15 = next(v for v in deb if v['rang'] == 15)
v16 = next(v for v in deb if v['rang'] == 16)
assert v16['slug'] == 'new-in-metabase-51-add-time-grouping-to-your-dashboards', v16['slug']

def git(*a):
    print('  git', *a)
    if APPLIQUER: subprocess.run(['git', *a], cwd=DOS, check=True)

# ---------------------------------------------------------------- fichiers : 16 supprimée, 17..26 -> 16..25
ren = {}                                                       # ancien chemin -> nouveau (None = supprimé)
git('rm', '-q', v16['fichier'], f"miniatures/1-debutant/16.png")
ren[v16['fichier']] = v15['fichier']                           # un lien vers l'ancienne 16 mène à la 15 qui la contient
for v in deb:
    if v['rang'] <= 16: continue
    n = v['rang'] - 1
    nouveau = re.sub(r'^1-debutant/\d\d - ', f'1-debutant/{n:02d} - ', v['fichier'])
    git('mv', v['fichier'], nouveau)
    git('mv', f"miniatures/1-debutant/{v['rang']:02d}.png", f"miniatures/1-debutant/{n:02d}.png")
    ren[v['fichier']] = nouveau

# ---------------------------------------------------------------- playlists.json
ancien_rang = {v['titre']: v['rang'] for v in deb}
def renum(txt):
    """« (Débutant, n° N) » : N > 16 -> N - 1 ; la vidéo 16 n'est plus citée"""
    return re.sub(r'\(Débutant, n° (\d+)\)', lambda m: f"(Débutant, n° {int(m.group(1)) - 1 if int(m.group(1)) > 16 else int(m.group(1))})", txt)

v17 = next(v for v in deb if v['rang'] == 17)
v15['description'] = v15['description'] \
    .replace("catégorie, date, texte « contient », filtre obligatoire.",
             "catégorie, date, regroupement temporel, texte « contient », filtre obligatoire.") \
    .replace("• Filtre de date : choisir le type et l'apparence (trimestre et année)\n",
             "• Filtre de date : choisir le type et l'apparence (trimestre et année)\n"
             "• Les 7 types de filtres : sélecteur de date, regroupement temporel, emplacement, texte ou catégorie, nombre, booléen, ID\n"
             "• Filtre « Regroupement temporel » : tout le tableau de bord au jour, à la semaine, au mois, au trimestre ou à "
             "l'année, sans dupliquer les questions\n") \
    .replace(f"Vidéo suivante conseillée : « {v16['titre']} » (Débutant, n° 16)",
             f"Vidéo suivante conseillée : « {v17['titre']} » (Débutant, n° 17)")
assert 'Regroupement temporel' in v15['description'] and v16['titre'] not in v15['description']
v15['documentation'] = v15['documentation']                    # même page : dashboards/filters (types et regroupement)
v15['fusion'] = "contient depuis le 9 décembre 2026 l'ancienne vidéo Débutant 16 « %s » (section types de filtres et regroupement temporel, maj_debutant/filtres-regroupement.md)" % v16['titre']
d['videos'] = [v for v in d['videos'] if v is not v16]
for v in d['videos']:
    v['description'] = renum(v['description'])
    v['prerequis'] = [p for p in v.get('prerequis', []) if p != v16['titre']] if 'prerequis' in v else v.get('prerequis')
    if v['playlist'] == 'Débutant' and v['rang'] > 16:
        v['rang'] -= 1
        v['fichier'] = ren[v['fichier']]
assert not any(v16['titre'] in v['description'] for v in d['videos'])

# ---------------------------------------------------------------- renommages.json (anciens liens -> fichier actuel)
RJ = os.path.join(ICI, 'renommages.json')
R = json.load(open(RJ, encoding='utf-8'))
R = {k: (ren.get(val, val) if val else val) for k, val in R.items()}
for k, val in ren.items(): R[k] = val
# ---------------------------------------------------------------- pourquoi.json
PQ = os.path.join(ICI, 'pourquoi.json')
Q = json.load(open(PQ, encoding='utf-8'))
Q[v15['slug']] = ("Base de tous les filtres de tableau de bord qui suivent : types de filtres, liaison aux cartes, "
                  "date et regroupement temporel (ancienne vidéo 16), logique, filtre obligatoire.")

print(f"15 : {v15['fichier']}\n16 supprimée : {v16['fichier']}\n{len(ren) - 1} vidéos renumérotées")
if APPLIQUER:
    json.dump(d, open(PJ, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(R, open(RJ, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(Q, open(PQ, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('appliqué')
