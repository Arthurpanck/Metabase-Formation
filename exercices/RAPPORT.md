# Exercices de la formation Metabase — rapport

Fichier : `exercices.json` (59 leçons, 115 missions dont 110 pratiques et 5 quiz, 115 réponses vérifiées sur 115, 3 points à vérifier).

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
| 22 | Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail (1:00) | 1. Recevoir l'enquête par e-mail | Un abonnement envoie un tableau de bord par e-mail ou Slack, à des destinataires et à une fréquence choisis, avec si besoin un PDF en pièce jointe. | Enquête sur les ventes.pdf | oui |
| 23 | Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint (1:20) | 1. Préparer une question avec objectif | Une alerte surveille une question enregistrée et envoie un e-mail quand le résultat le justifie (résultats présents, objectif dépassé ou non atteint), à la fréquence de vérification choisie. | « Affichage » | oui |
|  | 〃 | 2. Créer puis supprimer une alerte | 〃 | Alerte : Commandes par mois a atteint son objectif | oui |
| 24 | Collections et droits Metabase : ranger et partager son travail (2:58) | 1. Enregistrer une variante sans écraser | La collection décide qui voit quoi ; pour modifier une question partagée sans la changer pour tous, on l'enregistre en tant que nouvelle question au lieu de remplacer l'originale. | « Remplacer la question d’origine » | oui |
| 25 | Documents Metabase : créer, enrichir et partager un rapport (3:40) | 1. Rédiger une note sur les ventes | Un document est un rapport rédigé : du texte et de vrais graphiques Metabase, insérés avec le menu « / », rangé dans une collection et partagé. | Doohickey | oui |
|  | 〃 | 2. Ajouter un graphique sur place | 〃 | Widget | oui |
| 26 | Metabot dans Metabase : l'assistant IA qui prend le relais (2:44) | 1. Comprendre le rôle de Metabot (quiz) | Metabot, l'assistant IA (Ctrl + E), construit des questions à partir d'une phrase ; on regarde ensuite dans l'éditeur comment il s'y est pris et on vérifie ses résultats. | Ctrl + E, ou l'icône Metabot en haut à droite ; Ouvrir l'éditeur de la question ; Vérifier ses résultats, par exemple dans l'éditeur | oui |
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
| 57 | Extraits SQL Metabase : écrire une fois, réutiliser partout (2:42) | 1. Créer ton extrait grosses commandes | Un extrait SQL est un morceau de requête enregistré une fois sous un nom et appelé par {{snippet: nom}} (partagé par tous les utilisateurs du Metabase) : on le corrige à un seul endroit, et toutes les requêtes qui l'utilisent suivent. | 1036 | oui |
|  | 〃 | 2. Réutiliser l'extrait dans une requête | 〃 | 5755 | oui |
|  | 〃 | 3. Changer la règle une seule fois | 〃 | Gadget | oui |
| 58 | Metabot et SQL dans Metabase : générer, corriger, expliquer (3:34) | 1. Comprendre Metabot dans l'éditeur (quiz) | Dans l'éditeur SQL, Metabot génère, modifie, explique et corrige des requêtes, mais rien n'est exécuté sans toi : tu relis, puis tu acceptes. | Ctrl + Shift + i ; Le rouge, ce qui part ; le vert, ce qui arrive ; « Laissez Metabot le corriger » : tu relis sa correction, puis tu l'acceptes | oui |
| 59 | Transformations Metabase : créer, enchaîner, planifier, accélérer (4:29) | 1. Comprendre les transformations (quiz) | Une transformation exécute une requête et écrit une vraie table dans la base : plus rapide qu'un modèle recalculé à chaque fois, mais à jour seulement à sa dernière exécution, d'où la planification et l'incrémental. | Elle exécute une requête et écrit une vraie table dans la base ; La planifier (avec un tag et une exécution planifiée, par exemple quotidienne) ou la rendre incrémentale ; À remplacer une ligne déjà présente au lieu de la dupliquer | oui |

## Points à vérifier (`a_verifier`) : ce qui dépend de l'instance

État après le rejeu en 65.10 (7 points) :

- **06-21-exporter**, mission 1 : Faisabilité : en 65.10, un compte non administrateur peut télécharger (réglage par défaut d'un Metabase neuf, vérifié ; case « Conserver les données formatées » cochée d'office). À la Métropole, cela dépend du droit de téléchargement du groupe des agents ; le piège de l'étape 4 couvre le cas où « Télécharger les résultats » manque.
- **06-22-abonnement**, mission 1 : Faisabilité : suppose l'e-mail configuré sur l'instance (vérifié en 65.10 avec un serveur factice : PDF de 2 pages reçu). Les champs « To » et « Subject » restent en anglais dans la 65.10.
- **06-23-alerte**, mission 1 : Faisabilité : suppose l'e-mail configuré sur l'instance (vérifié en 65.10 : e-mail « Alerte : Commandes par mois a atteint son objectif » avec CSV joint). Le fuseau horaire affiché dépend du réglage de l'instance.
- **07-26-metabot**, mission 1 : Faisabilité : sans modèle d'IA connecté, Metabot affiche seulement « Demandez à votre administrateur de connecter un modèle… » (vérifié en 65.10, compte non administrateur). Quiz maintenu ; mission pratique possible si la Métropole connecte un modèle.
- **07-28-raccourcis**, mission 1 : Faisabilité : clavier AZERTY physique non testé (touches simulées en 65.10, comportement identique à la 64). À confirmer sur un poste de la Métropole.
- **09-35-metadonnees**, mission 1 : La réponse « Total (€) » suppose la devise EUR réglée au niveau de l'instance (c'est le cas sur metabase.projets.erasme.org).
- **14-51-editeur-sql**, mission 1 : Faisabilité des leçons 50 à 57 : suppose le droit « Créer des requêtes » en « Constructeur de requêtes et natif » sur la Sample Database pour le groupe des agents (droit par défaut d'un Metabase neuf, vérifié en 65.10).

## Rejeu dans Metabase 64 (v0.64.11.2)

Les 110 missions pratiques ont été rejouées clic par clic dans un Metabase v0.64.11.2 en français, chacune avec un compte
**non administrateur** neuf (droits par défaut d'un Metabase neuf), serveur d'e-mail factice actif. Les quiz ont été
confrontés à l'écran. Toutes les réponses attendues ont été lues à l'écran : **aucune n'a changé**. Les captures de preuve
sont restées dans l'espace de travail de la session (non versionnées).

- **Corrigé** : libellés et emplacements propres à la 64 (boutons devenus des icônes nommées au survol : « Joindre des
  données », « Colonne personnalisée », « Ajouter des questions »… ; sections « Product » / « User » repliées dans les
  listes ; types de graphiques en icônes sans nom ; réglages des axes par la roue dentée), et plusieurs gestes réécrits
  (tableau croisé, axes du graphique complexe, Sankey, filtres reliés à la main d'un onglet à l'autre).
- **Trois missions SQL échouaient telles qu'écrites** et sont réécrites : l'autocomplétion avale le retour à la ligne
  (Échap avant Entrée), l'éditeur ferme seul les parenthèses, et retaper une requête recrée la variable.
- **Abonnement (22) et alerte (23) passés en pratique** (e-mail configuré à la Métropole) : abonnement avec PDF joint,
  envoi de test puis annulation ; question « Commandes par mois » avec ligne d'objectif, alerte, test, puis suppression.
  La leçon 47 (événements) repart de cette même question.
- **Extraits SQL (57)** : les extraits sont communs à toute l'instance. Chaque agent nomme donc le sien « grosses commandes »
  suivi de ses initiales ; un nom unique éviterait que des dizaines d'agents se gênent.

## Rejeu dans Metabase 65.10 (version de l'instance de la Métropole)

L'instance utilisée par les agents, metabase.projets.erasme.org, tourne en **v0.65.10** (nombres au format anglais,
devise EUR). Les 115 missions ont donc été rejouées une seconde fois, clic par clic, sur une 65.10 locale configurée de la
même façon (français, mêmes formats, e-mail factice), avec des comptes neufs non administrateurs. La version visée devient
`65.10 (instance de la Métropole)`.

- **Réponses** : une seule change. En 09-35 M1, l'en-tête devient « Total (€) », parce que l'instance est en euro. Le quiz
  sur l'import CSV (03-07) demande maintenant d'écrire les décimales avec un point (1234.56), comme l'instance. Les autres
  réponses ont toutes été relues à l'écran sans changement.
- **Gestes réécrits** :
  - pour changer de graphique, il faut cliquer sur l'icône ronde : le nom écrit dessous ne réagit plus ;
  - l'interrupteur tableau / graphique n'a plus d'infobulle et se décrit par ses icônes ;
  - dans l'éditeur, les sections « Filtre » et « Résumer » sont affichées d'office ;
  - la connexion automatique d'un filtre de tableau de bord est proposée par un message, pour l'onglet actuel seulement
    (la doc v65 dit « y compris d'autres onglets », l'écran dit le contraire) ;
  - événements : « Remplacer la question d'origine » est obligatoire ;
  - métadonnées : Tab avant « Enregistrer les modifications », sinon la description est perdue.
- **Libellés** : « Unité de devise » passe seule sur « Euro » ; abonnement par l'icône enveloppe, champs « To » et
  « Subject » restés en anglais ; « Déplacer les questions dans leurs tableaux de bord » existe mais est réservé aux
  administrateurs (l'étape 6 de 05-17 M1 ne demande qu'une vérification).
- **Inchangé depuis la 64** : éditeur SQL (Échap avant Entrée ; le site affiche désormais les requêtes avec un bouton
  « Copier »), export avec « Conserver les données formatées », Metabot sans modèle, raccourcis clavier.
- **Nouveautés de la 65 vues en passant** : « Exploration IA » dans « + Nouveau », « Studio de données » réservé aux
  administrateurs (un agent garde « Modèles » et « Métriques » dans la barre latérale).

## Ce qui dépend de l'instance de la Métropole

- **Format des nombres** : l'instance de test affiche le format anglais (9,633 ; 1,510,621.68), réglage régional de
  l'administrateur. Les réponses `nombre` attendent des chiffres seuls, et les erreurs acceptent les deux formats.
- **Collection proposée à l'enregistrement** : « Nos analyses », ou le dernier emplacement utilisé. Chaque étape
  d'enregistrement fait vérifier et choisir « Collection personnelle de … ».
- **Droits** : les exercices supposent un accès à la Sample Database en éditeur graphique **et en SQL** (playlist Avancé),
  le téléchargement des résultats (21) et l'écriture dans la collection personnelle.
- **IA** : sans modèle connecté, Metabot n'affiche que « Demandez à votre administrateur de connecter un modèle… » ;
  les leçons 26, 48 et 58 restent des quiz.

## Notes de méthode et limites

- **Sources** : transcriptions datées des 59 vidéos publiées pour les chapitres et `video_t` ; textes des voix,
  scénarios rejoués et glossaire 0.65 pour la première rédaction ; écran de la 64 pour la version finale.
- **`video.ref`** : chemin du fichier dans `videos_fr_entreprise/`. Les liens PeerTube sont dans `video.peertube`
  (voir plus bas).
- **Données** : aucune réponse ne dépend d'une année ni d'une date relative. Deux produits distincts s'appellent
  « Incredible Aluminum Knife » : regroupé par Title, ce nom passe en tête (17 186,82 $) devant Rustic Paper Bench ;
  aucun exercice ne pose cette question. Le chiffre d'affaires de Widget (423 667,4975 $) s'affiche 423 667 sans décimale.
- **Le seul signalement du contrôle automatique** est la date d'exemple « 31/01/2024 » du quiz sur l'import CSV, qui porte
  sur le format d'écriture d'une date et non sur les données.

## Plateforme : vidéos PeerTube, phases et documentation

Le format des champs ajoutés est décrit dans [`FORMAT.md`](FORMAT.md).

- **PeerTube** : la chaîne `formation__interne` de videos.grandlyon.com contient trois playlists publiques,
  « Tutoriel Metabase - Debutant / Intermédiaire / Avancé », avec 28, 21 et 10 vidéos. Les 59 vidéos correspondent
  aux leçons par rang, par titre exact et par durée, avec au plus 1 s d'écart avec les fichiers de
  `videos_fr_entreprise/`. Les horodatages des transcriptions restent donc valables en ligne. Chaque leçon reçoit
  l'URL de lecture, l'embed, la miniature et la position dans la playlist. Les chapitres, les phases et les missions
  ont une `video_url` en `?start=<s>`.
- **Phases** : 616 phases contiguës, de 6 à 12 par vidéo, qui couvrent chaque vidéo de 0 à la fin. On compte 337
  démonstrations, 63 concepts, 55 introductions, 43 récapitulatifs, 59 miniatures et 59 fins.
  - Méthode : la transcription de l'audio livré, plus des planches-contacts à une image toutes les 3 s, toutes
    regardées, plus la détection des changements de plan.
  - Chaque mission pointe vers les phases qui montrent son geste.
  - Neuf chapitres du Débutant 10 à 15 sont calés sur la voix, 1 à 3 s avant leur phase visuelle. Ils sont rattachés à
    la phase qu'ils annoncent.
- **Documentation** : 375 liens vers `doc_fr/` (105 pages distinctes), tous vérifiés (page et ancre présentes).
  - Pour chaque leçon, 1 à 3 pages : une page principale, puis des compléments, souvent un tutoriel Learn. Cela fait
    156 liens.
  - Pour chaque mission, 1 ou 2 liens au plus près du geste. Cela fait 219 liens, dont 215 vers une section précise.
- **`video_t` corrigés** grâce aux phases. Dix instants tombaient un peu avant le geste, ou dans une animation qui le
  précède :
  - 02-04 M2 : 1:37 ;
  - 04-12 M1 : 1:05 ;
  - 04-15 M1 et M2 : 0:14 et 0:26 ;
  - 05-20 M1 : 1:11 ;
  - 09-35 M1 et M2 : 1:15 et 1:07 ;
  - 11-45 M2 : 2:18 ;
  - 11-46 M2 et M3 : 0:36 et 2:06.
- **La vidéo ne montre pas tout ce que demande la mission.** C'est voulu : la mission transpose le geste sur le fil
  rouge. Les cas à connaître pour l'aide en ligne :
  - 02-05 : Orders par Category n'est pas montré (la vidéo travaille sur Accounts) ;
  - 04-08 : la vidéo visite un tableau de bord tout fait ;
  - 06-23 : la ligne d'objectif n'est pas tracée dans la vidéo ;
  - 10-44 M1 et 11-46 M1 : la préparation de la question ou de la fiche n'est pas filmée ;
  - plusieurs vidéos utilisent d'autres données : PostgreSQL en 08-30, Invoices en 09-34 et 10-42, Taco Shop en 04-11.
- **Écarts entre la doc v65 et l'écran 64**, à garder en tête quand on renvoie vers la doc :
  - la doc dit « Studio de données » là où la 64 dit Admin › « Métadonnées des tables » ;
  - la doc dit « Afficher l'éditeur », l'écran « Éditeur » ;
  - la doc dit « Explorateur de fonctions », l'écran « Navigateur de fonctions » ;
  - la doc dit « Carte en grille », la vidéo « carte de chaleur » ;
  - l'accès aux abonnements et l'export non formaté (touche Alt en v65, case « Conserver les données formatées » en 64)
    diffèrent ;
  - la page Modèles parle des transformations, et la page Métriques du Studio de données ;
  - « Nombre compact » n'est décrit nulle part.
- **Défaut d'interface vu dans la vidéo 16-59** (à 3:01) : les onglets Tâches et Exécutions de « Transformation des
  données » s'affichent tous les deux « Exécutions ». C'est la traduction française de la 64.
