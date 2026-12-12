#!/usr/bin/env python3
"""Écrit storyboard.json et script_fr.json (brouillon minuté : t/fin estimés ; la voix donnera le tempo, voix_temps.py).
reprise = texte identique à une réplique de la vidéo actuelle (clip découpé dans sa voix : 0 crédit)."""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__))
# (id, partie, image, reprise, pause_apres_s, texte_en, texte, texte_oral)
L = [
 (1, 'intro', 'anim:titre', 0, .6, "Metrics are one of the most important concepts in Metabase.",
  "Les métriques comptent parmi les notions les plus importantes de Metabase.", None),
 (2, 'intro', 'anim:probleme', 1, 1.2, "Three colleagues compute revenue: three different results!",
  "Trois collègues calculent le chiffre d'affaires… Trois résultats différents !", None),
 (3, 'intro', 'anim:probleme', 0, 1.0, "Each one made their own choices: with or without taxes, before or after discounts.",
  "Chacun a fait ses choix : avec ou sans les taxes, avant ou après les remises.", None),
 (4, 'intro', 'anim:solution', 1, .8, "A metric fixes that: an official calculation, defined once, reused by everyone.",
  "Une métrique règle ça : un calcul officiel, défini une fois, réutilisé par tous.", None),
 (5, 'intro', 'anim:anatomie', 0, 1.0, "It combines three things: data, a formula, and dimensions to analyze it.",
  "Elle réunit trois choses : des données, une formule, et des dimensions pour l'analyser.", None),
 (6, 'intro', 'anim:formules', 0, 1.0, "The formula can be a simple sum or a ratio: average order, discount rate, with its condition built in.",
  "La formule peut être une simple somme, ou un ratio : un panier moyen, un taux de remise, avec sa condition intégrée.", None),
 (7, 'intro', 'anim:partout', 0, .4, "Then everyone uses it the same way, in their questions and dashboards…",
  "Ensuite, tout le monde l'utilise de la même façon, dans ses questions et ses tableaux de bord…", None),
 (8, 'intro', 'anim:ventiler', 0, 1.2, "…and breaks it down as they like: by month, by category, by region. The calculation never changes.",
  "…et la ventile comme il veut : par mois, par catégorie, par région. Le calcul, lui, ne bouge pas.",
  "Et la ventile comme il veut : par mois, par catégorie, par région. Le calcul, lui, ne bouge pas."),
 (9, 'creer', 'demo:creer', 1, 1.5, "Create one: open Metrics, then click the plus button.",
  "Créez-en une : ouvrez « Métriques », puis cliquez sur le plus.", None),
 (10, 'creer', 'demo:creer', 0, 1.5, "The data: the Orders table.",
  "Les données : la table « Commandes ».", None),
 (11, 'creer', 'demo:creer', 1, 1.5, "In the formula, choose Sum of… the Total column.",
  "Dans la formule, choisissez « Somme de… » la colonne « Total ».", None),
 (12, 'creer', 'demo:creer', 1, 1.6, "The filter is optional.",
  "Le filtre, lui, reste facultatif.", None),
 (13, 'creer', 'demo:creer', 1, 1.0, "Save it as Revenue, in a collection.",
  "Sauvegardez-la sous le nom « Chiffre d'affaires », dans une collection.", None),
 (14, 'creer', 'demo:creer', 0, 2.2, "Add a description: what this number counts, and what it does not.",
  "Ajoutez une description : ce que ce chiffre compte, et ce qu'il ne compte pas.", None),
 (15, 'creer', 'demo:page', 1, 1.2, "It has its own page.",
  "Elle a sa propre page.", None),
 (16, 'taux', 'demo:taux', 0, 1.5, "Second metric, a rate: the share of orders that have a discount.",
  "Deuxième métrique, un taux : la part des commandes qui ont une remise.", None),
 (17, 'taux', 'demo:taux', 0, 1.2, "Same table, but in the formula, choose Custom Expression.",
  "Même table, mais dans la formule, choisissez « Expression personnalisée ».", None),
 (18, 'taux', 'demo:taux', 0, 1.5, "Type the formula: the share of orders whose discount is greater than zero.",
  "Tapez la formule : la part des commandes dont la remise est supérieure à zéro.", None),
 (19, 'taux', 'demo:taux', 0, .8, "The condition is part of the formula: no filter needed.",
  "La condition fait partie de la formule : pas besoin de filtre.", None),
 (20, 'taux', 'demo:taux', 0, 2.5, "Name it Discounted order rate, and save.",
  "Nommez-la « Taux de commandes remisées », et sauvegardez.", None),
 (21, 'taux', 'demo:taux', 0, 1.0, "A little over ten percent of orders.",
  "Un peu plus de dix pour cent des commandes.", None),
 (22, 'question', 'demo:question', 0, 1.8, "These metrics are now available to everyone. Start a new question on Orders.",
  "Elles sont à la disposition de tous. Nouvelle question, sur « Commandes ».", None),
 (23, 'question', 'demo:question', 1, 1.0, "In Summarize, under Metrics: there it is!",
  "Dans « Résumer », sous « Métriques » : la voilà !", None),
 (24, 'question', 'demo:question', 0, .8, "It works like a basic function, without rewriting the calculation.",
  "Elle s'utilise comme une fonction de base, sans réécrire le calcul.", None),
 (25, 'ventiler', 'demo:ventiler', 0, 2.5, "Now let's break it down, that is, split it along an axis. First, by month: a line.",
  "Ventilons-la, c'est-à-dire découpons-la selon un axe. D'abord par mois : une courbe.", None),
 (26, 'ventiler', 'demo:ventiler', 0, 2.5, "By product category? Simply change the grouping.",
  "Par catégorie de produit ? Changez simplement le regroupement.", None),
 (27, 'ventiler', 'demo:ventiler', 0, 2.5, "By region: the customer's state.",
  "Par région : l'État du client.", None),
 (28, 'ventiler', 'demo:ventiler', 0, 2.6, "And two axes at once: each month, by category.",
  "Et deux axes à la fois : chaque mois, par catégorie.", None),
 (29, 'ventiler', 'demo:ventiler', 0, 3.0, "Add the discounted order rate: two metrics, side by side, by category.",
  "Ajoutez le taux de commandes remisées : deux métriques, côte à côte, par catégorie.", None),
 (47, 'ventiler', 'demo:ventiler', 0, 1.5, "Remember Widget's revenue: we'll come back to it.",
  "Retenez le chiffre d'affaires de Widget : on y reviendra.", None),
 (30, 'ventiler', 'demo:ventiler', 0, 1.5, "Save the question: it points to the metrics, without copying their calculation.",
  "Sauvegardez la question : elle pointe vers les métriques, sans recopier leur calcul.", None),
 (31, 'explorer', 'demo:explorer', 0, 1.0, "Another way to break it down: from the metric's page.",
  "Autre façon de la ventiler : depuis la page de la métrique.", None),
 (32, 'explorer', 'demo:explorer', 0, 2.0, "In Dimensions, choose the axes on offer: category, the customer's state.",
  "Dans « Dimensions », choisissez les axes proposés : la catégorie, l'État du client.", None),
 (33, 'explorer', 'demo:explorer', 0, 1.5, "Then click Explore.",
  "Puis cliquez sur « Explorer ».", None),
 (34, 'explorer', 'demo:explorer', 0, 2.5, "Switch axes in one click: by category… by state…",
  "Changez d'axe en un clic : par catégorie… par État…", None),
 (35, 'explorer', 'demo:explorer', 0, 2.0, "…or add a second dimension: each month, by category.",
  "…ou ajoutez une deuxième dimension : chaque mois, par catégorie.",
  "Ou ajoutez une deuxième dimension : chaque mois, par catégorie."),
 (36, 'explorer', 'demo:explorer', 0, 1.0, "From every angle, it's always the same official number.",
  "Sous tous les angles, c'est toujours le même chiffre officiel.", None),
 (37, 'modifier', 'demo:modifier', 0, 1.0, "One day, finance decides: revenue is now counted before taxes and discounts, on Subtotal.",
  "Un jour, la finance tranche : le chiffre d'affaires se compte hors taxes, avant remises, sur le « Sous-total ».", None),
 (38, 'modifier', 'demo:modifier', 0, 2.5, "Definition tab: replace Total with Subtotal, and save.",
  "Onglet « Définition » : remplacez « Total » par « Sous-total », et sauvegardez.", None),
 (39, 'modifier', 'demo:modifier', 0, 3.4, "Update the description too.",
  "Mettez aussi la description à jour.", None),
 (40, 'modifier', 'demo:modifier', 0, 1.2, "Reopen the question: it has already followed. One change, and everything is up to date.",
  "Rouvrez la question : elle a déjà suivi. Une seule modification, et tout est à jour.", None),
 (41, 'pratiques', 'anim:pratiques', 0, .6, "Four good practices. A clear name, understood by everyone.",
  "Quatre bonnes pratiques. Un nom clair, compris par tous.", None),
 (42, 'pratiques', 'anim:pratiques', 0, .6, "A description: what is counted, and what is not.",
  "Une description : ce qui est compté, et ce qui ne l'est pas.", None),
 (43, 'pratiques', 'anim:pratiques', 0, .6, "A shared collection, where everyone can find it.",
  "Une collection partagée, où chacun la trouve.", None),
 (44, 'pratiques', 'anim:pratiques', 0, 1.0, "And a check before sharing it: compare it with a number you know.",
  "Et une vérification avant de la diffuser : comparez-la à un chiffre que vous connaissez.", None),
 (45, 'recap', 'anim:recap', 0, .6, "In short: a metric is an official calculation, defined once.",
  "En résumé : une métrique, c'est un calcul officiel, défini une fois.", None),
 (46, 'recap', 'anim:recap', 0, .5, "You find it in Summarize, break it down every way, and one change follows everywhere.",
  "On la retrouve dans « Résumer », on la ventile dans tous les sens, et une modification suit partout.", None),
]
PLUS = {int(k): v for k, v in json.load(open(os.path.join(ICI, 'pauses_en_plus.json'))).items()} if os.path.exists(os.path.join(ICI, 'pauses_en_plus.json')) else {}
L = [(i, pa, im, re_, pause + PLUS.get(i, 0), en, fr_, o) for (i, pa, im, re_, pause, en, fr_, o) in L]
ph, rep, t = [], [], 0.3
for i, partie, image, reprise, pause, en, fr, oral in L:
    d = len(fr) / 13.0
    ph.append({'id': i, 'partie': partie, 'image': image, 'reprise': bool(reprise), 'pause': pause, 'texte_en': en, 'texte': fr,
               't': round(t, 2), 'fin': round(t + d, 2)})
    r = {'id': i, 't': round(t, 2), 'texte': fr}
    if oral: r['texte_oral'] = oral
    rep.append(r)
    t += d + pause + 0.4
json.dump({'_doc': "Refonte « Métriques Metabase » (Intermédiaire 08). id STABLE ; t/fin = brouillon (la voix donne le tempo : "
           "temps.json) ; texte_en = intention (pivot glossaire) ; image = anim:<scène> (motion design) ou demo:<scène> (Metabase "
           "filmé) ; reprise = clip découpé dans la voix de la vidéo actuelle.", 'phrases': ph},
          open(os.path.join(ICI, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
json.dump({'_doc': "Script FR. id = storyboard.json ; texte = référence (libellés « » tels qu'à l'écran FR 0.65.9.3).", 'repliques': rep},
          open(os.path.join(ICI, 'script_fr.json'), 'w'), ensure_ascii=False, indent=1)
nouv = [r for r, l in zip(rep, L) if not l[3]]
nb = sum(len(r['texte'].replace('«', '').replace('»', '').replace('  ', ' ')) for r in nouv)
print(len(L), 'répliques,', len(nouv), 'nouvelles,', nb, 'caractères à générer ; durée brouillon', round(t, 1), 's')
