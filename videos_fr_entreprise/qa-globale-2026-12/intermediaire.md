# QA globale — playlist Intermédiaire (20 vidéos), après la refonte de décembre 2026

Branche : `claude/qa-globale-intermediaire` (depuis `claude/clever-brahmagupta-epk2hx`, 8c687b5, intégration terminée).
Objet : les 20 vidéos de `videos_fr_entreprise/2-intermediaire/`, regardées dans l'ordre comme un apprenant qui enchaîne
la playlist, contre les demandes de l'utilisateur ([`REFONTE_2026-12.md`](../REFONTE_2026-12.md) §2), les règles §1, la
règle 7 de lisibilité ([`maj_debutant/CONSIGNE.md`](../maj_debutant/CONSIGNE.md)) et les points prioritaires de
[`integration/RAPPORT.md`](../integration/RAPPORT.md). Même méthode que [`maj_debutant/qa-globale.md`](../maj_debutant/qa-globale.md).
Numéros = rang actuel (01-20) ; l'ancien numéro de REFONTE §2 est rappelé entre crochets.

Méthode (scripts dans [`intermediaire/`](intermediaire/), transcriptions dans [`intermediaire/transcriptions/`](intermediaire/transcriptions/)) :
- planches de toute la vidéo à 1 image / 3 s (`planches.sh`, 5×4 = 60 s par planche, 120 planches regardées), puis
  bandes serrées à 1,5-5 images/s, horodatées en temps absolu (`bande.sh`), sur chaque passage suspect, et images pleine
  résolution aux moments clés (lisibilité des diapositives, ouvertures, blancs) ;
- transcription Whisper `small` (fr) complète des 20 vidéos, mots horodatés (`transcrire_tout.sh`) ; extraits mot à mot
  sur chaque passage examiné (`extrait.py`). NB : les transcriptions de `integration/transcriptions/` sont décalées de
  ≈ 0,5 à 2,5 s (horodatage des segments) : ne pas s'en servir pour placer une coupe ;
- son (`son_fins.py`) : sonie intégrée (ebur128), canaux, première / dernière voix, silences > 3,5 s dans la voix
  (enveloppe 20 ms, seuil = niveau de parole − 32 dB), fin du fichier après la dernière voix ; tics isolés (`clics.py`,
  `clics_tout.sh`) ;
- fins et miniatures : `integration/controles.py` (carte officielle, tenue, image à 1 s = miniature PNG), planches ;
- logo : détecteur de grilles de points à 2 images/s sur les 20 vidéos (`logos.py`, `logos_tout.sh`), comparé au vrai
  motif `..o.. / xooox / xxoxx / xoxox / xooox / ..o..` ;
- règle 7 : `outils/analyse/vitesse_curseur.py` à 10 images/s sur les 20 vidéos (`vitesse_tout.sh`) ; chaque vidéo avait
  déjà eu son audit de lisibilité (A1 : 01, 19 ; A2b : 20 ; A3b : 02-06, 08, 17, 18 ; A4 : 09-16 ; QA R6 : 07) ;
- mentions interdites et vocabulaire : recherche dans les 20 transcriptions ; renvois, « À voir avant » / « Vidéo
  suivante conseillée » et prérequis de `playlists.json` comparés à l'ordre réel ; miniatures PNG regardées en planche.

Gravité : **bloquant** (gênant pour un spectateur, à corriger avant publication), **moyen**, **mineur**.

## Récapitulatif

| N° | Vidéo [ancien n°] | Verdict | Corrigé ici | Reste à faire |
|---|---|---|---|---|
| 01 | Expressions personnalisées [02+03, R1] | conforme | — | mineur : l'autocomplétion de « ca » montre aussi les colonnes « Created At » (connu, fiche) |
| 02 | Éditeur de colonne calculée [04] | **corrigé** | mineur : tic à 0:53,0 | mineur : ton « nouveauté » (« Super pratique ! », « Rien de plus simple ») ; « fonctions de conversion… en date » |
| 03 | Fonction if [05, L2] | **corrigé** | **moyen**, règle 7 : trois clics atteints par un saut du curseur sans arrêt (0:39,5 vers l'aperçu, 746 px en 0,27 s ; 1:00,5 et 1:36,6 vers « Terminé », 565 et 625 px en 0,27 s) : gestes ralentis / recomposés et arrêt de 0,4 s avant chaque clic | — |
| 04 | Réutiliser ses agrégations [06] | conforme | — | mineur : carte de titre « Référencer des agrégations déjà définies » (connu) ; « c'est juste bof » |
| 05 | Comprendre ce qu'est une jointure [07] | conforme | — | mineur : ≈ 1 s de fond gris après la miniature, avant l'animation RECHERCHEV / RECHERCHEX (connu, RAPPORT d'intégration) |
| 06 | Jointure sur une expression personnalisée [08] | conforme | — | mineur : détour « 1 = 1 » puis remplacement, sans dire pourquoi ; « Génial ! » |
| 07 | Modèles [09, R6] | **corrigé** | **moyen** : « Et une troisième, le nombre de lignes par client satisfait » dite 5 à 8 s avant les gestes (5:07-5:11, puis 8,2 s sans voix) : recalée sur les gestes | mineur : persistance « activée par un administrateur » citée (sans écran d'administration) ; miniature PNG « Les modèles source unique de vérité » sans ponctuation |
| 08 | Métriques [10] | conforme | — | — |
| 09 | Plusieurs regroupements par date [12] | conforme | — | — |
| 10 | Infobulles personnalisées [16] | conforme | — | mineur : ouverture « Bonjour à tous… » de 30 s sur le même graphique (seul le curseur bouge) |
| 11 | Mettre en valeur une seule barre [14] | **corrigé** | **moyen** : 6,6 s d'image figée sans voix (1:29,8-1:36,4) : 3,6 s retirées ; mineur : tic à 1:59,1 | mineur : 35 s d'explication sur le même tableau (1:00-1:35) |
| 12 | Graphique d'une année sur l'autre [15] | conforme | — | mineur : 6,7 s de graphique fini sans voix avant « Et voilà… » (4:11-4:17) |
| 13 | Figer lignes et colonnes [17] | conforme | — | — |
| 14 | Cartes géographiques [13] | conforme | — | — |
| 15 | Diagramme de Sankey [18] | **corrigé** | mineur : tic à 1:39,6 | mineur : « Sankey » prononcé de façon variable (connu, A4) ; « À bientôt ! » dit sur la carte de fin (fondu à 3:54,3, voix 3:54,8-3:56,1) |
| 16 | Boîte à moustaches [19] | conforme | — | — |
| 17 | Graphiques trompeurs [20, L2] | **corrigé** | **moyen** : 5,4 s d'écran blanc (seul un petit titre) sous « Un facteur de confusion, lié à la mesure… » (6:54,9-7:00,3) : le panneau « Facteur de confusion / Médiateur » qui suivait est affiché dès 6:54,9 | mineur : 33 s sur le même graphique « baleine » (5:42-6:15) |
| 18 | Combiner des graphiques [21] | conforme | — | mineur : carte de titre « D'autres façons de visualiser » (connu) |
| 19 | Tableaux de bord interactifs [23, R2] | conforme | — | mineur : diapositive « Au programme » presque vide pendant 12 s (0:03-0:14) |
| 20 | Événements [24, R3] | **corrigé** | mineur : tic à 1:42,0 | — |

Aucun défaut **bloquant** trouvé ; 4 **moyens** corrigés (03, 07, 11, 17), 4 tics (mineurs) rendus muets. Aucune génération ElevenLabs (0 caractère) : toutes les corrections réutilisent la
voix et les images livrées.

**À reporter par le chef d'orchestre** (durées, `playlists.json`, PLAYLISTS.md, README) : deux vidéos changent de
durée : **03 151,00 → 153,77 s** (2:31 → 2:34) et **11 220,50 → 216,90 s** (3:41 → 3:37) ; 07 : 636,40 → 636,42 s (réencodage du son, même durée à l'image près) ; 02, 15, 17, 20 : durée inchangée. Aucun titre ni fichier renommé.

## Demandes de l'utilisateur (REFONTE §2) → satisfaites ?

| Ligne §2 | Demande | Vidéo actuelle | Satisfaite ? | Vérification |
|---|---|---|---|---|
| 01 | De Power BI à Metabase → Avancé, en bonus | — (Avancé 17) | oui | n'est plus dans `2-intermediaire/` ; Avancé n° 17 |
| 02+03 | fusion : intro de l'ancienne 03 | 01 | oui | 0:03-1:08 : « une formule, comme dans un tableur », calculer / si-alors / texte / filtrer-résumer, « ce n'est pas une agrégation », trois endroits |
| 02+03 | illustration de l'ancienne 02 | 01 | oui | taux de remise Discount / Subtotal en pourcentage (1:12-2:22), filtre OU (3:42-4:46), Share par catégorie (5:45-6:18) |
| 02+03 | garder le zoom sur l'écriture correcte | 01 | oui | partie 2 (2:24-3:38) entièrement zoomée : crochets, autocomplétion, aide de `case`, guillemets, « Colonne inconnue : Moyenne », Auto-format |
| 02+03 | pas de calcul de dates, jamais « ça sert à construire des dates » | 01 | oui | Whisper : aucune occurrence de « date » dans la voix ; aucune diapositive sur les dates |
| 02+03 | pas d'URL | 01 | oui | voix et images |
| 04 | renommer « Éditeur de colonne calculée » | 02 | oui | titre, miniature (« Éditeur de colonne calculée ») ; la voix dit « éditeur d'expressions personnalisées » (libellé de l'interface « Colonne personnalisée »), comme la 01 |
| 04 | plus de long blanc après 1:00 | 02 | oui | dernière voix 59,3 s, fin 61,0 s (carte) |
| 05 | couper proprement les 3 premières secondes | 03 | oui | miniature, fondu, éditeur à 2,5 s, « Dans Metabase, la fonction if… » à 2,3 s (bande à 5 i/s) |
| 05 | « case » prononcé à l'anglaise | 03 | oui | Whisper français écrit « caisse » [kɛs] aux 5 occurrences (jamais « case » [kaz]) ; A3b : Whisper anglais entend « case / Keis » |
| 05 | montrer en quoi c'est un raccourci, second exemple | 03 | oui | partie 2 : if = autre nom de case, « plus court à écrire » (carte « La même fonction ») ; partie 3 : 2ᵉ exemple petite / moyenne / grande, puis « Pourquoi est-ce un raccourci ? » avec les if imbriqués (1:42-2:17, carte « Le raccourci ») |
| 06 | couper dès 1:28, carte de fin standard | 04 | oui | fin après « …ou dans des colonnes personnalisées. », carte officielle |
| 07 | « bot par commande ? » réécrit | 05 | oui | « On veut le total de chaque commande. » (0:34-0:36) |
| 07 | renommer « Comprendre ce qu'est une jointure » | 05 | oui | titre, miniature |
| 07 | couper dès 3:21 | 05 | oui | fin après « …dans Excel ou Google Sheets. » (3:24), plus de renvoi au site |
| 08 | couper dès 1:08 | 06 | oui | fin après « La jointure marche. » |
| 09 | Modèles : 8-10 min, beaucoup de motion design | 07 | oui | 10:36 ; motion design 0:03-2:15 (trois sources, croiser, préparer, logique métier, « chaque question refait tout le travail », nouvelle règle → une question oubliée, modèle source unique de vérité), cartes de partie, schémas des parties 4-6 |
| 09 | cas simple → modèle source unique de vérité ; jointures, logique métier, métriques | 07 | oui | enquête de satisfaction + CRM + facturation ; paiement moyen, forte valeur > 1 000 $, client satisfait |
| 09 | garder la partie interface | 07 | oui | partie 1 (2:15-4:09) : création dans l'éditeur, jointures, colonnes personnalisées ; partie 2 : trois questions à partir du modèle |
| 09 | « Transformer une question en modèle » | 07 | oui | partie 3 (5:30-6:42) : menu « … » → Transformer en modèle, boîte de dialogue lue |
| 09 | à quoi servent les métadonnées | 07 | oui | partie 4 (6:45-8:48) : noms clairs, format (Devise), type, lien vers une table, exploration au clic, recherche, Metabot |
| 09 | le modèle est recalculé | 07 | oui | partie 5 : « garde la recette, pas les données », Afficher le SQL |
| 09 | aucune administration | 07 | oui | aucun écran d'administration ; la persistance est seulement citée (« option activée par un administrateur ») |
| 09 | ouverture sur les transformations | 07 | oui | « Pour aller plus loin » : modèle / transformation (Studio de données) / métrique |
| 10 | Métriques : couper dès 1:07 | 08 | oui | fin après « Prête pour vos tableaux de bord. » |
| 11 | Import CSV → Débutant | — (Débutant 24) | oui | hors playlist Intermédiaire |
| 13-17 | ordre Infobulles, Mettre en valeur, Année sur l'autre, Figer | 10, 11, 12, 13 | oui | ordre des fichiers et de `playlists.json` |
| 13-17 | renvois de fin à jour | 10-13 | oui | aucune carte « À suivre » ni renvoi dit dans 10-13 ; « Vidéo suivante conseillée » = n+1 pour les 20 |
| — | nouvelle vidéo « Personnaliser un graphique » → Débutant | — (Débutant 10) | oui | hors playlist |
| 20 | Graphiques trompeurs : passage réel (axe, série) | 17 | oui | 8:04-9:03 : Axes → « Séparer l'axe des ordonnées si nécessaire » désactivé puis réactivé, série → type Barres, couleur, axe gauche / droite / auto |
| 21 | Combiner : couper dès 2:00 | 18 | oui | fin sur la carte « En résumé » après « explorez-la » |
| 22 | Comportement au clic : supprimer | — | oui | absente ; son contenu est dans 19 (filtrage croisé, destination personnalisée) |
| 23 | Tableaux de bord interactifs : ~8 min, fonctionnalités bien séparées | 19 | oui | 8:00 ; plan annoncé, 6 fonctions, chacune avec sa diapositive « À quoi ça sert / Quand l'utiliser / Où / Bon à savoir » puis la démonstration, récapitulatif « Votre besoin → La fonction » |
| 24 | Événements : refaire (« rien compris ») | 20 | oui | regardée d'un œil neuf : question concrète (bond de janvier 2027 : « Que s'est-il passé ? »), plan en 5 points, définition en schéma, rangement (chronologie dans une collection, qui voit quoi), création depuis un graphique, gestion depuis la collection, affichage sur le tableau de bord, idées d'usage, récapitulatif. Compréhensible |
| 25 | Documents → Débutant | — (Débutant 21) | oui | hors playlist |
| 26 | Mode Recherche → Débutant | — (Débutant 22) | oui | hors playlist |
| toutes | miniature d'ouverture + même carte de fin, ≤ 2 s de fin | 01-20 | oui | voir « Fins » |
| §1.4 | aucune version, « nouveau », YouTube, URL, Cloud | 01-20 | oui | voir « Mentions » |

## Contrôles transverses

### 1. Fins, ouvertures, format
`python3 videos_fr_entreprise/integration/controles.py` relancé à la fin, sur les 62 vidéos, fichiers corrigés compris :
**0 écart** (fichiers 20/20/20, doublons, titres, format, sonie, miniature, carte de fin, fin, liens, prérequis,
renvois). Lignes Intermédiaire : [`intermediaire/controles_intermediaire.md`](intermediaire/controles_intermediaire.md)
(`integration/controles.md` n'est pas modifié ici : le chef d'orchestre le régénérera).
- Format : 20 × 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz stéréo. Sonie −16,0 à −16,6 LUFS.
- Ouverture : image à 1 s = miniature PNG (écart 1,14-1,97) ; fondu vers la première image utile. Vu en bande serrée
  sur 03 (3 premières secondes, demande §2) et sur les planches des 19 autres : pas de saut, pas d'écran vide.
- Fin : 1,68 à 1,78 s après la dernière parole ; carte officielle pleine 0,9-2,4 s (15 : 2,4 s, car son
  « À bientôt ! », plus faible, n'a pas été pris pour de la parole par `habiller.py` : il est dit sur la carte, 3:54,8-3:56,1 ;
  mineur, voir le tableau) ; plus aucun « Merci d'avoir regardé » dit. Bandes serrées
  de fin regardées sur 02 et 19 (fondu propre sur la dernière image utile / le récapitulatif).

### 2. Logo
Détecteur sur les 20 vidéos à 2 images/s : toutes les grilles relevées sont le vrai logo. Grilles complètes (motif
exact) relevées sur 01 (diapositives), 04, 06 et 09 (cartes de titre), 11 (petit logo de l'interface), 18, 20 ; le petit
logo des miniatures d'ouverture et de la carte de fin (mêmes fichiers pour toutes, contrôlés par l'intégration) est le
plus souvent sous le seuil de taille du détecteur. Les motifs incomplets relevés (01, 09, 10, 11, 17, 18,
20 : des points pâles manqués par le seuil, ou des grilles pâles pendant un fondu) ont été regardés à l'image, agrandis
×2 : 01 à 0:30 et 3:43, 09 à 0:05, 11 à 1:00 (petit logo de l'interface, 278,25), 20 à 1:16 : vrai motif
`..o.. / xooox / xxoxx / xoxox / xooox / ..o..` à chaque fois. **Aucun faux logo.**

### 3. Mentions interdites, vocabulaire, ton
- Recherche dans les 20 transcriptions (« nouveau », « version », « YouTube », « abonnez », « chaîne », http / www /
  .com, « Cloud », « Merci d'avoir regardé », « pour l'instant », « désormais », « donnez-nous », « vos retours ») :
  seuls restent « Nouveau, puis Question » (06, 11, 14 : le bouton « + Nouveau » de l'interface), « La bonne version »
  (17 : la version corrigée du graphique) et « Pour l'instant, dans Ville, je tape A » (19 : avant de relier les
  filtres). Aucune mention de version, YouTube, URL, Cloud ; aucun « Merci d'avoir regardé » dit (la carte l'affiche).
  « URL » est dit en 19 comme type de destination (« Tableau de bord, question ou URL »), sans adresse.
- Vocabulaire : la playlist dit partout **« colonne personnalisée »** (libellé de l'interface) et « éditeur
  d'expression(s) » (01, 02) ; « colonne calculée » n'apparaît que dans le titre de la 02 (renommage demandé) et en 07
  (« une colonne calculée ou un modèle écrit en SQL », diapositive des métadonnées). Pas de contradiction pour
  l'apprenant ; la description de la 02 fait le lien (« bouton Colonne personnalisée »). « Métrique » est employé au sens
  de la vidéo 08 dans 09 (« J'ajoute une métrique » : choix dans la rubrique « Métriques » du menu) ; en 15 (Sankey) et
  16 (boîte à moustaches) au sens courant de « mesure » (libellé des réglages), sans gêne.
- Ton des vidéos courtes d'origine entre les refontes : 02 (« Super pratique ! », « Rien de plus simple »), 04 (« c'est
  juste bof »), 06 (« Je vous montre », « Génial ! ») restent plus vifs et plus courts que 01, 03, 05, 07 ; 08 est neutre.
  Aucun ne parle de nouveauté ni de version. Jugé **mineur** : les réécrire demanderait des générations ElevenLabs pour
  un gain faible.

### 4. Renvois, prérequis, ordre
- Renvois dits dans les vidéos : aucun vers une autre vidéo dans 01-20, hors l'ouverture de la 07 sur les
  transformations et les métriques (« Pour aller plus loin » : Avancé 13-14 et Intermédiaire 08, juste après). Aucune
  carte « À suivre » sur les planches des 20 vidéos.
- `playlists.json` : « À voir avant » cite toujours des vidéos placées avant (Débutant ou Intermédiaire) ; « Vidéo
  suivante conseillée » = n+1 pour 01-19, Avancé 01 pour la 20 ; prérequis justes (09 → Métriques 08 : la 09 choisit
  bien une métrique enregistrée).
- Enchaînement pour l'apprenant : 01 (expressions) → 02 (l'éditeur) → 03 (if / case) → 04 (réutiliser des
  agrégations) → 05 (le principe de la jointure) → 06 (jointure sur une expression) → 07 (modèles, qui reprend
  jointures + colonnes personnalisées) → 08 (métriques, annoncées en 07) : progression cohérente. 09-17
  (visualisations) puis 18-20 (tableaux de bord) : cohérent.

### 5. Silences et rythme (règle 7)
Silences > 3,5 s dans la voix (`son_fins.py`), chacun regardé sur une bande serrée et dans Whisper mot à mot. 02, 06, 13,
16, 17, 18, 19 et 20 n'en ont aucun ; 03, 04, 05, 08, 14, 15 n'en ont que de 3,5-4,4 s, sur des gestes.
| Vidéo | Passage | Avant | Décision |
|---|---|---|---|
| 07 | 5:05-5:19, troisième question | 8,2 s, voix 5 à 8 s en avance sur les gestes | **recalée** (+5 s) : 6,6 s, voix sur les gestes |
| 07 | 8:26-8:32, nouvelle question pour voir les métadonnées | 6,2 s | gardé : menus et choix lents, annoncés par « Dans une nouvelle question » |
| 11 | 1:29,8-1:36,4 | 6,6 s d'image strictement fixe | **coupé** de 3,6 s (reste 3,0 s) |
| 01 | 4:01-4:06, filtre Quantity | 5,3 s | gardé : choix de la colonne, opérateur, valeur, « Ajouter un filtre », annoncés par « puis Quantity supérieur à 4 » (audit A1 : passage ralenti exprès) |
| 09 | 0:19,5-0:24,7 | 5,1 s | gardé : « Je crée une nouvelle question » puis Nouveau → Question → données → Orders, quatre gestes |
| 10 | 1:00,7-1:07,2, colonnes d'infobulles supplémentaires | 6,5 s | gardé : ajout et retrait de colonnes, l'infobulle change à l'écran, la phrase suivante le commente |
| 12 | 2:33-2:38, tableau avril 2026 / avril 2025 | 5,7 s | gardé : curseur qui montre les deux cellules comparées, juste dites |
| 12 | 3:25-3:30, passage en barres | 5,1 s | gardé : choix du type « Barres », puis le graphique comparé que la voix commente juste après |
| 12 | 4:11-4:17, ordre des séries | 6,7 s | **reste (mineur)** : glisser des séries puis graphique final immobile ≈ 4 s avant « Et voilà… » |
| 17 | 6:55-7:00 | voix présente, mais page blanche 5,4 s | **corrigé** (image, voir détails) |
Aucun passage trop rapide nouveau n'a été vu sur les planches ; mesures du curseur : voir ci-dessous.

Mesure du curseur (`vitesse_curseur.py`, 10 i/s, les 20 vidéos ; sorties hors dépôt). Trajets marqués RAPIDE /
TRAVERSÉE par vidéo : 02 6/4, 03 11/13, 04 10/4, 05 3/0, 06 1/1, 07 40/14, 08 6/4, 09 4/1, 10 7/11, 11 10/3, 12 12/7,
13 2/4, 14 14/8, 15 8/10, 16 2/2, 17 51/34, 18 10/3, 19 26/8, 20 8/0, 01 30/19. Ces
marques sont surtout des **mouvements de caméra** (entrées et sorties de zoom : le curseur suit l'image), des survols de
graphiques (17 : diapositives de graphiques survolées pour montrer les infobulles) et de petits trajets suivis d'un arrêt.
Les plus forts (≥ 400 px en ≤ 0,3 s) ont été regardés un par un à 10 i/s :
| Vidéo | Instant | Mesure | Nature | Décision |
|---|---|---|---|---|
| 03 | 0:39,5 ; 1:00,5 ; 1:36,6 | 565-746 px en 0,27 s, **clic sans arrêt** | gestes réels | **corrigés** (voir détails) |
| 01 | 4:25,5 | 622 px en 0,1 s | entrée de zoom (image floue) | caméra |
| 01 | 5:12,4 ; 6:16,4 | 680 / 625 px en 0,2-0,3 s (dans le zoom ×1,7) | survol vers le regroupement ; survol des barres (infobulles) | mineur, pas de clic |
| 02 | 0:02,4 | 615 px | apparition du curseur au fondu de la miniature | — |
| 07 | 5:11,5 ; 9:13,2 | 853 / 552 px en 0,2 s | erreur de suivi (un point isolé) ; survol vers le haut de l'éditeur | mineur |
| 12 | 1:13,3 | 729 px en 0,1 s | changement de page (graphique → éditeur) | — |
| 17 | 0:16 → 7:17 (9 trajets) | 412-1 339 px en 0,1-0,3 s | survols des diapositives de graphiques, sans clic | mineur |
| 19 | 3:16,2 ; 4:33,3 | 1 165 / 1 786 px en 0,2 s | sortie de zoom (carte des États → tableau de bord entier) | caméra |
| 19 | 6:46,7 ; 7:35,8 | 883 / 425 px en 0,2 s | survol de la table ; vers « Appliquer » dans le zoom (≈ 250 px réels), clic 0,2 s après | mineur |
La partie réelle de la 17 (8:04-9:03, demande §2) n'a aucun trajet signalé.

### 6. Son
- Sonie intégrée des 20 après corrections : −16,0 à −16,6 LUFS. AAC 48 kHz **stéréo** partout ; les deux canaux sont
  presque identiques (mono dupliqué, comme noté par l'intégration) : écart maximal L − R 0,02-0,23 (codage AAC).
- Tics isolés (`clics.py`, bouffée ≤ 10 ms à > −50 dBFS entourée de silence) : **4 trouvés** (02 0:53,0 ; 11 1:59,1 ;
  15 1:39,6 ; 20 1:42,0), tous juste avant un silence numérique (coupe sans fondu) : rendus muets. 0 après correction.
- Aucune coupure de mot aux points de coupe refaits (Whisper mot à mot avant / après, enveloppe à 50 ms).
- « case » (01, 03) : voir le tableau des demandes ; « Sankey » variable (15), « Doohickey » / « Gizmo » prononcés à
  la française (11, 13, 18) : connus (A4), mineurs.

### 7. Miniatures PNG
Les 20 miniatures `miniatures/2-intermediaire/NN.png` (1280×720) regardées en planche : pastille « Intermédiaire »,
titre sur deux lignes lisible, vignette à droite. Les titres longs (05 « Comprendre ce qu'est une jointure », 06
« Jointure sur une expression personnalisée », 07 « Les modèles source unique de vérité ») sont écrits plus petits
mais restent lisibles. **Mineur** : 07 « Les modèles source unique de vérité » se lit sans ponctuation (« Les modèles : »
ou « Les modèles, » serait plus clair) ; vignettes peu parlantes pour 07 (barres violettes) et 08 (page d'accueil) :
à revoir lors d'une prochaine passe d'habillage (il faut alors régénérer la miniature d'ouverture de la vidéo avec
`habiller.py`, ce qui n'a pas été fait ici pour un défaut mineur).

---

# Détails par vidéo corrigée

## 03 — Fonction if (151,00 → 153,77 s)
- Règle 7, relevé `vitesse_curseur.py` à 30 i/s (les autres signalements de la vidéo sont des mouvements de caméra des
  zooms ou de petits trajets dans la formule, suivis d'un arrêt) :
  | Passage (avant) | Geste | Avant | Correction ([`intermediaire/specs/03.json`](intermediaire/specs/03.json), `figer_ralentir.py`) |
  |---|---|---|---|
  | 0:39,47-0:39,73 | de l'éditeur fermé vers la flèche d'aperçu, puis clic | 746 px en 0,27 s, dont un saut de 364 px en une image | ralenti ×2,5 (39,45-39,70) + trajet recomposé 0,35 s pour le saut + arrêt 0,4 s avant le clic |
  | 1:00,47-1:00,73 | du champ du nom vers « Terminé », clic | 565 px en 0,27 s | ralenti ×2,5 + arrêt 0,4 s |
  | 1:36,57-1:36,83 | idem (troisième colonne) | 625 px en 0,27 s | ralenti ×2,5 + arrêt 0,4 s |
- Contrôle : bandes à 10 i/s : le curseur glisse en 0,7-0,8 s et s'arrête sur la cible avant le clic ; voix découpée
  aux silences et recalée (« Dans l'aperçu, chaque commande reçoit son statut » 40,7 s, après le clic ; « puis
  terminé » 61,2-61,6 s, clic à 61,6 s) ; Whisper : répliques entières, « case » toujours entendu « caïs » ;
  −16,5 LUFS ; 0 tic ; fin 1,71 s après la dernière parole, carte officielle (décalée avec le reste).

## 07 — Modèles (636,40 → 636,42 s)
- 5:04-5:21 (partie 2, troisième question) : « Et une troisième, le nombre de lignes par client satisfait. » était dite
  à 306,95-310,95 s, pendant que l'écran montrait encore le graphique précédent ; l'éditeur arrive à 308,7 s, le curseur
  attend jusqu'à 314 s, puis le menu des fonctions s'ouvre (314,0), « Nombre de lignes » est choisi à 315,3, le
  regroupement à 317,3-319,3. La voix avait donc 4,5 à 8 s d'avance, et 8,2 s se passaient sans voix pendant les gestes.
  Fragment 306,6-311,3 (silence de part et d'autre) déplacé de +5,0 s (`deplacer_voix.py`, image copiée) : Whisper après
  « …Je la réutilise. » 304,5 → « Et une troisième, » 311,3 → « le nombre de lignes » 313,6-314,8 (menu ouvert à 314,0,
  « Nombre de lignes » cliqué à 315,3) → « par client satisfait. » 314,8-315,6 → « Pour compter les clients
  satisfaits. » 318,6. Blanc de ce passage : 8,2 → 6,6 s (305,4-311,9 : graphique précédent puis éditeur, avant le geste).
- 8:26-8:32 (6,2 s sans voix) laissé : « Dans une nouvelle question, » tombe sur le menu « Nouveau → Question » et les
  gestes qui suivent (données de départ, « Moyenne de… ») sont visibles et lents ; « les colonnes portent leur nom
  clair » arrive sur la liste des colonnes.

## 11 — Mettre en valeur une seule barre (220,50 → 216,90 s)
- 1:29,8-1:36,4 : après « …l'autre compte toutes les autres catégories dans une autre couleur. », 6,6 s sans voix sur
  le tableau Nombre par Category, **image strictement fixe** de 86,0 à 94,7 s (aucune différence d'image > 8 niveaux) et
  curseur immobile. 3,6 s retirées (90,6-94,2 s, `couper_fixe.py`, réencodage crf 17) : raccord invisible (différence
  d'image ≤ 1 niveau au point de coupe), silence numérique des deux côtés. Blanc restant : 3,0 s. Whisper :
  « …dans une autre couleur. » 89,3 → « Retour à l'éditeur. » 92,6.
- 1:59,14 (2:01 dans la sortie : 115,54 s) : tic isolé rendu muet.
- Reste (mineur) : les 35 s d'explication « une série, une seule couleur » se font sur le même tableau (1:00-1:35) :
  c'est le sujet, la voix l'explique ; l'image ne bouge pas mais n'est pas vide.

## 17 — Graphiques trompeurs (556,00 s, inchangée)
- 6:54,9-7:00,3 : entre la diapositive du paradoxe de Simpson et le panneau « Facteur de confusion / Médiateur »,
  **5,4 s de page blanche** (seul le petit titre « Facteur de confusion ou médiateur ? » en haut à gauche), pendant
  « …ou un médiateur. Un facteur de confusion, lié à la mesure, biaise l'échantillon. ». Les images 12447-12609 sont
  remplacées par la première image du panneau (420,33 s, `tenir_image.py`) : le panneau, dont la colonne de gauche
  s'intitule « Facteur de confusion — part du mobile fixée par le serveur publicitaire », apparaît sur « ou un
  médiateur » et reste pendant que la voix le décrit. Son copié, même nombre d'images (16 680), images identiques
  ailleurs (écart moyen ≤ 0,04 niveau, réencodage crf 17), −16,2 LUFS.

## 02, 15, 20 et 11 — tics
Bouffées de 10-15 ms (−27 à −38 dBFS) juste avant un silence numérique (coupe sans fondu d'un fragment de voix), dans un
blanc : 02 à 0:53,00 ; 11 à 1:59,14 ; 15 à 1:39,58 ; 20 à 1:42,01. Rendues muettes à l'échantillon près
(`muet.py`, `aeval` sur t−15 ms → t+10 ms ; image copiée, son réencodé AAC 192k stéréo). `clics.py` : 0 tic sur les
quatre après correction. NB : un premier essai avec `volume=…:enable=` laissait passer les tics (l'option `enable` ne
s'applique qu'à la trame audio entière, ≈ 21 ms).

## Ce qui a été vérifié sans changement
- 01, 04-06, 08-10, 12-14, 16, 18, 19 : planches complètes, transcription, fin, logo, son : conformes (constats mineurs
  dans le tableau).
- Format : 20 × 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz **stéréo**.

## Pour RETEX (à fusionner par le chef d'orchestre)
1. **Couper ou faire taire un tic avec `volume=…:enable='between(t,…)'` ne marche pas** : l'option `enable` s'évalue
   par trame audio (≈ 21 ms à 48 kHz), le tic passait. Utiliser `aeval='val(ch)*not(between(t\,a\,b))':c=same`
   (à l'échantillon près) : `qa-globale-2026-12/intermediaire/muet.py`.
2. **Les transcriptions horodatées par segment (`integration/transcriptions/`) sont décalées de 0,5 à 2,5 s** : ne pas
   s'en servir pour placer une coupe ou un déplacement de voix ; refaire Whisper mot à mot sur l'extrait (`extrait.py`).
3. **Un écran vide peut se cacher sous une voix continue** : la recherche des silences ne le trouve pas. Sur les
   planches, chercher aussi les images presque blanches (17 : panneau de motion design qui n'apparaissait qu'après
   5,4 s de page vide).
4. **Voix en avance sur le geste après un allongement de l'image** (07) : même cause que RETEX §78 (ralentis sans
   recalage de la voix) ; la chercher dans les silences > 5 s où la phrase précédente décrit déjà le geste suivant.
