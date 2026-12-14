# Exercices de la formation Metabase — rapport

Fichier : `exercices.json` (59 leçons, 114 missions dont 107 pratiques et 7 quiz, 114 réponses vérifiées sur 114, 47 points à vérifier).

## Le fil rouge : « L'enquête sur les ventes »

1. **Débutant — que vend-on, et combien ?** L'agent ouvre Orders, crée « Chiffre d'affaires par catégorie », « Commandes par catégorie » et « Clients par source », puis apprend à filtrer, résumer et choisir le bon graphique (Widget en tête, Doohickey dernier, Facebook première source).
2. **Débutant — le tableau de bord.** Ces questions forment le tableau de bord « Enquête sur les ventes » (ordre 16), avec texte, onglets et filtres (« Catégorie », « Total minimum », « État »…), puis il est exporté, partagé, rangé et accompagné d'un document.
3. **Intermédiaire — creuser.** Expressions (remises, tailles de commande), jointures (754 personnes n'ont jamais commandé), modèle « Commandes enrichies », métrique « Chiffre d'affaires ».
4. **Intermédiaire — expliquer et rendre interactif.** Doohickey vend le moins mais est la mieux notée, Widget l'inverse (graphique complexe) ; cartes, Sankey (Facebook → Widget), filtrage croisé par État, navigation vers une « Fiche catégorie », événements.
5. **Avancé — refaire l'enquête en SQL.** Mêmes réponses retrouvées en SQL (754, 2 catégories au-dessus de 400 000 $, 5 755 grosses commandes), rendues paramétrables (filtres de champ, paramètres, extraits) et reliées au filtre « Catégorie » du tableau de bord.


## Vidéo → exercice(s) → concept → réponse attendue → vérifiée

| # | Vidéo | Exercice(s) | Concept | Réponse attendue | Vérifiée |
|---|---|---|---|---|---|
| 1 | Metabase en 3 minutes : des données au tableau de bord partagé (3:07) | 1. Obtenir un graphique en un clic | Metabase transforme une table en graphique, puis en tableau de bord partagé, sans écrire une ligne de code. | Elle monte | oui |
|  | 〃 | 2. Trouver l'État des grosses commandes | 〃 | 393 | oui |
| 2 | Concepts clés de Metabase : questions, tableaux de bord et collections (5:44) | 1. Explorer jusqu'aux enregistrements | Questions, tableaux de bord, modèles, métriques et collections : les piliers de Metabase, et comment ils s'articulent. | 54 | oui |
|  | 〃 | 2. Ouvrir ta collection personnelle | 〃 | Toi et l'administrateur | oui |
| 3 | Poser une question dans Metabase avec l'éditeur graphique (4:04) | 1. Créer « Chiffre d'affaires par catégorie » | L'éditeur graphique assemble une question bloc par bloc : données, filtre, résumé, puis visualisation et exploration. | Widget | oui |
|  | 〃 | 2. Trier et explorer une barre | 〃 | Doohickey | oui |
|  | 〃 | 3. Filtrer les données résumées | 〃 | 2 | oui |
| 4 | Filtrer des données dans Metabase : texte, nombres, dates, booléens (5:25) | 1. Filtrer d'un clic sur une valeur | Un filtre ne garde que les lignes utiles ; ses options s'adaptent au type de la colonne, et on peut en empiler plusieurs. | 512 | oui |
|  | 〃 | 2. Filtrer par une colonne de nombres | 〃 | 106 | oui |
|  | 〃 | 3. Empiler puis modifier des filtres | 〃 | 1557 | oui |
| 5 | Résumer des données dans Metabase : nombre, somme, cumul, par date (4:26) | 1. Créer « Commandes par catégorie » | Résumer, c'est choisir une métrique (nombre, somme, somme cumulée) et un regroupement (catégorie, date) ; Metabase choisit le graphique adapté. | 4784 | oui |
|  | 〃 | 2. Suivre les ventes dans le temps | 〃 | Environ 1 510 600 | oui |
|  | 〃 | 3. Calculer une somme cumulée | 〃 | Au chiffre d'affaires de toutes les commandes, environ 1 510 600 | oui |
| 6 | Types de colonnes dans Metabase : type de données et type sémantique (2:45) | 1. Filtrer un nombre entre deux valeurs | Le type de données décide des filtres et des calculs ; le type sémantique, de l'affichage, des liens et des cartes. | 915 | oui |
|  | 〃 | 2. Compter les clients par État | 〃 | 194 | oui |
| 7 | Importer un fichier Excel ou CSV dans Metabase : préparer ses données (6:30) | 1. Préparer un fichier avant l'import (quiz) | À l'import, Metabase devine le type de chaque colonne : une seule valeur mal écrite, et la colonne reste du texte. | 2024-01-31 ; Écrire 1234,56 et mettre le € dans le nom de la colonne ; Rien : une cellule vide | oui |
| 8 | Choisir le bon graphique dans Metabase : 4 familles de visualisation (4:44) | 1. Comparer les clients par source | On choisit un graphique selon la question posée : comparer, montrer une composition, suivre des étapes ou relier deux mesures. | Facebook | oui |
|  | 〃 | 2. Suivre les commandes mois par mois | 〃 | Comparaison | oui |
| 9 | Graphique en barres dans Metabase : créer, trier, régler, empiler (5:08) | 1. Rendre lisibles les clients par source | Un graphique en barres se règle (tri, couleur, valeurs, libellé d'axe) et s'empile dès qu'on regroupe selon deux colonnes. | 512 | oui |
|  | 〃 | 2. Empiler catégories et sources | 〃 | 3906 | oui |
|  | 〃 | 3. Inverser l'axe des barres | 〃 | Google | oui |
| 10 | Graphique en anneau dans Metabase en moins de 45 secondes (0:46) | 1. Dessiner le chiffre d'affaires en anneau | Le camembert de Metabase, en forme d'anneau, montre les parts d'un total ; on règle le format des montants et les libellés. | 314523 | oui |
| 11 | Camembert lisible dans Metabase : pourcentages, secteurs et couleurs (2:09) | 1. Regrouper les petits États | Un camembert lisible garde peu de parts : pourcentages affichés, petits secteurs regroupés dans « Autre », couleurs bien distinctes. | 84 | oui |
| 12 | Personnaliser un graphique Metabase : formats, séries, axes, couleurs (7:36) | 1. Afficher le chiffre d'affaires en euros | La roue dentée règle tout : format des nombres, séries, axes et repères ; pour un tableau, colonnes et mise en forme conditionnelle. | 423667 | oui |
|  | 〃 | 2. Ajouter une série en courbe | 〃 | 3976 | oui |
|  | 〃 | 3. Colorer les produits mal notés | 〃 | 29 | oui |
| 13 | Tableaux et graphiques lisibles dans Metabase : 2 réglages d'affichage (1:10) | 1. Figer les premières colonnes | Deux réglages d'affichage : figer les premières colonnes d'un tableau large, et séparer les séries d'un graphique en panneaux. | Name | oui |
|  | 〃 | 2. Séparer les séries en panneaux | 〃 | 4 | oui |
| 14 | Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux (2:32) | 1. Croiser catégories et sources | Le tableau croisé dynamique range un résumé à plusieurs regroupements en lignes et en colonnes, avec les totaux de chaque côté. | 3976 | oui |
|  | 〃 | 2. Repérer la plus petite case | 〃 | 738 | oui |
| 15 | Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression (1:45) | 1. Viser un panier moyen | Une carte d'indicateur met un chiffre clé en avant : Nombre, Tendance, Jauge ou Progression selon ce qu'on veut montrer. | 81 | oui |
|  | 〃 | 2. Comparer un mois au précédent | 〃 | Au mois précédent | oui |
|  | 〃 | 3. Situer la note moyenne | 〃 | Jaune | oui |
| 16 | Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF (5:56) | 1. Créer le tableau de bord | Un tableau de bord rassemble des questions enregistrées sous forme de cartes, qu'on dispose, complète de titres et de texte, et répartit en onglets. | Widget | oui |
|  | 〃 | 2. Ajouter un titre et un texte | 〃 | Le # au début de la ligne | oui |
|  | 〃 | 3. Ranger les clients dans un onglet | 〃 | Facebook | oui |
| 17 | Enregistrer une question dans un tableau de bord Metabase (1:34) | 1. Enregistrer les commandes par État | Une question qui ne sert qu'à un tableau de bord s'enregistre directement dedans : la carte est placée d'office et la collection reste propre. | 1342 | oui |
| 18 | Visualiser autrement dans Metabase : une question, plusieurs vues (1:23) | 1. Montrer les parts en camembert | « Visualiser autrement » change l'affichage d'une seule carte du tableau de bord ; la question enregistrée, elle, ne change pas. | Widget | oui |
| 19 | Filtres de tableau de bord Metabase : les 7 types, créer et relier (8:33) | 1. Ajouter le filtre Catégorie | Un filtre de tableau de bord, relié à une colonne de chaque carte, filtre toutes les cartes à la fois ; son type (catégorie, nombre, emplacement, date…) décide des colonnes reliables et de son apparence. | 3976 | oui |
|  | 〃 | 2. Garder les commandes dès 100 dollars | 〃 | 1036 | oui |
|  | 〃 | 3. Filtrer les clients du Texas | 〃 | Google | oui |
| 20 | Filtres Metabase à 3 niveaux : tableau de bord, section, question (3:27) | 1. Filtrer la section Ventes | Un filtre peut agir sur tout le tableau de bord, sur une seule section (posé sur un titre) ou sur une seule question (posé sur la carte) : on commence en haut et on ne descend que si c'est utile. | 1055 | oui |
|  | 〃 | 2. Filtrer une seule carte | 〃 | 343 | oui |
| 21 | Exporter les données d'un tableau de bord Metabase vers Excel ou CSV (0:50) | 1. Télécharger les commandes par catégorie | « Télécharger les résultats », dans le menu d'une carte, exporte ses données en CSV, Excel, JSON ou image PNG, formatées ou non. | 4 | oui |
| 22 | Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail (1:00) | 1. Comprendre l'abonnement par e-mail (quiz) | Un abonnement envoie un tableau de bord par e-mail ou Slack, à des destinataires et à une fréquence choisis, avec si besoin un PDF en pièce jointe. | À recevoir le tableau de bord régulièrement, par e-mail ou Slack, à la fréquence choisie ; « Joindre un PDF du Tableau de bord » ; Cliquer sur « Envoyer l’e-mail maintenant » | oui |
| 23 | Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint (1:20) | 1. Comprendre l'alerte sur objectif (quiz) | Une alerte surveille une question enregistrée et envoie un e-mail quand le résultat le justifie (résultats présents, objectif dépassé ou non atteint), à la fréquence de vérification choisie. | Quand il y a des résultats, ou quand on passe au-dessus ou sous l'objectif ; L'abonnement arrive à date fixe ; l'alerte dépend du résultat ; Dans ton compte, onglet « Notifications » | oui |
| 24 | Collections et droits Metabase : ranger et partager son travail (2:58) | 1. Enregistrer une variante sans écraser | La collection décide qui voit quoi ; pour modifier une question partagée sans la changer pour tous, on l'enregistre en tant que nouvelle question au lieu de remplacer l'originale. | « Remplacer la question d’origine » | oui |
| 25 | Documents Metabase : créer, enrichir et partager un rapport (3:40) | 1. Rédiger une note sur les ventes | Un document est un rapport rédigé : du texte et de vrais graphiques Metabase, insérés avec le menu « / », rangé dans une collection et partagé. | Doohickey | oui |
|  | 〃 | 2. Ajouter un graphique sur place | 〃 | Widget | oui |
| 26 | Metabot dans Metabase : l'assistant IA qui prend le relais (2:44) | 1. Comprendre le rôle de Metabot (quiz) | Metabot, l'assistant IA (Ctrl + E), construit des questions à partir d'une phrase ; on regarde ensuite dans l'éditeur comment il s'y est pris et on vérifie ses résultats. | Ctrl + E, ou l'icône à côté de la recherche ; Ouvrir l'éditeur de la question ; Vérifier ses résultats, par exemple dans l'éditeur | oui |
| 27 | Trouver ses données dans Metabase : recherche, palette et collections (4:41) | 1. Ouvrir la fiche de Orders | La palette de commandes (Ctrl + K) retrouve tables, questions et actions ; la fiche d'une table décrit ses champs ; épingler et mettre en favori gardent l'essentiel sous la main. | 9 | oui |
|  | 〃 | 2. Épingler et mettre en favori | 〃 | « Favoris » | oui |
| 28 | Raccourcis clavier Metabase : aller plus vite partout (0:43) | 1. Naviguer au clavier | Metabase a des raccourcis clavier partout (onglets, barre latérale, création) ; la touche « ? » les affiche tous. | C puis D | oui |
| 29 | Expressions personnalisées Metabase : colonnes, filtres, agrégations (7:18) | 1. Calculer le taux de remise | Une expression personnalisée est une formule, comme dans un tableur : elle crée une colonne, un filtre ou une agrégation que les menus ne proposent pas. | Zéro (0 %) | oui |
|  | 〃 | 2. Garder les grosses commandes avec OU | 〃 | 9633 | oui |
|  | 〃 | 3. Mesurer les produits bien notés | 〃 | Widget | oui |
| 30 | Éditeur de colonne calculée Metabase : fonctions et autocomplétion (1:03) | 1. Combiner la ville et l'État | L'éditeur d'expressions aide à écrire : raccourci « Combiner des colonnes », navigateur de fonctions et complétion avec la touche Tab. | concat | oui |
|  | 〃 | 2. Écrire une formule avec Tab | 〃 | FACEBOOK | oui |
| 31 | Fonction if dans Metabase : conditions, case et le raccourci (2:36) | 1. Étiqueter les commandes remisées | if remplit une colonne selon des conditions lues dans l'ordre : la première vraie l'emporte, sinon la valeur par défaut ; if et case sont la même fonction. | 1915 | oui |
|  | 〃 | 2. Classer les commandes par taille | 〃 | 8603 | oui |
| 32 | Réutiliser ses agrégations dans Metabase : meilleur mois par année (1:39) | 1. Trouver le meilleur mois par année | Un résultat résumé peut être résumé à nouveau (le maximum d'une somme mensuelle par année) ou testé dans une colonne personnalisée. | Une année et le chiffre d'affaires de son meilleur mois | oui |
|  | 〃 | 2. Évaluer chaque mois de ventes | 〃 | Bof | oui |
| 33 | Jointures Metabase : relier plusieurs tables et choisir le bon type (5:35) | 1. Joindre Orders et Products | Une jointure relie deux tables par une clé commune ; son type (externe gauche, interne, externe droite, externe complète) décide des lignes gardées. | Doohickey | oui |
|  | 〃 | 2. Compter les clients sans commande | 〃 | 754 | oui |
|  | 〃 | 3. Alléger le résultat d'une jointure | 〃 | 5 | oui |
| 34 | Modèles Metabase : une source unique de vérité pour vos questions (10:38) | 1. Créer le modèle Commandes enrichies | Un modèle enregistre une fois pour toutes la préparation des données (jointures, calculs, logique métier) : on le construit comme une question et on l'utilise comme une table. | 14 | oui |
|  | 〃 | 2. Interroger le modèle sans jointure | 〃 | Facebook | oui |
| 35 | Métadonnées d'un modèle Metabase : noms, descriptions et types (2:21) | 1. Décrire et typer la colonne Total | Les métadonnées d'un modèle (nom d'affichage, description, type de colonne) disent à Metabase et à tes collègues ce que contient chaque colonne ; les questions construites sur le modèle en héritent. | Total ($) | oui |
|  | 〃 | 2. Renommer la note du produit | 〃 | Note du produit | oui |
| 36 | Métriques Metabase : créer, réutiliser et ventiler un calcul officiel (4:59) | 1. Créer la métrique Chiffre d'affaires | Une métrique est la définition officielle d'un calcul (données + formule), créée une fois puis réutilisée et ventilée par tous dans « Résumer ». | 1510622 | oui |
|  | 〃 | 2. Ventiler le chiffre d'affaires | 〃 | Widget | oui |
|  | 〃 | 3. Créer un taux de commandes remisées | 〃 | Gizmo | oui |
| 37 | Infobulles personnalisées dans Metabase : ajouter du contexte (3:19) | 1. Ajouter le panier moyen à l'infobulle | Choisir les colonnes que l'infobulle affiche en plus au survol, pour donner du contexte sans surcharger le graphique. | 84 | oui |
| 38 | Mettre en valeur une seule barre dans un graphique Metabase (3:39) | 1. Faire ressortir la barre Doohickey | Metabase donne une couleur par série : pour faire ressortir une barre, on crée deux séries CountIf (la catégorie visée et les autres) et on les empile. | 3976 | oui |
| 39 | Graphique d'une année sur l'autre dans Metabase avec Offset (4:36) | 1. Décaler le chiffre d'affaires avec Offset | Offset décale une agrégation d'un nombre de lignes : sur des données mensuelles, -12 donne le même mois un an plus tôt ; le filtre sur l'année se place après le résumé. | 12 | oui |
|  | 〃 | 2. Comparer chaque mois à l'an passé | 〃 | Sous le bloc « Résumer », après le résumé | oui |
| 40 | Cartes géographiques Metabase : épingles, régions, carte de chaleur (3:11) | 1. Placer les clients sur une carte | Trois cartes : à épingles (latitude et longitude de chaque ligne), par région (un nombre par État) et de chaleur (latitude et longitude regroupées par classes d'un degré). | Que la carte n'affiche qu'une partie des 2 500 clients : elle s'arrête à 2 000 lignes | oui |
|  | 〃 | 2. Colorer les États par clients | 〃 | 194 | oui |
|  | 〃 | 3. Construire une carte de chaleur | 〃 | Deux : Longitude et Latitude, par classes d'un degré | oui |
| 41 | Diagramme de Sankey dans Metabase : visualiser un parcours (3:59) | 1. Relier sources de clients et catégories | Un diagramme de Sankey relie une colonne source à une colonne cible : chaque ligne du résultat est un lien, épais selon la métrique. | 1055 | oui |
| 42 | Carte arborescente dans Metabase : la part de chaque élément d'un tout (3:21) | 1. Répartir le chiffre d'affaires par État | La carte arborescente montre la part de chaque élément dans un tout, sur deux niveaux : le premier regroupement fait les grands blocs, le second les rectangles. | MT (Montana) | oui |
| 43 | Boîte à moustaches dans Metabase : voir la distribution des données (1:18) | 1. Comparer les prix par catégorie | La boîte à moustaches montre comment les valeurs d'un groupe se répartissent : médiane, quartiles, moustaches et valeurs aberrantes. | Gizmo | oui |
| 44 | Graphique complexe dans Metabase : au-delà du graphique combiné (4:33) | 1. Créer la note moyenne par catégorie | Sur un tableau de bord, « Visualiser autrement » puis « Ajouter plus de données » réunit deux questions sur un même graphique, chaque série avec son type et son axe. | Doohickey | oui |
|  | 〃 | 2. Réunir commandes et notes | 〃 | Widget | oui |
| 45 | Filtrage croisé et filtres liés dans un tableau de bord Metabase (4:31) | 1. Piloter le filtre d'un clic | Le filtrage croisé fait d'un graphique un sélecteur qui met à jour un filtre du tableau de bord ; un filtre lié ne propose que les valeurs compatibles avec un autre filtre. | 266 | oui |
|  | 〃 | 2. Lier les villes à l'État | 〃 | Amarillo | oui |
| 46 | Naviguer entre tableaux de bord Metabase : de la liste à la fiche (3:03) | 1. Préparer la fiche d'une catégorie | Une destination personnalisée ouvre, au clic, un autre tableau de bord filtré sur la valeur cliquée ; une carte de lien ramène à la vue d'ensemble sans transmettre de filtre. | 3906 | oui |
|  | 〃 | 2. Ouvrir la fiche d'un clic | 〃 | Google | oui |
|  | 〃 | 3. Ajouter un bouton de retour | 〃 | Ils sont comme tu les avais laissés : une carte de lien ne transmet aucun filtre | oui |
| 47 | Événements Metabase : expliquer un pic ou un creux sur vos graphiques (4:31) | 1. Noter un événement sur la courbe | Un événement (date, nom, description, icône) marque un fait sur les graphiques temporels ; il vit dans une chronologie, elle-même rangée dans une collection. | Par une icône sous l'axe horizontal, à sa date, avec une ligne verticale au survol | oui |
|  | 〃 | 2. Gérer les événements depuis la collection | 〃 | Il est masqué, mais on le retrouve parmi les événements archivés | oui |
| 48 | Mode Recherche de Metabase : l'IA explique une hausse, et on partage (4:02) | 1. Comprendre le mode Recherche (quiz) | Le mode Recherche de l'IA explore les métriques déjà définies selon leurs dimensions, puis on réunit les graphiques clés dans un résumé que l'on partage. | Sur les métriques déjà définies dans Metabase et leurs dimensions ; Relire le plan et cocher d'autres dimensions à explorer pour chaque métrique ; Avec son menu, « Déplacer », vers une collection partagée | oui |
| 49 | Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase (9:18) | 1. Démasquer un double axe | Un double axe peut faire croire à une relation : on sait le retirer ou le remettre, et distinguer chaque série par son type et la position de son axe. | La note moyenne | oui |
| 50 | Metabase et votre base : SQL, cache, modèles et transformations (7:06) | 1. Afficher le SQL d'une question | Metabase envoie la requête à ta base et n'en garde que les résultats : il comprend une question de l'éditeur graphique (traduite en SQL), pas une requête SQL, qui reste pour lui une boîte noire. | PRODUCTS | oui |
|  | 〃 | 2. Constater la boîte noire SQL | 〃 | Un tableau | oui |
| 51 | Éditeur SQL de Metabase : écrire et visualiser sa première requête (1:18) | 1. Compter les commandes par quantité | L'éditeur SQL : ouvrir une requête SQL, consulter les tables, écrire et exécuter la requête, puis la visualiser et l'enregistrer comme une question. | 2 | oui |
|  | 〃 | 2. Refaire Commandes par catégorie en SQL | 〃 | 3976 | oui |
| 52 | Les briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN (3:36) | 1. Filtrer deux catégories avec IN | Quatre briques SQL : filtrer (WHERE, IN, IS NULL), résumer (GROUP BY), joindre (LEFT JOIN) et catégoriser (CASE WHEN). | 13 | oui |
|  | 〃 | 2. Trouver les clients sans commande | 〃 | 754 | oui |
|  | 〃 | 3. Classer les commandes par taille | 〃 | 5755 | oui |
| 53 | Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage (6:14) | 1. Garder les grosses catégories avec HAVING | La base exécute une requête dans un autre ordre que celui de l'écriture : WHERE filtre les lignes avant les groupes, HAVING filtre les groupes ; une requête complexe se découpe en étapes nommées (CTE), testées une à une. | 2 | oui |
|  | 〃 | 2. Découper une requête en CTE | 〃 | 90 | oui |
| 54 | Filtres de champ et regroupement temporel en SQL dans Metabase (8:19) | 1. Filtrer les sources par catégorie | Un filtre de champ relie une variable {{…}} à une vraie colonne : Metabase propose la liste de ses valeurs et écrit lui-même la condition ; une variable de regroupement temporel change l'échelle de temps. | Google | oui |
|  | 〃 | 2. Changer l'échelle de temps | 〃 | Il diminue | oui |
| 55 | Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN (7:49) | 1. Compter les clients d'une source | Un paramètre SQL simple (Texte, Nombre, Date) remplace la variable par la valeur choisie : on peut proposer une liste, rendre la clause facultative avec [[ ]], ou accepter plusieurs valeurs avec IN. | 503 | oui |
|  | 〃 | 2. Rendre le filtre facultatif | 〃 | 2500 | oui |
|  | 〃 | 3. Choisir plusieurs sources avec IN | 〃 | 1015 | oui |
| 56 | Relier un filtre de tableau de bord à une question SQL Metabase (5:11) | 1. Relier le filtre Catégorie au SQL | Un filtre de tableau de bord se relie à une question SQL par ses variables : pleinement avec un filtre de champ, une seule valeur à la fois avec un paramètre simple, et l'échelle de temps avec un regroupement temporel. | 844 | oui |
|  | 〃 | 2. Piloter l'échelle de temps | 〃 | Il regroupe toutes les commandes par trimestre | oui |
| 57 | Extraits SQL Metabase : écrire une fois, réutiliser partout (2:42) | 1. Créer l'extrait grosses commandes | Un extrait SQL est un morceau de requête enregistré une fois sous un nom et appelé par {{snippet: nom}} : on le corrige à un seul endroit, et toutes les requêtes qui l'utilisent suivent. | 1036 | oui |
|  | 〃 | 2. Réutiliser l'extrait dans une requête | 〃 | 5755 | oui |
|  | 〃 | 3. Changer la règle une seule fois | 〃 | Gadget | oui |
| 58 | Metabot et SQL dans Metabase : générer, corriger, expliquer (3:34) | 1. Comprendre Metabot dans l'éditeur (quiz) | Dans l'éditeur SQL, Metabot génère, modifie, explique et corrige des requêtes, mais rien n'est exécuté sans toi : tu relis, puis tu acceptes. | Ctrl + Shift + i ; Le rouge, ce qui part ; le vert, ce qui arrive ; « Laissez Metabot le corriger » : tu relis sa correction, puis tu l'acceptes | oui |
| 59 | Transformations Metabase : créer, enchaîner, planifier, accélérer (4:29) | 1. Comprendre les transformations (quiz) | Une transformation exécute une requête et écrit une vraie table dans la base : plus rapide qu'un modèle recalculé à chaque fois, mais à jour seulement à sa dernière exécution, d'où la planification et l'incrémental. | Elle exécute une requête et écrit une vraie table dans la base ; La planifier (tag et « Job quotidien ») ou la rendre incrémentale ; À remplacer une ligne déjà présente au lieu de la dupliquer | oui |

## Points à vérifier (`a_verifier`), par type

### Faisabilité (25)

- **02-04-filtrer**, mission 1 : au clic sur une cellule texte (Source = Facebook), le menu « Filtrer par cette valeur » propose bien = et ≠ (la vidéo le montre sur une colonne 0/1).
- **04-10-anneau**, mission 1 : l'infobulle de la part Facebook affiche bien le montant formaté (€314 523) et pas seulement le pourcentage.
- **04-12-personnaliser**, mission 2 : avec deux séries, Metabase ajoute bien le second axe à droite d'office ; position du bouton « Droite » dans la fenêtre de la série.
- **04-13-figer-empiler**, mission 1 : sur un très grand écran, la table People (13 colonnes) peut tenir sans défilement horizontal ; le repère « Name dernière colonne figée » reste vrai.
- **04-15-indicateurs**, mission 1 : en carte « Progression », la valeur et l'objectif reprennent-ils le suffixe € réglé sur la carte « Nombre » ? (sans effet sur la réponse, lue à l'étape 3).
- **04-15-indicateurs**, mission 3 : saisie des bornes de la jauge avec virgule (2,5) ou point (2.5) en interface française.
- **05-17-enregistrer-dans-tdb**, mission 1 : Metabase affiche-t-il d'office une carte (map) pour « Nombre de lignes » regroupé par User → State ? (montré en Débutant 1) ; sinon le piège indique « Visualisation » → « Carte ».
- **05-17-enregistrer-dans-tdb**, mission 1 : « Enquête sur les ventes » a deux onglets (leçon 16) ; la carte enregistrée dans le tableau de bord va-t-elle d'office dans « Onglet 1 », ou Metabase demande-t-il l'onglet (le piège de l'étape 4 couvre les deux cas) ?
- **05-19-filtres-tdb**, mission 3 : la « Connexion automatique » relie-t-elle aussi People → State de l'onglet 2, ou faut-il le faire à la main (l'étape 2 couvre les deux cas) ?
- **05-20-filtres-trois-niveaux**, mission 1 : un filtre de section posé sur le titre « Ventes » propose-t-il de se relier à toutes les cartes situées sous ce titre (dont « Commandes par État », placée d'office en leçon 17) ?
- **05-20-filtres-trois-niveaux**, mission 2 : filtre de question (« Ajouter un filtre » sur la carte) sur une carte de type carte géographique (« Commandes par État ») ; la vidéo le montre sur une carte en barres.
- **06-21-exporter**, mission 1 : le téléchargement doit être autorisé pour le groupe des agents (droit « Télécharger les résultats » réglé par l'administrateur).
- **06-22-abonnement**, mission 1 : choix d'un quiz (pratique false). Sans serveur SMTP (ou Slack) configuré par un administrateur, le panneau d'abonnement n'est pas utilisable (message « Pour autoriser les abonnements, configurez l'e-mail… » pour un admin, option absente pour les autres). Si l'instance de formation a l'e-mail configuré, une mission pratique est possible (s'abonner soi-même à « Enquête sur les ventes », « Envoyer l’e-mail maintenant », puis supprimer l'abonnement).
- **06-23-alerte**, mission 1 : choix d'un quiz (pratique false) pour la même raison (« Pour autoriser les alertes, configurez l’email… ») ; une alerte sur objectif exige aussi une série temporelle avec ligne d'objectif.
- **07-26-metabot**, mission 1 : Metabot (IA) peut ne pas être activé sur l'instance de formation : quiz choisi (pratique false).
- **07-27-trouver-donnees**, mission 1 : l'icône livre « En savoir plus sur cette table » sur la tuile de la table, pour un utilisateur non administrateur (montrée par un administrateur dans la vidéo 27).
- **07-28-raccourcis**, mission 1 : sur clavier AZERTY, les touches 1/2 (onglets) et « [ » (AltGr + 5, barre latérale) déclenchent-elles bien les raccourcis ? Réponse C puis D lue dans la vidéo 28 (touches c, d → « Nouveau tableau de bord »).
- **09-33-jointures**, mission 2 : en partant de People, la condition ID = User ID est-elle remplie automatiquement en joignant Orders ? Et aspect de l'icône de type de jointure.
- **09-36-metriques**, mission 1 : la version cible annoncée par la plateforme est 64 (LTS) alors que la vidéo est filmée en 0.65 ; vérifier « Métriques » dans la barre latérale, le bouton « Nombre » de la « Formule » et « Obtenir une réponse » dans l'éditeur de métrique.
- **10-44-graphique-complexe**, mission 2 : « Ajouter plus de données » doit proposer « Commandes par catégorie » (Orders, Product → Category) pour une carte construite sur Products/Category ; réglage d'axe « Droite » dans le visualiseur ; liaison du filtre « Catégorie » à la seconde question d'une carte réunie.
- **11-45-filtrage-croise**, mission 1 : « Comportement au clic » → « Mettre à jour un filtre de tableau de bord » sur une carte par région (« Commandes par État ») ; nom de la colonne proposée (State ou User → State). Libellé : filtre « Emplacement » relié par « Sélectionner... », section « User », colonne « City ».
- **11-46-naviguer**, mission 3 : si l'agent laisse « État » sur TX (mission précédente), la carte « Commandes par catégorie » reste cliquable ; les filtres vidés en mission 2 rendent la réponse indépendante de ce choix.
- **11-47-evenements**, mission 2 : icône calendrier et chronologie dans « Votre collection personnelle » (la vidéo utilise une collection d'équipe) ; menu « … » de la chronologie et « Afficher les événements archivés ».
- **15-54-filtres-champ**, mission 2 : variable « Regroupement temporel » sur Orders → Created At avec SELECT {{periode}} sans alias (montré sur Products dans la vidéo) ; libellé du widget « Periode ».
- **15-56-filtre-tableau-sql**, mission 1 : état du tableau de bord laissé par les blocs C et E (filtre « Catégorie » qui garde sa valeur, « Total minimum », « État », « Ville ») et éventuelle connexion automatique de « Catégorie » à la carte SQL ajoutée.

### Libellé (21)

- **01-02-concepts**, mission 2 : icône d'affichage de la barre latérale « tout en haut à gauche, à côté du logo » (emplacement décrit de mémoire ; infobulle officielle « Afficher/masquer la barre latérale »).
- **02-04-filtrer**, mission 3 : bouton « Mettre à jour le filtre » quand on modifie une pastille de catégorie (vu dans la vidéo sur une pastille de date).
- **02-05-resumer**, mission 1 : section « Product » dans la liste « Regrouper par » du panneau latéral « Résumer » (vue dans l'éditeur et dans « Ventiler par… », pas dans ce panneau).
- **02-06-types-colonnes**, mission 1 : opérateur « Entre » proposé par défaut sur Total, et bouton « Appliquer le filtre » pour un filtre unique posé par le bouton « Filtre ».
- **04-13-figer-empiler**, mission 2 : « Empiler les séries » (ex-« Split series into panels ») vu en 0.65 ; à confirmer dans la version de la plateforme (64).
- **04-14-tableau-croise**, mission 1 : ligne « Totaux généraux » (glossaire, « Grand totals ») ; la prise pivot-tables acceptait aussi « Total général » et ne l'a pas citée entre « ».
- **08-30-editeur-expressions**, mission 1 : colonnes proposées d'office dans le panneau « Combiner des colonnes » sur People, et nom de colonne prérempli ou non.
- **09-34-modeles**, mission 2 : nom de la colonne Source du modèle dans le sélecteur de regroupement (« People - User → Source » ?) et présence de « Votre collection personnelle » dans la fenêtre « Choisissez vos données de départ ».
- **09-35-metadonnees**, mission 2 : en-tête de la colonne Rating dans l'éditeur de métadonnées du modèle (« Products → Rating » ?) et emplacement du bouton « Filtre » sur la page du modèle.
- **09-35-metadonnees**, mission 2 : présence éventuelle d'une section « Product » (avec Rating) dans la liste « Filtre » d'une question sur le modèle ; la question de contrôle en tient compte.
- **10-37-infobulles**, mission 1 : « Moyenne de ... » dans la liste « Résumer », et le champ de « Colonnes d'infobulle supplémentaires » (placeholder « Saisir des noms de colonnes » dans la vidéo) ; vérifier que la carte de « Commandes par catégorie » s'affiche bien en barres par défaut.
- **10-38-barre-valeur**, mission 1 : syntaxe [Product → Category] dans l'éditeur d'expression sur Orders (la vidéo 16 l'écrit [Produit → Catégorie] avec des métadonnées traduites) ; opérateur != accepté dans CountIf.
- **10-39-offset**, mission 2 : enchaînement « Filtre » (après le résumé) → « Created At: Mois » → « Plage de dates relative… » → « Actuel » → « Année » repris du scénario de la vidéo ; poignée de glissement des séries dans l'onglet « Données ».
- **10-40-cartes**, mission 3 : réglage de regroupement en classes dans « Regrouper par » (« Regroupement en classes automatique » au survol) et pastilles « Longitude: 1° » / « Latitude: 1° ».
- **10-41-sankey**, mission 1 : « Couleur des liens » (valeur « Cible ») dans l'onglet « Affichage » des réglages Sankey (la vidéo ne montre pas l'onglet explicitement).
- **10-43-boite-moustaches**, mission 1 : option « Ne pas regrouper en classes » (glossaire « Don't bin ») dans le réglage de regroupement de Price ; l'écran de la vidéo affiche « Sans regroupement en classes » sur la pastille.
- **11-46-naviguer**, mission 2 : « Tableau de bord » et « Transmettre des valeurs aux filtres de ce tableau de bord (optionnel) » dans le panneau du comportement au clic d'un graphique en barres (la vidéo le montre sur un tableau).
- **12-49-graphiques-trompeurs**, mission 1 : valeurs du réglage « Position de l’axe des ordonnées » (« Gauche », « Droite », « Auto ») ; la carte « Commandes par catégorie » s'affiche-t-elle en barres avec la note sur un second axe automatique ?
- **14-51-editeur-sql**, mission 1 : réglages du graphique en barres (« Axe X », « Axe Y », croix pour retirer une série) dans la version visée.
- **15-54-filtres-champ**, mission 1 : libellé par défaut du widget « Categorie » (nom de variable mis en forme sans accent, comme « date » → « Date » dans la vidéo) ; il est repris sur la carte du tableau de bord en 56.
- **15-55-parametres-simples**, mission 1 : valeur par défaut de « Les gens peuvent choisir » pour une variable Texte (« Plusieurs valeurs » cochée sur la capture 0.65.9.4) et bouton « Ajouter un filtre » du widget.

### Réponse (1)

- **04-11-camembert**, mission 1 : part « Autre » calculée à 83,76 % (TX 7,76, MT 4,32, IA 4,16 ; MN 3,84 sous le seuil) → 84 affiché avec 0 décimale ; arrondi d'affichage de Metabase non rejoué.

## Notes de méthode et limites

- **Sources** : transcriptions datées des 59 vidéos publiées (`videos_fr_entreprise/integration/transcriptions_2026-12-14/`) pour les chapitres et `video_t` ; textes exacts des voix (`projets/*/script_fr.json`), scénarios rejoués (`scenes.js`) et glossaire officiel (`i18n/actuel/fr.json`, v0.65.9.4) pour les libellés.
- **Réponses** : chaque réponse chiffrée ou de classement a été recalculée par requête sur la Sample Database (SQLite), deux fois (rédaction puis relecture). Les réponses de structure (option cochée d'office, touches, formats proposés…) s'appuient sur les vidéos rejouées. Les manipulations elles-mêmes n'ont pas été rejouées clic par clic dans l'interface : les doutes d'emplacement ou de libellé sont dans `a_verifier`.
- **Version** : les vidéos sont filmées sur Metabase 0.65 ; le fichier vise la 64 (LTS) comme demandé. Quelques libellés ou écrans peuvent différer (voir `a_verifier`).
- **`video.ref`** : aucun identifiant PeerTube n'était disponible ; le champ contient le chemin du fichier dans `videos_fr_entreprise/` (ex. `1-debutant/04 - ….mp4`). À remplacer par l'URL PeerTube au moment de la mise en ligne.
- **Piège de données repéré** : deux produits distincts s'appellent « Incredible Aluminum Knife ». Regroupé par Title, ce produit passe en tête (17 186,82 $) devant Rustic Paper Bench ; aucun exercice ne demande le produit en tête par titre.
- **Arrondis** : le chiffre d'affaires de Widget vaut 423 667,4975 $, affiché 423 667 sans décimale (et non 423 668) ; la métrique « Chiffre d'affaires » affiche 1 510 621,68.
- **Quiz (`pratique: false`)** : import CSV (base en lecture seule), abonnement et alerte (e-mail à configurer par un administrateur), Metabot, mode Recherche, Metabot SQL, transformations. Si l'instance de formation a l'e-mail configuré, l'abonnement et l'alerte peuvent devenir pratiques (piste dans `a_verifier`).
- **Objets créés par l'agent**, tous dans sa collection personnelle : questions « Chiffre d'affaires par catégorie », « Commandes par catégorie », « Clients par source », « Commandes par État », tableau de bord « Enquête sur les ventes » (et « Fiche catégorie »), modèle « Commandes enrichies », métriques « Chiffre d'affaires » et « Taux de commandes remisées », document « Note sur les ventes », questions SQL et extrait « grosses commandes ». Chaque `depart` qui en réutilise un donne sa recette de repli.
