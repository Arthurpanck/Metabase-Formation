# QA finale : « Modèles Metabase : une source unique de vérité » (R6)

Vidéo contrôlée : `videos_fr_entreprise/_refontes/models-single-source-of-truth/video.mp4`, 639,57 s.
Contrôleur : sous-agent QA indépendant, 2 décembre 2026. Aucun fichier du dépôt n'a été modifié hors de `travail/r6/qa_finale/`.

## Verdict : **LIVRABLE AVEC RÉSERVES**

Aucun défaut bloquant. Les neuf demandes de l'utilisateur sont tenues, sauf deux points partiels. Le premier est (e) : les filtres et Metabot sont cités et illustrés en motion design, mais pas montrés dans l'interface. Le second est (c) : il reste un passage désynchronisé et quelques gestes vifs. **Deux corrections sont recommandées avant livraison** (désynchronisation à 503-518 s, pause muette sur un notebook figé à 361-367 s), plus une erreur dans la fiche (`duree_s`).

Pièces produites : planches `pl/p01-p43.png` (2 i/s, toute la vidéo, toutes regardées), bandes `bandes/` (4 à 10 i/s), `whisper.json` (medium, fr), `suivi.json` et `suivi.log` (curseur, 10 i/s, 140-560 s), images `img/`.

---

## 1. Contrôles globaux

| Contrôle | Mesure | Verdict |
|---|---|---|
| Format | H.264 1920×1080, 30 i/s ; AAC 48 kHz **mono** ; 639,57 s | OK (mono, comme les autres refontes) |
| Niveau sonore | Intégré **−16,2 LUFS**, LRA 5,9 LU, crête vraie −1,4 dBFS | OK (−16 ±1) |
| Début | 0 s : fondu d'entrée du titre « Les modèles » ; voix dès 0,0 s | OK |
| Fin | Dernier mot (« à jour ») à 638,94 s, fin à 639,57 s, soit **0,63 s** ; dernière image : récapitulatif | OK |
| Miniature / carte de fin | Aucune | OK |
| Glossaire (`glossaire.py verifier … --ecran travail/r6/dbg/complet2`) | **Avertissements bloquants : 0** | OK |
| Répliques (Whisper ↔ `script_fr.json`, 74) | Les 74 sont présentes, dans l'ordre, sans doublon, sans coupure ni chevauchement | OK |
| Mention de version (« nouveau », « depuis 5x ») | Aucune à la voix ; « + Nouveau » n'apparaît que comme bouton de l'interface | OK |
| Appel YouTube | Aucun (la vidéo intégrée de la page Modèles est masquée, 136-143 s) | OK |
| URL dite ou montrée | Aucune (seulement les liens « Lire la documentation » et « Rechercher "enquête" dans la documentation Metabase », sans adresse) | OK |
| Offre Cloud / Pro | Aucune | OK |
| Administration montrée | Aucune page ni section d'administration | OK |
| Texte anglais d'interface | Seulement les données de la base d'exemple (Invoices, Feedback, Accounts, Payment, Rating, Plan, Sample Database), annoncées et lues telles quelles (écart connu) | OK |
| Motion design et données | Comparé à `anim/donnees.json` : notes 3,36 / 3,44 / 3,42, Forte valeur 3,44 / Standard 3,36, 361 « Non » / 281 « Oui », règle passée à 1 500 $ (3,46 / 3,36), lignes 39 = 2 639,03 $ et 87 = 1 492,7 $ « Forte valeur ». Cohérent avec les infobulles filmées (Premium 3,42 vers 285 s ; Forte valeur 3,44 et Standard 3,36 vers 302-305 s). Aucune faute d'orthographe vue | OK |
| Silences de plus de 2,5 s (−40 dB) | 22 au total : 141,9 (4,8) ; 166,9 (4,0) ; 179,9 (3,8) ; 184,9 (3,0) ; 212,0 (4,6) ; 227,7 (2,8) ; 260,5 (2,8) ; 293,1 (3,1) ; 298,1 (3,7) ; **308,5 (8,2)** ; 318,2 (4,0) ; 344,4 (3,5) ; **361,5 (5,8)** ; 402,4 (3,2) ; 449,8 (4,4) ; 477,4 (3,1) ; **504,8 (5,0)** ; **511,7 (6,5)** ; 524,6 (3,9) | Presque tous couvrent des gestes à l'écran (gels de la règle 7). Les passages en gras sont traités plus bas |
| `fiche.json` | `duree_s` = 575,33, alors que la vidéo dure **639,57 s** | **À corriger** |

## 2. Demandes de l'utilisateur (a-i)

| # | Demande | Verdict | Instants et constat |
|---|---|---|---|
| a | Cas d'usage simple, et « une des fonctionnalités les plus importantes » | **Tenu** | 0,0-4,7 « Les modèles comptent parmi les fonctionnalités les plus importantes de Metabase » ; 4,8-7,6 « partons d'un cas simple » ; 8,2 la question métier (satisfaction selon l'offre et le paiement). |
| b | Motion design d'ouverture : tables brutes de sources différentes, croiser, préparer, logique métier, jointures, métriques, modèle source unique face à des questions qui refont tout (3 questions contre 1 modèle) | **Tenu** | 16-24 trois tables (outil d'enquête, CRM, facturation) ; 25-30 colonnes techniques ; 31-38 croisement par l'identifiant ; 38-43 métrique « paiement moyen » ; 45-53 règles métier ; 53-80 trois questions qui refont jointures et règles, puis le risque d'oubli ; 80-110 le modèle unique, la règle changée une fois qui se propage aux 3 questions ; 110-117 « construit comme une question, utilisé comme une table ». |
| c | Démonstration ergonomique et lisible | **Partiel** | Zooms lisibles sur les menus et l'éditeur d'expressions (case() tapé lisiblement, 205-226), gels avant clics, voix synchronisée sur la plupart des gestes. Restent : la désynchronisation de 503-518 s (À CORRIGER), la pause muette sur un notebook figé à 361-367 s (À CORRIGER) et quelques gestes vifs (§3). |
| d | « Transformer en modèle » montré | **Tenu** | Partie 3, 328-403 : question « Ventes détaillées » (tableau 332-353, notebook avec deux jointures et deux colonnes personnalisées 354-366), menu « … » puis « Transformer en modèle » zoomé (370-372), boîte d'explication (373-386), « Transformer ceci en modèle » (387), message « C'est maintenant un modèle » (388-394), page Modèles avec les deux modèles (403-405). |
| e | Métadonnées expliquées et montrées : noms, descriptions, type sémantique, lien vers une table, filtres, exploration au clic, recherche, Metabot / IA | **Partiel** | *Montrés dans l'interface* : éditeur de métadonnées (443) ; Account ID en Clé étrangère vers Accounts → ID (444-456) ; renommage « Paiement moyen » (458-464) ; description (465-470) ; type « Devise » (471-474) ; « Note » en Score avec sa description (480-485) ; effet sur le tableau, en $ (490-494) ; exploration au clic sur un ID, puis « Afficher les détails » et la fiche du compte (497-502) ; description au survol dans le sélecteur de colonnes (520-521) ; recherche « enquête », où le modèle apparaît avec sa description (526-534). *Seulement cités et en motion design* : « le bon filtre » et « Metabot, l'assistant IA » (carte 428-437, voix 528-534). Aucun filtre ni Metabot n'est utilisé à l'écran : c'est cohérent avec l'exclusion de l'administration (Metabot demande une configuration IA), mais à signaler. |
| f | Le modèle est recalculé ; la persistance seulement citée | **Tenu** | Partie 5, 535-565 : « ne stocke pas de copie… garde la recette », schéma animé question → modèle → base → données fraîches (539-552), puis « Afficher le SQL » avec la requête du modèle et `> 1000 THEN 'Forte valeur'` lisible (556-565). Persistance : schéma « Option activée par un administrateur », sans aucune page d'administration (566-577). |
| g | Aucune page ni section d'administration | **Tenu** | Rien vu sur les 1 280 images de la planche. Le Studio de données n'est que nommé et dessiné (585-598). |
| h | Fin ouverte sur les alternatives (transformations / Studio de données, métriques) | **Tenu** | 577-615 : carte « Pour aller plus loin », puis « Bâtir une source de vérité : trois outils » (modèle, transformation dans le Studio de données, métrique) et la pastille « Le plus simple, sans rien écrire dans la base ». |
| i | Plan annoncé, cartes de section, récapitulatif | **Tenu** | Plan 118-131 (six étapes, voix et image) ; cartes avec pastilles 1-6 : Partie 1 (133), 2 (249), 3 (328), 4 (405), 5 (535), « Pour finir » (577) ; récapitulatif en 4 points 616-639. |

## 3. Règle 7 : lisibilité des gestes

Mesure : `vitesse_curseur.py --fps 10 --debut 140 --fin 560`. Sur 4 200 images, le curseur est trouvé sur 3 154. 53 trajets sont marqués RAPIDE ou TRAVERSÉE, la plupart à vitesse moyenne de 1 000 à 1 300 px/s sur 0,8 à 1,5 s, ce qui reste lisible. Le tableau ci-dessous reprend **tous les trajets de 200 px ou plus en moins de 0,5 s**, chacun vérifié image par image (bandes à 10 i/s), plus deux trajets limites.

| Instant (s) | Trajet | Classement | Commentaire |
|---|---|---|---|
| 168,4-168,7 | 201 px en 0,3 s | Vrai geste, légèrement vif | Du chip « Moyenne de Payment » vers « regrouper par », plein écran ; 0,8 s d'arrêt avant le clic (169,5). Acceptable. |
| 179,8-180,3 | 2 × 210 px en 0,4 s | Petit repositionnement dans un zoom | Du vide vers « Account ID » de la liste Synthèses ; arrêt de 0,5 s avant le clic. Acceptable. |
| **182,5-182,6** | **287 px en 0,1 s** | **Vrai geste trop vif** | Dans le zoom de la jointure Feedback : saut du chip Account ID vers la liste des colonnes (« Rating Mapped »), remontée jusqu'à « Account ID » (182,8) et clic vers 183,1. Le trajet complet dure environ 0,6 s, avec une saccade de 0,1 s. Voix muette (179,9-183,8). |
| 219,0-219,3 | 382 px | Mouvement de caméra | Transition de zoom vers « Colonne personnalisée » (images floues 219,2-219,5). |
| 225,5-225,9 | 239 px en 0,4 s | Vrai geste dans un zoom, un peu vif | Du nom « Client satisfait » vers « Terminé » ; clic vers 226,1, moins de 0,4 s d'arrêt, alors que le dézoom commence en même temps. Séquence de l'éditeur, déjà citée dans les écarts connus. |
| 227,7-227,8 | 320 px en 0,1 s | Mouvement de caméra, avec fondu recomposé | Glissement vertical du plan ; de 227,8 à 228,3, double image translucide (lignes et bouton « Lancer » en transparence). Voir artefacts. |
| 229,6-229,7 | 229 px | Mouvement de caméra | Dézoom vers les résultats (« On fait de la science… »). |
| 262,4-262,6 | 210 px en 0,2 s | Vrai geste, bref | Vers « Nos analyses » du sélecteur de données, plein écran ; 0,6 s d'arrêt avant le clic (263,2). Acceptable. |
| 296,7-297,5 | 1 612 px en 0,8 s (pointe 5 381 px/s) | Fausse détection partielle | À l'image : désignation du chip « Compte à forte valeur » (environ 550 px en 0,6 s) pendant « Ma règle des 1 000 dollars est déjà là », sans clic. La pointe est un artefact du suivi. |
| 309,0-309,2 | 853 px, corde 1 px | Fausse détection | Tremblement du suivi, curseur immobile. |
| 354,7-354,9 | 223 px en 0,2 s | Repositionnement sans clic | Le curseur quitte « Visualisation » (notebook affiché) et dérive. Acceptable. |
| 450,4-450,8 | 211 px en 0,4 s | Petit repositionnement dans un zoom | Éditeur de métadonnées. |
| 457,4-457,5 | 355 px en 0,1 s | Mouvement de caméra | Transition de zoom vers la colonne « Moyenne de Payment » (images floues 457,6-457,7). |
| 557,5-557,7 | 552 px en 0,2 s | Vrai geste, irrégulier | Vers « Afficher le SQL » : le trajet complet dure 1,6 s (557,0 → 558,6), mais avec un à-coup d'environ 400 px en 0,1 s à 557,6-557,7. Clic à 558,7 après 0,1 s d'arrêt seulement. Mineur. |
| 153,1-153,6 / 191,8-192,3 | 520 px en 0,5 s / 517 px en 0,5 s | Gestes au seuil | Au seuil de 0,5 s ; lisibles. |

**Clics enchaînés en moins de 0,8 s sans voix** :
- 518,5 → 518,75 : le menu « Fonctions de base » (Résumer) s'affiche moins de 0,3 s, puis la liste des colonnes apparaît directement. Le choix « Moyenne de… » n'est pas visible : coupe ou clic enchaîné, en silence (511,7-518,2).
- Les autres enchaînements rapides (case(), menus en cascade) sont déjà annoncés dans les écarts connus.

**Images recomposées (fenêtres signalées) : fantômes et artefacts**
- 142,6 ; 167,2 ; 204-206 ; 211-213 ; 219 ; 272-275 ; 292,6 ; 314,7 ; 355,2 ; 359-363 ; 446-447 ; 519-525 : le curseur glisse sur une image fixe. **Aucun curseur fantôme (double curseur) vu.**
- 228 : de 227,8 à 228,3, fondu enchaîné entre deux cadrages : la zone du bouton « Lancer la requête » et les lignes du notebook apparaissent en double translucide. Bref (0,5 s), mineur.
- 254 : de 253,2 à 254,4, le titre de la carte « Poser des questions à partir du modèle » reste en transparence par-dessus le tableau du modèle (fondu de sortie de carte d'environ 1,2 s). Mineur.
- 503-511 et 519-525 : pas d'artefact d'image, mais une **désynchronisation voix/image** (défaut n° 1).
- 361-367 : **notebook figé** (défaut n° 2).

## 4. Défauts

### BLOQUANT
Aucun.

### À CORRIGER

| # | Instant (s) | Constat | Correction proposée |
|---|---|---|---|
| 1 | **503,7-518,5** | Voix en avance sur l'image d'environ 6 à 8 s. « Dans une nouvelle question » (503,7-505,2) est dit sur la fiche Accounts, alors que la nouvelle question n'est ouverte qu'à 509,3-510,5. « Les colonnes portent leurs noms clairs » (509,9-511,7) est dit sur le menu « + Nouveau », puis sur le sélecteur de données vide ; les colonnes renommées n'apparaissent qu'à 518,75. Ensuite, 6,5 s de silence (511,7-518,2) où le curseur erre dans le sélecteur de données, puis le menu « Fonctions de base » est coupé en moins de 0,3 s (518,5). | Recaler la réplique 58 : « Dans une nouvelle question » vers 509,5 ; « Les colonnes portent leurs noms clairs » vers 518,8 (liste « Paiement moyen, Note… ») ; « leur description s'affiche au survol » vers 520,3 (infobulle). Raccourcir le gel du sélecteur (511-517) et laisser voir le choix « Moyenne de… », ou le couper franchement. |
| 2 | **361,5-367,3** | 5,8 s sans voix sur le notebook « Ventes détaillées », figé depuis environ 354 s ; seul le curseur dérive. Contraire à « pas de passage vide ». | Réduire le gel d'environ 3 s, ou avancer « Plutôt que de la dupliquer… » (réplique 42). |
| 3 | fiche | `fiche.json` : `duree_s` = 575,33, alors que la vidéo dure 639,57 s. | Mettre `duree_s` à 639,57. |

### MINEUR

| # | Instant (s) | Constat | Correction proposée |
|---|---|---|---|
| 4 | 308,5-316,7 | 8,2 s sans voix pendant la saisie de la 3ᵉ question : « Nombre de lignes » (≈ 313), « Client satisfait » (≈ 316-318). Les gestes sont visibles, mais la pause est longue. | Raccourcir les gels, ou placer « pour compter les clients satisfaits » pendant le choix du regroupement. |
| 5 | 182,5-183,1 | Geste trop vif dans le zoom de la jointure Feedback (287 px en 0,1 s, clic 0,6 s après le départ). | Ralentir ce trajet (au moins 0,6 s) avec 0,4 s d'arrêt avant le clic. |
| 6 | 225,5-226,2 ; 557,5-558,7 | Arrêts courts (≤ 0,4 s) avant les clics sur « Terminé » et « Afficher le SQL » ; à-coup à 557,6. | Ajouter 0,3 à 0,5 s d'arrêt avant le clic. |
| 7 | 227,8-228,3 ; 253,2-254,4 | Fondus recomposés : double image translucide du bouton « Lancer », titre de carte en transparence sur le tableau. | Faire une coupe franche ou un fondu plus court (≤ 0,5 s). |
| 8 | 0,3 et fonds de motion design | Rayures verticales fantômes à droite du titre d'ouverture (écart connu, fond hérité). | Laisser tel quel (écart connu), ou le retoucher dans la passe d'habillage commune. |
| 9 | 259,7 → 262,5 | « Nos analyses » est dit environ 2,8 s avant le clic à l'écran. | Facultatif. |
| 10 | e) | Filtres et Metabot seulement cités et en motion design, non montrés dans l'interface. | Acceptable, puisque l'administration est exclue. Le noter dans `ecarts_connus` de la fiche. |
| 11 | 460,7 ; 491,3 ; 633,1 | Whisper entend « Payment moyen » et « Métabote » : « paiement » et « Payment » à la française se prononcent pareil ; « Metabot » est bien transcrit à 437 et 528. Je n'ai pas pu écouter moi-même ; aucune anomalie de texte n'est détectée par ailleurs. | Si besoin, une écoute humaine de 460-464 et de 633. |
