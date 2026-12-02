# qa-globale — QA finale de la playlist Débutant assemblée (vague 3, V3-3)

Branche : `claude/debutant-qa-globale` (depuis `claude/charming-shannon-pidryf`, commit 5781f3f « assemblage final »).
Objet : les 21 vidéos de `videos_fr_entreprise/1-debutant/`, regardées dans l'ordre comme un débutant qui enchaîne la
playlist, contre les demandes d'origine de `CONSIGNE.md` (S1-S8, vague 2, règle 7). Numéros = numérotation actuelle
(01-21) ; l'ancien numéro de `CONSIGNE.md` est rappelé entre crochets.

Méthode (scripts dans [`qa-globale/`](qa-globale/), transcriptions dans [`qa-globale/transcriptions/`](qa-globale/transcriptions/)) :
- planches de toute la vidéo à 1 image / 3 s, puis bandes à 1,5-2 images/s sur chaque passage suspect, images pleine
  résolution aux moments clés (fins, logos, silences) ;
- transcription Whisper `small` (fr) complète des 21 vidéos, mots horodatés ;
- son : LUFS intégré (ebur128), silences > 3,5 s (−45 dB), enveloppe 5-50 ms aux bornes de mots, recherche des « tics »
  isolés dans les blancs (`clics.py`) ;
- fins : écart image par image avec la carte `carte_fin.png`, fondu et tenue mesurés, dernière parole (`fins.py`, `fin_mse.py`) ;
- logo : détecteur de grilles de points sur toute la vidéo à 2 images/s (`logos.py`) : relève le motif de chaque grille
  de 12 points ou plus et le compare au vrai motif `..o.. / xooox / xxoxx / xoxox / xooox / ..o..` ;
- docs : liens `.mp4` des trois documents résolus sur disque, « À voir avant » / « Vidéo suivante » de chaque description
  comparés à l'ordre réel.

Gravité : **bloquant** (gênant pour un spectateur, à corriger avant publication), **moyen**, **mineur**.

## Récapitulatif

| N° | Vidéo [ancien n°] | Verdict | Corrigé ici | Reste à faire |
|---|---|---|---|---|
| 01 | Metabase en 3 minutes [01+02] | conforme | — | mineur : 2 pauses de 3,5-4,6 s au milieu d'une phrase (1:25, 1:50), déjà notées par qa-ouverture |
| 02 | Concepts clés [03] | **corrigé** | voix 4 s en avance sur les clics de « Résumer » (1:51, 7,7 s sans voix) : demi-réplique recalée ; 2ᵉ passe : 3:09-3:20 et 4:23 recalés aussi (blancs 7,0 → 5,7 s et 5,6 → 4,2 s) | — |
| 03 | Poser une question [05] | **corrigé** | « Merci d'avoir regardé et à bientôt ! » dit puis affiché, logo à points de fondu avant la carte : fin coupée après « Simple, non ? » | — |
| 04 | Filtrer des données [06] | **corrigé** | l'image partait vers le logo à points pendant « Et bon filtrage ! » : dernière image tenue jusqu'à la carte | — |
| 05 | Résumer des données [07] | **corrigé** | « Merci d'avoir regardé et à bientôt » + logo à points avant la carte : fin coupée ; tic à 1:04,7 | — |
| 06 | Choisir le bon graphique [08] | conforme | — | — |
| 07 | Graphique en barres [09] | **corrigé** | « Merci d'avoir regardé. » dit juste avant la carte « Merci d'avoir regardé ! » : retiré | — |
| 08 | Graphique en anneau [11] | conforme | — | — |
| 09 | Camembert lisible [12] | **corrigé** | « et regroupons par plat » dit 7 s avant le geste (8,8 s sans voix) : recalé sur le geste ; la carte de fin arrivait 0,1 s après « À bientôt ! » : marge de 1 s rétablie | mineur : 6 s sans voix restent pendant le choix de la colonne Commandes |
| 10 | Tableau croisé dynamique [13] | **corrigé** | « puis par catégorie de produit » dit 5 s avant le clic (10,2 s sans voix) : recalé ; 2ᵉ passe : six autres fragments recalés (1:18-1:27, 1:52, 2:03-2:20), plus long blanc 7,9 → 5,3 s | — |
| 11 | Cartes d'indicateurs [14] | **corrigé** | **faux logo à points** dans la maquette « Pilotage des ventes » (0:05-0:11) | — |
| 12 | Créer un tableau de bord [15] | conforme | — | mineur : « voyez notre vidéo dédiée » (1:25) vise « Poser une question » (03, déjà vue) |
| 13 | Enregistrer une question [16] | conforme | — | — |
| 14 | Filtres de tableau de bord [17] | **corrigé** | **écran vide 5,5 s puis logo à points 5 s** sous la conclusion, « Et bien plus encore. » isolé : tableau de bord tenu, phrase avancée | mineur : 10,9 s sans voix à 4:04 (ajout du filtre Titre, gestes lents et visibles) |
| 15 | Regroupement temporel [19] | conforme | — | — |
| 16 | Filtres sur cartes et titres [20] | conforme | — | — |
| 17 | Exporter les données [21] | **corrigé** | tic à 0:27,8 | — |
| 18 | Abonnement PDF [23] | conforme | — | — |
| 19 | Alerte [24] | conforme | — | mineur : « voyez les abonnements » vise la 18, vue juste avant (renvoi en arrière, correct) |
| 20 | Trouver ses données [04] | conforme | — | — |
| 21 | Raccourcis clavier [25] | **corrigé** | tic à 0:05,2 | — |

Docs : **corrigés** (README : tableau des vidéos renommées avec d'anciens numéros et titres ; phrase « mentions Pro /
Enterprise conservées » précisée ; durées de `playlists.json`, PLAYLISTS.md et README régénérés ; RETOUCHES.md complété).

Aucune génération ElevenLabs : toutes les corrections de voix réutilisent la voix livrée (fragments déplacés ou coupés).

## Contrôles transverses

### 1. Demandes d'origine (CONSIGNE.md)
| Demande | Vérification | Résultat |
|---|---|---|
| S1 : une seule ouverture ≈ 3 min, 1920×1080, sans configuration du compte ni « Intégrer » | 01 : 3:04, 1920×1080, transcription complète | conforme (« Intégrer » visible un instant dans le menu Partager, non dit) |
| S2 : 02 « Concepts » lisible (2:30-2:50) | planches ; un geste toutes les 1,2-1,5 s | conforme ; voix recalée en plus à 1:51 (ci-dessous) |
| S3 / S4 : anneau et export en horizontal | ffprobe : 21 vidéos en 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz | conforme |
| S5 : cartes d'indicateurs plus lentes | planches 11 | conforme ; faux logo corrigé |
| S6 : 13 « Enregistrer » réécrite, sans version ni nouveauté | transcription : problème → solution → pas à pas → rangement → conclusion | conforme |
| S7 : 15 « Regroupement temporel » expliqué d'emblée, sans colonnes calculées | transcription 0:00-0:20 | conforme |
| S8 : Pro retiré de 20 | transcription + planches (barre latérale : pas d'« Analyses d'utilisation », pas de modèles vérifiés) | conforme |
| S8 : 03 coupée à 4:01, pas d'expression personnalisée dans la voix | transcription : aucune occurrence | conforme (libellé visible dans les listes : autorisé) ; fin reprise ici |
| S8 : « Est » prononcé [ɛ] (04) | spectre 4-8 kHz après la voyelle à 1:22,4 et 1:27,1 : ≤ 14 % de l'énergie, pas de sifflante ni de [t] | conforme (Whisper écrit « est » par contexte) |
| S8 : 06 voix dès le début, « Eh oui, je sais ! » remplacée, coupe à 4:38 | voix à 0,18 s ; phrase absente | conforme |
| S8 : 07, 09, 10, 12, 16 coupées ; 18 sans SSO ; 21 resserrée | durées, transcriptions | conforme |
| Intégration : 02, 10, 18, 22 supprimées ; 20 avant les raccourcis | liste des fichiers, ordre | conforme |
| Aucune mention version / nouveauté / YouTube / Pro / Enterprise dans la voix | recherche dans les 21 transcriptions | conforme (« Désormais » en 02 et 09 = « à partir de maintenant », sans lien avec une version) |

### 2. Fins et carte « Merci d'avoir regardé ! »
Après correction, les 21 vidéos finissent de la même façon : dernière parole, **0,6 à 1,1 s** d'image de contenu, fondu
de 0,3 s, carte (vrai logo complet) tenue 2,7 s pleine + fondu = 3,0 s, en silence. Plus aucun « Merci d'avoir regardé »
dit (03, 05, 07), plus aucun logo à points ni écran vide avant la carte (03, 04, 05, 14). La 19 garde sa carte
récapitulative « À retenir » (vrai logo), dite par la voix, avant la carte de fin : pas de double remerciement.

### 3. Logo
Détecteur sur les 21 vidéos : toutes les grilles relevées ont le vrai motif (cartes de titre 01, 03, 04, 05, 07, 08, 11,
12, 16, 17, 19, 20 ; disque de la 19 ; carte de fin), **sauf la maquette « Pilotage des ventes » de la 11** (petit logo
de 9 px de pas, 0:05,1-0:11,2) : motif inventé `..x.. / oxxxo / xxxox / oxxxo / xxxxx` → corrigé. Cause : `cartes.py` de
`kpi-cards` avait été corrigé (9a39e0d) mais le calque `cartes/sch_cadre.png` n'avait pas été régénéré ; il l'est
(seule la zone du logo, même dessin que `cartes.py`). Les grilles « toutes pâles » relevées par le détecteur sont des
images de fondu.

### 4. Renvois vers d'autres vidéos
| Vidéo | Phrase | Cible | Verdict |
|---|---|---|---|
| 11 | « À suivre, notre vidéo « Créer un tableau de bord ». » | 12, juste après | conforme |
| 12 | « Pour créer une question, voyez notre vidéo dédiée. » | 03 (avant) | mineur : la cible existe mais est déjà vue ; laissé (une génération pour « comme vu dans… » n'apporte presque rien) |
| 12 | « On peut ajouter des filtres… on y reviendra. » / « Nous en reparlerons dans une autre vidéo. » | 14, après | conforme |
| 19 | « Pour recevoir un tableau de bord à date fixe, voyez les abonnements. » + « Voir aussi » de la carte « À retenir » | 18, juste avant | conforme (comparaison voulue) |
| 01, 21 | « à vous de jouer », « À bientôt ! » | — | conforme (pas d'appel YouTube) |

### 5. Silences et rythme (règle 7)
Silences > 4 s mesurés sur les 21 vidéos ; chacun regardé à l'image. Seuls ceux où la voix est **en avance** sur le geste
qu'elle décrit ont été corrigés (02, 09, 10) ; ceux qui accompagnent un geste lent, déjà annoncé, sont gardés.
| Vidéo | Passage | Avant | Après | Décision |
|---|---|---|---|---|
| 02 | 1:51 « puis le nombre de lignes par mois et par catégorie de produits » | 7,7 s sans voix, phrase dite 4 s avant les clics | phrase à 1:51,3-1:55,0, sur les clics ; blancs de 4,1 et 3,6 s | recalée (+4,0 s) |
| 02 | 3:09-3:20 enregistrement puis ajout de 4 cartes ; 4:23 regroupement par Plan | 7,0 s ; 5,6 s | 5,7 s ; 4,2 s | recalés (2ᵉ passe), voir détails |
| 04 | 2:13 bouton Filtre | 3,6 s | — | pas gênant |
| 09 | 0:24 « et regroupons par plat » | 8,8 s, phrase 7 s avant le clic sur Plat | phrase à 0:28,8, sur l'ouverture de la liste ; blancs de 6,1 et 2,7 s | recalée (+6,0 s) |
| 10 | 0:36 « puis par catégorie de produit » | 10,2 s, phrase 5 s avant le clic sur Category | phrase à 0:39,3-0:41,2 (clic à 0:41,3) ; blancs de 6,0 et 5,2 s | recalée (+5,05 s) |
| 10 | 1:20, 1:59, 2:15 | 6,3 / 5,4 / 7,9 s | 3,2 / 3,9 / 5,3 s (plus long blanc) | recalés (2ᵉ passe) ; 0:27 (5,2 s) gardé : la voix y est déjà sur les gestes |
| 12 | 1:50, 3:39 | 4,1 / 4,0 s | — | pas gênants |
| 14 | 4:04 ajout du filtre Titre | 10,9 s | — | **reste (mineur)**, voir détails |
| 07, 11, 03, 05 | blancs de 3,3 à 4,2 s | — | — | pas gênants (navigation, menus) |

Aucun passage nouvellement trop rapide repéré sur les planches (les mesures fines du curseur sont celles des audits
a/b/c et des QA a/b/ouverture, non refaites ici).

### 6. Raccords, chargements, son
- Raccords : aucun saut visible sur les planches hors fondus voulus ; images floues = transitions de zoom (01 2:48,
  05, 09, 12, 14, 17, 20), courtes.
- Chargements : 05 à 0:51 (« Supprimer le filtre », graphique grisé ≈ 0,5 s), 07 à 1:12 (« On fait de la science… »),
  14 à 2:15 (squelette du tableau de bord après sauvegarde ≈ 0,5 s) : brefs, d'origine, laissés.
- Le rond bleu ▶ « Ctrl + enter » de la 04 (3:30-3:57) est le vrai bouton « relancer la requête » de Metabase, dont la
  voix parle : conforme.
- Son : −15,9 à −16,7 LUFS intégré (carte silencieuse comprise) ; 3 tics isolés trouvés et rendus muets (05 1:04,67 ;
  17 0:27,84 ; 21 0:05,24 : bouffées de 5-15 ms à −38/−47 dBFS dans un blanc, jonctions de fragments) ; aucune coupure
  de mot aux coupes refaites (enveloppe à 50 ms : silence numérique de part et d'autre).
- Saccades des ralentis : non mesurées image par image ici (audit-b/c : ×2,5 à ×3,5 au plus) ; rien de visible sur les planches.

### 7. Documents
- Liens `.mp4` : 6 (README), 63 (PLAYLISTS.md), 34 (RETOUCHES.md), tous résolus sur disque.
- Descriptions : « Vidéo suivante conseillée » = vidéo n+1 pour les 21 (la 21 renvoie à Intermédiaire 01) ; tous les
  « À voir avant » visent une vidéo antérieure ; titres cités = titres réels ; aucune mention Pro / version / SSO /
  expression personnalisée.
- README : le tableau « Six vidéos renommées » affichait d'anciens numéros et titres (« 20 - Filtres… », « 19 -
  Regroupement temporel - un tableau de bord Metabase par mois ou année », « 16 - Enregistrer… ») pour des liens
  justes (16, 15, 13) : textes corrigés. « Les mentions Pro / Enterprise sont volontairement conservées » : précisé
  (Intermédiaire et Avancé seulement).
- Durées : mises à jour dans `playlists.json` pour les 10 vidéos retouchées (`qa-globale/maj_durees.py`), puis
  `generer_docs.py` relancé : playlist Débutant 63:27 → **63:15** (3 806,68 → 3 795,40 s), total des trois playlists 194:16.

---

# Détails par vidéo corrigée

## 02 — Concepts clés (342,00 → 342,02 s)
- 1:47-1:58 : la voix dit « puis le nombre de lignes par mois et par catégorie de produits » à 1:47,3-1:51,0 ; les clics
  (Nombre de lignes 1:51, Created At par mois 1:53-1:54, Category 1:58) suivent avec 7,7 s sans voix. Fragment
  107,30-111,05 s (silence de part et d'autre) déplacé à 111,30 s. Whisper : « …les 12 derniers mois. » 106,7 → « Puis le
  nombre de lignes par mois et par catégorie de produits. » 111,0-114,5 → « La requête est prête ? » 118,1. Image copiée.
- 2ᵉ passe (demande du chef d'orchestre), relevé des gestes à 2 images/s :
  - « Et je l'enregistre dans le même tableau de bord. » (187,03-189,53) dite pendant le premier dialogue : reposée à
    188,80, sur le choix du tableau de bord (190-191) ;
  - « Ajouter d'autres graphiques pour étoffer votre tableau de bord. » (194,27-197,70) dite avant l'ouverture de la liste
    (196,5) et le premier ajout (199,5) : reposée à 196,80 ;
  - « comme ce score par plan. » (261,85-263,18 ; coupe à −58 dB, souffle) dite au choix de Plan puis 4 s d'image
    immobile avant le graphique (267) : reposée à 266,00, sur l'apparition du graphique.
  Blancs : 3:11-3:17 5,7 s (dialogue de choix, curseur visible), 3:20-3:24 4,4 s (deux dernières cartes), 4:22-4:26
  4,2 s. Whisper : les trois phrases entières à leur nouvelle place ; −16,3 LUFS ; aucun tic.

## 03 — Poser une question (245,43 → 241,97 s)
- Fin : « Simple, non ? » (238,25) puis « Merci d'avoir regardé et à bientôt ! » (239,5-241,7) pendant que l'image partait
  en fondu vers le logo à points (240,8-242,5), puis la carte « Merci d'avoir regardé ! ». Coupe à 239,25 (1,0 s après
  « non ? », 0,25 s avant « Merci », dans un silence numérique), carte ajoutée par `ajouter_carte_fin.py`. Dernier son
  à 238,22 ; image de contenu jusqu'au fondu (vérifié à d−4, d−3,1, d−2,85, d−1).

## 04 — Filtrer des données (322,00 → 322,07 s)
- Fin : « Et bon filtrage ! » (317,2-318,35) tombait sur le fondu de `composer.py` vers le logo à points (318,0-319,2).
  Image de contenu arrêtée à 317,95 et tenue (2 s) jusqu'à la coupe 319,35, puis carte. Contrôle : écart-type de l'image
  constant (10,8) jusqu'au fondu de la carte, plus de grille de points.
- « Est » : contrôle au spectre (voir plus haut), conforme.

## 05 — Résumer des données (267,50 → 263,97 s)
- Fin : « Vos données ont beaucoup à vous apprendre. » (260,25) puis « Merci d'avoir regardé et à bientôt. » (261,75)
  sur le fondu vers le logo à points (262,9-264,6). Coupe à 261,25. Carte ajoutée.
- 1:04,67 : tic de 10 ms à −44 dBFS dans un blanc, rendu muet (64,655-64,69).

## 07 — Graphique en barres (307,97 → 305,70 s)
- Fin : « Créer et personnaliser vos graphiques, c'est facile. » (302,25) puis « Merci d'avoir regardé. » (303,05) juste
  avant la carte qui dit la même chose. Coupe à 303,00 (0,75 s après « facile », silence numérique). Carte ajoutée.

## 09 — Camembert lisible (126,37 → 127,00 s)
- 0:21-0:33 : « prenons la somme de commande et regroupons par plat » dite d'un bloc (21,0-24,05), puis 8,8 s sans voix
  pendant le choix de Commandes (0:24,5), l'ouverture de « regrouper par » (0:27,5) et le clic sur Plat (0:31,5).
  « et regroupons par plat » (22,80-24,05) déplacé à 28,80 : il tombe sur l'ouverture de la liste. Enveloppe : silence de
  22,80 à 28,80 et de 30,05 à 32,78 (« Puis, Visualiser »).
- Fin : « À bientôt ! » finit à 123,30 et le fondu vers la carte commençait à 123,40 (0,1 s, mesuré au contrôle final
  « voix → fin » des 21 vidéos). Dernière image (123,35) tenue, coupe à 124,30, carte. Dernier son à 123,25.
- 2ᵉ passe : les 6 s restantes (22,8-28,8) laissées. « prenons la somme de commande » (21,0-22,8) tombe sur le menu
  « Somme de… » (21-22,5) et le choix de Commandes suit à 24,5 ; « somme » et « de commande » ne sont séparés par aucun
  silence, une coupe dans le mot serait audible.

## 10 — Tableau croisé dynamique (149,38 → 149,40 s)
- 0:34-0:46 : « regroupé par année, puis par catégorie de produit » (32,2-36,2), puis 10,2 s sans voix ; le clic sur
  Category n'a lieu qu'à 0:41,3, celui sur State à 0:47,8 (« et enfin par état » à 45,8, déjà bien placé). « puis par
  catégorie de produit » (34,25-36,20) déplacé à 39,30 (fin à 41,25, sur le clic).
- 2ᵉ passe (demande du chef d'orchestre) : gestes relevés à 2-4 images/s, six fragments déplacés d'un coup
  (`qa-globale/deplacer_voix_multi.py`, coupes dans le silence numérique, image copiée) :

  | Fragment (avant) | Geste | Nouvelle place |
  |---|---|---|
  | « et les catégories forment les colonnes. » 78,55-80,52 (fin de « Sur deux niveaux d'entête… », 0,4 s de silence entre les deux) | survol des en-têtes Doohickey → Widget, 81,5-83,5 | 81,30 |
  | « Chaque ligne a son total dans la colonne de droite. » 86,72-89,42 | colonne « Totaux pour la ligne », 84-86,5 | 84,40 |
  | « et on désactive afficher les totaux » 112,35-114,52 | menu ouvert 113,75, bascule coupée 116,25 | 114,30 (fin 116,47) |
  | « Utile, mais une autre disposition peut en dire plus. » 124,68-128,13 | menu refermé 123 | 123,20 |
  | « Par exemple, on peut préférer les états en colonne » 128,88-131,88 | State glissé en colonnes, 135-136,5 | 131,90 |
  | « et les catégories et les années en ligne. » 132,23-134,72 | Category glissé en lignes, 138-139,5 | 137,80 |

  Blancs après : 1:18 3,2 s, 1:27 2,6 s, 2:00 3,9 s, 2:07 5,3 s (curseur qui va chercher State dans le panneau ; plus
  rien à dire avant le glisser), 2:15 3,0 s. Avant : 6,3 / 5,4 / 7,9 s. Whisper : les phrases entières dans l'ordre,
  « Par exemple… en ligne » d'un trait à 2:11-2:20 ; −16,3 LUFS ; aucun tic.
- 0:27 (5,2 s, ouverture de « regrouper par ») laissé : « La somme du sous-total » tombe sur le choix de la fonction (25)
  et « regroupé par année » sur le choix de l'année (32-34) ; déplacer l'un ou l'autre les décalerait.

## 11 — Cartes d'indicateurs (107,47 s, inchangée)
- 0:05,1-0:11,2 : maquette « Pilotage des ventes » (calque `sch_cadre.png`) avec un petit logo au motif inventé.
  Calque corrigé dans `projets/kpi-cards/cartes/sch_cadre.png` (zone 270-326 × 180-242 repeinte en blanc, logo redessiné
  comme `cartes.py` : pas 9 px, rayon 3, `#4F9CE2` / `#BED7F0`). Vidéo : différence (nouveau − ancien) ajoutée sur cette
  zone, pondérée par l'opacité du calque mesurée sur chaque image (fondu d'entrée 5,07-5,37 s, de sortie 11,05-11,25 s) ;
  ré-encodage crf 17, son copié. Détecteur relancé à 10 images/s sur 4,5-12 s : seul le vrai motif.

## 14 — Filtres de tableau de bord (344,90 → 342,10 s)
- Fin : après « …d'un clic sur un graphique. » (336,7), l'image passait à un **écran vide** dès 331,0 (sous « Les placer
  dans des cartes de texte… »), puis au logo à points de 336,5 à 342 ; « Et bien plus encore. » arrivait seul à 340,35,
  sur le logo. Correction : dernière image du tableau de bord (330,87) tenue jusqu'à la coupe ; son gardé jusqu'à 336,80,
  0,5 s de blanc, « Et bien plus encore. » (340,30-341,40) placé à 337,30 ; coupe 1 s après, carte.
- **Reste (mineur)** : 4:04-4:15, 10,9 s sans voix pendant l'ajout du filtre Titre (mode édition, type de filtre, deux
  cartes reliées à Title, sauvegarde), juste après « J'ajoute vite un filtre titre. Sur le titre des produits. ». Gestes
  lents et lisibles ; une réplique « Je le relie aux deux cartes, colonne Title, puis j'enregistre. » placée à 4:07 les
  décrirait (1 génération ElevenLabs) : non faite, le passage n'est pas un défaut de vitesse.

## 17 — Exporter les données (47,00 → 47,02 s) et 21 — Raccourcis clavier (40,83 → 40,85 s)
- Tic isolé rendu muet : 17 à 0:27,84 (jonction d'un fragment de voix et d'un silence numérique, −47 dBFS) ; 21 à 0:05,24
  (−38 dBFS). Image copiée.

## Ce qui a été vérifié sans changement
- 01, 06, 08, 12, 13, 15, 16, 18, 19, 20 : planches complètes, transcription, fin, logo, son : conformes (constats
  mineurs dans le tableau).
- Format : 21 × 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz mono ; pistes image et son de même durée (écart ≤ 0,02 s).
- Carte de fin : la même image (`carte_fin.png`) sur les 21, vrai logo complet.

## Pour RETEX
Ajouté à `docs/RETEX.md` §78 : vérifier les fins après l'ajout de la carte (« Merci » dit, logo de fondu de
`composer.py`, écran vide) ; un correctif de `cartes.py` ne régénère pas les PNG déjà produits (détecteur de logo) ; la
voix prend de l'avance quand on ralentit l'image ; `ajouter_carte_fin.py` accepte maintenant un `.mkv`.
