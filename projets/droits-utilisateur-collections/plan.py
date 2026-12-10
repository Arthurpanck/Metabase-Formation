#!/usr/bin/env python3
"""Minutage de l'aperçu SANS voix : ce sont les sous-titres qui donnent le tempo.

Chaque ligne = (id, plan, texte, durée minimale). Durée affichée = max(min, lecture), lecture = 0,5 s + 1 s / 16,5 caractères.
Écrit : temps.json (id -> [début, fin]), sous_titres_fr.json (pour sous_titres.py), storyboard.json (référence de tempo,
glossaire.py et contexte_ecran.py), et montage.duree / plans_originaux de config.json (via motion.py).
Plans : M = motion design (séquence animée plein cadre), L = Metabase filmé (compte de Camille, non administrateur).
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
ECART = 0.2          # blanc entre deux sous-titres
LIGNES = [
    # ---- A. motion : la règle, les trois accès, les trois étages
    ('titre', 'M', None, 3.6),
    ('a2', 'M', "Dans Metabase, on ne règle pas les droits question par question.", 0),
    ('a3', 'M', "Chaque question, tableau de bord, modèle ou métrique est rangé dans une collection…", 0),
    ('a4', 'M', "… et c'est la collection qui décide qui peut le voir.", 0),
    ('a5', 'M', "Pour chaque collection, l'administrateur donne à votre groupe un de ces trois accès :", 0),
    ('a6', 'M', "Gérer : vous créez, modifiez, déplacez et rangez.", 0),
    ('a7', 'M', "Voir : vous consultez et pouvez dupliquer, mais rien modifier.", 0),
    ('a8', 'M', "Aucun accès : la collection n'apparaît même pas pour vous.", 0),
    ('a9', 'M', "Vous, vous choisissez où ranger. Trois étages :", 0),
    ('a10', 'M', "votre collection personnelle, que vous seul voyez (avec les administrateurs) ;", 0),
    ('a11', 'M', "la collection de votre équipe, partagée avec votre service ;", 0),
    ('a12', 'M', "les collections communes, souvent en lecture seule pour la plupart.", 0),
    ('a13', 'M', "Le bon réflexe : on prépare en privé, puis on déplace vers l'équipe quand c'est prêt.", 0),
    # ---- B. live : ce que voit Camille
    ('b1', 'L', "Voyons-le en vrai avec Camille, du service Ventes (elle n'est pas administratrice).", 0),
    ('b2', 'L', "Sa barre latérale : sa collection personnelle, « Rapports de direction » et « Équipe Ventes ».", 4.6),
    ('b3', 'L', "Pas de collection Finance : Camille n'y a aucun accès, elle ne la voit donc pas.", 0),
    ('b4', 'L', "Dans « Rapports de direction », elle a l'accès Voir :", 0),
    ('b5', 'L', "pas de cases à cocher, et le menu se limite à « Ajouter aux favoris » et « Dupliquer ».", 5.0),
    ('b6', 'L', "Dans « Équipe Ventes », elle a l'accès Gérer :", 0),
    ('b7', 'L', "elle peut « Épingler ceci », « Déplacer » ou mettre à la corbeille.", 4.4),
    # ---- C. live : modifier une question d'équipe sans l'écraser
    ('c1', 'L', "Camille veut voir « Commandes par canal » en anneau, sans rien changer pour ses collègues.", 4.6),
    ('c2', 'L', "Elle change la visualisation…", 3.4),
    ('c3', 'L', "… puis clique sur « Sauvegarder ».", 2.2),
    ('c4', 'L', "Attention : Metabase coche d'office « Remplacer la question d'origine ».", 0),
    ('c5', 'L', "Cela changerait la question pour tout le service !", 0),
    ('c6', 'L', "Elle choisit « Enregistrer en tant que nouvelle question »,", 0),
    ('c7', 'L', "lui donne un nom…", 2.8),
    ('c8', 'L', "… et choisit où la ranger.", 2.4),
    ('c9', 'L', "« Rapports de direction » ne peut pas être choisie : avec l'accès Voir, on n'y enregistre rien.", 5.2),
    ('c10', 'L', "Ce sera sa collection personnelle : un essai que personne d'autre ne voit.", 4.6),
    # ---- D. motion : privé -> partagé
    ('d1', 'M', "Tant qu'une question est dans votre collection personnelle, elle reste privée :", 0),
    ('d2', 'M', "elle ne peut aller que sur vos tableaux de bord personnels.", 0),
    ('d3', 'M', "Pour la partager, déplacez-la dans la collection de l'équipe, ou directement dans un de ses tableaux de bord.", 0),
    # ---- E. live : déplacer vers l'équipe
    ('e1', 'L', "La preuve : « Ajouter au tableau de bord » ne propose que sa collection personnelle.", 5.0),
    ('e2', 'L', "Camille choisit donc « Déplacer »…", 3.0),
    ('e3', 'L', "… « Équipe Ventes », puis le tableau de bord « Suivi des ventes ».", 4.4),
    ('e4', 'L', "Enregistrée dans le tableau de bord, la question en prend les droits.", 0),
    ('e5', 'L', "Elle sauvegarde : tout le service Ventes la voit maintenant.", 0),
    # ---- F. motion : piège 1, la carte verrouillée
    ('f1', 'M', "Piège n° 1 : un tableau de bord qui mélange des questions de plusieurs collections.", 0),
    ('f2', 'M', "Qui n'a pas accès à l'une d'elles voit un cadenas à la place du graphique.", 0),
    # ---- G. live : Point mensuel
    ('g1', 'L', "C'est ce que voit Camille dans « Point mensuel » :", 3.6),
    ('g2', 'L', "la question des taxes est rangée dans Finance, Camille ne peut pas la voir.", 0),
    ('g3', 'L', "La parade : enregistrer les questions dans le tableau de bord, ou dans la même collection que lui.", 0),
    # ---- H. live : liens et abonnements
    ('h1', 'L', "Piège n° 2 : croire qu'un lien rend un tableau de bord public.", 0),
    ('h2', 'L', "« Copier le lien » donne une adresse interne : seuls ceux qui ont accès à la collection l'ouvriront.", 0),
    ('h3', 'L', "Les liens publics, sans compte, sont réservés aux administrateurs.", 0),
    ('h4', 'L', "Piège n° 3 : l'abonnement par e-mail.", 2.6),
    ('h5', 'L', "Les destinataires verront les données exactement comme vous, quels que soient leurs droits.", 5.0),
    ('h6', 'L', "Même prudence avec un export PDF ou Excel : vérifiez à qui il part.", 0),
    # ---- I. motion : à retenir
    ('i1', 'M', "À retenir :", 1.8),
    ('i2', 'M', "1. Brouillons et essais : votre collection personnelle.", 0),
    ('i3', 'M', "2. Une question partagée à modifier : « Enregistrer en tant que nouvelle question ».", 0),
    ('i4', 'M', "3. Pour partager : déplacez dans la collection ou le tableau de bord de l'équipe.", 0),
    ('i5', 'M', "4. Abonnement, export, lien : les destinataires voient ce que vous voyez.", 0),
    ('i6', 'M', "Modèles et métriques suivent exactement les mêmes règles.", 0),
    ('i7', 'M', "Besoin d'un autre accès ? Demandez-le à votre administrateur Metabase.", 0),
    ('fin', 'M', None, 2.5),
]


def lecture(txt): return 0.5 + len(txt) / 16.5


temps, subs, t = {}, [], 0.4
for i, (k, plan, txt, mini) in enumerate(LIGNES):
    d = max(mini, lecture(txt) if txt else 0, 1.6)
    temps[k] = [round(t, 2), round(t + d, 2), plan]
    if txt: subs.append([round(t, 2), round(t + d, 2), txt])
    t += d + ECART
DUREE = round(t + 0.2, 2)
# plans : intervalles M / L contigus
plans = []
for k, (a, b, p) in temps.items():
    if plans and plans[-1][2] == p: plans[-1][1] = b
    else: plans.append([a, b, p])
json.dump({"_doc": "plan.py : id -> [début, fin, plan]", "duree": DUREE, "plans": plans, "lignes": temps},
          open(os.path.join(HERE, 'temps.json'), 'w'), ensure_ascii=False, indent=1)
json.dump({"_temps": "sous-titres (aperçu sans voix, ils donnent le tempo)", "sous_titres": subs},
          open(os.path.join(HERE, 'sous_titres_fr.json'), 'w'), ensure_ascii=False, indent=1)
json.dump({"_doc": "création originale : référence de tempo = sous-titres (plan.py)", "creation": True, "source": None,
           "duree": DUREE, "plans": plans,
           "phrases": [{"id": k, "t": temps[k][0], "fin": temps[k][1], "texte_en": "", "intention_fr": txt}
                       for k, p, txt, m in LIGNES if txt]},
          open(os.path.join(HERE, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
print('durée', DUREE, 's ;', len(subs), 'sous-titres')
for a, b, p in plans: print(f'  {p} {a:6.2f} -> {b:6.2f} ({b - a:5.1f} s)')
