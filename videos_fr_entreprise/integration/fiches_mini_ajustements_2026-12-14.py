#!/usr/bin/env python3
"""14 décembre 2026, mini-ajustements : fiches (descriptions YouTube) et champ « refonte » des vidéos coupées.
Idempotent. Avant : maj_durees.py ; après : generer_docs.py, controles.py -j 4.

- Intermédiaire 03 « Fonction if » : elle reprend l'exemple de classement de l'Intermédiaire 01.
- Débutant 03 « Poser une question… avec l'éditeur graphique » : les autres noms de l'éditeur dans l'interface
  (« Constructeur de requêtes », « Utiliser l'éditeur de notebook » : i18n/metabase-v0.65.9.4/fr.json).
- Champ « refonte » des vidéos coupées par mini_ajustements_2026-12-14.py (renvois vers d'autres vidéos retirés,
  mentions du PDF du Débutant 08).
"""
import json, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
P = os.path.abspath(os.path.join(ICI, '..', 'playlists.json'))
d = json.load(open(P, encoding='utf-8'))
R = {(v['playlist'], v['rang']): v for v in d['videos']}
ref = lambda v: f"« {v['titre']} » ({v['playlist']}, n° {v['rang']:02d})"


def apres_intro(v, ligne):
    """Paragraphe ajouté juste après le premier paragraphe de la description (avant « Dans cette vidéo : »)."""
    if ligne in v['description']:
        return
    intro, reste = v['description'].split('\n\n', 1)
    v['description'] = f"{intro}\n\n{ligne}\n\n{reste}"


# Intermédiaire 03 : Fonction if
v, v01 = R[('Intermédiaire', 3)], R[('Intermédiaire', 1)]
assert v['slug'] == 'fonction-if-et-case' and v01['slug'] == 'expressions-personnalisees'
apres_intro(v, f"Elle reprend l'exemple de classement des commandes en grandes, moyennes et petites de {ref(v01)}, "
               "pour montrer if et le raccourci des conditions à la suite.")

# Débutant 03 : Poser une question avec l'éditeur graphique
v = R[('Débutant', 3)]
assert v['slug'] == 'how-to-ask-a-question-in-the-query-builder'
apres_intro(v, "Selon les menus, Metabase appelle aussi l'éditeur graphique « constructeur de requêtes » ou "
               "« éditeur de notebook ».")

# Champ « refonte » des vidéos coupées : (playlist, rang) -> (texte, durée avant)
COUPES = json.load(open(os.path.join(ICI, 'mini_ajustements_2026-12-14.json'), encoding='utf-8'))
mmss = lambda s: '%d:%02d' % divmod(round(s), 60)
for c in COUPES:
    v = R[(c['playlist'], c['rang'])]
    assert v['fichier'].split('/')[1].startswith(f"{c['rang']:02d} - ")
    ajout = f"14 décembre 2026 (mini-ajustements) : {c['refonte']}, {mmss(c['avant_s'])} → {mmss(v['duree_s'])}"
    old = v.get('refonte', '')
    if '(mini-ajustements)' in old:
        old = re.sub(r' ; 14 décembre 2026 \(mini-ajustements\) : .*$|^14 décembre 2026 \(mini-ajustements\) : .*$', '', old)
    v['refonte'] = f"{old} ; {ajout}" if old else ajout

json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(P, 'a').write('\n')
print('fiches retouchées')
