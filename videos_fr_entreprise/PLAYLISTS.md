# Playlists YouTube « formation en entreprise »

Les 62 vidéos de ce dossier, rangées en trois playlists dans l'ordre d'apprentissage : chaque vidéo ne suppose que
ce qui a été vu avant elle, dans sa playlist ou dans les précédentes. Les fichiers sont dans `1-debutant/`,
`2-intermediaire/` et `3-avance/`, nommés `NN - Titre.mp4` (NN = rang dans la playlist ; « : » du titre YouTube
devient « - » dans le nom de fichier). Les mêmes données, descriptions comprises, sont dans
[playlists.json](playlists.json). Miniatures YouTube (PNG 1280×720) : `miniatures/<dossier>/<NN>.png`.

Titres : 70 caractères au plus, mot-clé au début, « Metabase » dedans, sans version. Descriptions : accroche, puces,
prérequis et vidéo suivante, ligne Pro / Enterprise quand la vidéo montre une telle fonction, lien vers la
documentation Metabase (anglaise : il n'en existe pas de version française), hashtags. Pas de chapitres horodatés.

Chaque vidéo s'ouvre sur sa miniature (2,5 s, pastille de sa playlist) et se termine sur la même carte « Merci
d'avoir regardé ! » (logo officiel), au plus 2 s après la dernière parole.

| Playlist | Vidéos | Durée totale |
| --- | --- | --- |
| [Débutant](#debutant) | 25 | 82:07 |
| [Intermédiaire](#intermediaire) | 20 | 75:23 |
| [Avancé](#avance) | 17 | 61:08 |
| **Total** | 62 | 218:39 |

## Débutant

**Description de la playlist** : Prendre Metabase en main quand on débute, sans SQL : vue d'ensemble, poser une question, filtrer, résumer, choisir et personnaliser ses graphiques, construire, filtrer, exporter et partager un tableau de bord, abonnements et alertes, documents et mode Recherche de l'IA, puis trouver ses données et importer un fichier Excel ou CSV.

25 vidéos, 82:07.

| N° | Titre YouTube | Durée | Ancien nom de fichier | Pourquoi ici |
| --- | --- | --- | --- | --- |
| 01 | [Metabase en 3 minutes : des données au tableau de bord partagé](1-debutant/01%20-%20Metabase%20en%203%20minutes%20-%20des%20donn%C3%A9es%20au%20tableau%20de%20bord%20partag%C3%A9.mp4) | 3:05 | (nouvelle vidéo : fusion de « Metabase en 2 min » et « Démo de Metabase en 5 minutes ») | Point de départ : tout le parcours en 3 minutes, d'une table au tableau de bord partagé. |
| 02 | [Concepts clés de Metabase : questions, tableaux de bord et collections](1-debutant/02%20-%20Concepts%20cl%C3%A9s%20de%20Metabase%20-%20questions,%20tableaux%20de%20bord%20et%20collections.mp4) | 5:43 | Concepts de Metabase | Pose le vocabulaire dont toutes les vidéos suivantes se servent. |
| 03 | [Poser une question dans Metabase avec l'éditeur graphique](1-debutant/03%20-%20Poser%20une%20question%20dans%20Metabase%20avec%20l'%C3%A9diteur%20graphique.mp4) | 4:02 | Poser une question dans l'éditeur | Première question : les blocs de l'éditeur, filtrer et résumer en bref. |
| 04 | [Filtrer des données dans Metabase : texte, nombres, dates, booléens](1-debutant/04%20-%20Filtrer%20des%20donn%C3%A9es%20dans%20Metabase%20-%20texte,%20nombres,%20dates,%20bool%C3%A9ens.mp4) | 5:23 | Filtrer des données | Approfondit le bloc Filtre vu juste avant. |
| 05 | [Résumer des données dans Metabase : nombre, somme, cumul, par date](1-debutant/05%20-%20R%C3%A9sumer%20des%20donn%C3%A9es%20dans%20Metabase%20-%20nombre,%20somme,%20cumul,%20par%20date.mp4) | 4:24 | Résumer des données | Approfondit le bloc Résumer ; premiers graphiques automatiques. |
| 06 | [Choisir le bon graphique dans Metabase : 4 familles de visualisation](1-debutant/06%20-%20Choisir%20le%20bon%20graphique%20dans%20Metabase%20-%204%20familles%20de%20visualisation.mp4) | 4:45 | Choisir le bon graphique | Théorie avant la pratique des graphiques : quand prendre barres, courbe, camembert… |
| 07 | [Graphique en barres dans Metabase : créer, trier, régler, empiler](1-debutant/07%20-%20Graphique%20en%20barres%20dans%20Metabase%20-%20cr%C3%A9er,%20trier,%20r%C3%A9gler,%20empiler.mp4) | 5:06 | Créer des graphiques en barres | Premier graphique réglé pas à pas, après Résumer. |
| 08 | [Graphique en anneau dans Metabase en moins de 45 secondes](1-debutant/08%20-%20Graphique%20en%20anneau%20dans%20Metabase%20en%20moins%20de%2045%20secondes.mp4) | 0:44 | Un graphique en anneau en moins de 45 secondes | Camembert le plus simple, avant les astuces de lisibilité. |
| 09 | [Camembert lisible dans Metabase : pourcentages, secteurs et couleurs](1-debutant/09%20-%20Camembert%20lisible%20dans%20Metabase%20-%20pourcentages,%20secteurs%20et%20couleurs.mp4) | 2:08 | Créer de meilleurs camemberts | Astuces de lisibilité sur le camembert vu juste avant. |
| 10 | [Personnaliser un graphique Metabase : formats, séries, axes, couleurs](1-debutant/10%20-%20Personnaliser%20un%20graphique%20Metabase%20-%20formats,%20s%C3%A9ries,%20axes,%20couleurs.mp4) | 7:38 | (nouvelle vidéo) | Synthèse des quatre vidéos de graphiques : où sont les réglages (formats, séries, axes, couleurs) ; le tableau croisé et les cartes d'indicateurs s'en servent. |
| 11 | [Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux](1-debutant/11%20-%20Tableau%20crois%C3%A9%20dynamique%20dans%20Metabase%20-%20lignes,%20colonnes,%20totaux.mp4) | 2:30 | Tableaux croisés dynamiques | Usage métier très courant (habitudes Excel) ; ne demande que Résumer. |
| 12 | [Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression](1-debutant/12%20-%20Cartes%20d'indicateurs%20Metabase%20-%20nombre,%20tendance,%20jauge,%20progression.mp4) | 1:48 | Les cartes d'indicateurs - nombre, tendance, jauge et progression | Les chiffres clés en tête de tableau de bord ; la vidéo renvoie elle-même à « Créer un tableau de bord ». |
| 13 | [Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF](1-debutant/13%20-%20Cr%C3%A9er%20un%20tableau%20de%20bord%20dans%20Metabase%20-%20cartes,%20texte,%20onglets,%20PDF.mp4) | 6:01 | Créer un tableau de bord | Assemble les questions et graphiques vus avant. |
| 14 | [Enregistrer une question dans un tableau de bord Metabase](1-debutant/14%20-%20Enregistrer%20une%20question%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) | 1:32 | Enregistrer des questions dans les tableaux de bord | Où ranger ses questions, dès qu'on construit des tableaux de bord. |
| 15 | [Filtres de tableau de bord Metabase : créer, relier et configurer](1-debutant/15%20-%20Filtres%20de%20tableau%20de%20bord%20Metabase%20-%20cr%C3%A9er,%20relier%20et%20configurer.mp4) | 5:43 | Utiliser les filtres de tableau de bord | Base de tous les filtres de tableau de bord qui suivent. |
| 16 | [Regroupement temporel Metabase : un filtre pour changer de période](1-debutant/16%20-%20Regroupement%20temporel%20Metabase%20-%20un%20filtre%20pour%20changer%20de%20p%C3%A9riode.mp4) | 1:05 | Regroupement temporel dans les tableaux de bord | Après les filtres : changer la période de tout le tableau de bord, sans colonne calculée. |
| 17 | [Filtres sur les cartes et les titres d'un tableau de bord Metabase](1-debutant/17%20-%20Filtres%20sur%20les%20cartes%20et%20les%20titres%20d'un%20tableau%20de%20bord%20Metabase.mp4) | 1:05 | Filtres sur les cartes et les titres | Filtres de tableau de bord regroupés : placer un filtre ailleurs qu'en haut. |
| 18 | [Exporter les données d'un tableau de bord Metabase vers Excel ou CSV](1-debutant/18%20-%20Exporter%20les%20donn%C3%A9es%20d'un%20tableau%20de%20bord%20Metabase%20vers%20Excel%20ou%20CSV.mp4) | 0:48 | Télécharger les données d'un tableau de bord | Sortir les données d'un tableau de bord fini (y compris un tableau croisé). |
| 19 | [Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail](1-debutant/19%20-%20Abonnement%20%C3%A0%20un%20tableau%20de%20bord%20Metabase%20-%20recevoir%20un%20PDF%20par%20e-mail.mp4) | 0:58 | Abonnements aux tableaux de bord avec PDF joint | Recevoir un tableau de bord à date fixe. |
| 20 | [Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint](1-debutant/20%20-%20Alerte%20Metabase%20-%20%C3%AAtre%20pr%C3%A9venu%20par%20e-mail%20quand%20l'objectif%20est%20atteint.mp4) | 1:19 | Créer une alerte sur une question | Après les abonnements, auxquels la vidéo se compare ; s'appuie sur la ligne d'objectif. |
| 21 | [Documents Metabase : créer, enrichir et partager un rapport](1-debutant/21%20-%20Documents%20Metabase%20-%20cr%C3%A9er,%20enrichir%20et%20partager%20un%20rapport.mp4) | 3:38 | (refonte de « Les documents de Metabase ») | Après les tableaux de bord et leur partage : un autre format pour présenter une analyse, texte et graphiques. |
| 22 | [Mode Recherche de Metabase : l'IA explique une hausse, et on partage](1-debutant/22%20-%20Mode%20Recherche%20de%20Metabase%20-%20l'IA%20explique%20une%20hausse,%20et%20on%20partage.mp4) | 4:00 | (refonte de « Le mode Recherche de l'IA ») | Suit les documents : l'IA enquête sur une hausse et produit un résumé que l'on partage avec l'équipe. |
| 23 | [Trouver ses données dans Metabase : recherche, palette et collections](1-debutant/23%20-%20Trouver%20ses%20donn%C3%A9es%20dans%20Metabase%20-%20recherche,%20palette%20et%20collections.mp4) | 4:39 | Explorer les données dans Metabase | Une fois questions et tableaux de bord créés : les retrouver (palette, recherche, collections). |
| 24 | [Importer un fichier Excel ou CSV dans Metabase, pas à pas](1-debutant/24%20-%20Importer%20un%20fichier%20Excel%20ou%20CSV%20dans%20Metabase,%20pas%20%C3%A0%20pas.mp4) | 3:24 | (refonte de « Travailler avec des CSV dans Metabase ») | Après « Trouver ses données » : on retrouve d'abord les données existantes, puis on ajoute les siennes. |
| 25 | [Raccourcis clavier Metabase : aller plus vite partout](1-debutant/25%20-%20Raccourcis%20clavier%20Metabase%20-%20aller%20plus%20vite%20partout.mp4) | 0:42 | Des raccourcis clavier partout | Bonus de fin : les raccourcis portent sur tout ce qui a été vu ; prolonge la palette de commandes. |

## Intermédiaire

**Description de la playlist** : Devenir un analyste autonome dans Metabase : expressions personnalisées et conditions, jointures, modèles et métriques, réglages et visualisations avancées, esprit critique sur les graphiques, tableaux de bord interactifs et événements.

20 vidéos, 75:23.

| N° | Titre YouTube | Durée | Ancien nom de fichier | Pourquoi ici |
| --- | --- | --- | --- | --- |
| 01 | [Expressions personnalisées Metabase : colonnes, filtres, agrégations](2-intermediaire/01%20-%20Expressions%20personnalis%C3%A9es%20Metabase%20-%20colonnes,%20filtres,%20agr%C3%A9gations.mp4) | 7:11 | (refonte de « Expressions personnalisées » + « Créer des colonnes personnalisées ») | Entrée dans les calculs : la syntaxe et ses trois usages, colonne, filtre et agrégation (fusion des deux anciennes vidéos). |
| 02 | [Éditeur de colonne calculée Metabase : fonctions et autocomplétion](2-intermediaire/02%20-%20%C3%89diteur%20de%20colonne%20calcul%C3%A9e%20Metabase%20-%20fonctions%20et%20autocompl%C3%A9tion.mp4) | 1:01 | L'éditeur d'expressions et ses fonctions | L'éditeur lui-même (fonctions, autocomplétion), une fois la syntaxe comprise. |
| 03 | [Fonction if dans Metabase : conditions, case et le raccourci](2-intermediaire/03%20-%20Fonction%20if%20dans%20Metabase%20-%20conditions,%20case%20et%20le%20raccourci.mp4) | 2:31 | (refonte de « Expressions conditionnelles avec if ») | Les conditions : if, raccourci de case, plusieurs conditions dans une seule formule. |
| 04 | [Réutiliser ses agrégations dans Metabase : meilleur mois par année](2-intermediaire/04%20-%20R%C3%A9utiliser%20ses%20agr%C3%A9gations%20dans%20Metabase%20-%20meilleur%20mois%20par%20ann%C3%A9e.mp4) | 1:37 | Référencer des agrégations déjà définies | Combine Résumer et une condition (if) sur un résultat agrégé. |
| 05 | [Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données](2-intermediaire/05%20-%20Comprendre%20ce%20qu'est%20une%20jointure%20-%20de%20RECHERCHEX%20%C3%A0%20la%20base%20de%20donn%C3%A9es.mp4) | 3:28 | De RECHERCHEX aux jointures | Comprendre et faire une jointure, avec un détour par le SQL. |
| 06 | [Jointure sur une expression personnalisée dans Metabase](2-intermediaire/06%20-%20Jointure%20sur%20une%20expression%20personnalis%C3%A9e%20dans%20Metabase.mp4) | 1:11 | Jointures avec des expressions personnalisées | Jointure avancée : condition calculée (concat). |
| 07 | [Modèles Metabase : une source unique de vérité pour vos questions](2-intermediaire/07%20-%20Mod%C3%A8les%20Metabase%20-%20une%20source%20unique%20de%20v%C3%A9rit%C3%A9%20pour%20vos%20questions.mp4) | 10:36 | (refonte de « Utiliser les modèles dans Metabase ») | Réunit jointures, calculs et logique métier en une source unique de vérité ; vient après les jointures, dont il se sert. |
| 08 | [Métriques Metabase : un calcul officiel, défini une fois pour tous](2-intermediaire/08%20-%20M%C3%A9triques%20Metabase%20-%20un%20calcul%20officiel,%20d%C3%A9fini%20une%20fois%20pour%20tous.mp4) | 1:24 | Les métriques dans Metabase | Après les modèles : figer un calcul comme on fige une source. |
| 09 | [Plusieurs regroupements par date dans Metabase : année, mois, heure](2-intermediaire/09%20-%20Plusieurs%20regroupements%20par%20date%20dans%20Metabase%20-%20ann%C3%A9e,%20mois,%20heure.mp4) | 1:21 | Plusieurs regroupements par date | Utilise une métrique et un tableau croisé dynamique, vus avant. |
| 10 | [Infobulles personnalisées dans Metabase : ajouter du contexte](2-intermediaire/10%20-%20Infobulles%20personnalis%C3%A9es%20dans%20Metabase%20-%20ajouter%20du%20contexte.mp4) | 3:17 | Plus de contexte dans les infobulles | Ouvre le bloc des réglages de graphiques : du contexte dans les infobulles, sans nouvelle question. |
| 11 | [Mettre en valeur une seule barre dans un graphique Metabase](2-intermediaire/11%20-%20Mettre%20en%20valeur%20une%20seule%20barre%20dans%20un%20graphique%20Metabase.mp4) | 3:41 | Faire ressortir une seule barre | Astuce de visualisation qui repose sur CountIf (expressions). |
| 12 | [Graphique d'une année sur l'autre dans Metabase avec Offset](2-intermediaire/12%20-%20Graphique%20d'une%20ann%C3%A9e%20sur%20l'autre%20dans%20Metabase%20avec%20Offset.mp4) | 4:35 | Graphiques d'une année sur l'autre | Comparer deux périodes : expression Offset et filtre après Résumer. |
| 13 | [Figer lignes et colonnes, séparer les séries dans Metabase](2-intermediaire/13%20-%20Figer%20lignes%20et%20colonnes,%20s%C3%A9parer%20les%20s%C3%A9ries%20dans%20Metabase.mp4) | 1:09 | Figer les lignes et séparer les séries | Deux réglages d'affichage voisins (tableaux, séries empilées). |
| 14 | [Cartes géographiques Metabase : épingles, régions, carte de chaleur](2-intermediaire/14%20-%20Cartes%20g%C3%A9ographiques%20Metabase%20-%20%C3%A9pingles,%20r%C3%A9gions,%20carte%20de%20chaleur.mp4) | 3:09 | Visualiser des données sur une carte | Visualisations : trois cartes, dont une carte de chaleur par classes. |
| 15 | [Diagramme de Sankey dans Metabase : visualiser un parcours](2-intermediaire/15%20-%20Diagramme%20de%20Sankey%20dans%20Metabase%20-%20visualiser%20un%20parcours.mp4) | 3:57 | Les diagrammes de Sankey | Type de graphique spécialisé (annoncé dans « Choisir le bon graphique »). |
| 16 | [Boîte à moustaches dans Metabase : voir la distribution des données](2-intermediaire/16%20-%20Bo%C3%AEte%20%C3%A0%20moustaches%20dans%20Metabase%20-%20voir%20la%20distribution%20des%20donn%C3%A9es.mp4) | 1:16 | Les boîtes à moustaches | Type de graphique spécialisé : distribution. |
| 17 | [Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase](2-intermediaire/17%20-%20Graphiques%20trompeurs%20-%206%20pi%C3%A8ges%20%C3%A0%20%C3%A9viter%20et%20les%20corriger%20dans%20Metabase.mp4) | 9:16 | (refonte de « Comment les graphiques nous trompent ») | Clôt le bloc graphiques : esprit critique (doubles axes, axes tronqués, moyennes), puis les réglages d'axes dans l'interface. |
| 18 | [Combiner des graphiques dans un tableau de bord Metabase](2-intermediaire/18%20-%20Combiner%20des%20graphiques%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) | 2:15 | Modifier et combiner les graphiques d'un tableau de bord | Tableaux de bord avancés : plusieurs vues et séries sans nouvelle question. |
| 19 | [Tableaux de bord interactifs Metabase : explorer, filtrer, naviguer](2-intermediaire/19%20-%20Tableaux%20de%20bord%20interactifs%20Metabase%20-%20explorer,%20filtrer,%20naviguer.mp4) | 8:00 | (refonte de « Le comportement au clic dans les tableaux de bord » + « L'interactivité des tableaux de bord ») | Tableaux de bord avancés : explorer, filtrage croisé, filtres liés, destinations au clic (reprend « Comportement au clic »). |
| 20 | [Événements Metabase : expliquer un pic ou un creux sur vos graphiques](2-intermediaire/20%20-%20%C3%89v%C3%A9nements%20Metabase%20-%20expliquer%20un%20pic%20ou%20un%20creux%20sur%20vos%20graphiques.mp4) | 4:29 | (refonte de « Les événements sur un tableau de bord ») | Clôt la playlist : du contexte sur les graphiques (événements, chronologies) pour expliquer un pic ou un creux. |

## Avancé

**Description de la playlist** : Pour le SQL, l'administration et l'équipe data : comment Metabase parle à votre base, l'éditeur SQL et ses paramètres, filtres de champ, filtres de tableau de bord et extraits, Metabot et génération de SQL par l'IA, connexion des sources, groupes et autorisations, Studio de données, transformations et Bibliothèque ; en bonus, passer de Power BI à Metabase.

17 vidéos, 61:08.

| N° | Titre YouTube | Durée | Ancien nom de fichier | Pourquoi ici |
| --- | --- | --- | --- | --- |
| 01 | [Comment Metabase interroge votre base : SQL, synchronisation, cache](3-avance/01%20-%20Comment%20Metabase%20interroge%20votre%20base%20-%20SQL,%20synchronisation,%20cache.mp4) | 7:23 | Comment Metabase travaille avec votre base de données | Fondations : pourquoi le SQL est une boîte noire pour Metabase, synchro, cache, persistance. |
| 02 | [Éditeur SQL de Metabase : écrire et visualiser sa première requête](3-avance/02%20-%20%C3%89diteur%20SQL%20de%20Metabase%20-%20%C3%A9crire%20et%20visualiser%20sa%20premi%C3%A8re%20requ%C3%AAte.mp4) | 1:06 | L'éditeur SQL de Metabase | Point de départ du bloc SQL ; renvoie à « Paramètres et filtres SQL ». |
| 03 | [Paramètres SQL dans Metabase : variables, listes, filtres facultatifs](3-avance/03%20-%20Param%C3%A8tres%20SQL%20dans%20Metabase%20-%20variables,%20listes,%20filtres%20facultatifs.mp4) | 7:26 | Paramètres et filtres SQL | Variables simples : substitution, valeur obligatoire, doubles crochets. |
| 04 | [Variable SQL à plusieurs valeurs dans Metabase avec IN](3-avance/04%20-%20Variable%20SQL%20%C3%A0%20plusieurs%20valeurs%20dans%20Metabase%20avec%20IN.mp4) | 1:08 | Plusieurs valeurs dans les variables SQL | Prolonge les variables simples. |
| 05 | [Filtres de champ Metabase : des filtres intelligents pour le SQL](3-avance/05%20-%20Filtres%20de%20champ%20Metabase%20-%20des%20filtres%20intelligents%20pour%20le%20SQL.mp4) | 7:03 | Filtres de champ - des filtres malins pour le SQL | Variables reliées à une colonne : listes et sélecteurs de date. |
| 06 | [Regroupement temporel en SQL dans Metabase : année, trimestre, mois](3-avance/06%20-%20Regroupement%20temporel%20en%20SQL%20dans%20Metabase%20-%20ann%C3%A9e,%20trimestre,%20mois.mp4) | 1:03 | Paramètres de regroupement temporel en SQL | Autre variable reliée à un champ, comme le filtre de champ. |
| 07 | [Relier un filtre de tableau de bord à une question SQL Metabase](3-avance/07%20-%20Relier%20un%20filtre%20de%20tableau%20de%20bord%20%C3%A0%20une%20question%20SQL%20Metabase.mp4) | 6:37 | Filtres de tableau de bord pour les questions SQL | Met en œuvre les deux types de variables sur un tableau de bord. |
| 08 | [Extraits SQL Metabase avec paramètres : des filtres réutilisables](3-avance/08%20-%20Extraits%20SQL%20Metabase%20avec%20param%C3%A8tres%20-%20des%20filtres%20r%C3%A9utilisables.mp4) | 0:52 | Paramètres dans les extraits SQL | Clôt le SQL : filtre de champ et regroupement temporel dans un extrait. |
| 09 | [Metabot, l'assistant IA de Metabase : questions, graphiques et SQL](3-avance/09%20-%20Metabot,%20l'assistant%20IA%20de%20Metabase%20-%20questions,%20graphiques%20et%20SQL.mp4) | 3:19 | Metabot, votre assistant IA pour vos données | Sa moitié SQL (corriger une requête, créer une variable) suppose l'éditeur SQL et les variables ; prépare la génération de SQL par l'IA. |
| 10 | [Générer du SQL avec l'IA dans Metabase, même en auto-hébergé](3-avance/10%20-%20G%C3%A9n%C3%A9rer%20du%20SQL%20avec%20l'IA%20dans%20Metabase,%20m%C3%AAme%20en%20auto-h%C3%A9berg%C3%A9.mp4) | 1:34 | Générer du SQL avec l'IA | Après Metabot : l'IA écrit le SQL ; inclut le réglage du fournisseur d'IA par l'admin. |
| 11 | [Connecter une base de données à Metabase : PostgreSQL pas à pas](3-avance/11%20-%20Connecter%20une%20base%20de%20donn%C3%A9es%20%C3%A0%20Metabase%20-%20PostgreSQL%20pas%20%C3%A0%20pas.mp4) | 2:45 | Connecter sa source de données à Metabase | Administration : brancher une source. |
| 12 | [Groupes et autorisations Metabase : décider qui voit quoi](3-avance/12%20-%20Groupes%20et%20autorisations%20Metabase%20-%20d%C3%A9cider%20qui%20voit%20quoi.mp4) | 1:26 | Groupes et autorisations dans Metabase | Administration : droits sur les données (dont le SQL) et les collections. |
| 13 | [Studio de données Metabase : transformations, définitions, dépendances](3-avance/13%20-%20Studio%20de%20donn%C3%A9es%20Metabase%20-%20transformations,%20d%C3%A9finitions,%20d%C3%A9pendances.mp4) | 5:24 | Le Studio de données | Vue d'ensemble des outils de l'équipe data. |
| 14 | [Transformations Metabase : un pipeline de données en SQL ou Python](3-avance/14%20-%20Transformations%20Metabase%20-%20un%20pipeline%20de%20donn%C3%A9es%20en%20SQL%20ou%20Python.mp4) | 2:34 | Les transformations | Détaille la première brique du Studio. |
| 15 | [Transformations Metabase : index, données en retard, réexécution](3-avance/15%20-%20Transformations%20Metabase%20-%20index,%20donn%C3%A9es%20en%20retard,%20r%C3%A9ex%C3%A9cution.mp4) | 2:31 | Index et fenêtre de lookback des transformations | Réglages fins des transformations. |
| 16 | [Bibliothèque Metabase : publier les données officielles de l'équipe](3-avance/16%20-%20Biblioth%C3%A8que%20Metabase%20-%20publier%20les%20donn%C3%A9es%20officielles%20de%20l'%C3%A9quipe.mp4) | 1:44 | La Bibliothèque | Dernière brique : publier les tables fiables pour tous. |
| 17 | [De Power BI à Metabase : retrouver vos habitudes étape par étape](3-avance/17%20-%20De%20Power%20BI%20%C3%A0%20Metabase%20-%20retrouver%20vos%20habitudes%20%C3%A9tape%20par%20%C3%A9tape.mp4) | 7:14 | De Power BI à Metabase | Bonus de fin : pour les analystes venus de Power BI, chaque étape retrouvée dans Metabase, une fois tout le parcours vu. |

## Descriptions YouTube

Prêtes à coller, dans l'ordre des playlists.

### Débutant 01 - Metabase en 3 minutes : des données au tableau de bord partagé

```text
La visite guidée de Metabase en 3 minutes : de la donnée brute au tableau de bord partagé, sans écrire de SQL.

Dans cette vidéo :
• Ouvrir une table et obtenir un graphique en un clic, puis changer de visualisation
• Enregistrer une question directement dans un nouveau tableau de bord
• Joindre deux tables, filtrer et compter les commandes par État : une carte, automatiquement
• Agrandir les cartes et ajouter un filtre de date relié aux deux graphiques
• Explorer en cliquant : zoom sur une période, « Ventiler par… », jusqu'aux enregistrements
• Partager : export PDF, lien public, abonnement par e-mail

À voir avant : rien, c'est le point de départ du parcours.
Vidéo suivante conseillée : « Concepts clés de Metabase : questions, tableaux de bord et collections » (Débutant, n° 02)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/start

#Metabase #BusinessIntelligence #TableauDeBord #DataViz
```

### Débutant 02 - Concepts clés de Metabase : questions, tableaux de bord et collections

```text
Les notions clés de Metabase en 5 minutes : questions, tableaux de bord, modèles, métriques et collections, et comment elles s'articulent.

Dans cette vidéo :
• Ce qu'est un tableau de bord et comment ses filtres pilotent les graphiques
• Une question : créée avec l'éditeur graphique ou en requête SQL
• Explorer un graphique avec « Voir ces enregistrements »
• Les modèles, jeux de données préparés, et les métriques, calculs réutilisables
• Ranger son travail dans les collections, dont « Votre collection personnelle »

À voir avant : « Metabase en 3 minutes : des données au tableau de bord partagé » (Débutant, n° 01)
Vidéo suivante conseillée : « Poser une question dans Metabase avec l'éditeur graphique » (Débutant, n° 03)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/concepts

#Metabase #BusinessIntelligence #AnalyseDeDonnées
```

### Débutant 03 - Poser une question dans Metabase avec l'éditeur graphique

```text
Posez votre première question dans Metabase, sans SQL : choisir des données, filtrer, résumer, visualiser et explorer le résultat.

Dans cette vidéo :
• L'éditeur graphique, un assemblage de blocs : données, filtre, résumé…
• Voir un « Aperçu » des données à chaque étape
• Calculer la somme des prix par catégorie sur les 3 derniers mois
• Trier, régler le graphique et passer en barres horizontales
• Explorer une barre avec « Voir ces enregistrements » et filtrer des données résumées

À voir avant : « Concepts clés de Metabase : questions, tableaux de bord et collections » (Débutant, n° 02)
Vidéo suivante conseillée : « Filtrer des données dans Metabase : texte, nombres, dates, booléens » (Débutant, n° 04)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/ask-a-question

#Metabase #AnalyseDeDonnées #NoCode
```

### Débutant 04 - Filtrer des données dans Metabase : texte, nombres, dates, booléens

```text
Filtrez vos tables dans Metabase pour retrouver exactement les lignes utiles : valeurs, texte, nombres, dates et filtres combinés.

Dans cette vidéo :
• Filtrer d'un clic sur une valeur ou sur l'en-tête d'une colonne
• Des options adaptées au type de colonne : texte, nombre, date, booléen, catégorie
• Dates : raccourcis, plages relatives ou fixes, exclusions
• Empiler plusieurs filtres avant d'exécuter la requête
• Modifier un filtre à tout moment depuis la barre de filtres

À voir avant : « Poser une question dans Metabase avec l'éditeur graphique » (Débutant, n° 03)
Vidéo suivante conseillée : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/filter

#Metabase #AnalyseDeDonnées #NoCode
```

### Débutant 05 - Résumer des données dans Metabase : nombre, somme, cumul, par date

```text
Transformez des données brutes en chiffres utiles dans Metabase : nombre de lignes, somme, somme cumulée, regroupées par date ou par catégorie.

Dans cette vidéo :
• « Résumer par » et « Regrouper par » : les deux moitiés d'un résumé
• Compter des commandes, puis additionner un chiffre d'affaires
• Suivre une évolution par mois, puis par année, et zoomer sur une période
• Calculer une somme cumulée
• Laisser Metabase choisir le graphique : courbe, barres ou carte

À voir avant : « Filtrer des données dans Metabase : texte, nombres, dates, booléens » (Débutant, n° 04)
Vidéo suivante conseillée : « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 06)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/summarize

#Metabase #AnalyseDeDonnées #DataViz
```

### Débutant 06 - Choisir le bon graphique dans Metabase : 4 familles de visualisation

```text
Barres, courbe, camembert, entonnoir ou nuage de points ? Choisissez le bon graphique selon ce que vous voulez montrer.

Dans cette vidéo :
• Les quatre familles : comparaison, composition, analyse par étapes, relation
• Comparer : barres, barres horizontales, courbes, barres groupées
• Composition : quand le camembert convient, et quand préférer les barres empilées
• Analyse par étapes : entonnoir et diagramme de Sankey
• Relation : le nuage de points, ses tendances et ses valeurs aberrantes

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 07)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/visualizing-results

#Metabase #DataViz #Graphiques #AnalyseDeDonnées
```

### Débutant 07 - Graphique en barres dans Metabase : créer, trier, régler, empiler

```text
Créez un graphique en barres dans Metabase, puis rendez-le lisible : tri, couleurs, valeurs, libellés d'axe et barres empilées.

Dans cette vidéo :
• Compter les produits par catégorie et trier les barres
• Changer la couleur, afficher les valeurs, ajouter une ligne d'objectif
• Renommer l'axe Y
• Barres empilées : deux regroupements, catégorie et trimestre
• Réordonner les séries et inverser le regroupement de l'axe X

À voir avant : « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 06)
Vidéo suivante conseillée : « Graphique en anneau dans Metabase en moins de 45 secondes » (Débutant, n° 08)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts

#Metabase #DataViz #Graphiques
```

### Débutant 08 - Graphique en anneau dans Metabase en moins de 45 secondes

```text
Un graphique en anneau propre en moins de 45 secondes dans Metabase : ventes par région, en euros, avec libellés.

Dans cette vidéo :
• Résumer une somme des ventes par région
• Passer en « Camembert »
• Formater en euros sans décimale
• Afficher les libellés

À voir avant : « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 07)
Vidéo suivante conseillée : « Camembert lisible dans Metabase : pourcentages, secteurs et couleurs » (Débutant, n° 09)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/pie-or-donut-chart

#Metabase #DataViz #Graphiques
```

### Débutant 09 - Camembert lisible dans Metabase : pourcentages, secteurs et couleurs

```text
Rendez vos camemberts lisibles dans Metabase : pourcentages affichés, petits secteurs regroupés et couleurs bien distinctes.

Dans cette vidéo :
• Créer un camembert des commandes par plat
• Afficher les pourcentages sur le graphique et dans la légende
• Regrouper les petits secteurs dans « Autre » avec un pourcentage minimal
• Choisir des couleurs bien distinctes

À voir avant : « Graphique en anneau dans Metabase en moins de 45 secondes » (Débutant, n° 08)
Vidéo suivante conseillée : « Personnaliser un graphique Metabase : formats, séries, axes, couleurs » (Débutant, n° 10)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/pie-or-donut-chart

#Metabase #DataViz #Graphiques
```

### Débutant 10 - Personnaliser un graphique Metabase : formats, séries, axes, couleurs

```text
Où sont les réglages d'un graphique Metabase, et lesquels changent selon le type : format des nombres, séries, couleurs, axes, repères et mise en forme conditionnelle, sur une revue mensuelle des ventes.

Dans cette vidéo :
• La roue dentée et ses onglets : Données, Affichage, Axes (barres), Colonnes et Mise en forme conditionnelle (tableau)
• Format des nombres : devise en euros, décimales, séparateurs, pourcentage pour un taux
• Ajouter une série, la renommer, la passer en courbe sur un second axe, changer sa couleur, empiler à 100 %
• Ligne d'objectif, courbe de tendance, valeurs sur les points, libellés et échelle des axes
• Tableau : masquer et renommer une colonne, mini diagramme en barres, règles de couleur (couleur unique, plage de couleurs)
• Camembert et carte Nombre : leurs propres onglets, couleurs conditionnelles

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05) ; « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 06)
Vidéo suivante conseillée : « Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux » (Débutant, n° 11)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/visualizing-results ; https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts ; https://www.metabase.com/docs/latest/questions/visualizations/table

#Metabase #DataViz #Graphiques #AnalyseDeDonnées
```

### Débutant 11 - Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux

```text
Rendez un long tableau lisible avec un tableau croisé dynamique Metabase : lignes, colonnes, sous-totaux et totaux en un clic.

Dans cette vidéo :
• Résumer un chiffre d'affaires par année, catégorie et État
• Passer en « Tableau croisé dynamique »
• Lire les totaux des lignes et des colonnes
• Replier ou déplier le détail, masquer des totaux
• Choisir ce qui va en lignes et en colonnes

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression » (Débutant, n° 12)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/pivot-table

#Metabase #TableauCroiséDynamique #DataViz #Excel
```

### Débutant 12 - Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression

```text
Mettez vos chiffres clés en tête de tableau de bord avec les cartes Nombre, Tendance, Jauge et Progression de Metabase.

Dans cette vidéo :
• Carte « Nombre » : décimales et suffixe €
• Carte « Tendance » : dernier mois, évolution et comparaison à un objectif
• Afficher un nombre compact (20,6k)
• Carte « Jauge » : définir des plages de couleurs
• Carte « Progression » : avancement vers un objectif

À voir avant : « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 07)
Vidéo suivante conseillée : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 13)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/numbers ; https://www.metabase.com/docs/latest/questions/visualizations/trend ; https://www.metabase.com/docs/latest/questions/visualizations/gauge ; https://www.metabase.com/docs/latest/questions/visualizations/progress-bar

#Metabase #KPI #TableauDeBord #DataViz
```

### Débutant 13 - Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF

```text
Créez un tableau de bord Metabase de A à Z : ajouter des questions, mettre en page, titrer, commenter, organiser en onglets et exporter en PDF.

Dans cette vidéo :
• Visiter un tableau de bord d'exemple : cartes, onglets, filtres, liens
• Ajouter des questions, déplacer et redimensionner les cartes
• Titres et texte en Markdown
• Gagner du temps avec les sections prêtes à l'emploi
• Options d'une carte : changer d'onglet, de couleur, de question, dupliquer
• Exporter un onglet en PDF, dupliquer ou déplacer le tableau de bord

À voir avant : « Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression » (Débutant, n° 12)
Vidéo suivante conseillée : « Enregistrer une question dans un tableau de bord Metabase » (Débutant, n° 14)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/introduction

#Metabase #TableauDeBord #DataViz #BusinessIntelligence
```

### Débutant 14 - Enregistrer une question dans un tableau de bord Metabase

```text
Vos collections Metabase débordent de questions qui ne servent qu'à un seul tableau de bord ? Enregistrez-les directement dans ce tableau de bord.

Dans cette vidéo :
• Le problème : des collections encombrées de questions utilisées une seule fois
• Enregistrer une question dans un tableau de bord : « Où souhaitez-vous enregistrer ceci ? »
• La carte est placée d'office, la collection reste propre
• Ranger une collection déjà encombrée : « Déplacer les questions dans leurs tableaux de bord »

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 13)
Vidéo suivante conseillée : « Filtres de tableau de bord Metabase : créer, relier et configurer » (Débutant, n° 15)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/introduction

#Metabase #TableauDeBord #Organisation
```

### Débutant 15 - Filtres de tableau de bord Metabase : créer, relier et configurer

```text
Ajoutez des filtres à vos tableaux de bord Metabase et réglez-les finement : catégorie, date, texte « contient », filtre obligatoire.

Dans cette vidéo :
• Voir des filtres à l'œuvre, sur tous les onglets
• Ajouter un filtre « Texte ou catégorie » et le relier aux cartes (connexion automatique)
• Déconnecter une carte qui doit ignorer le filtre
• Filtre de date : choisir le type et l'apparence (trimestre et année)
• Filtre « Contient » et filtre obligatoire avec valeur par défaut

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 13)
Vidéo suivante conseillée : « Regroupement temporel Metabase : un filtre pour changer de période » (Débutant, n° 16)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/filters

#Metabase #TableauDeBord #Filtres
```

### Débutant 16 - Regroupement temporel Metabase : un filtre pour changer de période

```text
Un seul filtre « Regroupement temporel » fait passer tout un tableau de bord Metabase au jour, à la semaine, au mois, au trimestre ou à l'année.

Dans cette vidéo :
• Avant : des cartes figées par mois, des questions copiées pour chaque période
• Après : un filtre « Regroupement temporel », des regroupements de dates déjà prêts
• Barres, courbes, tableaux croisés : toutes les cartes changent d'un coup
• Ajouter le filtre : modifier le tableau de bord, choisir la date, « Connexion automatique »
• Une seule question par indicateur, sans colonne personnalisée en plus

À voir avant : « Filtres de tableau de bord Metabase : créer, relier et configurer » (Débutant, n° 15)
Vidéo suivante conseillée : « Filtres sur les cartes et les titres d'un tableau de bord Metabase » (Débutant, n° 17)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/filters

#Metabase #TableauDeBord #Filtres
```

### Débutant 17 - Filtres sur les cartes et les titres d'un tableau de bord Metabase

```text
Placez un filtre sur une seule carte ou sur un titre de tableau de bord Metabase, pour ne filtrer qu'une partie de la page.

Dans cette vidéo :
• Utiliser un filtre propre à une carte
• Ajouter un filtre à une carte en mode édition
• Ajouter un filtre à un titre et y connecter les cartes voulues
• Combiner filtre de titre et filtres de cartes

À voir avant : « Filtres de tableau de bord Metabase : créer, relier et configurer » (Débutant, n° 15)
Vidéo suivante conseillée : « Exporter les données d'un tableau de bord Metabase vers Excel ou CSV » (Débutant, n° 18)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/filters

#Metabase #TableauDeBord #Filtres
```

### Débutant 18 - Exporter les données d'un tableau de bord Metabase vers Excel ou CSV

```text
« Et dans Excel ? » Téléchargez les données d'une carte de tableau de bord Metabase en CSV, Excel, JSON ou PNG.

Dans cette vidéo :
• « Télécharger les résultats » depuis le menu d'une carte
• Choisir CSV, Excel, JSON ou PNG
• Conserver ou non les données formatées
• Tableau croisé : garder les données pivotées

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 13) ; « Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux » (Débutant, n° 11)
Vidéo suivante conseillée : « Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail » (Débutant, n° 19)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/exporting-results

#Metabase #Excel #TableauDeBord #ExportDeDonnées
```

### Débutant 19 - Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail

```text
Recevez un tableau de bord Metabase par e-mail à intervalle régulier, avec le PDF du tableau de bord en pièce jointe.

Dans cette vidéo :
• S'abonner à un tableau de bord par e-mail
• Ajouter des destinataires et choisir la fréquence
• Joindre un PDF du tableau de bord
• Tester l'envoi et lire l'e-mail reçu

À voir avant : « Exporter les données d'un tableau de bord Metabase vers Excel ou CSV » (Débutant, n° 18)
Vidéo suivante conseillée : « Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint » (Débutant, n° 20)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/subscriptions

#Metabase #TableauDeBord #Reporting
```

### Débutant 20 - Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint

```text
Suivez un chiffre sans ouvrir Metabase : une alerte par e-mail vous prévient dès qu'une question passe son objectif.

Dans cette vidéo :
• Partir d'une question avec une ligne d'objectif
• Choisir le déclencheur : résultats, objectif dépassé ou non atteint
• Régler la fréquence de vérification et les destinataires
• Tester l'envoi et lire l'e-mail reçu
• Modifier, supprimer une alerte ou s'en désabonner

La question part d'une ligne d'objectif déjà réglée, dans les réglages du graphique, onglet « Affichage » : voir « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 07).

À voir avant : « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 07) ; « Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail » (Débutant, n° 19)
Vidéo suivante conseillée : « Documents Metabase : créer, enrichir et partager un rapport » (Débutant, n° 21)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/alerts

#Metabase #Alertes #Reporting
```

### Débutant 21 - Documents Metabase : créer, enrichir et partager un rapport

```text
Créez un document Metabase pour raconter une analyse avec du texte et de vrais graphiques, puis partagez-le avec vos collègues ou imprimez-le en PDF.

Dans cette vidéo :
• À quoi sert un document : un rapport d'exemple
• Créer un document : « Nouveau », puis « Document », titre, texte, enregistrement dans une collection
• Insérer un graphique avec « / » : une question enregistrée ou un nouveau graphique
• Enrichir : titres, texte d'accompagnement, modifier ou télécharger les résultats d'un graphique
• Partager et utiliser : collection, commentaires et mentions, impression ou PDF
• Document ou tableau de bord ? Et l'abonnement : abonnement à un tableau de bord ou alerte

À voir avant : « Concepts clés de Metabase : questions, tableaux de bord et collections » (Débutant, n° 02) ; « Poser une question dans Metabase avec l'éditeur graphique » (Débutant, n° 03)
Vidéo suivante conseillée : « Mode Recherche de Metabase : l'IA explique une hausse, et on partage » (Débutant, n° 22)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/documents/introduction

#Metabase #Reporting #DataStorytelling
```

### Débutant 22 - Mode Recherche de Metabase : l'IA explique une hausse, et on partage

```text
Un bond inexpliqué sur un tableau de bord ? Le mode Recherche de l'IA de Metabase explore vos métriques, vous aide à trouver la cause, puis vous partagez le résultat avec l'équipe.

Dans cette vidéo :
• Poser la question et créer un plan de recherche
• Relire le plan : métriques, dimensions, événements repérés
• Parcourir les graphiques produits, métrique par métrique
• Superposer les événements pour expliquer un pic
• Réunir les graphiques clés dans un résumé
• Partager : déplacer la Recherche dans une collection de l'équipe
• Copier le lien d'un graphique, commenter pour en discuter

Prérequis : le mode Recherche activé sur votre Metabase et au moins une métrique définie.

À voir avant : « Documents Metabase : créer, enrichir et partager un rapport » (Débutant, n° 21)
Vidéo suivante conseillée : « Trouver ses données dans Metabase : recherche, palette et collections » (Débutant, n° 23)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/ai/research

#Metabase #IA #AnalyseDeDonnées
```

### Débutant 23 - Trouver ses données dans Metabase : recherche, palette et collections

```text
Vous savez déjà poser une question et créer un tableau de bord ? Voici comment retrouver vite vos tables, questions et tableaux de bord dans Metabase.

Dans cette vidéo :
• La palette de commandes (Ctrl+K ou Cmd+K) : éléments récents, actions, recherche partout
• Filtrer les résultats de recherche par type de contenu, créateur ou date
• Parcourir « Bases de données » et « Modèles » dans la barre latérale
• La fiche d'une table : description, champs, questions qui l'utilisent
• Ranger son travail dans les collections : épingler une question, l'ajouter aux favoris

À voir avant : « Concepts clés de Metabase : questions, tableaux de bord et collections » (Débutant, n° 02)
Vidéo suivante conseillée : « Importer un fichier Excel ou CSV dans Metabase, pas à pas » (Débutant, n° 24)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/find-data

#Metabase #AnalyseDeDonnées #BusinessIntelligence
```

### Débutant 24 - Importer un fichier Excel ou CSV dans Metabase, pas à pas

```text
Analysez un fichier Excel ou CSV dans Metabase : vérifier le fichier, l'enregistrer en CSV, l'importer dans une collection, puis le compléter.

Dans cette vidéo :
• Vérifier le fichier : en-tête, taille, types cohérents, formats de date
• Classeur Excel : « Enregistrer sous », type CSV (ici avec LibreOffice Calc)
• Importer le CSV dans une collection avec le bouton d'import
• Ce que Metabase crée : une table, un modèle et la colonne _mb_row_id
• Régler les métadonnées du modèle
• Ajouter des lignes ou remplacer les données avec un nouveau fichier

Prérequis : les imports de fichiers activés sur votre Metabase et le droit d'ajouter du contenu à la collection.

À voir avant : « Trouver ses données dans Metabase : recherche, palette et collections » (Débutant, n° 23)
Vidéo suivante conseillée : « Raccourcis clavier Metabase : aller plus vite partout » (Débutant, n° 25)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/exploration-and-organization/uploads

#Metabase #CSV #Excel #ImportDeDonnées
```

### Débutant 25 - Raccourcis clavier Metabase : aller plus vite partout

```text
Allez plus vite dans Metabase avec les raccourcis clavier : onglets, barre latérale, création de tableaux de bord et de modèles.

Dans cette vidéo :
• Changer d'onglet d'un tableau de bord au clavier
• Afficher ou masquer la barre latérale
• Créer un tableau de bord ou un modèle en deux touches
• Afficher la liste de tous les raccourcis avec « ? »

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 13)
Vidéo suivante conseillée : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/exploration-and-organization/keyboard-shortcuts

#Metabase #Productivité #Astuce
```

### Intermédiaire 01 - Expressions personnalisées Metabase : colonnes, filtres, agrégations

```text
Les expressions personnalisées de Metabase, ce sont des formules, comme dans un tableur : on les écrit à trois endroits de l'éditeur graphique, pour calculer, filtrer et résumer sans SQL.

Dans cette vidéo :
• Colonne personnalisée : un taux de remise par commande, les valeurs vides remplacées avec coalesce, l'affichage en pourcentage
• Bien écrire une expression : crochets, guillemets, autocomplétion, aide des fonctions, message d'erreur, mise en forme, navigateur de fonctions
• Classer les commandes en petites, moyennes et grandes avec case
• Filtre personnalisé : deux filtres font un ET, une expression permet le OU
• Agrégation personnalisée : CountIf, Distinct et le ratio de deux sommes par taille de commande
• Share : la part des produits bien notés, par catégorie, en barres
• Bonnes pratiques, erreurs fréquentes et récapitulatif

À voir avant : « Filtrer des données dans Metabase : texte, nombres, dates, booléens » (Débutant, n° 04) ; « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Éditeur de colonne calculée Metabase : fonctions et autocomplétion » (Intermédiaire, n° 02)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/expressions
Liste des fonctions : https://www.metabase.com/docs/latest/questions/query-builder/expressions-list

#Metabase #AnalyseDeDonnées #Formules
```

### Intermédiaire 02 - Éditeur de colonne calculée Metabase : fonctions et autocomplétion

```text
Écrivez vos formules plus vite dans l'éditeur de colonne calculée de Metabase (bouton « Colonne personnalisée ») : formatage, navigateur de fonctions et autocomplétion.

Dans cette vidéo :
• Formater une longue expression sur plusieurs lignes
• « Combiner des colonnes » en un clic
• Explorer le « Navigateur de fonctions »
• Fonctions de conversion (date, entier, texte) pour PostgreSQL
• Compléter fonctions et colonnes avec la touche Tab

À voir avant : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Fonction if dans Metabase : conditions, case et le raccourci » (Intermédiaire, n° 03)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/expressions

#Metabase #Formules #AnalyseDeDonnées
```

### Intermédiaire 03 - Fonction if dans Metabase : conditions, case et le raccourci

```text
Écrivez des conditions avec if dans Metabase, comme le SI d'Excel : une condition, puis plusieurs à la suite, pourquoi if et case sont la même fonction, et en quoi un seul if remplace des SI imbriqués.

Dans cette vidéo :
• Lire une colonne personnalisée if : condition, valeur si vrai, valeur sinon
• Écrire la même formule avec case : même syntaxe, même résultat
• if, simplement plus court à écrire que case
• Plusieurs conditions dans un seul if : « Grande », « Moyenne », « Petite » selon le total
• Le raccourci : la même règle avec des if imbriqués, puis avec un seul if
• L'ordre des conditions et la valeur par défaut

À voir avant : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Réutiliser ses agrégations dans Metabase : meilleur mois par année » (Intermédiaire, n° 04)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/expressions/case

#Metabase #Excel #Formules
```

### Intermédiaire 04 - Réutiliser ses agrégations dans Metabase : meilleur mois par année

```text
Réutilisez une agrégation déjà calculée dans Metabase : meilleur mois de chaque année et évaluation de chaque mois.

Dans cette vidéo :
• Total des commandes par mois
• Second niveau : le maximum de ce total, par année
• Colonne personnalisée qui teste une agrégation (« Super mois » ou « Bof »)

À voir avant : « Fonction if dans Metabase : conditions, case et le raccourci » (Intermédiaire, n° 03)
Vidéo suivante conseillée : « Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données » (Intermédiaire, n° 05)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/summarizing-and-grouping

#Metabase #AnalyseDeDonnées #Formules
```

### Intermédiaire 05 - Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données

```text
Vous savez faire un RECHERCHEX ? Vous savez déjà ce qu'est une jointure. Voyez-la dans l'éditeur Metabase, puis en SQL.

Dans cette vidéo :
• Comment RECHERCHEX relie deux feuilles
• La jointure : le même principe, sur toute la table
• Joindre deux tables dans l'éditeur Metabase et calculer un total
• La même jointure en SQL : LEFT JOIN

À voir avant : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Jointure sur une expression personnalisée dans Metabase » (Intermédiaire, n° 06)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/join

#Metabase #Excel #Jointure #SQL
```

### Intermédiaire 06 - Jointure sur une expression personnalisée dans Metabase

```text
Joignez deux tables sur une condition calculée dans Metabase : par exemple un nom complet reconstitué avec concat.

Dans cette vidéo :
• Joindre « Accounts » et « People »
• Une condition de jointure en expression personnalisée
• Relier « Name » à concat(prénom, nom)
• Vérifier la jointure avec l'aperçu

À voir avant : « Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données » (Intermédiaire, n° 05) ; « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 07)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/join

#Metabase #Jointure #AnalyseDeDonnées
```

### Intermédiaire 07 - Modèles Metabase : une source unique de vérité pour vos questions

```text
Les modèles comptent parmi les fonctionnalités les plus importantes de Metabase. Partant d'un cas simple (la satisfaction client selon le profil des comptes), cette vidéo montre pourquoi préparer ses données une seule fois, dans un modèle, plutôt que de refaire jointures et calculs dans chaque question.

Dans cette vidéo :
• Le problème : trois tables brutes de trois outils, à croiser et à préparer, et des questions qui refont toutes le même travail
• Le modèle, source unique de vérité : construit comme une question, utilisé comme une table
• Créer un modèle dans le notebook : résumé, jointures, logique métier en colonnes personnalisées
• Poser plusieurs questions à partir du modèle
• Transformer en modèle une question déjà construite
• Les métadonnées : noms, descriptions, type de colonne, lien vers une table ; leur effet sur l'affichage, l'exploration au clic, la recherche et Metabot
• Un modèle toujours à jour : recalculé à chaque question (persistance citée)
• Pour aller plus loin : transformations et métriques

À voir avant : « Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données » (Intermédiaire, n° 05) ; « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Métriques Metabase : un calcul officiel, défini une fois pour tous » (Intermédiaire, n° 08)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/models

#Metabase #Modèles #AnalyseDeDonnées #SourceDeVérité
```

### Intermédiaire 08 - Métriques Metabase : un calcul officiel, défini une fois pour tous

```text
Trois collègues, trois chiffres d'affaires différents ? Créez une métrique Metabase : un calcul officiel, défini une fois, réutilisé par tous.

Dans cette vidéo :
• Créer une métrique : données, formule, filtre facultatif
• La page de la métrique et son exploration mois par mois
• L'utiliser dans une question, sous « Métriques »
• La ventiler par catégorie

À voir avant : « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 07)
Vidéo suivante conseillée : « Plusieurs regroupements par date dans Metabase : année, mois, heure » (Intermédiaire, n° 09)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/semantic-layer/metrics

#Metabase #Métriques #KPI
```

### Intermédiaire 09 - Plusieurs regroupements par date dans Metabase : année, mois, heure

```text
Regroupez par plusieurs découpages d'une même date dans Metabase : chaque année mois par mois, ou une carte de chaleur jour × heure.

Dans cette vidéo :
• Regrouper une métrique par « Année » puis par « Mois de l'année »
• Visualiser chaque année mois par mois en barres
• Croiser « Jour de la semaine » et « Heure de la journée »
• Tableau croisé dynamique et mise en forme conditionnelle en carte de chaleur

À voir avant : « Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux » (Débutant, n° 11) ; « Métriques Metabase : un calcul officiel, défini une fois pour tous » (Intermédiaire, n° 08)
Vidéo suivante conseillée : « Infobulles personnalisées dans Metabase : ajouter du contexte » (Intermédiaire, n° 10)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/summarizing-and-grouping

#Metabase #DataViz #AnalyseDeDonnées
```

### Intermédiaire 10 - Infobulles personnalisées dans Metabase : ajouter du contexte

```text
Choisissez ce qu'affichent les infobulles de vos graphiques Metabase pour donner du contexte sans surcharger le graphique.

Dans cette vidéo :
• « Colonnes d'infobulle supplémentaires » dans les réglages d'affichage
• Afficher commandes, moyenne, minimum ou maximum au survol
• Un entonnoir suivi dans le temps
• Ajouter du contexte : visiteurs, ordinateur, mobile

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05) ; « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 07)
Vidéo suivante conseillée : « Mettre en valeur une seule barre dans un graphique Metabase » (Intermédiaire, n° 11)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/tooltips

#Metabase #DataViz #Graphiques
```

### Intermédiaire 11 - Mettre en valeur une seule barre dans un graphique Metabase

```text
Attirez l'œil sur une seule barre d'un graphique Metabase : deux séries CountIf empilées, deux couleurs.

Dans cette vidéo :
• Pourquoi toutes les barres ont la même couleur : une série, une couleur
• Créer deux séries avec CountIf : la catégorie à montrer et les autres
• Retirer la série totale et empiler les deux autres
• Choisir une couleur discrète et une couleur forte

À voir avant : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01) ; « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 07)
Vidéo suivante conseillée : « Graphique d'une année sur l'autre dans Metabase avec Offset » (Intermédiaire, n° 12)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts

#Metabase #DataViz #Graphiques
```

### Intermédiaire 12 - Graphique d'une année sur l'autre dans Metabase avec Offset

```text
Comparez chaque mois au même mois de l'an passé dans Metabase, avec l'expression Offset et quelques réglages du graphique.

Dans cette vidéo :
• Mettre les données en forme : une ligne par mois
• Décaler une agrégation avec Offset (-1, puis -12)
• Filtrer sur l'année en cours après le résumé, pas avant
• Garder une échelle commune et ordonner les séries
• Obtenir des barres « Cette année » / « Il y a 1 an »

À voir avant : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Figer lignes et colonnes, séparer les séries dans Metabase » (Intermédiaire, n° 13)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/expressions/offset

#Metabase #DataViz #AnalyseDeDonnées
```

### Intermédiaire 13 - Figer lignes et colonnes, séparer les séries dans Metabase

```text
Deux réglages Metabase qui changent la lecture : figer lignes et colonnes d'un tableau, et séparer les séries d'un graphique.

Dans cette vidéo :
• Figer des colonnes et des lignes d'un tableau très large
• « Empiler les séries » : un espace et un axe Y par série
• Afficher une série en barres, une autre en aires

À voir avant : « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 07)
Vidéo suivante conseillée : « Cartes géographiques Metabase : épingles, régions, carte de chaleur » (Intermédiaire, n° 14)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/table

#Metabase #DataViz #Graphiques
```

### Intermédiaire 14 - Cartes géographiques Metabase : épingles, régions, carte de chaleur

```text
Trois façons de cartographier vos données dans Metabase : carte à épingles, carte par région et carte de chaleur.

Dans cette vidéo :
• Carte à épingles à partir de la latitude et de la longitude
• Filtrer en dessinant un rectangle sur la carte
• Carte par région : nombre de clients par État
• Carte de chaleur : regrouper latitude et longitude par classes d'un degré

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Diagramme de Sankey dans Metabase : visualiser un parcours » (Intermédiaire, n° 15)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/map

#Metabase #Cartographie #DataViz
```

### Intermédiaire 15 - Diagramme de Sankey dans Metabase : visualiser un parcours

```text
Suivez un parcours d'étape en étape avec un diagramme de Sankey Metabase : où les visiteurs vont, et où ils décrochent.

Dans cette vidéo :
• Les données nécessaires : source, cible et métrique
• Compter les visites par provenance et par page
• Choisir la visualisation « Sankey » et lire un lien
• Éviter les références circulaires
• Formater la métrique, colorer les liens, aligner les nœuds

À voir avant : « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 06) ; « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Boîte à moustaches dans Metabase : voir la distribution des données » (Intermédiaire, n° 16)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/sankey

#Metabase #Sankey #DataViz
```

### Intermédiaire 16 - Boîte à moustaches dans Metabase : voir la distribution des données

```text
Voyez comment vos données se répartissent avec la boîte à moustaches de Metabase : médiane, quartiles et valeurs aberrantes.

Dans cette vidéo :
• Lire une boîte : médiane, quartiles, moyenne, moustaches
• Les données nécessaires : une métrique et une ou deux dimensions
• Choisir la visualisation « Boîte à moustaches »
• Régler les moustaches, les points et les valeurs affichées

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase » (Intermédiaire, n° 17)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/box-plot

#Metabase #Statistiques #DataViz
```

### Intermédiaire 17 - Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase

```text
Six pièges qui font mentir les graphiques : double axe, axe tronqué, barres empilées, moyennes trompeuses et paradoxe de Simpson. Puis, dans Metabase, comment retirer ou remettre un second axe et régler chaque série.

Dans cette vidéo :
• Graphiques à double axe : fausse corrélation et croisements arbitraires
• Barres sur un axe qui ne part pas de zéro
• Barres empilées : pourquoi on lit mal les segments
• Une même moyenne pour deux réalités différentes
• Le paradoxe de Simpson : facteur de confusion ou médiateur
• Les remèdes simples à appliquer
• Dans Metabase : « Séparer l'axe des ordonnées si nécessaire » (réglages > Axes)
• Régler une série : « Type d'affichage », couleur, « Position de l'axe des ordonnées »

À voir avant : « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 06) ; « Figer lignes et colonnes, séparer les séries dans Metabase » (Intermédiaire, n° 13)
Vidéo suivante conseillée : « Combiner des graphiques dans un tableau de bord Metabase » (Intermédiaire, n° 18)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts

#Metabase #DataViz #ParadoxeDeSimpson #AnalyseDeDonnées
```

### Intermédiaire 18 - Combiner des graphiques dans un tableau de bord Metabase

```text
Modifiez et combinez les graphiques directement dans un tableau de bord Metabase, sans toucher à la requête.

Dans cette vidéo :
• Une requête, plusieurs affichages : courbe, aire, camembert
• Combiner deux séries issues de deux questions sur un même graphique
• Graphique combiné barres et courbe
• Assembler plusieurs nombres en entonnoir

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 13)
Vidéo suivante conseillée : « Tableaux de bord interactifs Metabase : explorer, filtrer, naviguer » (Intermédiaire, n° 19)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/multiple-series

#Metabase #TableauDeBord #DataViz
```

### Intermédiaire 19 - Tableaux de bord interactifs Metabase : explorer, filtrer, naviguer

```text
Rendez vos tableaux de bord Metabase vraiment interactifs : six fonctions, chacune expliquée (à quoi ça sert, quand l'utiliser) puis montrée pas à pas, du chiffre global jusqu'à la fiche d'un produit.

Dans cette vidéo :
• Explorer un graphique au clic : « Voir ces enregistrements », « Ventiler par… », zoom par semaine
• Filtrage croisé : un graphique qui met à jour un filtre de tout le tableau de bord
• Filtres liés : la liste des villes suit l'État choisi
• Destination personnalisée : ouvrir un autre tableau de bord sur le bon onglet, en transmettant la valeur cliquée et les filtres
• Cartes de lien : un bouton de navigation entre tableaux de bord
• Appliquer automatiquement les filtres ou attendre le bouton « Appliquer »
• Récapitulatif : quel outil pour quel besoin

À voir avant : « Filtres de tableau de bord Metabase : créer, relier et configurer » (Débutant, n° 15) ; « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 13)
Vidéo suivante conseillée : « Événements Metabase : expliquer un pic ou un creux sur vos graphiques » (Intermédiaire, n° 20)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/interactive

#Metabase #TableauDeBord #Interactivité #DataViz
```

### Intermédiaire 20 - Événements Metabase : expliquer un pic ou un creux sur vos graphiques

```text
Un pic ou un creux sur une courbe : que s'est-il passé ce mois-là ? Avec les événements Metabase, notez lancements, promotions, incidents et changements de prix directement sur vos graphiques.

Dans cette vidéo :
• Ce qu'est un événement (date, nom, description, icône) et une chronologie
• Où sont rangées les chronologies et qui voit leurs événements
• Créer un événement depuis un graphique, puis enregistrer la question
• Depuis une collection : créer, modifier, archiver un événement
• Sur un tableau de bord : afficher ou masquer les événements
• Idées d'événements à noter en entreprise

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 13)
Vidéo suivante conseillée : « Comment Metabase interroge votre base : SQL, synchronisation, cache » (Avancé, n° 01)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/exploration-and-organization/events-and-timelines

#Metabase #TableauDeBord #Événements
```

### Avancé 01 - Comment Metabase interroge votre base : SQL, synchronisation, cache

```text
Ce qui se passe entre Metabase et votre base : requêtes SQL ou graphiques, synchronisation, analyse, base de l'application, cache.

Dans cette vidéo :
• Metabase envoie la requête, votre base l'exécute : vos données restent chez vous
• Pourquoi une requête SQL est une boîte noire pour Metabase
• Ce que permet l'éditeur graphique, traduit en SQL
• Synchronisation et analyse : d'où viennent les métadonnées
• La base de l'application, la mise en cache et la persistance des modèles

À voir avant : « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 07)
Vidéo suivante conseillée : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/databases/sync-scan

#Metabase #SQL #BaseDeDonnées #DataEngineering
```

### Avancé 02 - Éditeur SQL de Metabase : écrire et visualiser sa première requête

```text
Écrivez votre première requête SQL dans Metabase : explorer les tables, autocomplétion, exécution, puis graphique et enregistrement.

Dans cette vidéo :
• Ouvrir « Nouveau » puis « Requête SQL »
• Consulter les tables et leurs colonnes
• Écrire la requête avec l'autocomplétion, l'exécuter (Ctrl + Entrée)
• Visualiser le résultat en barres
• Enregistrer la question dans une collection

À voir avant : « Comment Metabase interroge votre base : SQL, synchronisation, cache » (Avancé, n° 01)
Vidéo suivante conseillée : « Paramètres SQL dans Metabase : variables, listes, filtres facultatifs » (Avancé, n° 03)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/writing-sql

#Metabase #SQL #AnalyseDeDonnées
```

### Avancé 03 - Paramètres SQL dans Metabase : variables, listes, filtres facultatifs

```text
Ajoutez des variables à vos requêtes SQL Metabase pour filtrer sans toucher au code : paramètres simples, valeur obligatoire, filtre facultatif.

Dans cette vidéo :
• Les deux types de variables SQL et quand prendre les paramètres simples
• Créer une variable entre doubles accolades, de type « Texte »
• Proposer une liste déroulante personnalisée
• Exiger une valeur, ou rendre la clause facultative avec les doubles crochets
• Filtrer sur une date : le piège des horodatages

À voir avant : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02)
Vidéo suivante conseillée : « Variable SQL à plusieurs valeurs dans Metabase avec IN » (Avancé, n° 04)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/basic-sql-parameters

#Metabase #SQL #Filtres
```

### Avancé 04 - Variable SQL à plusieurs valeurs dans Metabase avec IN

```text
Laissez choisir plusieurs valeurs dans une variable SQL Metabase : passez la variable en « Plusieurs valeurs » et utilisez IN.

Dans cette vidéo :
• Une variable texte à une seule valeur
• Passer en « Plusieurs valeurs »
• Remplacer = par IN dans la requête
• Filtrer sur deux catégories à la fois

À voir avant : « Paramètres SQL dans Metabase : variables, listes, filtres facultatifs » (Avancé, n° 03)
Vidéo suivante conseillée : « Filtres de champ Metabase : des filtres intelligents pour le SQL » (Avancé, n° 05)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/basic-sql-parameters

#Metabase #SQL #Filtres
```

### Avancé 05 - Filtres de champ Metabase : des filtres intelligents pour le SQL

```text
Les filtres de champ de Metabase relient une variable SQL à une vraie colonne : listes de valeurs, sélecteurs de date, valeurs par défaut.

Dans cette vidéo :
• Pourquoi ne pas écrire la valeur en dur dans le SQL
• Créer un filtre de champ relié à « Products → Category »
• La syntaxe propre au filtre de champ : WHERE suivi du seul bloc
• Un filtre de date avec « Toutes les options »
• Définir une valeur par défaut, comme les 3 derniers mois

À voir avant : « Paramètres SQL dans Metabase : variables, listes, filtres facultatifs » (Avancé, n° 03)
Vidéo suivante conseillée : « Regroupement temporel en SQL dans Metabase : année, trimestre, mois » (Avancé, n° 06)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/field-filters

#Metabase #SQL #Filtres
```

### Avancé 06 - Regroupement temporel en SQL dans Metabase : année, trimestre, mois

```text
Laissez vos utilisateurs regrouper une requête SQL Metabase par année, trimestre ou mois avec un paramètre de regroupement temporel.

Dans cette vidéo :
• Une requête avec une variable de date
• Type de variable « Regroupement temporel » et champ associé
• Passer d'« Année » à « Trimestre » puis à « Mois »
• Afficher le résultat en courbe

À voir avant : « Filtres de champ Metabase : des filtres intelligents pour le SQL » (Avancé, n° 05)
Vidéo suivante conseillée : « Relier un filtre de tableau de bord à une question SQL Metabase » (Avancé, n° 07)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/time-grouping-parameters

#Metabase #SQL #AnalyseDeDonnées
```

### Avancé 07 - Relier un filtre de tableau de bord à une question SQL Metabase

```text
Reliez les filtres d'un tableau de bord Metabase à vos questions SQL, avec des filtres de champ ou des paramètres simples.

Dans cette vidéo :
• Pourquoi un filtre ne se relie pas seul à une requête SQL
• Filtres de champ : listes de valeurs et sélecteur de dates complets
• Régler l'opérateur du filtre (mois et année)
• Paramètres simples : typer la variable, une seule valeur à la fois
• Quand choisir l'un ou l'autre

À voir avant : « Filtres de champ Metabase : des filtres intelligents pour le SQL » (Avancé, n° 05) ; « Filtres de tableau de bord Metabase : créer, relier et configurer » (Débutant, n° 15)
Vidéo suivante conseillée : « Extraits SQL Metabase avec paramètres : des filtres réutilisables » (Avancé, n° 08)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/sql-parameters

#Metabase #SQL #TableauDeBord #Filtres
```

### Avancé 08 - Extraits SQL Metabase avec paramètres : des filtres réutilisables

```text
Mettez des paramètres dans vos extraits SQL Metabase et réutilisez le même filtre, prêt à l'emploi, dans d'autres requêtes.

Dans cette vidéo :
• Un extrait SQL avec deux paramètres
• Régler la catégorie en « Filtre de champ »
• Régler la période en « Regroupement temporel », avec valeur par défaut
• Réutiliser l'extrait et ses paramètres

Un extrait SQL est un morceau de requête enregistré, à réutiliser dans d'autres requêtes ; la vidéo part d'un extrait déjà écrit.

À voir avant : « Filtres de champ Metabase : des filtres intelligents pour le SQL » (Avancé, n° 05) ; « Regroupement temporel en SQL dans Metabase : année, trimestre, mois » (Avancé, n° 06)
Vidéo suivante conseillée : « Metabot, l'assistant IA de Metabase : questions, graphiques et SQL » (Avancé, n° 09)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/snippets

#Metabase #SQL #Productivité
```

### Avancé 09 - Metabot, l'assistant IA de Metabase : questions, graphiques et SQL

```text
Metabot, l'assistant IA de Metabase : une question en langage naturel devient un graphique, et une requête SQL en erreur se corrige d'un clic.

Dans cette vidéo :
• Ouvrir Metabot (Ctrl+E) depuis n'importe quelle page
• Obtenir un graphique à partir d'une question en français
• Changer de visualisation en le demandant
• Vérifier les étapes dans l'éditeur et avec « Afficher le SQL »
• Faire corriger une requête SQL en erreur, puis y créer une variable {{plan}}

À voir avant : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02) ; « Paramètres SQL dans Metabase : variables, listes, filtres facultatifs » (Avancé, n° 03)
Vidéo suivante conseillée : « Générer du SQL avec l'IA dans Metabase, même en auto-hébergé » (Avancé, n° 10)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/ai/metabot

#Metabase #IA #Metabot #AnalyseDeDonnées
```

### Avancé 10 - Générer du SQL avec l'IA dans Metabase, même en auto-hébergé

```text
Générez du SQL en décrivant votre besoin en français, dans l'éditeur SQL de Metabase, y compris dans l'édition open source auto-hébergée.

Dans cette vidéo :
• Connecter un fournisseur d'IA et choisir le modèle dans l'administration
• Lancer la génération dans l'éditeur SQL (Ctrl + Shift + i)
• Mentionner des tables avec @
• Relire le SQL proposé, l'accepter et l'exécuter

À voir avant : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02) ; « Metabot, l'assistant IA de Metabase : questions, graphiques et SQL » (Avancé, n° 09)
Vidéo suivante conseillée : « Connecter une base de données à Metabase : PostgreSQL pas à pas » (Avancé, n° 11)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/ai/overview

#Metabase #SQL #IA #OpenSource
```

### Avancé 11 - Connecter une base de données à Metabase : PostgreSQL pas à pas

```text
Connectez votre base de données à Metabase en quelques minutes, puis lancez les premières analyses sans écrire de SQL.

Dans cette vidéo :
• Ajouter une base PostgreSQL : nom d'affichage, hôte, port, identifiants
• Choisir les schémas à synchroniser ; SSL ou tunnel SSH au besoin
• Attendre la synchronisation
• Premières analyses : somme au fil du temps, par mois
• Expliquer un pic avec « Ventiler par… »

À voir avant : « Comment Metabase interroge votre base : SQL, synchronisation, cache » (Avancé, n° 01)
Vidéo suivante conseillée : « Groupes et autorisations Metabase : décider qui voit quoi » (Avancé, n° 12)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/databases/connections/postgresql

#Metabase #PostgreSQL #BaseDeDonnées #Administration
```

### Avancé 12 - Groupes et autorisations Metabase : décider qui voit quoi

```text
Ouvrez Metabase à votre équipe en décidant qui voit quoi : groupes, droits sur les données et droits sur les collections.

Dans cette vidéo :
• Les droits vont aux groupes ; le plus permissif l'emporte
• Créer un groupe et inviter une personne
• Données : « Constructeur de requêtes uniquement », sans SQL
• Collections : « Aucun accès », « Voir » ou « Gérer »
• Vérifier ce que voit la personne invitée

Pro / Enterprise : la sécurité des lignes et des colonnes est mentionnée, pas montrée.

À voir avant : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02) ; « Trouver ses données dans Metabase : recherche, palette et collections » (Débutant, n° 23)
Vidéo suivante conseillée : « Studio de données Metabase : transformations, définitions, dépendances » (Avancé, n° 13)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/permissions/introduction

#Metabase #Administration #Sécurité #Autorisations
```

### Avancé 13 - Studio de données Metabase : transformations, définitions, dépendances

```text
Le Studio de données réunit dans Metabase les outils de l'équipe data : transformations, segments, mesures, bibliothèque et dépendances.

Dans cette vidéo :
• Les transformations : SQL ou Python écrits en nouvelles tables, planifiés
• Préparer les tables : propriétaire, visibilité, métadonnées
• Segments (filtres enregistrés) et mesures (agrégations enregistrées)
• La bibliothèque : publier les données de confiance
• Graphe et diagnostic des dépendances

Pro / Enterprise : transformations Python, bibliothèque et graphe de dépendances.

À voir avant : « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 07) ; « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02)
Vidéo suivante conseillée : « Transformations Metabase : un pipeline de données en SQL ou Python » (Avancé, n° 14)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/data-studio

#Metabase #DataEngineering #GouvernanceDesDonnées
```

### Avancé 14 - Transformations Metabase : un pipeline de données en SQL ou Python

```text
Construisez votre pipeline de données dans Metabase avec les transformations : une requête qui écrit une table, planifiée et chaînée.

Dans cette vidéo :
• Créer une transformation en SQL et l'exécuter
• Le résultat : une nouvelle table dans votre base
• Enchaîner les transformations
• Planifier avec des tags et une exécution sur mesure
• Transformations Python et aide de Metabot

Pro / Enterprise : transformations Python et graphe de dépendances.

À voir avant : « Studio de données Metabase : transformations, définitions, dépendances » (Avancé, n° 13)
Vidéo suivante conseillée : « Transformations Metabase : index, données en retard, réexécution » (Avancé, n° 15)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/transforms/transforms-overview

#Metabase #DataEngineering #SQL #ETL
```

### Avancé 15 - Transformations Metabase : index, données en retard, réexécution

```text
Trois réglages pour des transformations Metabase solides : index conservés, fenêtre de lookback pour les données en retard, réexécution en chaîne.

Dans cette vidéo :
• Créer un index sur la table d'une transformation
• Rendre une transformation incrémentale, avec une fenêtre de lookback
• Choisir la clé de fusion
• Exécuter aussi les transformations en amont ou en aval
• Désactiver les transformations si vous ne les utilisez pas

À voir avant : « Transformations Metabase : un pipeline de données en SQL ou Python » (Avancé, n° 14)
Vidéo suivante conseillée : « Bibliothèque Metabase : publier les données officielles de l'équipe » (Avancé, n° 16)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/transforms/transforms-overview

#Metabase #DataEngineering #ETL
```

### Avancé 16 - Bibliothèque Metabase : publier les données officielles de l'équipe

```text
Publiez dans la Bibliothèque de Metabase les tables, métriques et extraits SQL officiels, pour que chacun parte des bonnes données.

Dans cette vidéo :
• Ouvrir la couche sémantique du Studio de données
• Publier une table propre
• Voir ses champs, segments, mesures et dépendances
• Ce que voient les utilisateurs : les données fiables en premier
• Dépublier une table

Pro / Enterprise : la Bibliothèque est réservée à ces offres.

À voir avant : « Studio de données Metabase : transformations, définitions, dépendances » (Avancé, n° 13)
Vidéo suivante conseillée : « De Power BI à Metabase : retrouver vos habitudes étape par étape » (Avancé, n° 17)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/semantic-layer/library

#Metabase #GouvernanceDesDonnées #DataEngineering
```

### Avancé 17 - De Power BI à Metabase : retrouver vos habitudes étape par étape

```text
Vous connaissez Power BI ? Retrouvez dans Metabase chacune de vos étapes : données, modèle, requêtes, visuels, calculs et tableaux de bord.

Dans cette vidéo :
• Données : de Power Query aux métadonnées des tables dans Metabase
• Requêtes : l'éditeur graphique (jointure, colonne personnalisée, filtre, résumé) ou le SQL
• Visuels : changer et personnaliser une visualisation
• Calculs : du DAX aux expressions personnalisées (Share)
• Rapports : tableau de bord, filtre et comportement au clic

À voir avant : « Filtres de tableau de bord Metabase : créer, relier et configurer » (Débutant, n° 15)
Dernière vidéo du parcours.

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/concepts

#Metabase #PowerBI #BusinessIntelligence #DataViz
```
