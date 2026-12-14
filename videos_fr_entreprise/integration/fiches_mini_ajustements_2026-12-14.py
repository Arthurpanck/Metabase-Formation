#!/usr/bin/env python3
"""14 décembre 2026, mini-ajustements : fiches (descriptions YouTube) et champ « refonte » des vidéos coupées.
Idempotent. Avant : maj_durees.py ; après : generer_docs.py, controles.py -j 4.

- Intermédiaire 03 « Fonction if » : elle reprend l'idée du classement de l'Intermédiaire 01.
- Débutant 03 « Poser une question… avec l'éditeur graphique » : les autres noms de l'éditeur dans l'interface
  (« Constructeur de requêtes », « Utiliser l'éditeur de notebook » : i18n/metabase-v0.65.9.4/fr.json).
- Champ « refonte » des vidéos coupées par mini_ajustements_2026-12-14.py (renvois vers d'autres vidéos retirés,
  mentions du PDF du Débutant 08).
- 3e passe (relecture QA des 59 transcriptions) : Débutant 09 (option ligne d'objectif), Débutant 23 (renvoi et
  prérequis vers Débutant 12), Débutant 24 (collection personnelle), Intermédiaire 02 (complément express de l'01),
  Intermédiaire 07, 20, 21, Débutant 05 et Intermédiaire 19 (commandes jusqu'en 2029), prérequis de Débutant 03, 22,
  Intermédiaire 16, Avancé 10, description de la playlist Débutant.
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
# 3e passe : « l'idée du classement » (Subtotal « dépasse » d'un côté, Total « atteint » de l'autre)
v['description'] = v['description'].replace("Elle reprend l'exemple de classement des commandes", "Elle reprend l'idée du classement des commandes")
apres_intro(v, f"Elle reprend l'idée du classement des commandes en grandes, moyennes et petites de {ref(v01)}, "
               "pour montrer if et le raccourci des conditions à la suite.")

# Débutant 03 : Poser une question avec l'éditeur graphique
v = R[('Débutant', 3)]
assert v['slug'] == 'how-to-ask-a-question-in-the-query-builder'
apres_intro(v, "Selon les menus, Metabase appelle aussi l'éditeur graphique « constructeur de requêtes » ou "
               "« éditeur de notebook ».")

# ------------------------------------------------------------------ 3e passe (relecture QA des 59 transcriptions)
ORDRE = {'Débutant': 0, 'Intermédiaire': 1, 'Avancé': 2}
T = {v['titre']: v for v in d['videos']}


def prerequis(v, titres):
    """prerequis = titres dans l'ordre du parcours ; « À voir avant » reconstruit depuis prerequis (comme integrer.py)."""
    titres = sorted(dict.fromkeys(titres), key=lambda t: (ORDRE[T[t]['playlist']], T[t]['rang']))
    v['prerequis'] = titres
    v['description'], n = re.subn(r'^À voir avant : .*$', 'À voir avant : ' + ' ; '.join(ref(T[t]) for t in titres),
                                  v['description'], count=1, flags=re.M)
    assert n == 1, v['titre']


def remplacer(v, avant, apres):
    if apres not in v['description']:
        assert v['description'].count(avant) == 1, (v['titre'], avant)
        v['description'] = v['description'].replace(avant, apres)


d09, d12, d23 = R[('Débutant', 9)], R[('Débutant', 12)], R[('Débutant', 23)]
# C3 : Débutant 09 ne règle pas la ligne d'objectif (option désactivée à l'image) ; Débutant 12 la règle (4:04)
remplacer(d09, "• Changer la couleur, afficher les valeurs, ajouter une ligne d'objectif",
          "• Changer la couleur, afficher les valeurs, repérer l'option ligne d'objectif")
remplacer(d23, f"onglet « Affichage » : voir {ref(d09)}.", f"onglet « Affichage » : voir {ref(d12)}, à 4:04.")
prerequis(d23, [d12['titre'] if t == d09['titre'] else t for t in d23['prerequis']])
# C4 : Débutant 24, collection personnelle (la voix dit « que vous seul voyez »)
apres_intro(R[('Débutant', 24)], "Votre collection personnelle n'est visible que par vous… et par les administrateurs.")
# M1 : Intermédiaire 02, ce qu'elle apporte en propre, en tête
i01, i02 = R[('Intermédiaire', 1)], R[('Intermédiaire', 2)]
intro02 = ("Complément express de " + ref(i01) + " : compléter fonctions et colonnes avec la touche Tab et convertir "
           "des valeurs avec les fonctions de conversion (date, entier, texte), puis formater ses formules et parcourir "
           "le navigateur de fonctions de l'éditeur de colonne calculée (bouton « Colonne personnalisée »).")
if not i02['description'].startswith('Complément express'):
    i02['description'] = intro02 + '\n\n' + i02['description'].split('\n\n', 1)[1]
# M2 : Intermédiaire 07
apres_intro(R[('Intermédiaire', 7)], "Elle détaille le cas du modèle SQL, la correspondance des colonnes et les droits, "
            f"après l'aperçu des métadonnées de {ref(R[('Intermédiaire', 6)])}.")
# M4 : Intermédiaire 20
remplacer(R[('Intermédiaire', 20)], "Prérequis : le mode Recherche activé sur votre Metabase et au moins une métrique définie.",
          "Prérequis : le mode Recherche activé sur votre Metabase et au moins une métrique définie. Les métriques "
          "explorées ici (chiffre d'affaires, nombre de commandes, panier moyen) ont été préparées pour la démonstration.")
# M5 : dates de la base d'exemple
for k in [('Débutant', 5), ('Intermédiaire', 19)]:
    apres_intro(R[k], "La base d'exemple de Metabase contient des commandes datées jusqu'en 2029.")
# M6 : Intermédiaire 21
apres_intro(R[('Intermédiaire', 21)], f"Elle nuance le conseil sur les barres empilées donné dans {ref(R[('Débutant', 8)])}.")
# M8, M9 : prérequis
prerequis(R[('Débutant', 3)], [R[('Débutant', 2)]['titre']])
prerequis(R[('Débutant', 22)], [R[('Débutant', 21)]['titre']])
prerequis(R[('Intermédiaire', 16)], R[('Intermédiaire', 16)]['prerequis'] + [R[('Débutant', 18)]['titre']])
prerequis(R[('Avancé', 10)], R[('Avancé', 10)]['prerequis'] + [R[('Avancé', 5)]['titre']])
# M12 : description de la playlist Débutant
pl = d['playlists'][0]
assert pl['playlist'] == 'Débutant'
pl['description'] = pl['description'].replace("l'assistant IA Metabot, puis trouver ses données.",
                                              "l'assistant IA Metabot, puis trouver ses données et aller plus vite avec "
                                              "les raccourcis clavier.")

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
