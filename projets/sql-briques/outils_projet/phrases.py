#!/usr/bin/env python3
"""Source du texte : une entrée par réplique -> storyboard.json et script_fr.json (t provisoires ; voix_temps.py plan écrit les vrais).
image : 'anim:<scène>' (motion design plein cadre, anim/anim.html) ou 'demo:<étape>' (prise réelle Metabase).
pause : temps laissé après la réplique (gestes, frappe, exécution, lecture du résultat).
"""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(ICI, '..')
PH = [
 # id, partie, image, pause, texte, texte_oral
 (1, 'ouverture', 'anim:titre', 0.5, "Une requête SQL, c'est une question posée à votre base de données.", None),
 (2, 'ouverture', 'anim:table', 0.5, 'La base range ses données en tables : une ligne par commande, une colonne par information, comme le total ou la remise.', None),
 (3, 'ouverture', 'anim:briques', 0.6, "Une requête s'assemble avec quelques briques : filtrer, résumer, joindre et catégoriser.", None),
 (4, 'filtrer', 'demo:produits', 0.6, 'Commençons par filtrer. Voici les produits : 200 lignes.', None),
 (5, 'filtrer', 'demo:where', 1.6, 'WHERE garde les lignes qui remplissent une condition. Les Gizmo : 51 lignes.', None),
 (6, 'filtrer', 'demo:and', 1.2, 'AND ajoute une condition : les deux doivent être vraies. Gizmo à moins de 30 : 9 lignes.', None),
 (7, 'filtrer', 'demo:or', 0.8, "Avec OR, une seule suffit. J'ajoute les Widget : 56 lignes ? Des Gizmo à plus de 30 sont revenus.", None),
 (8, 'filtrer', 'demo:parentheses', 1.0, "Car AND passe avant OR. Des parenthèses imposent l'ordre voulu : 14 lignes.", None),
 (9, 'filtrer', 'demo:in', 1.0, 'Plus court : IN et une liste de valeurs remplacent ces OR. Même résultat.', 'Plus court : inne, et une liste de valeurs, remplacent ces OR. Même résultat.'),
 (10, 'filtrer', 'demo:like', 1.0, "LIKE cherche un motif : le signe pour cent remplace n'importe quels caractères. Ici, les titres contenant Wallet.", None),
 (11, 'filtrer', 'demo:null', 0.8, "Dernier piège : les valeurs vides, NULL. DISCOUNT est vide quand il n'y a pas de remise. Égal NULL ne renvoie rien !", None),
 (12, 'filtrer', 'demo:isnull', 1.0, "Une valeur vide n'est égale à rien, même pas à une autre valeur vide. Il faut IS NULL, ou IS NOT NULL pour l'inverse.", None),
 (13, 'resumer', 'anim:groupes', 0.4, 'Deuxième brique : résumer. GROUP BY range les lignes en groupes, et rend une ligne par groupe.', None),
 (14, 'resumer', 'anim:groupes', 0.6, 'Dans chaque groupe, COUNT compte, SUM additionne, AVG fait la moyenne.', None),
 (15, 'resumer', 'demo:group', 0.8, 'Par client : nombre de commandes, total dépensé, panier moyen. Une ligne par client, 1 746 au total.', 'Par client : nombre de commandes, total dépensé, panier moyen. Une ligne par client, mille sept cent quarante-six au total.'),
 (16, 'resumer', 'demo:group', 0.6, "À retenir : chaque colonne du SELECT est soit dans le GROUP BY, soit dans un calcul.", None),
 (17, 'joindre', 'anim:jointure', 0.4, "Troisième brique : joindre. JOIN relie deux tables par une colonne commune, comme le produit d'un avis.", None),
 (18, 'joindre', 'anim:jointure', 0.4, 'INNER JOIN garde les lignes qui se correspondent. LEFT JOIN garde toute la table de gauche, avec NULL quand rien ne correspond.', None),
 (19, 'joindre', 'anim:jointure', 0.6, 'Tout est détaillé dans la vidéo sur les jointures, playlist Intermédiaire.', None),
 (20, 'joindre', 'demo:inner', 1.0, "Produits et avis en INNER JOIN : 1 112 lignes.", "Produits et avis en INNER JOIN : mille cent douze lignes."),
 (21, 'joindre', 'demo:left', 0.8, 'En LEFT JOIN : 1 136. Les 24 de plus sont des produits sans aucun avis.', 'En LEFT JOIN : mille cent trente-six. Les vingt-quatre de plus sont des produits sans aucun avis.'),
 (22, 'joindre', 'demo:leftnull', 1.0, 'Pour les isoler : WHERE REVIEWS.ID IS NULL.', 'Pour les isoler : WHERE REVIEWS point ID IS NULL.'),
 (23, 'categoriser', 'anim:case', 0.6, 'Dernière brique : catégoriser. CASE WHEN crée une catégorie à la volée : la première condition vraie donne la valeur, ELSE le reste, END termine.', None),
 (24, 'categoriser', 'demo:case', 1.0, "Chaque commande reçoit une taille selon son total : grande dès 100, moyenne dès 50, sinon petite.", None),
 (25, 'categoriser', 'demo:casegroup', 1.0, "Et la nouvelle colonne se regroupe comme une autre : trois tailles, trois lignes.", None),
 (26, 'pont', 'anim:pont', 0.6, "L'éditeur graphique utilise les mêmes briques. Filtre, c'est WHERE. Résumer, GROUP BY avec COUNT, SUM ou AVG. Joindre des données, JOIN. Et une colonne personnalisée avec case, CASE WHEN.", None),
 (27, 'pont', 'demo:pont', 1.0, '« Afficher le SQL » le prouve : Taille devient CASE WHEN, est vide devient IS NULL, et le résumé, COUNT et GROUP BY.', None),
 (28, 'fin', 'anim:fin', 0.8, "Ces quatre briques répondent déjà à beaucoup de questions. Vidéo suivante, Requêtes SQL dans Metabase : l'ordre d'exécution des clauses, et le découpage d'une longue requête.", None),
]
if __name__ == '__main__':
    t = 0.6; phrases = []; rep = []
    for i, part, img, pause, txt, oral in PH:
        d = len(oral or txt) / 14.0
        phrases.append({'id': i, 'partie': part, 'image': img, 'pause': pause, 't': round(t, 2), 'fin': round(t + d, 2), 'texte': txt})
        r = {'id': i, 't': round(t, 2), 'texte': txt}
        if oral: r['texte_oral'] = oral
        rep.append(r); t += d + pause
    json.dump({'phrases': phrases}, open(os.path.join(P, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump({'voix': 'Clémence (i21CEl4V2LyRfaESBSjO), eleven_v4', 'repliques': rep}, open(os.path.join(P, 'script_fr.json'), 'w'), ensure_ascii=False, indent=1)
    n = sum(len(o or x) for *_, x, o in PH)
    print(len(PH), 'répliques ;', n, 'caractères lus (texte_oral si présent) ; durée estimée', round(t, 1), 's')
