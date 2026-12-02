# QA indépendante : « Tableaux de bord interactifs » (refonte des n° 22 et 23)

Vidéo : `videos_fr_entreprise/_refontes/interactive-dashboards-in-depth/video.mp4`, 428,3 s, 1920×1080.
Méthode : les 43 planches (2 images/s) ont toutes été regardées. Les détails ont été vérifiés sur des images pleine résolution (3 ; 63,5 ; 80 ; 196 ; 201 ; 226,5 ; 239 ; 286 ; 362,5 ; 367 s). J'ai aussi lu la transcription Whisper (mots horodatés), le `script_fr.json` et le `config.json` (calques `montage.cartes`, zooms) de la nouvelle vidéo, ainsi que les scripts des anciennes vidéos 22 (`click-behavior-improves-…`) et 23 (`metabase-0-37-dashboard-interactivity`).

## Constats

| Instant | Constat | Gravité | Proposition |
|---|---|---|---|
| 0,0 → 13,5 | **Il n'y a pas de diapositive titre.** La voix dit « Tableaux de bord interactifs : du chiffre global au détail, en quelques clics », puis présente Claire. Pendant ce temps, l'écran montre seulement l'en-tête « Au programme » et le badge « Claire, responsable commerciale » sur un fond presque vide, pendant 13,5 s. Le fichier `cartes/titre.png` existe mais ne figure pas dans `montage.cartes` (le premier calque est `plan_tete.png`, de 0 à 22,71 s). Le titre de la vidéo n'est donc jamais affiché. | important | Ajouter `titre.png` de 0 à ≈ 5,6 s (fin de la réplique 1), puis le plan de 5,6 à 22,7 s. Dans `cartes.py --montage`, vérifier pourquoi la carte titre n'est pas émise. |
| (titre.png, non diffusé) | Le logo de `titre.png` **ne suit pas le motif Metabase**. Rangée 2 : clair, foncé, foncé, foncé, clair. Rangée 3 : foncé, foncé, foncé, clair, foncé. Point du haut foncé, point du bas clair. Le vrai motif (vérifié sur le logo de l'application, en haut à gauche des écrans Metabase) est `..o.. / xooox / xxoxx / xoxox / xooox / ..o..`, avec x = foncé et o = clair. | mineur (devient important si le titre est rétabli) | Redessiner la grille selon le motif ci-dessus avant de réintégrer le titre. |
| 365,5 → 370 | **Contradiction visible avec ce qui vient d'être dit.** À 341-343 s, la voix et la diapositive disent qu'une carte de lien ne transmet « aucun filtre ». Pourtant, après le clic sur la carte de lien, « Pilotage commercial » s'ouvre avec **« État : TX »** encore appliqué (13 843 / 233 / 59,41). C'est le comportement normal de Metabase (il retient les derniers filtres de l'utilisateur), mais le spectateur conclura que la carte a transmis le Texas. | important | Avant la partie 5, retirer le filtre État sur « Pilotage commercial ». Ou ajouter à la réplique 54 : « …avec les filtres qu'elle avait laissés : Metabase les retient. » |
| 236,5 → 240 | Avec État = TX et Ville = Abilene, la carte des États colore **le Kansas (356 et plus) plus fort que le Texas (351)**. La carte sert de sélecteur : elle n'est pas reliée au filtre État, mais elle l'est au filtre Ville, et une ville Abilene existe aussi au Kansas. C'est normal pour Metabase, mais rien ne l'explique, alors que la voix dit « tout le tableau de bord se resserre sur cette ville ». | mineur | Ne pas relier la carte au filtre Ville (comme pour État), ou recadrer pour que la carte ne soit pas visible à ce moment. |
| 244,1 → 249,5 | « Une condition : des colonnes reliées dans les données, ici la table des clients. » L'image montre le tableau de bord sans rien qui illustre ce propos : le curseur est immobile sur la barre de filtres. | mineur | Zoomer sur l'étiquette « Client.Ville » du réglage du filtre (visible vers 209-217 s), ou garder ce propos pour la diapositive. |
| 63,4 → 63,9 | Le zoom ×1,5 du menu « Ventiler par… » est encore actif quand la nouvelle question s'affiche : pendant ≈ 0,5 s on voit des barres géantes floues (« Gadget », « Gizmo », « Widget » en très gros), puis le zoom arrière. | mineur | Terminer le zoom 48,75-63,9 au moment du clic sur « Catégorie » (≈ 62,8 s). |
| 201,0 → 201,5 ; 286,5 → 287 ; 308,5 → 309 ; 344,0 → 344,5 | Les transitions de zoom ont un fort flou de mouvement, et l'image est illisible pendant ≈ 0,3 à 0,5 s. À 286,5-287, le clic sur « Tableau de bord » (après le survol de « URL ») se fait pendant le zoom arrière flou : on ne le voit pas. | mineur | Raccourcir ou adoucir le flou. À 286 s, faire le clic sur « Tableau de bord » avant de dézoomer. |
| 291,4 → 296,3 | « On peut même viser un onglet précis : ici, Ventes. » La liste « Sélectionner un onglet » affiche déjà « Ventes » (valeur par défaut). Elle n'est jamais ouverte, donc on ne voit pas qu'il existe un autre onglet (« Avis »). | mineur | Ouvrir la liste déroulante pour montrer Ventes et Avis, puis choisir Ventes. |
| 361,0 | Après « Sauvegarder », une page presque blanche avec l'indicateur « Chargement » s'affiche ≈ 0,5 s. Il y a aussi des indicateurs de chargement brefs à 353,5 et 355,5 s (recherche du lien) et derrière le panneau à 393,5 s. | mineur | Couper ou geler l'image pendant le chargement à 361 s. Les autres sont acceptables. |
| 174,3 → 180,5 | « La carte des États est réglée de la même façon, sur le filtre État. » Ce réglage n'est jamais montré : il est déjà en place dans la préparation des données, et on le voit seulement en tout petit dans l'aperçu « Au clic : Filtrer ce tableau de bord » à 125-133 s. Le cœur de l'ancienne n° 22 (régler la carte pour qu'un clic sur le Texas filtre le tableau de bord) est donc **dit et testé** (221-227 s), mais **son réglage n'est pas montré**. | mineur | Acceptable, puisque le même réglage vient d'être fait de bout en bout sur la catégorie. Sinon, ajouter un zoom de 2 s sur la carte en mode édition, avec « Au clic : Filtrer ce tableau de bord ». |
| 351,5 → 361 | En mode édition, la fiche produit affiche le texte brut « {{produit}} » (carte de texte à variable). C'est normal dans Metabase, mais le spectateur peut être intrigué. | détail | Rien, ou placer la carte de lien ailleurs. |
| 41 → 48 ; 64 → 70 ; 77 → 87 ; 115 → 175 | Plans larges sans zoom (tableau de bord entier, question « Ventiler », table des enregistrements). En pleine résolution, le texte reste lisible (environ 14 à 16 px). Seule la planche réduite le rend illisible. La table brute s'appelle « Sample Database / Orders » (nom de données en anglais, normal). | détail | Rien d'obligatoire. Un zoom léger sur l'en-tête de filtres (« Date de commande : Mois est nov. 1-30, 2026 ») à 78-80 s confirmerait « commandes de novembre ». |
| 42,8 ; 199,1 ; 268,3 ; 350,6 ; 367,5 | Déplacements de curseur très rapides (de 8 000 à 18 000 px/s en pointe), surtout juste après une coupe diapositive → application. Aucun clic n'est raté. | détail | Rien, ou adoucir les trajets à 199 s (vers « Ville ») et 350,6 s (vers le crayon). |
| 0 → 13 ; diapositives | Des barres verticales fantômes, très pâles, sont visibles à droite au centre du fond (`fond.png`, résidu de la vidéo kpi-cards). Elles se voient surtout sur le plan vide de 0 à 13 s. | détail | Nettoyer `fond.png`. |
| diapositives | Typographie : apostrophe droite (« Quand l'utiliser », « l'État »). Double deux-points sur la diapositive 1 : « Où : Aucun réglage : actif par défaut… ». | détail | Utiliser l'apostrophe typographique (’) et écrire « Où : aucun réglage (actif par défaut…) ». |
| 428,3 | Durée de 7 min 08 s pour « ≈ 8 min » demandées. | détail | Acceptable. Le rétablissement du titre et un ou deux plans (onglets, réglage de la carte) rapprocheraient des 8 min. |
| 33,1 → 35,2 | « Il faut le droit de créer des requêtes » (et sur la diapositive : « Réservé à qui a le droit de créer des requêtes »). C'est une mention de droits, mais aucun écran d'administration ni de permissions n'est montré. | conforme (signalé pour mémoire) | Rien. |

## Vérification de la synchronisation voix / geste (aucun écart supérieur à ≈ 1,5 s)

- Clic sur le point de novembre à 47 s, voix à 46,1-47,8 s. Survols « Voir ces enregistrements » (52,5) et « Voir ce mois par semaine » (54,5) en même temps que la voix. Clic sur « Ventiler par… » à 59 s, voix 58,0. Clic sur « Catégorie » à 62,5 s, voix 60,5-62,3. Clic sur « Voir ce mois par semaine » à 90 s, voix 89,2.
- Crayon cliqué à 120 s, voix 119,1-121. Clic sur l'icône « Comportement au clic » à 124,4 s, voix 123,2-125,8. « Mettre à jour un filtre… » à 134,7 s, voix 134,0. « Catégorie » à 141,5 s et colonne à 142,7 s, voix 141,6-144,2. « Terminé » et « Sauvegarder » à 145,5 et 146,8 s, voix 146,2-148,1. Barre Gizmo cliquée à 152,9 s, voix 151,6-153,3. Second clic à 170,3 s, voix 169,3-171,8.
- Clic sur le Texas à 224 s, voix 223,5. A tapé dans Ville à 200,5 et 228,5 s, voix 200,4 et 227,9. Abilene choisi à 235,5 s, voix 234,5.
- Les étapes de destination (271,8 ; 278,3 ; 280,0 ; 289,8 ; 299 ; 305,3 ; 309-310) et de carte de lien (351 ; 352,8 ; 353,3 ; 356,6 ; 360,7 ; 365,2) tombent à moins de 1 s de la voix.
- Bascule « Appliquer automatiquement » à 393,2 s, voix 393,1. Widget coché à 400,5 s, voix 400,0. « Appliquer » cliqué à 407,7 s, voix 407,4.
- **Blancs** : le plus long est de 2,8 s (153,3-156,1, le temps que les cartes se mettent à jour). Le trou de 4,5 s de Whisper à 249-253,5 correspond à la phrase « Quatrième fonction, la destination personnalisée », qui est bien dite. **Aucun blanc de plus de 5 s.**

## Exactitude (fonctionnement réel de Metabase)

Tout ce qui est dit correspond à l'écran et au fonctionnement réel de Metabase :
- les options du menu d'exploration (Voir ces enregistrements, Voir ce mois par semaine, Ventiler par… et aussi Insights automatiques, Copier la valeur, Filtrer par cette valeur) ;
- « Gadget en tête » ;
- la dernière semaine de novembre incomplète ;
- par défaut, « Ouvrir le menu d'exploration détaillée » ;
- une carte qui sert de sélecteur sans être reliée au filtre et reste complète ;
- « une même carte peut mettre à jour plusieurs filtres » ;
- l'onglet « Filtres liés » (« Limiter les choix de ce filtre ») ;
- pas de colonne personnalisée ni de résumé ;
- destination : Tableau de bord / Question enregistrée / URL, choix de l'onglet, transmission d'une colonne et d'un filtre, une URL externe s'ouvre dans un nouvel onglet ;
- carte de lien : menu Ajouter un lien ou une iframe › Lien, possibilité d'une adresse web ;
- « Paramètres du tableau de bord › Appliquer automatiquement les filtres » et le bandeau « 1 filtre modifié — Appliquer / Annuler ».

**Aucune erreur de fait.** Le seul piège est **visuel** : à 365 s, le Texas reste appliqué après la carte de lien (voir le tableau).

## Mentions interdites

- **Adresse web** : aucune adresse dite ni montrée. Le mot « URL » est dit à 137/285 s (« question ou URL ») et à 263-268 s (« Une URL externe s'ouvre dans un nouvel onglet du navigateur »), et « adresse web » à 345-347,8 s, mais ce sont des notions, pas des adresses.
- **Version, nouveauté, YouTube, offre Cloud** : rien.
- **Administration** : aucun écran d'administration ni de permissions. « Modifier les paramètres » à 389 s désigne les paramètres du tableau de bord, accessibles à qui peut le modifier, pas l'administration. La mention « droit de créer des requêtes » (33-35 s et diapositive 1) reste une simple information.
- **« Merci d'avoir regardé »** : non dit.

## Début et fin

- **Début** : pas d'image titre (constat important ci-dessus). Le plan est bien annoncé et ses six lignes apparaissent en même temps que la voix (13,6 → 20,4 s).
- **Fin** : récapitulatif « Votre besoin → La fonction » en six lignes, dans le temps de la voix. Dernier mot à 427,64 s, fin à 428,3 s (**0,66 s**, conforme). Pas de remerciement.

## Verdict sur la demande, point par point

1. **Refaire entièrement, ≈ 8 min** : oui, c'est une création nouvelle (Claire, deux tableaux de bord dédiés). 7 min 08 s, un peu court mais acceptable.
2. **Chaque fonctionnalité présentée, approfondie, séparée, avec diapositives** : **oui**. Six parties numérotées, avec un fil d'étapes 1-6. Chacune s'ouvre sur sa diapositive (accroche, À quoi ça sert, Quand l'utiliser, Où, Bon à savoir), puis une démonstration complète, réglage **et** test, sur un exemple concret :
   - exploration : trois options montrées ;
   - filtrage croisé : réglage complet puis test aller-retour ;
   - filtres liés : avant / réglage / après ;
   - destination : réglage complet puis test, avec l'onglet voisin ;
   - carte de lien : création puis test ;
   - application des filtres : réglage puis test.

   Le découpage est net, ce qui répond à la critique faite à l'ancienne n° 23.
3. **Contenu de l'ancienne n° 22 repris** : **oui pour l'essentiel**. Le comportement au clic est réglé de bout en bout (sur le graphique par catégorie), et le clic sur le Texas filtre tout le tableau de bord (221-227 s). Le réglage de la carte elle-même n'est pas montré (seulement dit « réglée de la même façon »). L'ancienne n° 23 est aussi couverte, sauf la démonstration d'une destination URL externe, réduite à un « Bon à savoir ».
4. **Plan annoncé, parties nettes, exemple concret, récapitulatif** : oui.
5. **Pas de version, de nouveauté, de YouTube, d'URL réelle, de Cloud, d'administration** : conforme.
6. **Voix naturelle et calée** : oui. Aucun décalage supérieur à 1,5 s, aucun blanc supérieur à 5 s.
7. **Fin à 0,5-1 s, sans « Merci »** : conforme (0,66 s).

**Verdict global** : la vidéo répond à la demande. **Deux corrections sont à faire avant livraison** : rétablir la diapositive titre (de 0 à ≈ 5,6 s), en corrigeant son logo, et lever l'ambiguïté du « Texas retenu » après la carte de lien (365 s). Les autres points sont des améliorations mineures.
