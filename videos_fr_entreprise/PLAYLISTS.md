# Playlists YouTube « formation en entreprise »

Les 59 vidéos de ce dossier, rangées en trois playlists dans l'ordre d'apprentissage : chaque vidéo ne suppose que
ce qui a été vu avant elle, dans sa playlist ou dans les précédentes. Les fichiers sont dans `1-debutant/`,
`2-intermediaire/` et `3-avance/`, nommés `NN - Titre.mp4` (NN = rang dans la playlist ; « : » du titre YouTube
devient « - » dans le nom de fichier). Les mêmes données, descriptions comprises, sont dans
[playlists.json](playlists.json). Miniatures YouTube (PNG 1280×720) : `miniatures/<dossier>/<NN>.png`.

Titres : 70 caractères au plus, mot-clé au début, « Metabase » dedans, sans version. Descriptions : accroche, puces,
prérequis et vidéo suivante, ligne Pro / Enterprise quand la vidéo montre une telle fonction, lien vers la
documentation Metabase (anglaise : il n'en existe pas de version française), hashtags. Pas de chapitres horodatés.

Chaque vidéo s'ouvre sur sa miniature (2,5 s, pastille de sa playlist) et se termine sur la même animation du
logo Metabase (3,2 s, `outils/montage/fin/fin_logo_metabase.mp4`), en fondu juste après la dernière parole.

| Playlist | Vidéos | Durée totale |
| --- | --- | --- |
| [Débutant](#debutant) | 28 | 96:41 |
| [Intermédiaire](#intermediaire) | 21 | 89:29 |
| [Avancé](#avance) | 10 | 50:19 |
| **Total** | 59 | 236:30 |

## Débutant

**Description de la playlist** : Prendre Metabase en main quand on débute, sans SQL : vue d'ensemble, poser une question, filtrer, résumer, types de colonnes, importer et préparer un fichier Excel ou CSV, choisir et personnaliser ses graphiques, construire un tableau de bord et le filtrer (les 7 types de filtres), exporter et partager, abonnements et alertes, collections et droits, documents, l'assistant IA Metabot, puis trouver ses données et aller plus vite avec les raccourcis clavier.

28 vidéos, 96:41.

| N° | Titre YouTube | Durée | Ancien nom de fichier | Pourquoi ici |
| --- | --- | --- | --- | --- |
| 01 | [Metabase en 3 minutes : des données au tableau de bord partagé](1-debutant/01%20-%20Metabase%20en%203%20minutes%20-%20des%20donn%C3%A9es%20au%20tableau%20de%20bord%20partag%C3%A9.mp4) | 3:07 | (nouvelle vidéo : fusion de « Metabase en 2 min » et « Démo de Metabase en 5 minutes ») | Point de départ : tout le parcours en 3 minutes, d'une table au tableau de bord partagé. |
| 02 | [Concepts clés de Metabase : questions, tableaux de bord et collections](1-debutant/02%20-%20Concepts%20cl%C3%A9s%20de%20Metabase%20-%20questions,%20tableaux%20de%20bord%20et%20collections.mp4) | 5:44 | Concepts de Metabase | Pose le vocabulaire dont toutes les vidéos suivantes se servent. |
| 03 | [Poser une question dans Metabase avec l'éditeur graphique](1-debutant/03%20-%20Poser%20une%20question%20dans%20Metabase%20avec%20l'%C3%A9diteur%20graphique.mp4) | 4:04 | Poser une question dans l'éditeur | Première question : les blocs de l'éditeur, filtrer et résumer en bref. |
| 04 | [Filtrer des données dans Metabase : texte, nombres, dates, booléens](1-debutant/04%20-%20Filtrer%20des%20donn%C3%A9es%20dans%20Metabase%20-%20texte,%20nombres,%20dates,%20bool%C3%A9ens.mp4) | 5:25 | Filtrer des données | Approfondit le bloc Filtre vu juste avant. |
| 05 | [Résumer des données dans Metabase : nombre, somme, cumul, par date](1-debutant/05%20-%20R%C3%A9sumer%20des%20donn%C3%A9es%20dans%20Metabase%20-%20nombre,%20somme,%20cumul,%20par%20date.mp4) | 4:26 | Résumer des données | Approfondit le bloc Résumer ; premiers graphiques automatiques. |
| 06 | [Types de colonnes dans Metabase : type de données et type sémantique](1-debutant/06%20-%20Types%20de%20colonnes%20dans%20Metabase%20-%20type%20de%20donn%C3%A9es%20et%20type%20s%C3%A9mantique.mp4) | 2:45 | (nouvelle vidéo) | Juste après Filtrer et Résumer : explique pourquoi leurs options changent d'une colonne à l'autre (type de données, type sémantique) ; prépare l'import CSV, où Metabase devine le type des colonnes. |
| 07 | [Importer un fichier Excel ou CSV dans Metabase : préparer ses données](1-debutant/07%20-%20Importer%20un%20fichier%20Excel%20ou%20CSV%20dans%20Metabase%20-%20pr%C3%A9parer%20ses%20donn%C3%A9es.mp4) | 6:30 | (refonte de « Importer un fichier Excel ou CSV dans Metabase, pas à pas ») | Après Résumer : on importe et prépare ses propres données (vérifiées par une somme par mois), avant de choisir ses graphiques. |
| 08 | [Choisir le bon graphique dans Metabase : 4 familles de visualisation](1-debutant/08%20-%20Choisir%20le%20bon%20graphique%20dans%20Metabase%20-%204%20familles%20de%20visualisation.mp4) | 4:44 | Choisir le bon graphique | Théorie avant la pratique des graphiques : quand prendre barres, courbe, camembert… |
| 09 | [Graphique en barres dans Metabase : créer, trier, régler, empiler](1-debutant/09%20-%20Graphique%20en%20barres%20dans%20Metabase%20-%20cr%C3%A9er,%20trier,%20r%C3%A9gler,%20empiler.mp4) | 5:08 | Créer des graphiques en barres | Premier graphique réglé pas à pas, après Résumer. |
| 10 | [Graphique en anneau dans Metabase en moins de 45 secondes](1-debutant/10%20-%20Graphique%20en%20anneau%20dans%20Metabase%20en%20moins%20de%2045%20secondes.mp4) | 0:46 | Un graphique en anneau en moins de 45 secondes | Camembert le plus simple, avant les astuces de lisibilité. |
| 11 | [Camembert lisible dans Metabase : pourcentages, secteurs et couleurs](1-debutant/11%20-%20Camembert%20lisible%20dans%20Metabase%20-%20pourcentages,%20secteurs%20et%20couleurs.mp4) | 2:09 | Créer de meilleurs camemberts | Astuces de lisibilité sur le camembert vu juste avant. |
| 12 | [Personnaliser un graphique Metabase : formats, séries, axes, couleurs](1-debutant/12%20-%20Personnaliser%20un%20graphique%20Metabase%20-%20formats,%20s%C3%A9ries,%20axes,%20couleurs.mp4) | 7:36 | (nouvelle vidéo) | Synthèse des quatre vidéos de graphiques : où sont les réglages (formats, séries, axes, couleurs) ; le tableau croisé et les cartes d'indicateurs s'en servent. |
| 13 | [Tableaux et graphiques lisibles dans Metabase : 2 réglages d'affichage](1-debutant/13%20-%20Tableaux%20et%20graphiques%20lisibles%20dans%20Metabase%20-%202%20r%C3%A9glages%20d'affichage.mp4) | 1:10 | Figer les lignes et séparer les séries | Juste après Personnaliser un graphique : même geste (roue dentée → Affichage), deux réglages qu'elle ne montre pas (figer lignes et colonnes, empiler les séries) ; ne demande que les graphiques en barres. |
| 14 | [Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux](1-debutant/14%20-%20Tableau%20crois%C3%A9%20dynamique%20dans%20Metabase%20-%20lignes,%20colonnes,%20totaux.mp4) | 2:32 | Tableaux croisés dynamiques | Usage métier très courant (habitudes Excel) ; ne demande que Résumer. |
| 15 | [Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression](1-debutant/15%20-%20Cartes%20d'indicateurs%20Metabase%20-%20nombre,%20tendance,%20jauge,%20progression.mp4) | 1:45 | Les cartes d'indicateurs - nombre, tendance, jauge et progression | Les chiffres clés en tête de tableau de bord ; la vidéo renvoie elle-même à « Créer un tableau de bord ». |
| 16 | [Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF](1-debutant/16%20-%20Cr%C3%A9er%20un%20tableau%20de%20bord%20dans%20Metabase%20-%20cartes,%20texte,%20onglets,%20PDF.mp4) | 5:56 | Créer un tableau de bord | Assemble les questions et graphiques vus avant. |
| 17 | [Enregistrer une question dans un tableau de bord Metabase](1-debutant/17%20-%20Enregistrer%20une%20question%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) | 1:34 | Enregistrer des questions dans les tableaux de bord | Où ranger ses questions, dès qu'on construit des tableaux de bord. |
| 18 | [Visualiser autrement dans Metabase : une question, plusieurs vues](1-debutant/18%20-%20Visualiser%20autrement%20dans%20Metabase%20-%20une%20question,%20plusieurs%20vues.mp4) | 1:23 | (nouvelle vidéo, 1re partie de l'Intermédiaire 15) | Juste après Enregistrer une question dans un tableau de bord : même mode édition, et une question peut s'afficher de plusieurs façons sans être dupliquée ; avant les filtres de tableau de bord. |
| 19 | [Filtres de tableau de bord Metabase : les 7 types, créer et relier](1-debutant/19%20-%20Filtres%20de%20tableau%20de%20bord%20Metabase%20-%20les%207%20types,%20cr%C3%A9er%20et%20relier.mp4) | 8:33 | Utiliser les filtres de tableau de bord | Base de tous les filtres de tableau de bord qui suivent : les 7 types de filtres, chacun démontré (dont le regroupement temporel, ancienne vidéo 16), liaison aux cartes, logique, filtre obligatoire. |
| 20 | [Filtres Metabase à 3 niveaux : tableau de bord, section, question](1-debutant/20%20-%20Filtres%20Metabase%20%C3%A0%203%20niveaux%20-%20tableau%20de%20bord,%20section,%20question.mp4) | 3:27 | Filtres sur les cartes et les titres | Refaite entièrement : trois niveaux de filtre (tableau de bord, section, question) et quand utiliser chacun. |
| 21 | [Exporter les données d'un tableau de bord Metabase vers Excel ou CSV](1-debutant/21%20-%20Exporter%20les%20donn%C3%A9es%20d'un%20tableau%20de%20bord%20Metabase%20vers%20Excel%20ou%20CSV.mp4) | 0:50 | Télécharger les données d'un tableau de bord | Sortir les données d'un tableau de bord fini (y compris un tableau croisé). |
| 22 | [Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail](1-debutant/22%20-%20Abonnement%20%C3%A0%20un%20tableau%20de%20bord%20Metabase%20-%20recevoir%20un%20PDF%20par%20e-mail.mp4) | 1:00 | Abonnements aux tableaux de bord avec PDF joint | Recevoir un tableau de bord à date fixe. |
| 23 | [Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint](1-debutant/23%20-%20Alerte%20Metabase%20-%20%C3%AAtre%20pr%C3%A9venu%20par%20e-mail%20quand%20l'objectif%20est%20atteint.mp4) | 1:20 | Créer une alerte sur une question | Après les abonnements, auxquels la vidéo se compare ; s'appuie sur la ligne d'objectif. |
| 24 | [Collections et droits Metabase : ranger et partager son travail](1-debutant/24%20-%20Collections%20et%20droits%20Metabase%20-%20ranger%20et%20partager%20son%20travail.mp4) | 2:58 | (nouvelle vidéo) | Clôt le bloc « partager » (export, abonnement, alerte) : qui voit quoi selon la collection où l'on range ; réutilise l'enregistrement dans un tableau de bord. |
| 25 | [Documents Metabase : créer, enrichir et partager un rapport](1-debutant/25%20-%20Documents%20Metabase%20-%20cr%C3%A9er,%20enrichir%20et%20partager%20un%20rapport.mp4) | 3:40 | (refonte de « Les documents de Metabase ») | Après les tableaux de bord et leur partage : un autre format pour présenter une analyse, texte et graphiques. |
| 26 | [Metabot dans Metabase : l'assistant IA qui prend le relais](1-debutant/26%20-%20Metabot%20dans%20Metabase%20-%20l'assistant%20IA%20qui%20prend%20le%20relais.mp4) | 2:44 | — (création) | Après les documents, l'IA pour débuter : Metabot prend le relais dès qu'on bloque (question, filtre, regroupement, colonne, graphique), puis montre ses étapes dans l'éditeur. |
| 27 | [Trouver ses données dans Metabase : recherche, palette et collections](1-debutant/27%20-%20Trouver%20ses%20donn%C3%A9es%20dans%20Metabase%20-%20recherche,%20palette%20et%20collections.mp4) | 4:41 | Explorer les données dans Metabase | Une fois questions et tableaux de bord créés : les retrouver (palette, recherche, collections). |
| 28 | [Raccourcis clavier Metabase : aller plus vite partout](1-debutant/28%20-%20Raccourcis%20clavier%20Metabase%20-%20aller%20plus%20vite%20partout.mp4) | 0:43 | Des raccourcis clavier partout | Bonus de fin : les raccourcis portent sur tout ce qui a été vu ; prolonge la palette de commandes. |

## Intermédiaire

**Description de la playlist** : Devenir un analyste autonome dans Metabase : expressions personnalisées et conditions, jointures, modèles et leurs métadonnées, métriques, réglages et visualisations avancées, graphique complexe, filtrage croisé et filtres liés, navigation entre tableaux de bord, événements, le mode Recherche de l'IA (qui s'appuie sur les métriques et les événements pour expliquer une hausse), et esprit critique sur les graphiques.

21 vidéos, 89:29.

| N° | Titre YouTube | Durée | Ancien nom de fichier | Pourquoi ici |
| --- | --- | --- | --- | --- |
| 01 | [Expressions personnalisées Metabase : colonnes, filtres, agrégations](2-intermediaire/01%20-%20Expressions%20personnalis%C3%A9es%20Metabase%20-%20colonnes,%20filtres,%20agr%C3%A9gations.mp4) | 7:18 | (refonte de « Expressions personnalisées » + « Créer des colonnes personnalisées ») | Entrée dans les calculs : la syntaxe et ses trois usages, colonne, filtre et agrégation (fusion des deux anciennes vidéos). |
| 02 | [Éditeur de colonne calculée Metabase : fonctions et autocomplétion](2-intermediaire/02%20-%20%C3%89diteur%20de%20colonne%20calcul%C3%A9e%20Metabase%20-%20fonctions%20et%20autocompl%C3%A9tion.mp4) | 1:03 | L'éditeur d'expressions et ses fonctions | L'éditeur lui-même (fonctions, autocomplétion), une fois la syntaxe comprise. |
| 03 | [Fonction if dans Metabase : conditions, case et le raccourci](2-intermediaire/03%20-%20Fonction%20if%20dans%20Metabase%20-%20conditions,%20case%20et%20le%20raccourci.mp4) | 2:36 | (refonte de « Expressions conditionnelles avec if ») | Les conditions : if, raccourci de case, plusieurs conditions dans une seule formule. |
| 04 | [Réutiliser ses agrégations dans Metabase : meilleur mois par année](2-intermediaire/04%20-%20R%C3%A9utiliser%20ses%20agr%C3%A9gations%20dans%20Metabase%20-%20meilleur%20mois%20par%20ann%C3%A9e.mp4) | 1:39 | Référencer des agrégations déjà définies | Combine Résumer et une condition (if) sur un résultat agrégé. |
| 05 | [Jointures Metabase : relier plusieurs tables et choisir le bon type](2-intermediaire/05%20-%20Jointures%20Metabase%20-%20relier%20plusieurs%20tables%20et%20choisir%20le%20bon%20type.mp4) | 5:35 | De RECHERCHEX aux jointures | Après les calculs sur une seule table (01-04), on apprend à réunir plusieurs tables : la notion de base pour croiser ventes, clients et produits, que les modèles (vidéo suivante) industrialisent. |
| 06 | [Modèles Metabase : une source unique de vérité pour vos questions](2-intermediaire/06%20-%20Mod%C3%A8les%20Metabase%20-%20une%20source%20unique%20de%20v%C3%A9rit%C3%A9%20pour%20vos%20questions.mp4) | 10:38 | (refonte de « Utiliser les modèles dans Metabase ») | Réunit jointures, calculs et logique métier en une source unique de vérité ; vient après les jointures, dont il se sert. |
| 07 | [Métadonnées d'un modèle Metabase : noms, descriptions et types](2-intermediaire/07%20-%20M%C3%A9tadonn%C3%A9es%20d'un%20mod%C3%A8le%20Metabase%20-%20noms,%20descriptions%20et%20types.mp4) | 2:21 | (nouvelle vidéo) | Approfondit les métadonnées des modèles, juste après la vidéo qui crée les modèles et avant les métriques. |
| 08 | [Métriques Metabase : créer, réutiliser et ventiler un calcul officiel](2-intermediaire/08%20-%20M%C3%A9triques%20Metabase%20-%20cr%C3%A9er,%20r%C3%A9utiliser%20et%20ventiler%20un%20calcul%20officiel.mp4) | 4:59 | Les métriques dans Metabase | Après les modèles (une source de données officielle), la métrique est le second pilier de la couche sémantique : un calcul officiel, défini une fois, que chacun ventile dans ses questions au lieu de le refaire. |
| 09 | [Infobulles personnalisées dans Metabase : ajouter du contexte](2-intermediaire/09%20-%20Infobulles%20personnalis%C3%A9es%20dans%20Metabase%20-%20ajouter%20du%20contexte.mp4) | 3:19 | Plus de contexte dans les infobulles | Ouvre le bloc des réglages de graphiques : du contexte dans les infobulles, sans nouvelle question. |
| 10 | [Mettre en valeur une seule barre dans un graphique Metabase](2-intermediaire/10%20-%20Mettre%20en%20valeur%20une%20seule%20barre%20dans%20un%20graphique%20Metabase.mp4) | 3:39 | Faire ressortir une seule barre | Astuce de visualisation qui repose sur CountIf (expressions). |
| 11 | [Graphique d'une année sur l'autre dans Metabase avec Offset](2-intermediaire/11%20-%20Graphique%20d'une%20ann%C3%A9e%20sur%20l'autre%20dans%20Metabase%20avec%20Offset.mp4) | 4:36 | Graphiques d'une année sur l'autre | Comparer deux périodes : expression Offset et filtre après Résumer. |
| 12 | [Cartes géographiques Metabase : épingles, régions, carte de chaleur](2-intermediaire/12%20-%20Cartes%20g%C3%A9ographiques%20Metabase%20-%20%C3%A9pingles,%20r%C3%A9gions,%20carte%20de%20chaleur.mp4) | 3:11 | Visualiser des données sur une carte | Visualisations : trois cartes, dont une carte de chaleur par classes. |
| 13 | [Diagramme de Sankey dans Metabase : visualiser un parcours](2-intermediaire/13%20-%20Diagramme%20de%20Sankey%20dans%20Metabase%20-%20visualiser%20un%20parcours.mp4) | 3:59 | Les diagrammes de Sankey | Type de graphique spécialisé (annoncé dans « Choisir le bon graphique »). |
| 14 | [Carte arborescente dans Metabase : la part de chaque élément d'un tout](2-intermediaire/14%20-%20Carte%20arborescente%20dans%20Metabase%20-%20la%20part%20de%20chaque%20%C3%A9l%C3%A9ment%20d'un%20tout.mp4) | 3:21 | (nouvelle vidéo) | Type de graphique spécialisé de la famille « composition » (annoncée dans « Choisir le bon graphique ») : quand le camembert déborde et que les barres n'en finissent plus. Après le Sankey, autre graphique spécialisé ; ne demande que Résumer (une somme, deux regroupements) et la lecture des familles de graphiques. |
| 15 | [Boîte à moustaches dans Metabase : voir la distribution des données](2-intermediaire/15%20-%20Bo%C3%AEte%20%C3%A0%20moustaches%20dans%20Metabase%20-%20voir%20la%20distribution%20des%20donn%C3%A9es.mp4) | 1:18 | Les boîtes à moustaches | Type de graphique spécialisé : distribution. |
| 16 | [Graphique complexe dans Metabase : au-delà du graphique combiné](2-intermediaire/16%20-%20Graphique%20complexe%20dans%20Metabase%20-%20au-del%C3%A0%20du%20graphique%20combin%C3%A9.mp4) | 4:33 | (nouvelle vidéo) | Après les visualisations spécialisées : réunir sur un tableau de bord deux questions (répartition empilée + total en courbe), ou le faire dans une seule question, avant de rendre les tableaux de bord interactifs. |
| 17 | [Filtrage croisé et filtres liés dans un tableau de bord Metabase](2-intermediaire/17%20-%20Filtrage%20crois%C3%A9%20et%20filtres%20li%C3%A9s%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) | 4:31 | (nouvelle vidéo) | Côté construction d'un tableau de bord : deux réglages d'interactivité posés une fois en mode édition (filtrage croisé, filtres liés) et le bouton « Appliquer » ; la n° 18 utilise le même panneau « Comportement au clic » pour naviguer entre tableaux de bord. L'exploration au clic, côté lecture, est déjà dans la playlist Débutant. |
| 18 | [Naviguer entre tableaux de bord Metabase : de la liste à la fiche](2-intermediaire/18%20-%20Naviguer%20entre%20tableaux%20de%20bord%20Metabase%20-%20de%20la%20liste%20%C3%A0%20la%20fiche.mp4) | 3:03 | (nouvelle vidéo) | Tableaux de bord avancés, côté construction : relier une liste à une fiche détaillée (destination personnalisée, onglet, valeurs transmises) et revenir (carte de lien), après avoir appris à explorer et filtrer. |
| 19 | [Événements Metabase : expliquer un pic ou un creux sur vos graphiques](2-intermediaire/19%20-%20%C3%89v%C3%A9nements%20Metabase%20-%20expliquer%20un%20pic%20ou%20un%20creux%20sur%20vos%20graphiques.mp4) | 4:31 | (refonte de « Les événements sur un tableau de bord ») | Du contexte sur les graphiques (événements, chronologies) pour expliquer un pic ou un creux ; la vidéo suivante, le mode Recherche, part de l'événement posé ici. |
| 20 | [Mode Recherche de Metabase : l'IA explique une hausse, et on partage](2-intermediaire/20%20-%20Mode%20Recherche%20de%20Metabase%20-%20l'IA%20explique%20une%20hausse,%20et%20on%20partage.mp4) | 4:02 | (refonte de « Le mode Recherche de l'IA ») | Suit Événements : l'IA explore les métriques (n° 08) et superpose les événements (n° 19) pour expliquer le bond de janvier que la vidéo Événements vient d'annoter ; puis on partage le résultat. Déplacée de Débutant 26 le 14 décembre 2026 (en Débutant, elle s'appuyait sur des notions vues plus tard). |
| 21 | [Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase](2-intermediaire/21%20-%20Graphiques%20trompeurs%20-%206%20pi%C3%A8ges%20%C3%A0%20%C3%A9viter%20et%20les%20corriger%20dans%20Metabase.mp4) | 9:18 | (refonte de « Comment les graphiques nous trompent ») | Clôt la playlist : esprit critique sur tout ce qui a été construit (doubles axes, axes tronqués, moyennes, paradoxe de Simpson), puis les réglages d'axes dans l'interface. |

## Avancé

**Description de la playlist** : Pour le SQL et l'équipe data : comment Metabase parle à votre base (modèles et transformations compris), l'éditeur SQL, les briques du SQL (WHERE, GROUP BY, JOIN, CASE WHEN), l'ordre des clauses et les CTE, les filtres de champ et le regroupement temporel, les paramètres simples, les filtres de tableau de bord et les extraits, Metabot pour écrire et corriger le SQL, puis les transformations.

10 vidéos, 50:19.

| N° | Titre YouTube | Durée | Ancien nom de fichier | Pourquoi ici |
| --- | --- | --- | --- | --- |
| 01 | [Metabase et votre base : SQL, cache, modèles et transformations](3-avance/01%20-%20Metabase%20et%20votre%20base%20-%20SQL,%20cache,%20mod%C3%A8les%20et%20transformations.mp4) | 7:06 | Comment Metabase travaille avec votre base de données | Fondations : SQL boîte noire, synchro, cache, et la différence entre modèle (vue dans Metabase) et transformation (vraie table dans la base). |
| 02 | [Éditeur SQL de Metabase : écrire et visualiser sa première requête](3-avance/02%20-%20%C3%89diteur%20SQL%20de%20Metabase%20-%20%C3%A9crire%20et%20visualiser%20sa%20premi%C3%A8re%20requ%C3%AAte.mp4) | 1:18 | L'éditeur SQL de Metabase | Point de départ du bloc SQL ; renvoie à « Paramètres et filtres SQL ». |
| 03 | [Les briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN](3-avance/03%20-%20Les%20briques%20du%20SQL%20dans%20Metabase%20-%20WHERE,%20GROUP%20BY,%20JOIN,%20CASE%20WHEN.mp4) | 3:36 | (nouvelle vidéo) | Le public de l'Avancé écrit déjà un peu de SQL ou sort de l'Intermédiaire (éditeur graphique, jointures) : avant l'ordre d'exécution et les CTE, il lui faut les briques de base, rapprochées des blocs de l'éditeur graphique qu'il connaît. |
| 04 | [Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage](3-avance/04%20-%20Requ%C3%AAtes%20SQL%20dans%20Metabase%20-%20ordre%20des%20clauses,%20CTE,%20d%C3%A9coupage.mp4) | 6:14 | — (création) | Après la première requête : comprendre l'ordre d'exécution, les CTE et la méthode pour découper une requête, avant les variables. |
| 05 | [Filtres de champ et regroupement temporel en SQL dans Metabase](3-avance/05%20-%20Filtres%20de%20champ%20et%20regroupement%20temporel%20en%20SQL%20dans%20Metabase.mp4) | 8:19 | Filtres de champ - des filtres malins pour le SQL | Premier contact avec les variables SQL : les deux types reliés à une vraie colonne (filtre de champ, regroupement temporel). Les paramètres simples (sans colonne) suivent en n° 06, le branchement sur un filtre de tableau de bord en n° 07. |
| 06 | [Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN](3-avance/06%20-%20Param%C3%A8tres%20SQL%20simples%20dans%20Metabase%20-%20listes,%20filtres%20facultatifs,%20IN.mp4) | 7:49 | Paramètres et filtres SQL | Variables simples : substitution, valeur obligatoire, doubles crochets. |
| 07 | [Relier un filtre de tableau de bord à une question SQL Metabase](3-avance/07%20-%20Relier%20un%20filtre%20de%20tableau%20de%20bord%20%C3%A0%20une%20question%20SQL%20Metabase.mp4) | 5:11 | Filtres de tableau de bord pour les questions SQL | Après les deux vidéos qui posent la syntaxe des variables SQL (05, 06) : celle-ci montre le branchement côté tableau de bord, dont le regroupement temporel, avant les extraits SQL (08) qui réutilisent les mêmes paramètres. |
| 08 | [Extraits SQL Metabase : écrire une fois, réutiliser partout](3-avance/08%20-%20Extraits%20SQL%20Metabase%20-%20%C3%A9crire%20une%20fois,%20r%C3%A9utiliser%20partout.mp4) | 2:42 | Paramètres dans les extraits SQL | Une fois les paramètres et filtres connus, l'extrait apprend à ne plus recopier le même SQL : il se corrige à un seul endroit, et peut porter lui-même des paramètres (filtre réutilisable). |
| 09 | [Metabot et SQL dans Metabase : générer, corriger, expliquer](3-avance/09%20-%20Metabot%20et%20SQL%20dans%20Metabase%20-%20g%C3%A9n%C3%A9rer,%20corriger,%20expliquer.mp4) | 3:34 | Metabot, votre assistant IA pour vos données + Générer du SQL avec l'IA | Après tout le bloc SQL : Metabot génère, modifie, explique et corrige les requêtes (fusion des anciennes « Metabot » et « Générer du SQL avec l'IA »). |
| 10 | [Transformations Metabase : créer, enchaîner, planifier, accélérer](3-avance/10%20-%20Transformations%20Metabase%20-%20cr%C3%A9er,%20encha%C3%AEner,%20planifier,%20acc%C3%A9l%C3%A9rer.mp4) | 4:29 | Les transformations + Index et fenêtre de lookback des transformations | Écrire de vraies tables dans la base, les enchaîner, les planifier et les accélérer (fusion des deux anciennes vidéos) ; clôt la playlist. |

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

Selon les menus, Metabase appelle aussi l'éditeur graphique « constructeur de requêtes » ou « éditeur de notebook ».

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

La base d'exemple de Metabase contient des commandes datées jusqu'en 2029.

Dans cette vidéo :
• « Résumer par » et « Regrouper par » : les deux moitiés d'un résumé
• Compter des commandes, puis additionner un chiffre d'affaires
• Suivre une évolution par mois, puis par année, et zoomer sur une période
• Calculer une somme cumulée
• Laisser Metabase choisir le graphique : courbe, barres ou carte

À voir avant : « Filtrer des données dans Metabase : texte, nombres, dates, booléens » (Débutant, n° 04)
Vidéo suivante conseillée : « Types de colonnes dans Metabase : type de données et type sémantique » (Débutant, n° 06)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/summarize

#Metabase #AnalyseDeDonnées #DataViz
```

### Débutant 06 - Types de colonnes dans Metabase : type de données et type sémantique

```text
Dans Metabase, chaque colonne a un type : c'est lui qui décide des filtres proposés, des calculs possibles, du graphique et de l'affichage des valeurs. Voici les deux types d'une colonne, ce qu'ils changent, et comment les régler.

Dans cette vidéo :
• Le type de données (texte, nombre, date, booléen) et son icône
• Des filtres adaptés : Entre, raccourcis de dates, Contient, Vrai / Faux
• Les calculs et regroupements possibles : Somme de, par mois, courbe automatique
• Le type sémantique : montant, e-mail, clé étrangère, État
• Ce qu'il change : affichage, liens vers une autre table, cartes
• Régler un type sémantique dans « Métadonnées des tables » (administrateurs)

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Importer un fichier Excel ou CSV dans Metabase : préparer ses données » (Débutant, n° 07)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/semantic-types

#Metabase #AnalyseDeDonnées #NoCode
```

### Débutant 07 - Importer un fichier Excel ou CSV dans Metabase : préparer ses données

```text
Votre fichier Excel ou CSV s'importe, mais les dates restent du texte et les sommes sont fausses ? Six règles testées pour préparer le fichier, puis l'importer et le compléter dans Metabase.

Dans cette vidéo :
• Comment Metabase devine le type de chaque colonne : texte, nombre, date, vrai-faux
• Un export tel quel : ligne de titre, « Unnamed Column », tout en texte
• Les règles : une ligne d'en-tête, pas de total, dates en aaaa-mm-jj, montants sans symbole ni espace, le bon séparateur décimal, pourcentages en décimal, cellules vides plutôt que N/A
• Dans le tableur : formats de cellule (Ctrl + 1), Rechercher & remplacer, enregistrer en CSV UTF-8 (ici LibreOffice Calc, équivalents Excel à l'écran)
• Importer le fichier corrigé, vérifier dates et montants, faire la somme par mois
• Ajouter les lignes du mois suivant à un modèle, et lire un refus d'import
• Les codes postaux, VRAI/FAUX et les fichiers .xlsx

Prérequis : les imports de fichiers activés sur votre Metabase et le droit d'ajouter du contenu à la collection.

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 08)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/exploration-and-organization/uploads

#Metabase #CSV #Excel #ImportDeDonnées
```

### Débutant 08 - Choisir le bon graphique dans Metabase : 4 familles de visualisation

```text
Barres, courbe, camembert, entonnoir ou nuage de points ? Choisissez le bon graphique selon ce que vous voulez montrer.

Dans cette vidéo :
• Les quatre familles : comparaison, composition, analyse par étapes, relation
• Comparer : barres, barres horizontales, courbes, barres groupées
• Composition : quand le camembert convient, et quand préférer les barres empilées
• Analyse par étapes : entonnoir et diagramme de Sankey
• Relation : le nuage de points, ses tendances et ses valeurs aberrantes

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 09)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/visualizing-results

#Metabase #DataViz #Graphiques #AnalyseDeDonnées
```

### Débutant 09 - Graphique en barres dans Metabase : créer, trier, régler, empiler

```text
Créez un graphique en barres dans Metabase, puis rendez-le lisible : tri, couleurs, valeurs, libellés d'axe et barres empilées.

Dans cette vidéo :
• Compter les produits par catégorie et trier les barres
• Changer la couleur, afficher les valeurs, repérer l'option ligne d'objectif
• Renommer l'axe Y
• Barres empilées : deux regroupements, catégorie et trimestre
• Réordonner les séries et inverser le regroupement de l'axe X

À voir avant : « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 08)
Vidéo suivante conseillée : « Graphique en anneau dans Metabase en moins de 45 secondes » (Débutant, n° 10)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts

#Metabase #DataViz #Graphiques
```

### Débutant 10 - Graphique en anneau dans Metabase en moins de 45 secondes

```text
Un graphique en anneau propre en moins de 45 secondes dans Metabase : ventes par région, en euros, avec libellés.

Dans cette vidéo :
• Résumer une somme des ventes par région
• Passer en « Camembert »
• Formater en euros sans décimale
• Afficher les libellés

À voir avant : « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 09)
Vidéo suivante conseillée : « Camembert lisible dans Metabase : pourcentages, secteurs et couleurs » (Débutant, n° 11)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/pie-or-donut-chart

#Metabase #DataViz #Graphiques
```

### Débutant 11 - Camembert lisible dans Metabase : pourcentages, secteurs et couleurs

```text
Rendez vos camemberts lisibles dans Metabase : pourcentages affichés, petits secteurs regroupés et couleurs bien distinctes.

Dans cette vidéo :
• Créer un camembert des commandes par plat
• Afficher les pourcentages sur le graphique et dans la légende
• Regrouper les petits secteurs dans « Autre » avec un pourcentage minimal
• Choisir des couleurs bien distinctes

À voir avant : « Graphique en anneau dans Metabase en moins de 45 secondes » (Débutant, n° 10)
Vidéo suivante conseillée : « Personnaliser un graphique Metabase : formats, séries, axes, couleurs » (Débutant, n° 12)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/pie-or-donut-chart

#Metabase #DataViz #Graphiques
```

### Débutant 12 - Personnaliser un graphique Metabase : formats, séries, axes, couleurs

```text
Où sont les réglages d'un graphique Metabase, et lesquels changent selon le type : format des nombres, séries, couleurs, axes, repères et mise en forme conditionnelle, sur une revue mensuelle des ventes.

Dans cette vidéo :
• La roue dentée et ses onglets : Données, Affichage, Axes (barres), Colonnes et Mise en forme conditionnelle (tableau)
• Format des nombres : devise en euros, décimales, séparateurs, pourcentage pour un taux
• Ajouter une série, la renommer, la passer en courbe sur un second axe, changer sa couleur, empiler à 100 %
• Ligne d'objectif, courbe de tendance, valeurs sur les points, libellés et échelle des axes
• Tableau : masquer et renommer une colonne, mini diagramme en barres, règles de couleur (couleur unique, plage de couleurs)
• Camembert et carte Nombre : leurs propres onglets, couleurs conditionnelles

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05) ; « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 08)
Vidéo suivante conseillée : « Tableaux et graphiques lisibles dans Metabase : 2 réglages d'affichage » (Débutant, n° 13)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/visualizing-results ; https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts ; https://www.metabase.com/docs/latest/questions/visualizations/table

#Metabase #DataViz #Graphiques #AnalyseDeDonnées
```

### Débutant 13 - Tableaux et graphiques lisibles dans Metabase : 2 réglages d'affichage

```text
Un tableau trop large pour l'écran, un graphique où les séries s'entassent ? Deux réglages d'affichage de Metabase les rendent lisibles en quelques clics.

Dans cette vidéo :
• Figer des colonnes et des lignes d'un tableau très large : elles restent visibles pendant le défilement
• « Empiler les séries » : un panneau et un axe Y par série (à ne pas confondre avec des barres empilées)
• Afficher une série en barres, une autre en aires

À voir avant : « Personnaliser un graphique Metabase : formats, séries, axes, couleurs » (Débutant, n° 12)
Vidéo suivante conseillée : « Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux » (Débutant, n° 14)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/table ; https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts

#Metabase #DataViz #Graphiques
```

### Débutant 14 - Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux

```text
Rendez un long tableau lisible avec un tableau croisé dynamique Metabase : lignes, colonnes, sous-totaux et totaux en un clic.

Dans cette vidéo :
• Résumer un chiffre d'affaires par année, catégorie et État
• Passer en « Tableau croisé dynamique »
• Lire les totaux des lignes et des colonnes
• Replier ou déplier le détail, masquer des totaux
• Choisir ce qui va en lignes et en colonnes

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression » (Débutant, n° 15)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/pivot-table

#Metabase #TableauCroiséDynamique #DataViz #Excel
```

### Débutant 15 - Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression

```text
Mettez vos chiffres clés en tête de tableau de bord avec les cartes Nombre, Tendance, Jauge et Progression de Metabase.

Dans cette vidéo :
• Carte « Nombre » : décimales et suffixe €
• Carte « Tendance » : dernier mois, évolution et comparaison à un objectif
• Afficher un nombre compact (20,6k)
• Carte « Jauge » : définir des plages de couleurs
• Carte « Progression » : avancement vers un objectif

À voir avant : « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 09)
Vidéo suivante conseillée : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 16)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/numbers ; https://www.metabase.com/docs/latest/questions/visualizations/trend ; https://www.metabase.com/docs/latest/questions/visualizations/gauge ; https://www.metabase.com/docs/latest/questions/visualizations/progress-bar

#Metabase #KPI #TableauDeBord #DataViz
```

### Débutant 16 - Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF

```text
Créez un tableau de bord Metabase de A à Z : ajouter des questions, mettre en page, titrer, commenter, organiser en onglets et exporter en PDF.

Dans cette vidéo :
• Visiter un tableau de bord d'exemple : cartes, onglets, filtres, liens
• Ajouter des questions, déplacer et redimensionner les cartes
• Titres et texte en Markdown
• Gagner du temps avec les sections prêtes à l'emploi
• Options d'une carte : changer d'onglet, de couleur, de question, dupliquer
• Exporter un onglet en PDF, dupliquer ou déplacer le tableau de bord

À voir avant : « Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression » (Débutant, n° 15)
Vidéo suivante conseillée : « Enregistrer une question dans un tableau de bord Metabase » (Débutant, n° 17)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/introduction
Mettre en forme le texte avec Markdown (en anglais) : https://www.metabase.com/learn/metabase-basics/querying-and-dashboards/dashboards/markdown

#Metabase #TableauDeBord #DataViz #BusinessIntelligence
```

### Débutant 17 - Enregistrer une question dans un tableau de bord Metabase

```text
Vos collections Metabase débordent de questions qui ne servent qu'à un seul tableau de bord ? Enregistrez-les directement dans ce tableau de bord.

Dans cette vidéo :
• Le problème : des collections encombrées de questions utilisées une seule fois
• Enregistrer une question dans un tableau de bord : « Où souhaitez-vous enregistrer ceci ? »
• La carte est placée d'office, la collection reste propre
• Ranger une collection déjà encombrée : « Déplacer les questions dans leurs tableaux de bord »

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 16)
Vidéo suivante conseillée : « Visualiser autrement dans Metabase : une question, plusieurs vues » (Débutant, n° 18)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/introduction

#Metabase #TableauDeBord #Organisation
```

### Débutant 18 - Visualiser autrement dans Metabase : une question, plusieurs vues

```text
Barres, aires, courbe ou camembert ? Dans un tableau de bord Metabase, « Visualiser autrement » change l'affichage d'une carte sans toucher à sa question, et sans en créer une nouvelle.

Dans cette vidéo :
• Pourquoi : une même question, plusieurs publics (la tendance par mois pour l'un, la part de chaque catégorie pour l'autre)
• Ce qui change : l'affichage d'une seule carte ; la question et ses autres tableaux de bord restent intacts, sans copie à maintenir
• Ouvrir « Visualiser autrement » : mode édition du tableau de bord, barre d'outils de la carte
• Changer le type de graphique : barres, aires, courbe
• Retirer une dimension (la date) pour une autre vue : la part de chaque catégorie en camembert
• Renommer la carte et sauvegarder
• Ce qui est enregistré : la carte du tableau de bord ; la question d'origine reste inchangée

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 16)
Vidéo suivante conseillée : « Filtres de tableau de bord Metabase : les 7 types, créer et relier » (Débutant, n° 19)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/introduction ; https://www.metabase.com/docs/latest/dashboards/multiple-series

#Metabase #TableauDeBord #DataViz
```

### Débutant 19 - Filtres de tableau de bord Metabase : les 7 types, créer et relier

```text
Ajoutez des filtres à vos tableaux de bord Metabase, reliez-les aux cartes et choisissez le bon type : les 7 types de filtres, chacun montré en action, puis récapitulés.

Dans cette vidéo :
• Voir des filtres à l'œuvre, sur tous les onglets
• Ajouter un filtre et le relier aux cartes (connexion automatique), déconnecter une carte qui doit l'ignorer
• Sélecteur de date : une période, avec l'apparence « Trimestre et année »
• Regroupement temporel : tout le tableau de bord au jour, à la semaine, au mois, au trimestre ou à l'année, sans dupliquer les questions
• Emplacement : un pays, un État ou une ville (ici, le Texas)
• Texte ou catégorie : une catégorie de produit, ou un titre qui « contient » un mot
• Nombre : un seuil sur le total, « Supérieur ou égal à » 100 dollars
• Booléen : vrai ou faux, sur la seule carte qui a une colonne vrai / faux (abonnements actifs)
• ID : retrouver un client par son identifiant
• Filtre obligatoire avec valeur par défaut
• Récapitulatif : chaque type, ce qu'il filtre, un exemple

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 16)
Vidéo suivante conseillée : « Filtres Metabase à 3 niveaux : tableau de bord, section, question » (Débutant, n° 20)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/filters

#Metabase #TableauDeBord #Filtres
```

### Débutant 20 - Filtres Metabase à 3 niveaux : tableau de bord, section, question

```text
Filtrez tout un tableau de bord Metabase, une seule section ou une seule question : les trois niveaux de filtre, et quand utiliser chacun.

Dans cette vidéo :
• Le filtre de tableau de bord : un critère commun à toute la page
• Le filtre de section : posé sur un titre, il ne filtre que les questions de sa partie
• Relier un filtre de section aux bonnes questions, et laisser les autres de côté
• Le filtre de question : comparer la même question sur deux catégories, côte à côte
• Choisir le bon niveau : commencer en haut, descendre seulement si c'est utile

À voir avant : « Filtres de tableau de bord Metabase : les 7 types, créer et relier » (Débutant, n° 19)
Vidéo suivante conseillée : « Exporter les données d'un tableau de bord Metabase vers Excel ou CSV » (Débutant, n° 21)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/filters

#Metabase #TableauDeBord #Filtres
```

### Débutant 21 - Exporter les données d'un tableau de bord Metabase vers Excel ou CSV

```text
« Et dans Excel ? » Téléchargez les données d'une carte de tableau de bord Metabase en CSV, Excel, JSON ou PNG.

Dans cette vidéo :
• « Télécharger les résultats » depuis le menu d'une carte
• Choisir CSV, Excel, JSON ou PNG
• Conserver ou non les données formatées
• Tableau croisé : garder les données pivotées

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 16) ; « Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux » (Débutant, n° 14)
Vidéo suivante conseillée : « Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail » (Débutant, n° 22)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/exporting-results

#Metabase #Excel #TableauDeBord #ExportDeDonnées
```

### Débutant 22 - Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail

```text
Recevez un tableau de bord Metabase par e-mail à intervalle régulier, avec le PDF du tableau de bord en pièce jointe.

Dans cette vidéo :
• S'abonner à un tableau de bord par e-mail
• Ajouter des destinataires et choisir la fréquence
• Joindre un PDF du tableau de bord
• Tester l'envoi et lire l'e-mail reçu

À voir avant : « Exporter les données d'un tableau de bord Metabase vers Excel ou CSV » (Débutant, n° 21)
Vidéo suivante conseillée : « Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint » (Débutant, n° 23)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/subscriptions

#Metabase #TableauDeBord #Reporting
```

### Débutant 23 - Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint

```text
Suivez un chiffre sans ouvrir Metabase : une alerte par e-mail vous prévient dès qu'une question passe son objectif.

Dans cette vidéo :
• Partir d'une question avec une ligne d'objectif
• Choisir le déclencheur : résultats, objectif dépassé ou non atteint
• Régler la fréquence de vérification et les destinataires
• Tester l'envoi et lire l'e-mail reçu
• Modifier, supprimer une alerte ou s'en désabonner

La question part d'une ligne d'objectif déjà réglée, dans les réglages du graphique, onglet « Affichage » : voir « Personnaliser un graphique Metabase : formats, séries, axes, couleurs » (Débutant, n° 12), à 4:04.

À voir avant : « Personnaliser un graphique Metabase : formats, séries, axes, couleurs » (Débutant, n° 12) ; « Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail » (Débutant, n° 22)
Vidéo suivante conseillée : « Collections et droits Metabase : ranger et partager son travail » (Débutant, n° 24)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/alerts

#Metabase #Alertes #Reporting
```

### Débutant 24 - Collections et droits Metabase : ranger et partager son travail

```text
Où ranger vos questions et tableaux de bord dans Metabase, et qui les verra ? Le point de vue d'une utilisatrice non administratrice, en 3 minutes : la collection décide des droits, pas la question.

Votre collection personnelle n'est visible que par vous… et par les administrateurs.

Dans cette vidéo :
• La règle : tout est rangé dans une collection, et la collection décide qui voit quoi
• Les trois accès d'un groupe à une collection : Gérer, Voir, Aucun accès (montrés à l'écran)
• Où ranger : votre collection personnelle, celle de votre équipe ou une collection commune
• Le piège le plus fréquent : « Remplacer la question d'origine », coché d'office à l'enregistrement
• Partager une question : la déplacer dans le tableau de bord de l'équipe
• Lien copié et abonnement par e-mail : qui voit quoi

À voir avant : « Enregistrer une question dans un tableau de bord Metabase » (Débutant, n° 17) ; « Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail » (Débutant, n° 22)
Vidéo suivante conseillée : « Documents Metabase : créer, enrichir et partager un rapport » (Débutant, n° 25)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/permissions/collections

#Metabase #BusinessIntelligence #Collections #Droits
```

### Débutant 25 - Documents Metabase : créer, enrichir et partager un rapport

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
Vidéo suivante conseillée : « Metabot dans Metabase : l'assistant IA qui prend le relais » (Débutant, n° 26)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/documents/introduction

#Metabase #Reporting #DataStorytelling
```

### Débutant 26 - Metabot dans Metabase : l'assistant IA qui prend le relais

```text
Vous bloquez sur une tâche dans Metabase ? Metabot, l'assistant IA intégré, prend le relais : vous décrivez ce que vous voulez avec vos mots, il le fait, là où vous êtes.

Dans cette vidéo :
• Ouvrir Metabot (Ctrl+E) depuis l'accueil
• Découvrir les données disponibles et par où commencer
• « Comment je fais pour… ? » : Metabot crée le graphique, puis l'Éditeur montre ses étapes
• Dans l'éditeur graphique : un regroupement auquel on n'aurait pas pensé, puis un filtre
• Une colonne personnalisée avec une condition sur des dates, et sa formule
• Changer de graphique en le demandant
• Le bon réflexe : vérifier les résultats

À voir avant : « Poser une question dans Metabase avec l'éditeur graphique » (Débutant, n° 03) ; « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Trouver ses données dans Metabase : recherche, palette et collections » (Débutant, n° 27)
Pour le SQL : « Metabot et SQL dans Metabase : générer, corriger, expliquer » (Avancé, n° 09)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/ai/metabot

#Metabase #IA #Metabot #AnalyseDeDonnées
```

### Débutant 27 - Trouver ses données dans Metabase : recherche, palette et collections

```text
Vous savez déjà poser une question et créer un tableau de bord ? Voici comment retrouver vite vos tables, questions et tableaux de bord dans Metabase.

Dans cette vidéo :
• La palette de commandes (Ctrl+K ou Cmd+K) : éléments récents, actions, recherche partout
• Filtrer les résultats de recherche par type de contenu, créateur ou date
• Parcourir « Bases de données » et « Modèles » dans la barre latérale
• La fiche d'une table : description, champs, questions qui l'utilisent
• Ranger son travail dans les collections : épingler une question, l'ajouter aux favoris

À voir avant : « Concepts clés de Metabase : questions, tableaux de bord et collections » (Débutant, n° 02)
Vidéo suivante conseillée : « Raccourcis clavier Metabase : aller plus vite partout » (Débutant, n° 28)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/find-data

#Metabase #AnalyseDeDonnées #BusinessIntelligence
```

### Débutant 28 - Raccourcis clavier Metabase : aller plus vite partout

```text
Allez plus vite dans Metabase avec les raccourcis clavier : onglets, barre latérale, création de tableaux de bord et de modèles.

Dans cette vidéo :
• Changer d'onglet d'un tableau de bord au clavier
• Afficher ou masquer la barre latérale
• Créer un tableau de bord ou un modèle en deux touches
• Afficher la liste de tous les raccourcis avec « ? »

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 16)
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
Complément express de « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01) : compléter fonctions et colonnes avec la touche Tab et convertir des valeurs avec les fonctions de conversion (date, entier, texte), puis formater ses formules et parcourir le navigateur de fonctions de l'éditeur de colonne calculée (bouton « Colonne personnalisée »).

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

Elle reprend l'idée du classement des commandes en grandes, moyennes et petites de « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01), pour montrer if et le raccourci des conditions à la suite.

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
Vidéo suivante conseillée : « Jointures Metabase : relier plusieurs tables et choisir le bon type » (Intermédiaire, n° 05)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/summarizing-and-grouping

#Metabase #AnalyseDeDonnées #Formules
```

### Intermédiaire 05 - Jointures Metabase : relier plusieurs tables et choisir le bon type

```text
Pourquoi a-t-on si souvent besoin d'une jointure ? Parce que les données d'une entreprise sont réparties entre plusieurs outils, chacun avec sa table. Comprenez comment une jointure les relie grâce à une clé commune, faites-la dans Metabase pour obtenir un chiffre qu'aucune table ne donnait seule, puis choisissez le bon type de jointure.

Dans cette vidéo :
• Pourquoi joindre : ventes, clients, produits… chaque outil a sa propre table
• Le principe : une clé commune, les lignes mises en correspondance, les colonnes de l'autre table ramenées à côté
• Une bonne clé : présente des deux côtés, des valeurs qui se correspondent, idéalement un identifiant unique
• Dans Metabase : « Joindre des données » entre Commandes et Produits, sur « ID produit »
• Le chiffre d'affaires par catégorie de produit : impossible avec une seule des deux tables
• Les types de jointure : externe gauche, interne, externe droite, externe complète
• Lignes sans correspondance : ce que chaque type garde et ce qui reste vide
• Quelle jointure choisir selon ce que vous voulez garder
• Changer le type de jointure dans l'éditeur et comparer les résultats
• Ne garder que les colonnes utiles : décocher, dans « Choisir des colonnes », celles de la table jointe et du bloc « Données » qui ne servent pas
• Pour aller plus loin : sans identifiant commun, fabriquer la clé avec une expression personnalisée (concat du prénom et du nom)

À voir avant : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 06)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/join

#Metabase #Jointure #AnalyseDeDonnées
```

### Intermédiaire 06 - Modèles Metabase : une source unique de vérité pour vos questions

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

À voir avant : « Jointures Metabase : relier plusieurs tables et choisir le bon type » (Intermédiaire, n° 05) ; « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Métadonnées d'un modèle Metabase : noms, descriptions et types » (Intermédiaire, n° 07)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/models

#Metabase #Modèles #AnalyseDeDonnées #SourceDeVérité
```

### Intermédiaire 07 - Métadonnées d'un modèle Metabase : noms, descriptions et types

```text
Un modèle SQL aux colonnes acct_id, cust_seg_cd, rev_tot ? Metabase en connaît le type de données, pas le sens. Ses métadonnées (nom d'affichage, description, type de colonne) le rendent lisible pour vos collègues et utile pour Metabase.

Elle détaille le cas du modèle SQL, la correspondance des colonnes et les droits, après l'aperçu des métadonnées de « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 06).

Dans cette vidéo :
• Une métadonnée, c'est une donnée sur la donnée : nom, description, type, mise en forme, visibilité
• Pourquoi les renseigner : des colonnes comprises, des montants en dollars, la fiche d'un compte en un clic, des questions qui en héritent
• Indispensable pour un modèle écrit en SQL
• « Modifier les métadonnées » : colonne de la base de données associée, nom d'affichage, description, type de colonne (Clé d'entité, Catégorie, Devise, URL), texte du lien, vues détaillées uniquement
• L'effet : en-têtes clairs, description au survol, vue détaillée, nouvelle question à partir du modèle
• Qui peut les modifier : accès « Gérer » sur la collection et, pour un modèle SQL, « Créer des requêtes » en natif ; les métadonnées des tables restent aux administrateurs

À voir avant : « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 06)
Vidéo suivante conseillée : « Métriques Metabase : créer, réutiliser et ventiler un calcul officiel » (Intermédiaire, n° 08)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/models#add-metadata-to-columns-in-a-model

#Metabase #Métadonnées #Modèles #AnalyseDeDonnées
```

### Intermédiaire 08 - Métriques Metabase : créer, réutiliser et ventiler un calcul officiel

```text
Une métrique, dans Metabase, ce n'est pas juste un calcul : c'est la définition officielle d'un chiffre, partagée par toute l'équipe. Créez-la une fois, puis réutilisez-la et ventilez-la dans tous les sens.

Dans cette vidéo :
• Le problème : trois collègues, trois calculs, trois chiffres d'affaires différents
• Une métrique = des données, une formule, des dimensions
• Créer « Chiffre d'affaires » : formule, filtre facultatif, nom, description, collection
• Créer un taux en expression personnalisée, condition intégrée : Share([Remise] > 0)
• La retrouver dans « Résumer », sous « Métriques »
• La ventiler : par mois, par catégorie, par État, mois × catégorie, deux métriques côte à côte
• Depuis sa page : « Dimensions » et « Explorer »
• Modifier la définition une fois : les questions suivent
• Quatre bonnes pratiques : nommer, décrire, ranger, comparer à un chiffre connu

À voir avant : « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 06) ; « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Infobulles personnalisées dans Metabase : ajouter du contexte » (Intermédiaire, n° 09)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/semantic-layer/metrics
Explorateur de métriques : https://www.metabase.com/docs/latest/questions/metrics-explorer

#Metabase #Métriques #KPI
```

### Intermédiaire 09 - Infobulles personnalisées dans Metabase : ajouter du contexte

```text
Choisissez ce qu'affichent les infobulles de vos graphiques Metabase pour donner du contexte sans surcharger le graphique.

Dans cette vidéo :
• « Colonnes d'infobulle supplémentaires » dans les réglages d'affichage
• Afficher commandes, moyenne, minimum ou maximum au survol
• Un entonnoir suivi dans le temps
• Ajouter du contexte : visiteurs, ordinateur, mobile

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05) ; « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 09)
Vidéo suivante conseillée : « Mettre en valeur une seule barre dans un graphique Metabase » (Intermédiaire, n° 10)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/tooltips

#Metabase #DataViz #Graphiques
```

### Intermédiaire 10 - Mettre en valeur une seule barre dans un graphique Metabase

```text
Attirez l'œil sur une seule barre d'un graphique Metabase : deux séries CountIf empilées, deux couleurs.

Dans cette vidéo :
• Pourquoi toutes les barres ont la même couleur : une série, une couleur
• Créer deux séries avec CountIf : la catégorie à montrer et les autres
• Retirer la série totale et empiler les deux autres
• Choisir une couleur discrète et une couleur forte

À voir avant : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01) ; « Graphique en barres dans Metabase : créer, trier, régler, empiler » (Débutant, n° 09)
Vidéo suivante conseillée : « Graphique d'une année sur l'autre dans Metabase avec Offset » (Intermédiaire, n° 11)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts

#Metabase #DataViz #Graphiques
```

### Intermédiaire 11 - Graphique d'une année sur l'autre dans Metabase avec Offset

```text
Comparez chaque mois au même mois de l'an passé dans Metabase, avec l'expression Offset et quelques réglages du graphique.

Dans cette vidéo :
• Mettre les données en forme : une ligne par mois
• Décaler une agrégation avec Offset (-1, puis -12)
• Filtrer sur l'année en cours après le résumé, pas avant
• Garder une échelle commune et ordonner les séries
• Obtenir des barres « Cette année » / « Il y a 1 an »

À voir avant : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Cartes géographiques Metabase : épingles, régions, carte de chaleur » (Intermédiaire, n° 12)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/expressions/offset

#Metabase #DataViz #AnalyseDeDonnées
```

### Intermédiaire 12 - Cartes géographiques Metabase : épingles, régions, carte de chaleur

```text
Trois façons de cartographier vos données dans Metabase : carte à épingles, carte par région et carte de chaleur.

Dans cette vidéo :
• Carte à épingles à partir de la latitude et de la longitude
• Filtrer en dessinant un rectangle sur la carte
• Carte par région : nombre de clients par État
• Carte de chaleur : regrouper latitude et longitude par classes d'un degré

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Diagramme de Sankey dans Metabase : visualiser un parcours » (Intermédiaire, n° 13)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/map

#Metabase #Cartographie #DataViz
```

### Intermédiaire 13 - Diagramme de Sankey dans Metabase : visualiser un parcours

```text
Suivez un parcours d'étape en étape avec un diagramme de Sankey Metabase : où les visiteurs vont, et où ils décrochent.

Dans cette vidéo :
• Les données nécessaires : source, cible et métrique
• Compter les visites par provenance et par page
• Choisir la visualisation « Sankey » et lire un lien
• Éviter les références circulaires
• Formater la métrique, colorer les liens, aligner les nœuds

À voir avant : « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 08) ; « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Carte arborescente dans Metabase : la part de chaque élément d'un tout » (Intermédiaire, n° 14)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/sankey

#Metabase #Sankey #DataViz
```

### Intermédiaire 14 - Carte arborescente dans Metabase : la part de chaque élément d'un tout

```text
Un camembert à quarante parts, des barres qui n'en finissent plus ? La carte arborescente de Metabase montre la part de chaque élément dans un tout, sur deux niveaux, même avec des dizaines de catégories.

Dans cette vidéo :
• Le bon cas : une composition avec beaucoup de catégories (revenus d'abonnement par formule, puis par pays)
• Construire la question : une somme, puis deux regroupements, dans le bon ordre
• Pourquoi les barres et le camembert (et sa part « Autre ») ne suffisent plus
• Lire la carte : surface, total, parts, infobulle des petits rectangles
• Explorer : zoomer sur un bloc d'un clic, ouvrir le menu d'un élément, revenir
• Les réglages : regroupement et sous-regroupement, couleurs, libellés et valeurs
• Les limites : deux niveaux au plus, valeurs négatives retirées, et quand préférer barres ou camembert

À voir avant : « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 08) ; « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Boîte à moustaches dans Metabase : voir la distribution des données » (Intermédiaire, n° 15)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/treemap

#Metabase #DataViz #Treemap #CarteArborescente
```

### Intermédiaire 15 - Boîte à moustaches dans Metabase : voir la distribution des données

```text
Voyez comment vos données se répartissent avec la boîte à moustaches de Metabase : médiane, quartiles et valeurs aberrantes.

Dans cette vidéo :
• Lire une boîte : médiane, quartiles, moyenne, moustaches
• Les données nécessaires : une métrique et une ou deux dimensions
• Choisir la visualisation « Boîte à moustaches »
• Régler les moustaches, les points et les valeurs affichées

À voir avant : « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 05)
Vidéo suivante conseillée : « Graphique complexe dans Metabase : au-delà du graphique combiné » (Intermédiaire, n° 16)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/box-plot

#Metabase #Statistiques #DataViz
```

### Intermédiaire 16 - Graphique complexe dans Metabase : au-delà du graphique combiné

```text
Un graphique combiné réunit deux indicateurs découpés de la même façon, par exemple le chiffre d'affaires et les commandes par mois : c'est un simple réglage d'affichage. Un graphique complexe va plus loin : des barres empilées qui répartissent un indicateur par catégorie, et par-dessus la courbe d'un autre indicateur, global, sur son propre axe. L'éditeur de requête ne le fait pas directement : voici deux façons de l'obtenir sans SQL.

Dans cette vidéo :
• Graphique combiné ou graphique complexe : la différence, en animation
• Pourquoi ça bloque : le même regroupement pour toutes les métriques, et un total qui ne s'additionne pas
• Sur un tableau de bord : « Visualiser autrement », puis « Ajouter plus de données » pour réunir deux questions
• Régler la série ajoutée : « Type d'affichage » en courbe, pointillés, axe des ordonnées à droite (et pourquoi éviter « Combiné »)
• Renommer les séries, nommer les deux axes, donner un titre
• Les conditions : même regroupement temporel, filtre relié à chaque question
• Dans une seule question : un SumIf par catégorie et Distinct pour le total
• Empiler sans perdre le second axe
• Bonnes pratiques du double axe, et quand le SQL reste utile

À voir avant : « Personnaliser un graphique Metabase : formats, séries, axes, couleurs » (Débutant, n° 12) ; « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 16) ; « Visualiser autrement dans Metabase : une question, plusieurs vues » (Débutant, n° 18) ; « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)
Vidéo suivante conseillée : « Filtrage croisé et filtres liés dans un tableau de bord Metabase » (Intermédiaire, n° 17)
Pour aller plus loin : « Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase » (Intermédiaire, n° 21)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/multiple-series

#Metabase #TableauDeBord #DataViz #SansSQL
```

### Intermédiaire 17 - Filtrage croisé et filtres liés dans un tableau de bord Metabase

```text
Rendez un tableau de bord Metabase vraiment pratique pour ceux qui le consultent : avec le filtrage croisé, un clic sur une barre ou sur un État filtre toute la page ; avec les filtres liés, la liste des villes ne propose que celles de l'État choisi. Deux réglages faits une fois, en mode édition, par celui qui construit le tableau de bord.

Dans cette vidéo :
• Pourquoi c'est utile : un graphique qui sert de sélecteur, des choix toujours cohérents
• Filtrage croisé : « Comportement au clic » → « Mettre à jour un filtre de tableau de bord », un clic sur une barre met à jour le filtre de tout le tableau de bord
• Filtres liés : la liste des villes suit l'État choisi (onglet « Filtres liés » du filtre)
• Bonus : désactiver « Appliquer automatiquement les filtres » et tout lancer d'un coup avec « Appliquer »

À voir avant : « Filtres de tableau de bord Metabase : les 7 types, créer et relier » (Débutant, n° 19) ; « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 16)
Vidéo suivante conseillée : « Naviguer entre tableaux de bord Metabase : de la liste à la fiche » (Intermédiaire, n° 18)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/interactive ; https://www.metabase.com/docs/latest/dashboards/linked-filters

#Metabase #TableauDeBord #Filtres #DataViz
```

### Intermédiaire 18 - Naviguer entre tableaux de bord Metabase : de la liste à la fiche

```text
Construisez un parcours entre vos tableaux de bord Metabase : d'un clic sur un produit, ouvrez sa fiche détaillée sur le bon onglet, déjà filtrée, puis revenez à la vue d'ensemble avec une carte de lien.

Dans cette vidéo :
• Destination personnalisée : un clic sur une ligne ouvre un autre tableau de bord (ou une question, ou une URL)
• Viser un onglet précis et transmettre la valeur cliquée et les filtres en cours
• Carte de lien : un bouton de retour vers la vue d'ensemble
• Ce qu'une carte de lien ne transmet pas, et pourquoi le filtre reste choisi

À voir avant : « Filtrage croisé et filtres liés dans un tableau de bord Metabase » (Intermédiaire, n° 17)
Vidéo suivante conseillée : « Événements Metabase : expliquer un pic ou un creux sur vos graphiques » (Intermédiaire, n° 19)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/interactive

#Metabase #TableauDeBord #Interactivité #DataViz
```

### Intermédiaire 19 - Événements Metabase : expliquer un pic ou un creux sur vos graphiques

```text
Un pic ou un creux sur une courbe : que s'est-il passé ce mois-là ? Avec les événements Metabase, notez lancements, promotions, incidents et changements de prix directement sur vos graphiques.

La base d'exemple de Metabase contient des commandes datées jusqu'en 2029.

Dans cette vidéo :
• Ce qu'est un événement (date, nom, description, icône) et une chronologie
• Où sont rangées les chronologies et qui voit leurs événements
• Créer un événement depuis un graphique, puis enregistrer la question
• Depuis une collection : créer, modifier, archiver un événement
• Sur un tableau de bord : afficher ou masquer les événements
• Idées d'événements à noter en entreprise

À voir avant : « Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF » (Débutant, n° 16)
Vidéo suivante conseillée : « Mode Recherche de Metabase : l'IA explique une hausse, et on partage » (Intermédiaire, n° 20)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/exploration-and-organization/events-and-timelines

#Metabase #TableauDeBord #Événements
```

### Intermédiaire 20 - Mode Recherche de Metabase : l'IA explique une hausse, et on partage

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

Prérequis : le mode Recherche activé sur votre Metabase et au moins une métrique définie. Les métriques explorées ici (chiffre d'affaires, nombre de commandes, panier moyen) ont été préparées pour la démonstration.

À voir avant : « Métriques Metabase : créer, réutiliser et ventiler un calcul officiel » (Intermédiaire, n° 08) ; « Événements Metabase : expliquer un pic ou un creux sur vos graphiques » (Intermédiaire, n° 19)
Vidéo suivante conseillée : « Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase » (Intermédiaire, n° 21)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/ai/research

#Metabase #IA #AnalyseDeDonnées
```

### Intermédiaire 21 - Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase

```text
Six pièges qui font mentir les graphiques : double axe, axe tronqué, barres empilées, moyennes trompeuses et paradoxe de Simpson. Puis, dans Metabase, comment retirer ou remettre un second axe et régler chaque série.

Elle nuance le conseil sur les barres empilées donné dans « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 08).

Dans cette vidéo :
• Graphiques à double axe : fausse corrélation et croisements arbitraires
• Barres sur un axe qui ne part pas de zéro
• Barres empilées : pourquoi on lit mal les segments
• Une même moyenne pour deux réalités différentes
• Le paradoxe de Simpson : facteur de confusion ou médiateur
• Les remèdes simples à appliquer
• Dans Metabase : « Séparer l'axe des ordonnées si nécessaire » (réglages > Axes)
• Régler une série : « Type d'affichage », couleur, « Position de l'axe des ordonnées »

À voir avant : « Choisir le bon graphique dans Metabase : 4 familles de visualisation » (Débutant, n° 08) ; « Tableaux et graphiques lisibles dans Metabase : 2 réglages d'affichage » (Débutant, n° 13)
Vidéo suivante conseillée : « Metabase et votre base : SQL, cache, modèles et transformations » (Avancé, n° 01)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts

#Metabase #DataViz #ParadoxeDeSimpson #AnalyseDeDonnées
```

### Avancé 01 - Metabase et votre base : SQL, cache, modèles et transformations

```text
Ce qui se passe entre Metabase et votre base : requêtes SQL ou graphiques, synchronisation, analyse, base de l'application, cache, et la différence entre modèles et transformations.

Dans cette vidéo :
• Metabase envoie la requête, votre base l'exécute : vos données restent chez vous
• Pourquoi une requête SQL est une boîte noire pour Metabase
• Ce que permet l'éditeur graphique, traduit en SQL
• Synchronisation et analyse : d'où viennent les métadonnées
• La base de l'application et la mise en cache
• Modèle ou transformation : une vue recalculée dans Metabase, ou une vraie table écrite dans votre base
• Exécuter une transformation dans le Studio de données, et quand choisir l'un ou l'autre (ou les deux)

À voir avant : « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 06)
Vidéo suivante conseillée : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02)
Pour aller plus loin : « Transformations Metabase : créer, enchaîner, planifier, accélérer » (Avancé, n° 10)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/databases/sync-scan

#Metabase #SQL #BaseDeDonnées #DataEngineering
```

### Avancé 02 - Éditeur SQL de Metabase : écrire et visualiser sa première requête

```text
Écrivez votre première requête SQL dans Metabase : explorer les tables, autocomplétion, exécution, puis graphique et enregistrement. Et savoir qui a le droit d'écrire du SQL.

Dans cette vidéo :
• Ouvrir « Nouveau » puis « Requête SQL »
• Consulter les tables et leurs colonnes
• Écrire la requête avec l'autocomplétion, l'exécuter (Ctrl + Entrée)
• Visualiser le résultat en barres
• Enregistrer la question dans une collection
• Qui a le droit d'écrire du SQL : « Créer des requêtes » sur « Constructeur de requêtes et natif », et le piège du réglage « Bloqué » (Pro et Enterprise)

À voir avant : « Metabase et votre base : SQL, cache, modèles et transformations » (Avancé, n° 01)
Vidéo suivante conseillée : « Les briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN » (Avancé, n° 03)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/writing-sql
Autorisations sur les données : https://www.metabase.com/docs/latest/permissions/data

#Metabase #SQL #AnalyseDeDonnées
```

### Avancé 03 - Les briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN

```text
Les quatre briques SQL qu'un analyste utilise tous les jours, montrées dans l'éditeur SQL de Metabase avec des résultats réels : filtrer, résumer, joindre et catégoriser. Et, pour chacune, le bloc de l'éditeur graphique qui fait la même chose.

Dans cette vidéo :
• Une requête SQL, c'est une question posée à la base : des tables, des lignes, des colonnes
• WHERE et ses opérateurs : AND, OR et les parenthèses, IN, LIKE avec %
• Les valeurs vides : pourquoi = NULL ne renvoie rien, et IS NULL / IS NOT NULL
• Résumer : COUNT, SUM et AVG avec GROUP BY, une ligne par groupe
• Joindre : INNER JOIN ou LEFT JOIN, et retrouver les lignes sans correspondance
• Catégoriser : créer une colonne à la volée avec CASE WHEN, puis la regrouper
• Le pont avec l'éditeur graphique : Filtre, Résumer, Joindre des données, colonne personnalisée, et « Afficher le SQL »

À voir avant : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02)
Vidéo suivante conseillée : « Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage » (Avancé, n° 04)
Pour le principe des jointures : « Jointures Metabase : relier plusieurs tables et choisir le bon type » (Intermédiaire, n° 05)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/writing-sql
Apprendre le SQL avec Metabase (en anglais) : https://www.metabase.com/learn/sql

#Metabase #SQL #AnalyseDeDonnées
```

### Avancé 04 - Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage

```text
Comprenez comment une requête SQL est écrite et exécutée, puis découpez vos requêtes complexes en étapes nommées (CTE) dans l'éditeur SQL de Metabase.

Dans cette vidéo :
• Du bloc de l'éditeur graphique à sa clause SQL : « Afficher le SQL »
• L'ordre d'écriture, puis l'ordre d'exécution : pourquoi un alias n'existe pas encore dans WHERE
• WHERE filtre les lignes, HAVING filtre les groupes (avec la vraie erreur)
• Les CTE (WITH … AS) face aux sous-requêtes imbriquées
• La méthode : question métier, étapes, une CTE par étape, tester chaque étape
• Réutiliser une question enregistrée comme étape avec {{#…}}
• Rendre une question SQL explorable : la transformer en modèle et typer ses colonnes

À voir avant : « Les briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN » (Avancé, n° 03)
Vidéo suivante conseillée : « Filtres de champ et regroupement temporel en SQL dans Metabase » (Avancé, n° 05)
Pour aller plus loin : « Métadonnées d'un modèle Metabase : noms, descriptions et types » (Intermédiaire, n° 07)

Documentation Metabase (en anglais) : https://www.metabase.com/learn/sql/working-with-sql/sql-cte
Modèles et métadonnées : https://www.metabase.com/docs/latest/data-modeling/models

#Metabase #SQL #AnalyseDeDonnées
```

### Avancé 05 - Filtres de champ et regroupement temporel en SQL dans Metabase

```text
Reliez vos variables SQL Metabase à une vraie colonne : le filtre de champ propose les bonnes valeurs et le bon sélecteur de date, le regroupement temporel change l'échelle d'une requête (jour, mois, trimestre, année).

Dans cette vidéo :
• Pourquoi ne pas écrire la valeur en dur dans le SQL : une variable entre doubles accolades
• Créer un filtre de champ relié à « Products → Category » : liste déroulante des valeurs
• La syntaxe propre au filtre de champ : WHERE suivi du seul bloc, sans « colonne = »
• Un filtre de date avec « Toutes les options » et une valeur par défaut (3 derniers mois)
• Le piège de l'alias de table (FROM products AS p) et le réglage « Alias de table et de champ »
• Le regroupement temporel : la même variable dans le SELECT et dans le GROUP BY, puis Année, Trimestre, Mois

À voir avant : « Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage » (Avancé, n° 04)
Vidéo suivante conseillée : « Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN » (Avancé, n° 06)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/field-filters
https://www.metabase.com/docs/latest/questions/native-editor/time-grouping-parameters

#Metabase #SQL #Filtres
```

### Avancé 06 - Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN

```text
Les paramètres SQL simples de Metabase substituent une valeur dans votre requête : pour filtrer quand aucune vraie colonne n'est derrière le filtre, ou simplement pour insérer une valeur.

Dans cette vidéo :
• Filtres de champ ou paramètres simples : quand prendre les paramètres simples
• Créer une variable entre doubles accolades, de type « Texte »
• Proposer une liste déroulante personnalisée
• Exiger une valeur, ou rendre la clause facultative avec les doubles crochets
• Filtrer sur une date : le piège des horodatages
• Laisser choisir plusieurs valeurs : « Plusieurs valeurs » et IN

À voir avant : « Filtres de champ et regroupement temporel en SQL dans Metabase » (Avancé, n° 05)
Vidéo suivante conseillée : « Relier un filtre de tableau de bord à une question SQL Metabase » (Avancé, n° 07)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/basic-sql-parameters

#Metabase #SQL #Filtres
```

### Avancé 07 - Relier un filtre de tableau de bord à une question SQL Metabase

```text
Reliez les filtres d'un tableau de bord Metabase à vos questions SQL : filtres de champ, paramètres simples et regroupement temporel.

Dans cette vidéo :
• Deux questions SQL prêtes : l'une à filtres de champ, l'autre à paramètres simples
• Filtre de champ : liste de valeurs et sélecteur de dates complets, opérateur réglable (mois et année)
• Paramètre simple : type à déclarer, une seule valeur à la fois
• Quand choisir l'un ou l'autre
• Regroupement temporel : un filtre de tableau de bord fait passer une question SQL du mois au trimestre ou à l'année
• Pourquoi lui donner une valeur par défaut

À voir avant : « Filtres de champ et regroupement temporel en SQL dans Metabase » (Avancé, n° 05) ; « Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN » (Avancé, n° 06) ; « Filtres de tableau de bord Metabase : les 7 types, créer et relier » (Débutant, n° 19)
Vidéo suivante conseillée : « Extraits SQL Metabase : écrire une fois, réutiliser partout » (Avancé, n° 08)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/sql-parameters

#Metabase #SQL #TableauDeBord #Filtres
```

### Avancé 08 - Extraits SQL Metabase : écrire une fois, réutiliser partout

```text
Un extrait SQL, c'est un morceau de requête enregistré une fois dans Metabase, sous un nom : une jointure, un jeu de filtres, une définition métier. Insérez-le dans n'importe quelle requête, corrigez-le à un seul endroit, et toutes les requêtes qui l'utilisent suivent.

Dans cette vidéo :
• Pourquoi recopier le même SQL pose problème quand la règle change
• Un extrait = du SQL enregistré une fois, appelé par la balise {{snippet: nom}}
• Créer un extrait depuis une sélection : clic droit, « Enregistrer comme extrait de code »
• Voir la requête complète envoyée à la base (aperçu, icône en forme d'œil)
• Insérer l'extrait dans une deuxième requête depuis le panneau « Extraits de code »
• Modifier l'extrait une fois : les deux questions suivent
• Prudence : une erreur dans un extrait casse toutes les requêtes qui l'utilisent
• Un extrait avec paramètres : filtre de champ et regroupement temporel ; chaque requête règle ses propres widgets

À voir avant : « Filtres de champ et regroupement temporel en SQL dans Metabase » (Avancé, n° 05) ; « Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN » (Avancé, n° 06)
Vidéo suivante conseillée : « Metabot et SQL dans Metabase : générer, corriger, expliquer » (Avancé, n° 09)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/native-editor/snippets

#Metabase #SQL #ExtraitsSQL
```

### Avancé 09 - Metabot et SQL dans Metabase : générer, corriger, expliquer

```text
Dans l'éditeur SQL de Metabase, Metabot écrit, modifie, corrige et explique vos requêtes. Rien n'est exécuté sans vous : vous relisez les différences, puis vous acceptez.

Dans cette vidéo :
• Générer une requête depuis une invite (Ctrl + Shift + i) en citant une table avec @
• Relire la proposition, l'accepter et l'exécuter
• Modifier une requête existante : ajouter le panier moyen, différences en rouge et vert
• Faire expliquer une requête étape par étape dans le chat (Ctrl+E)
• Transformer une valeur fixe en variable SQL, puis changer d'année
• Corriger une erreur avec « Laissez Metabot le corriger »

À voir avant : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02) ; « Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN » (Avancé, n° 06)
Vidéo suivante conseillée : « Transformations Metabase : créer, enchaîner, planifier, accélérer » (Avancé, n° 10)
Pour débuter avec Metabot sans SQL : « Metabot dans Metabase : l'assistant IA qui prend le relais » (Débutant, n° 26)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/ai/metabot

#Metabase #SQL #IA #Metabot
```

### Avancé 10 - Transformations Metabase : créer, enchaîner, planifier, accélérer

```text
Pourquoi transformer ? Un modèle ne stocke rien : à chaque affichage d'un tableau de bord, sa requête repart vers la base et tout est recalculé. Une transformation exécute la requête une fois et écrit une vraie table dans votre base, que les tableaux de bord lisent directement. Voici comment la créer, l'enchaîner, la planifier et l'accélérer.

Dans cette vidéo :
• Pourquoi transformer, en animation : un gros modèle recalculé à chaque ouverture, ou une table déjà calculée lue directement
• La contrepartie : la table date de sa dernière exécution (d'où la planification et l'incrémental)
• Créer une transformation SQL dans le Studio de données, avec une variable de type « Table »
• L'exécuter, ouvrir la table produite et l'utiliser dans une question
• Sans recopier le SQL d'un modèle : partir du modèle lui-même dans le constructeur de requêtes
• Enchaîner deux transformations : Metabase repère la dépendance et les exécute dans le bon ordre
• Planifier avec un tag et le « Job quotidien »
• Accélérer : créer un index, rendre la transformation incrémentale (fenêtre de lookback, clé de fusion)

À voir avant : « Metabase et votre base : SQL, cache, modèles et transformations » (Avancé, n° 01) ; « Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage » (Avancé, n° 04) ; « Filtres de champ et regroupement temporel en SQL dans Metabase » (Avancé, n° 05)
Dernière vidéo du parcours.

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/transforms/transforms-overview

#Metabase #DataEngineering #SQL #ETL
```
