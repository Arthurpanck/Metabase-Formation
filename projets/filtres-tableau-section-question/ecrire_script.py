#!/usr/bin/env python3
"""Source unique du texte : écrit storyboard.json (tempo brouillon, ids stables) et script_fr.json.
t/fin = créneau brouillon (secondes) : pour une phrase de démonstration, voix_temps.py réserve 85 % de ce créneau
aux gestes. « » = libellés visibles à l'écran (contrôle glossaire.py), retirés à la synthèse."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
# (id, partie, type, durée brouillon, texte, texte_oral éventuel)
L = [
 (1, 0, 'diapo', 4.5, "Sur un tableau de bord, un filtre placé en haut agit sur toute la page."),
 (2, 0, 'diapo', 5.0, "Mais quand le tableau de bord grandit, on a parfois besoin de ne filtrer qu'une partie."),
 (3, 0, 'diapo', 3.5, "Metabase propose donc trois niveaux de filtre, du plus large au plus fin :"),
 (4, 0, 'diapo', 6.0, "le tableau de bord entier, une section, ou une seule question."),
 (5, 0, 'diapo', 3.5, "Voyons à quoi sert chacun, sur un exemple concret."),

 (6, 1, 'demo', 8.0, "Voici le tableau de bord « Suivi commercial », en trois sections : les ventes, les clients, et une comparaison."),
 (7, 1, 'demo', 6.5, "En haut, « Période » est un filtre de tableau de bord : il est relié à toutes les questions."),
 (8, 1, 'demo', 6.5, "Je l'ouvre, et je passe de douze à six mois…"),
 (9, 1, 'demo', 7.5, "« Mettre à jour le filtre » : toutes les questions se recalculent, dans chaque section."),
 (10, 1, 'demo', 4.5, "C'est le bon choix pour un critère commun à toute la page."),

 (11, 2, 'diapo', 3.0, "Deuxième niveau : le filtre de section."),
 (12, 2, 'diapo', 6.5, "Un filtre de catégorie de produit n'a de sens que pour les ventes : un client, lui, n'a pas de catégorie."),
 (13, 2, 'diapo', 5.0, "On le pose donc sur le titre de la section, juste au-dessus des questions qu'il filtre."),
 (14, 2, 'demo', 4.5, "Je clique sur le crayon pour modifier le tableau de bord."),
 (15, 2, 'demo', 6.0, "Je survole le titre « Ventes », et je clique sur « Ajouter un filtre »."),
 (16, 2, 'demo', 7.5, "Je choisis « Texte ou catégorie », et je le nomme « Catégorie »."),
 (17, 2, 'demo', 10.5, "Je le relie aux deux questions de la section : pour chacune, je choisis la colonne « Catégorie » du produit."),
 (18, 2, 'demo', 4.0, "Les questions sur les clients, elles, restent sans lien."),
 (19, 2, 'demo', 6.0, "« Terminé », puis « Sauvegarder »."),
 (20, 2, 'demo', 6.5, "Le filtre apparaît sur le titre. Je choisis « Gizmo »,", "Le filtre apparaît sur le titre. Je choisis Guizmo,"),
 (21, 2, 'demo', 5.0, "puis « Ajouter un filtre » : seules les ventes changent."),
 (22, 2, 'demo', 7.0, "La section « Clients » n'a pas bougé. Et la période du haut s'applique toujours : les deux filtres se cumulent."),

 (23, 3, 'diapo', 3.5, "Troisième niveau, le plus fin : le filtre de question."),
 (24, 3, 'diapo', 6.0, "Il ne s'applique qu'à une seule question. Pratique, par exemple, pour comparer deux catégories côte à côte."),
 (25, 3, 'demo', 10.0, "En bas, la même question apparaît deux fois. À gauche, elle a déjà son propre filtre, réglé sur « Gizmo ».",
     "En bas, la même question apparaît deux fois. À gauche, elle a déjà son propre filtre, réglé sur Guizmo."),
 (26, 3, 'demo', 12.0, "Je fais de même à droite : je modifie le tableau de bord, je survole la question, puis « Ajouter un filtre »."),
 (27, 3, 'demo', 7.0, "« Texte ou catégorie », que je nomme « Catégorie 2 »."),
 (28, 3, 'demo', 7.5, "Ce filtre ne peut se relier qu'à sa propre question : je choisis la colonne « Catégorie »."),
 (29, 3, 'demo', 5.5, "« Terminé », « Sauvegarder »."),
 (30, 3, 'demo', 6.5, "Dans le filtre de droite, je choisis « Widget »,", "Dans le filtre de droite, je choisis Widget,"),
 (31, 3, 'demo', 6.5, "et les deux catégories sont côte à côte ; le reste de la page ne change pas."),

 (32, 4, 'diapo', 2.0, "En résumé :"),
 (33, 4, 'diapo', 5.0, "un critère commun à toute la page ? Un filtre de tableau de bord, en haut."),
 (34, 4, 'diapo', 5.0, "Un critère propre à une partie ? Un filtre de section, sur son titre."),
 (35, 4, 'diapo', 5.0, "Un réglage pour un seul graphique ? Un filtre de question, sur la question elle-même."),
 (36, 4, 'diapo', 6.0, "Commencez par le filtre de tableau de bord, et ne descendez d'un niveau que si c'est utile."),
]
t = 0.3
ph, rep = [], []
for e in L:
    i, part, typ, d, txt = e[:5]
    ph.append({"id": i, "partie": part, "t": round(t, 2), "fin": round(t + d, 2), "image": typ, "texte_fr": txt})
    r = {"id": i, "t": round(t, 2), "texte": txt}
    if len(e) > 5: r["texte_oral"] = e[5]
    rep.append(r)
    t += d + 0.5
json.dump({"_doc": "création originale sans vidéo d'origine : tempo brouillon (voix_temps.py recale sur la voix)", "phrases": ph},
          open(os.path.join(HERE, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
json.dump({"_doc": "Refonte de Débutant 17 : trois niveaux de filtre (tableau de bord, section, question). Texte écrit en voyant l'écran FR 0.65.9.1 ; « » = libellés visibles (glossaire.py), retirés à la synthèse ; texte_oral = prononciation (Gizmo, Widget).",
           "repliques": rep}, open(os.path.join(HERE, 'script_fr.json'), 'w'), ensure_ascii=False, indent=1)
print(len(L), 'répliques, brouillon', round(t, 1), 's,', sum(len(e[4]) for e in L), 'caractères')
