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
| 02 | Éditeur de colonne calculée [04] | **corrigé** | tic à 0:53,0 | mineur : ton « nouveauté » (« Super pratique ! », « Rien de plus simple ») ; « fonctions de conversion… en date » |
| 03 | Fonction if [05, L2] | conforme | — | — |
| 04 | Réutiliser ses agrégations [06] | conforme | — | mineur : carte de titre « Référencer des agrégations déjà définies » (connu) ; « c'est juste bof » |
| 05 | Comprendre ce qu'est une jointure [07] | conforme | — | mineur : ≈ 1 s de fond gris vide à 1:36,5 (transition d'origine) |
| 06 | Jointure sur une expression personnalisée [08] | conforme | — | mineur : détour « 1 = 1 » puis remplacement, sans dire pourquoi ; « Génial ! » |
| 07 | Modèles [09, R6] | **corrigé** | « Et une troisième, le nombre de lignes par client satisfait » dite 5 à 8 s avant les gestes (5:07-5:11, puis 8,2 s sans voix) : recalée sur les gestes | mineur : persistance « activée par un administrateur » citée (sans écran d'administration) ; miniature PNG « Les modèles source unique de vérité » sans ponctuation |
| 08 | Métriques [10] | conforme | — | — |
| 09 | Plusieurs regroupements par date [12] | conforme | — | — |
| 10 | Infobulles personnalisées [16] | conforme | — | mineur : ouverture « Bonjour à tous… » de 30 s sur le même graphique (seul le curseur bouge) |
| 11 | Mettre en valeur une seule barre [14] | **corrigé** | 6,6 s d'image figée sans voix (1:29,8-1:36,4) : 3,6 s retirées ; tic à 1:59,1 | mineur : 35 s d'explication sur le même tableau (1:00-1:35) |
| 12 | Graphique d'une année sur l'autre [15] | conforme | — | mineur : 6,7 s de graphique fini sans voix avant « Et voilà… » (4:11-4:17) |
| 13 | Figer lignes et colonnes [17] | conforme | — | — |
| 14 | Cartes géographiques [13] | conforme | — | — |
| 15 | Diagramme de Sankey [18] | **corrigé** | tic à 1:39,6 | mineur : « Sankey » prononcé de façon variable (connu, A4) |
| 16 | Boîte à moustaches [19] | conforme | — | — |
| 17 | Graphiques trompeurs [20, L2] | **corrigé** | 5,4 s d'écran blanc (seul un petit titre) sous « Un facteur de confusion, lié à la mesure… » (6:54,9-7:00,3) : le panneau « Facteur de confusion / Médiateur » qui suivait est affiché dès 6:54,9 | mineur : 33 s sur le même graphique « baleine » (5:42-6:15) |
| 18 | Combiner des graphiques [21] | conforme | — | mineur : carte de titre « D'autres façons de visualiser » (connu) |
| 19 | Tableaux de bord interactifs [23, R2] | conforme | — | mineur : diapositive « Au programme » presque vide pendant 12 s (0:03-0:14) |
| 20 | Événements [24, R3] | **corrigé** | tic à 1:42,0 | — |

Aucun défaut **bloquant** trouvé. Aucune génération ElevenLabs (0 caractère) : toutes les corrections réutilisent la
voix et les images livrées.

**À reporter par le chef d'orchestre** (durées, `playlists.json`, PLAYLISTS.md, README) : seule la **11** change de
durée, **220,50 → 216,90 s** (3:41 → 3:37) ; 07 : 636,40 → 636,42 s (réencodage du son, même durée à l'image près) ;
02, 15, 17, 20 : durée inchangée. Aucun titre ni fichier renommé.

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
RESULTATS_CONTROLES

### 2. Logo
RESULTATS_LOGOS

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
  carte « À suivre » (seules 04, 06, 08, 09, 11, 13, 18 ont une carte de titre animée d'origine, sans renvoi).
- `playlists.json` : « À voir avant » cite toujours des vidéos placées avant (Débutant ou Intermédiaire) ; « Vidéo
  suivante conseillée » = n+1 pour 01-19, Avancé 01 pour la 20 ; prérequis justes (09 → Métriques 08 : la 09 choisit
  bien une métrique enregistrée).
- Enchaînement pour l'apprenant : 01 (expressions) → 02 (l'éditeur) → 03 (if / case) → 04 (réutiliser des
  agrégations) → 05 (le principe de la jointure) → 06 (jointure sur une expression) → 07 (modèles, qui reprend
  jointures + colonnes personnalisées) → 08 (métriques, annoncées en 07) : progression cohérente. 09-17
  (visualisations) puis 18-20 (tableaux de bord) : cohérent.

### 5. Silences et rythme (règle 7)
RESULTATS_SILENCES

### 6. Son
RESULTATS_SON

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

DETAILS

## Ce qui a été vérifié sans changement
- 01, 03-06, 08-10, 12-14, 16, 18, 19 : planches complètes, transcription, fin, logo, son : conformes (constats mineurs
  dans le tableau).
- Format : 20 × 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz **stéréo**.

## Pour RETEX (à fusionner par le chef d'orchestre)
RETEX
