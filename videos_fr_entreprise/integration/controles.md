# Contrôles de l'intégration (refonte de décembre 2026)

Produit par [`controles.py`](controles.py) sur les 61 vidéos de `playlists.json`. Mesures brutes : [`controles.json`](controles.json).

| Contrôle | Résultat |
| --- | --- |
| fichiers | **1 écart(s)** |
| doublons | OK |
| titres | OK |
| format | OK |
| sonie | OK |
| miniature | OK |
| fin animée | **2 écart(s)** |
| fin | **4 écart(s)** |
| liens | OK |
| prérequis | OK |
| renvois | **2 écart(s)** |

Dossiers (fichiers .mp4 / entrées JSON / miniatures) : `1-debutant` 29/29/29, `2-intermediaire` 20/20/20, `3-avance` 12/12/12. Liens Markdown vérifiés : 243.

## Écarts

| Contrôle | Où | Détail |
| --- | --- | --- |
| fichiers | _refontes | 2 .mp4 restés |
| fin animée | 2-intermediaire/17 - Explorer et filtrer un tableau de bord Metabase - clic et filtres liés.mp4 | écart dernière image 11.8, max 11.8 (0 s conformes au clip sur 2,8) |
| fin | 2-intermediaire/17 - Explorer et filtrer un tableau de bord Metabase - clic et filtres liés.mp4 | 1.7 s après la dernière parole |
| fin | 2-intermediaire/17 - Explorer et filtrer un tableau de bord Metabase - clic et filtres liés.mp4 | parole finie -1.5 s avant le fondu vers le clip de fin |
| fin animée | 2-intermediaire/18 - Naviguer entre tableaux de bord Metabase - de la liste à la fiche.mp4 | écart dernière image 11.8, max 11.8 (1.7 s conformes au clip sur 2,8) |
| fin | 2-intermediaire/18 - Naviguer entre tableaux de bord Metabase - de la liste à la fiche.mp4 | 1.74 s après la dernière parole |
| fin | 2-intermediaire/18 - Naviguer entre tableaux de bord Metabase - de la liste à la fiche.mp4 | parole finie -1.46 s avant le fondu vers le clip de fin |
| renvois | 2-intermediaire/14 - Carte arborescente dans Metabase - la part de chaque élément d'un tout.mp4 | « À voir avant » ['Choisir le bon graphique dans Metabase : 4 familles de visualisation', 'Résumer des données dans Metabase : nombre, somme, cumul, par date'] ≠ ['Résumer des données dans Metabase : nombre, somme, cumul, par date', 'Choisir le bon graphique dans Metabase : 4 familles de visualisation', 'Camembert lisible dans Metabase : pourcentages, secteurs et couleurs'] |
| renvois | 2-intermediaire/18 - Naviguer entre tableaux de bord Metabase - de la liste à la fiche.mp4 | « À voir avant » ['Explorer et filtrer un tableau de bord Metabase : clic et filtres liés'] ≠ ['Explorer et filtrer un tableau de bord Metabase : clic et filtres liés', 'Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF'] |

## Mesures par vidéo

| Fichier | Durée | Format | Son | LUFS | Fin après parole | Miniature (écart) | Fin animée (écart dernière image / max, s conformes) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1-debutant/01 - Metabase en 3 minutes - des données au tableau de bord partagé.mp4 | 186.74 | 1920×1080 30 i/s | aac 2 can. | -16.0 | 3.66 | 1.46 | 0.0 / 0.14, 2.8 s |
| 1-debutant/02 - Concepts clés de Metabase - questions, tableaux de bord et collections.mp4 | 344.42 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.58 | 1.17 | 0.0 / 0.14, 2.8 s |
| 1-debutant/03 - Poser une question dans Metabase avec l'éditeur graphique.mp4 | 244.40 | 1920×1080 30 i/s | aac 2 can. | -16.6 | 3.74 | 1.69 | 0.0 / 0.0, 2.8 s |
| 1-debutant/04 - Filtrer des données dans Metabase - texte, nombres, dates, booléens.mp4 | 324.54 | 1920×1080 30 i/s | aac 2 can. | -16.5 | 3.72 | 1.21 | 0.0 / 0.14, 2.8 s |
| 1-debutant/05 - Résumer des données dans Metabase - nombre, somme, cumul, par date.mp4 | 266.45 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.7 | 1.3 | 0.0 / 0.14, 2.8 s |
| 1-debutant/06 - Types de colonnes dans Metabase - type de données et type sémantique.mp4 | 164.60 | 1920×1080 30 i/s | aac 2 can. | -16.2 | 3.74 | 1.35 | 0.0 / 0.0, 2.8 s |
| 1-debutant/07 - Importer un fichier Excel ou CSV dans Metabase - préparer ses données.mp4 | 390.17 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.72 | 1.14 | 0.0 / 0.14, 2.8 s |
| 1-debutant/08 - Choisir le bon graphique dans Metabase - 4 familles de visualisation.mp4 | 286.70 | 1920×1080 30 i/s | aac 2 can. | -16.5 | 3.64 | 1.59 | 0.0 / 0.0, 2.8 s |
| 1-debutant/09 - Graphique en barres dans Metabase - créer, trier, régler, empiler.mp4 | 308.20 | 1920×1080 30 i/s | aac 2 can. | -16.2 | 3.46 | 1.22 | 0.0 / 0.0, 2.8 s |
| 1-debutant/10 - Graphique en anneau dans Metabase en moins de 45 secondes.mp4 | 45.85 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.62 | 1.65 | 0.0 / 0.14, 2.8 s |
| 1-debutant/11 - Camembert lisible dans Metabase - pourcentages, secteurs et couleurs.mp4 | 129.47 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.7 | 1.48 | 0.0 / 0.14, 2.8 s |
| 1-debutant/12 - Personnaliser un graphique Metabase - formats, séries, axes, couleurs.mp4 | 460.64 | 1920×1080 30 i/s | aac 2 can. | -16.2 | 3.72 | 1.75 | 0.0 / 0.14, 2.8 s |
| 1-debutant/13 - Tableaux et graphiques lisibles dans Metabase - 2 réglages d'affichage.mp4 | 70.00 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.78 | 1.31 | 0.0 / 0.0, 2.8 s |
| 1-debutant/14 - Tableau croisé dynamique dans Metabase - lignes, colonnes, totaux.mp4 | 151.84 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.64 | 1.15 | 0.0 / 0.14, 2.8 s |
| 1-debutant/15 - Cartes d'indicateurs Metabase - nombre, tendance, jauge, progression.mp4 | 109.94 | 1920×1080 30 i/s | aac 2 can. | -16.2 | 3.64 | 1.67 | 0.0 / 0.14, 2.8 s |
| 1-debutant/16 - Créer un tableau de bord dans Metabase - cartes, texte, onglets, PDF.mp4 | 362.90 | 1920×1080 30 i/s | aac 2 can. | -16.5 | 3.76 | 1.22 | 0.0 / 0.0, 2.8 s |
| 1-debutant/17 - Enregistrer une question dans un tableau de bord Metabase.mp4 | 94.43 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.66 | 1.62 | 0.0 / 0.0, 2.8 s |
| 1-debutant/18 - Visualiser autrement dans Metabase - une question, plusieurs vues.mp4 | 62.60 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.64 | 2.11 | 0.0 / 0.0, 2.8 s |
| 1-debutant/19 - Filtres de tableau de bord Metabase - créer, relier et configurer.mp4 | 424.12 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.72 | 1.41 | 0.0 / 0.14, 2.8 s |
| 1-debutant/20 - Filtres Metabase à 3 niveaux - tableau de bord, section, question.mp4 | 207.30 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.68 | 1.52 | 0.0 / 0.0, 2.8 s |
| 1-debutant/21 - Exporter les données d'un tableau de bord Metabase vers Excel ou CSV.mp4 | 49.50 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.5 | 1.61 | 0.0 / 0.0, 2.8 s |
| 1-debutant/22 - Abonnement à un tableau de bord Metabase - recevoir un PDF par e-mail.mp4 | 59.65 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.62 | 1.39 | 0.0 / 0.14, 2.8 s |
| 1-debutant/23 - Alerte Metabase - être prévenu par e-mail quand l'objectif est atteint.mp4 | 80.45 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.62 | 1.38 | 0.0 / 0.14, 2.8 s |
| 1-debutant/24 - Collections et droits Metabase - ranger et partager son travail.mp4 | 177.80 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.52 | 0.88 | 0.0 / 0.0, 2.8 s |
| 1-debutant/25 - Documents Metabase - créer, enrichir et partager un rapport.mp4 | 219.73 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.72 | 1.4 | 0.0 / 0.0, 2.8 s |
| 1-debutant/26 - Mode Recherche de Metabase - l'IA explique une hausse, et on partage.mp4 | 241.90 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.74 | 1.13 | 0.0 / 0.0, 2.8 s |
| 1-debutant/27 - Metabot dans Metabase - l'assistant IA qui prend le relais.mp4 | 167.73 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.56 | 1.34 | 0.0 / 0.0, 2.8 s |
| 1-debutant/28 - Trouver ses données dans Metabase - recherche, palette et collections.mp4 | 281.01 | 1920×1080 30 i/s | aac 2 can. | -16.0 | 3.68 | 1.12 | 0.0 / 0.14, 2.8 s |
| 1-debutant/29 - Raccourcis clavier Metabase - aller plus vite partout.mp4 | 43.33 | 1920×1080 30 i/s | aac 2 can. | -16.7 | 3.46 | 1.33 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/01 - Expressions personnalisées Metabase - colonnes, filtres, agrégations.mp4 | 438.13 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.72 | 1.27 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/02 - Éditeur de colonne calculée Metabase - fonctions et autocomplétion.mp4 | 63.03 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.7 | 1.27 | 0.0 / 0.14, 2.8 s |
| 2-intermediaire/03 - Fonction if dans Metabase - conditions, case et le raccourci.mp4 | 155.80 | 1920×1080 30 i/s | aac 2 can. | -16.5 | 3.74 | 1.22 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/04 - Réutiliser ses agrégations dans Metabase - meilleur mois par année.mp4 | 98.63 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.68 | 1.45 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/05 - Comprendre ce qu'est une jointure - de RECHERCHEX à la base de données.mp4 | 337.60 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.64 | 1.13 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/06 - Jointure sur une expression personnalisée dans Metabase.mp4 | 46.00 | 1920×1080 30 i/s | aac 2 can. | -16.2 | 3.7 | 1.41 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/07 - Modèles Metabase - une source unique de vérité pour vos questions.mp4 | 638.45 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.76 | 1.29 | 0.0 / 0.14, 2.8 s |
| 2-intermediaire/08 - Métriques Metabase - un calcul officiel, défini une fois pour tous.mp4 | 85.63 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.68 | 1.65 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/09 - Infobulles personnalisées dans Metabase - ajouter du contexte.mp4 | 199.00 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.74 | 1.37 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/10 - Mettre en valeur une seule barre dans un graphique Metabase.mp4 | 218.87 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.68 | 1.14 | 0.0 / 0.14, 2.8 s |
| 2-intermediaire/11 - Graphique d'une année sur l'autre dans Metabase avec Offset.mp4 | 276.50 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.54 | 1.52 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/12 - Cartes géographiques Metabase - épingles, régions, carte de chaleur.mp4 | 191.10 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.82 | 1.24 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/13 - Diagramme de Sankey dans Metabase - visualiser un parcours.mp4 | 239.13 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.72 | 1.2 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/14 - Carte arborescente dans Metabase - la part de chaque élément d'un tout.mp4 | 200.57 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.7 | 1.49 | 0.0 / 0.14, 2.8 s |
| 2-intermediaire/15 - Boîte à moustaches dans Metabase - voir la distribution des données.mp4 | 77.87 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.72 | 1.52 | 0.0 / 0.14, 2.8 s |
| 2-intermediaire/16 - Répartition et total sur un même graphique Metabase, sans SQL.mp4 | 246.30 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.7 | 1.04 | 0.0 / 0.0, 2.8 s |
| 2-intermediaire/17 - Explorer et filtrer un tableau de bord Metabase - clic et filtres liés.mp4 | 328.83 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 1.7 | 1.34 | 11.8 / 11.8, 0 s |
| 2-intermediaire/18 - Naviguer entre tableaux de bord Metabase - de la liste à la fiche.mp4 | 181.10 | 1920×1080 30 i/s | aac 2 can. | -16.0 | 1.74 | 1.46 | 11.8 / 11.8, 1.7 s |
| 2-intermediaire/19 - Événements Metabase - expliquer un pic ou un creux sur vos graphiques.mp4 | 270.61 | 1920×1080 30 i/s | aac 2 can. | -16.2 | 3.68 | 1.93 | 0.0 / 0.14, 2.8 s |
| 2-intermediaire/20 - Graphiques trompeurs - 6 pièges à éviter et les corriger dans Metabase.mp4 | 558.00 | 1920×1080 30 i/s | aac 2 can. | -16.2 | 3.7 | 1.7 | 0.0 / 0.0, 2.8 s |
| 3-avance/01 - Metabase et votre base - SQL, cache, modèles et transformations.mp4 | 426.97 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.5 | 1.35 | 0.0 / 0.14, 2.8 s |
| 3-avance/02 - Éditeur SQL de Metabase - écrire et visualiser sa première requête.mp4 | 68.33 | 1920×1080 30 i/s | aac 2 can. | -16.7 | 3.78 | 1.03 | 0.0 / 0.0, 2.8 s |
| 3-avance/03 - Requêtes SQL dans Metabase - ordre des clauses, CTE, découpage.mp4 | 417.33 | 1920×1080 30 i/s | aac 2 can. | -16.5 | 3.7 | 1.33 | 0.0 / 0.0, 2.8 s |
| 3-avance/04 - Paramètres SQL dans Metabase - variables, listes, filtres facultatifs.mp4 | 447.63 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.82 | 1.1 | 0.0 / 0.0, 2.8 s |
| 3-avance/05 - Variable SQL à plusieurs valeurs dans Metabase avec IN.mp4 | 70.11 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.66 | 1.16 | 0.0 / 0.14, 2.8 s |
| 3-avance/06 - Filtres de champ Metabase - des filtres intelligents pour le SQL.mp4 | 425.41 | 1920×1080 30 i/s | aac 2 can. | -16.4 | 3.68 | 1.09 | 0.0 / 0.14, 2.8 s |
| 3-avance/07 - Regroupement temporel en SQL dans Metabase - année, trimestre, mois.mp4 | 64.63 | 1920×1080 30 i/s | aac 2 can. | -16.5 | 3.68 | 1.23 | 0.0 / 0.0, 2.8 s |
| 3-avance/08 - Relier un filtre de tableau de bord à une question SQL Metabase.mp4 | 398.87 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.74 | 1.11 | 0.0 / 0.14, 2.8 s |
| 3-avance/09 - Extraits SQL Metabase avec paramètres - des filtres réutilisables.mp4 | 53.57 | 1920×1080 30 i/s | aac 2 can. | -16.1 | 3.62 | 1.15 | 0.0 / 0.14, 2.8 s |
| 3-avance/10 - Metabot et SQL dans Metabase - générer, corriger, expliquer.mp4 | 214.50 | 1920×1080 30 i/s | aac 2 can. | -16.2 | 3.62 | 1.09 | 0.0 / 0.0, 2.8 s |
| 3-avance/11 - Transformations Metabase - créer, enchaîner, planifier, accélérer.mp4 | 214.83 | 1920×1080 30 i/s | aac 2 can. | -16.3 | 3.76 | 0.94 | 0.0 / 0.0, 2.8 s |
| 3-avance/12 - De Power BI à Metabase - retrouver vos habitudes étape par étape.mp4 | 430.57 | 1920×1080 30 i/s | aac 2 can. | -16.5 | 3.74 | 1.56 | 0.0 / 0.14, 2.8 s |
