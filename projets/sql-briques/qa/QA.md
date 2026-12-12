# Contrôle qualité : « Les briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN » (Avancé 03)

Fichier contrôlé : `livraison/Les briques du SQL dans Metabase - WHERE, GROUP BY, JOIN, CASE WHEN.mp4`
(1920×1080, 30 i/s, 3:45,9, AAC stéréo), plus la version sans habillage, la miniature et `fiche.json`.
Tous les instants sont ceux de la **version habillée** (= version sans habillage + 2,5 s ; décalage vérifié à l'image
et par corrélation du son : exactement 2,5 s).

## Verdict global : **LIVRABLE APRÈS CORRECTIONS**

Aucun constat bloquant. Le contenu suit le cahier des charges, tous les chiffres dits correspondent à l'écran, le son
est conforme et les raccords sont propres. Trois points sont à corriger avant publication : une infobulle parasite au
début de la démo, le mot-clé **IN** prononcé comme « un », et le pointeur qui cache le code tapé à la fin de la démo
CASE WHEN.

---

## BLOQUANT

Aucun.

---

## À CORRIGER

### C1 · 0:24,9 → 0:25,6 · Infobulle parasite sur l'en-tête CATEGORY
- **Vu** : sur « Voici les produits : 200 lignes », le pointeur (main) se pose sur l'en-tête de colonne **CATEGORY** des
  résultats. Metabase ouvre l'infobulle de la colonne (« Aucune description », « … Aucun type spécial ») par-dessus les
  valeurs Gizmo et Doohickey pendant environ 0,7 s. Personne n'en parle.
- **Attendu** : aucune infobulle hors sujet. Le geste devrait désigner ce que dit la voix, par exemple le compteur
  « Affichage de 200 lignes » en bas à droite, ou une zone vide.
- **Cause** : `scenes.js`, `filtrer()` : `hoverAt(W(4, /produits/, 0.1), null, { xy: { x: 300, y: 320 } })`. Ce point
  tombe sur l'en-tête CATEGORY.
- **Preuve** : `A_CORRIGER_0m25s2_infobulle_CATEGORY.png`

### C2 · 0:57,4 · Le mot-clé IN est prononcé « un »
- **Vu / entendu** : la réplique 9 « Plus court : IN et une liste de valeurs remplacent ces OR » est transcrite
  « Plus court, **1** et une liste de valeurs… » par Whisper medium (« un ») et par large-v3 (« 1 », probabilité 0,95).
  Le résultat est le même quand on donne à large-v3 une consigne qui annonce le mot « IN ». La voix dit donc [ɛ̃] à la
  française. Pour un débutant, la phrase devient « un et une liste de valeurs ». Le mot n'apparaît à l'écran (frappe de
  `WHERE CATEGORY IN (`) que vers 0:58,1, soit 0,7 s après avoir été dit.
- **Attendu** : un IN reconnaissable, prononcé « inne » comme en anglais. Le cahier des charges demande de vérifier ce
  mot-clé en particulier.
- **Correction proposée** : un `texte_oral` pour la réplique 9 (par exemple « Plus court : inne, I N, et une liste de
  valeurs… », ou « le mot-clé inne »), puis la régénération de cette seule réplique, un nouveau passage de Whisper,
  `mots.json` et une nouvelle prise (les gestes sont calés sur les mots).
- **Preuves** : `A_CORRIGER_0m57s4_IN_prononce_un.wav` (extrait 0:56,2 → 0:61,0), `A_CORRIGER_0m58s4_IN_prononce_un.png`

### C3 · 2:58,2 → 3:02,6 · Le pointeur cache le code que l'on tape, puis le GROUP BY TAILLE dont on parle
- **Vu** : pendant la réplique 25 (« Et la nouvelle colonne se regroupe comme une autre : trois tailles, trois
  lignes »), la flèche reste posée sur le texte tapé :
  - à 2:58,5, sur `, C…` de `, COUNT(*)` en cours de frappe ;
  - de 3:00 à 3:02,6, sur `TAILLE` de `GROUP BY TAILLE`, y compris pendant l'affichage du résultat (3 lignes) et sur
    « trois tailles, trois lignes ».
- **Attendu** : le pointeur s'écarte après le clic en fin de ligne, comme partout ailleurs dans la vidéo (option
  `ecarter`).
- **Cause** : `scenes.js`, `categoriser()` : `finLigne(W(25, /colonne/, -0.1), 5, false)` et
  `finLigne(W(25, /comme/, 0), 6, false)`. Le troisième argument `false` désactive l'écart du pointeur.
- **Preuves** : `A_CORRIGER_2m58s5_curseur_sur_COUNT_tape.png`, `A_CORRIGER_3m01s9_curseur_sur_GROUP_BY_TAILLE.png`

---

## MINEUR

### M1 · 2:35,7 · « IS NULL » de la réplique 22 entendu « est nul »
- Dans « WHERE REVIEWS point ID IS NULL », Whisper large-v3 entend « est nul » (IS : probabilité 0,02, même avec une
  consigne qui annonce le mot). Ailleurs (1:25,5, 1:28,1, 3:25,7), IS NULL et IS NOT NULL sont bien reconnus. L'écran
  montre `IS NULL` au même moment, donc le sens passe. On peut ajouter une virgule ou un `texte_oral` « … point ID, is
  null » si la réplique 9 est régénérée de toute façon.
- **Preuves** : `MINEUR_2m35s7_IS_prononce_est.wav`, `MINEUR_2m35s9_IS_prononce_est.png`

### M2 · 3:23,9 · « est vide » un peu avalé
- « est vide devient IS NULL » : Whisper medium entend « Et vide », large-v3 entend « AVID » sur la vidéo entière et
  « Est (0,35) vide » sur l'extrait. L'écran montre « Discount est vide » survolé au même moment, donc pas d'ambiguïté.
  Aucune action n'est nécessaire, sauf si l'on régénère des répliques.

### M3 · 2:49 → 3:03 et 3:21 → 3:30 · `>=` affiché « ≥ » dans l'éditeur de Metabase
- La police de code de Metabase transforme `>=` en ligature `⩾`. L'animation de 2:41 à 2:48 montre `>=`, puis
  l'éditeur et le panneau « SQL pour cette question » montrent `⩾`. Un débutant pourrait croire qu'il faut taper le
  symbole ≥. C'est la vraie interface. On peut désactiver les ligatures dans `MASQUES` (`font-variant-ligatures: none`
  sur `.cm-content`) ou l'accepter.
- **Preuve** : `MINEUR_2m52s0_ligature_superieur_ou_egal.png`

### M4 · 2:04 → 2:16 (et 1:32 → 1:44) · Quelques textes du motion design sous 30 px
- `anim.html` : en-têtes des tableaux de la scène JOIN (`table.t th` : TITLE, ID, PRODUCT_ID, RATING) en **28 px**,
  `NULL` (`.null`) en **28 px**, lettres A/B/C des pastilles de la scène GROUP BY en **26 px**. Ces textes restent
  lisibles (gras, monospace), mais ils sont sous le minimum de 30 px du cahier des charges. Le reste est conforme
  (titres de 54 px, ≈ 52 px demandés ; corps de 30 à 44 px).
- **Preuve** : `MINEUR_2m13s5_entetes_28px_JOIN.png`

### M5 · 1:35,3 → 1:35,9 · Cartes qui se chevauchent pendant le regroupement GROUP BY
- Quand les commandes se rangent par client, des cartes passent les unes sous les autres pendant environ 0,6 s (la
  carte B 117 disparaît sous A 49, puis B 135 et A 31 se superposent). C'est bref et en mouvement, mais le texte se
  superpose. Décaler les trajectoires (déplacement latéral ou décalage dans le temps) supprimerait ce chevauchement.
- **Preuve** : `MINEUR_1m35s5_chevauchement_cartes_GROUP_BY.png`

### M6 · Toutes les scènes animées · Rayures verticales pâles dans le fond
- `anim/fond.png` contient un rectangle de fines rayures verticales (x ≈ 1020–1580, y ≈ 330–530). Elles sont visibles
  derrière « Votre base » (0:05), derrière les cartes GROUP BY et CASE WHEN, et à droite des briques. Le fichier est
  partagé avec d'autres projets (même empreinte md5 que `interactive-dashboards-in-depth/cartes/fond.png`), donc c'est
  un défaut d'origine du fond, pas de cette vidéo.
- **Preuve** : `MINEUR_0m05s8_fond_rayures.png`

### M7 · 2:36,7 → 2:38,0 · Résultat « 24 lignes » visible seulement 1,3 s
- Le résultat de `WHERE REVIEWS.ID IS NULL` apparaît 0,5 s après « null », puis le fondu vers CASE WHEN commence. Le
  chiffre 24 a été dit juste avant (réplique 21), donc c'est acceptable. On pourrait laisser 0,5 s de plus à la lecture.
  Le résultat « 3 lignes » de 3:01,7 reste visible 1,7 s, ce qui convient.
- **Preuve** : `MINEUR_2m37s3_resultat_24_lignes_bref.png`

### M8 · 3:22,0 → 3:22,9 · Survol de « Taille » : la main sur la croix de la pastille
- Sur « Taille devient… », la main se pose entre la croix × de la pastille « Taille » et le bouton « + ». Cela peut
  donner l'impression qu'on va supprimer la colonne. Un `ox` plus petit (≈ 0,2) viserait le mot.
- **Preuve** : `MINEUR_3m22s4_survol_Taille_sur_croix.png`

### M9 · 3:20,7 → 3:21,3 · Infobulle « Masquer le SQL » juste après le clic
- L'infobulle « Afficher le SQL » avant le clic est utile : elle montre le libellé dit par la voix. Juste après le clic,
  elle devient « Masquer le SQL » pendant 0,6 s, au moment où la voix dit « Afficher le SQL ». Écarter le pointeur
  aussitôt après le clic l'éviterait.

### M10 · 1:45,3 → 1:50,2, 2:20,4 → 2:22,6, 2:49,3 → 2:50,9 · « (Ctrl + enter) » non traduit
- Message de Metabase 0.65.9.4 dans l'éditeur non exécuté : « …ou saisissez (Ctrl + enter) ». C'est l'écran réel, qui
  fait foi. Il n'y a rien à faire, sauf exécuter la requête avant le raccord si l'on veut éviter ce message.
- **Preuve** : `MINEUR_1m48s2_Ctrl_enter_non_traduit.png`

### M11 · Fiche et dossier
- `fiche.json` : `"duree": null`, `"duree_s": null`. À compléter : 3:46 / 225,9 s (version habillée) ; 221,4 s sans
  habillage.
- `README.md` du projet renvoie à `livraison/RAPPORT.md`, qui n'existe pas dans `livraison/`.

### M12 · Recouvrement avec la vidéo 04 (pour information)
- Le pont « Afficher le SQL » (répliques 26-27) est demandé ici. La vidéo 04 refait le même geste (répliques 3-4 de
  `sql-ordre-cte-decoupage` : bouton « Afficher le SQL », chaque bloc retrouve sa clause). Ce n'est pas un défaut de la
  03, qui ne touche ni à l'ordre d'exécution, ni à HAVING, ni aux alias, aux CTE ou au découpage. La 04 pourrait
  toutefois raccourcir ce passage en renvoyant à la 03.

---

## Vérifié sans remarque

**Contenu (cahier des charges)**
- Ouverture : une requête = une question posée à la base (carte « Combien de commandes sans remise ? » → « Votre
  base ») ; la table ORDERS (vraies lignes ID 1 à 5), « 1 ligne = 1 commande », « 1 colonne = 1 information » avec
  TOTAL et DISCOUNT surlignés sur « total » et « remise » ; les briques empilées SELECT…FROM, WHERE, GROUP BY, JOIN,
  CASE WHEN, chacune sur son mot.
- WHERE (51), AND (9), OR sans parenthèses (56, avec des Gizmo à plus de 30 bien visibles : 31,79, 77,34, 75,09),
  parenthèses (14), IN (14, « même résultat »), LIKE `'%Wallet%'` (11), `= NULL` → « Aucun résultat / Affichage de
  0 ligne », IS NULL, IS NOT NULL (1 915).
- COUNT, SUM et AVG avec GROUP BY : animation juste (A 40+49+31 = 120, moyenne 40,0 ; B 252 / 126,0 ; C 216 / 108,0),
  puis démo réelle de 1 746 lignes, et la règle « chaque colonne du SELECT est dans le GROUP BY ou dans un calcul »
  avec des survols synchrones.
- INNER contre LEFT JOIN (NULL en rouge sur Small Marble Shoes, qui figure bien parmi les 24 produits sans avis dans
  la démo) ; renvoi « Comprendre ce qu'est une jointure », Playlist Intermédiaire ; 1 112, 1 136, 24.
- CASE WHEN (première condition vraie, ELSE, END ; exemples 117,03 → Grande, 63,32 → Moyenne, 39,72 → Petite, qui sont
  de vraies commandes), puis regroupement : Grande 5 755, Moyenne 8 603, Petite 4 402 (total 18 760 = ORDERS).
- Pont avec l'éditeur graphique : Filtre → WHERE, Résumer → GROUP BY · COUNT, SUM, AVG, Joindre des données → JOIN,
  Colonne personnalisée → CASE WHEN ; « Afficher le SQL » montré une seule fois, sur la question « Commandes par
  taille » (Taille → CASE, Discount est vide → IS NULL, Nombre par Taille → COUNT(*) et GROUP BY), avec des survols
  synchrones.
- La fin renvoie vers la vidéo suivante, « Requêtes SQL dans Metabase » (ordre d'exécution des clauses, découper une
  longue requête). Rien de la 04 n'est enseigné ici.

**Chiffres et libellés** : chaque nombre dit est affiché au même moment (200, 51, 9, 56, 14, 14, 1 746, 1 112, 1 136,
24, 3). Les libellés d'interface sont exacts et en français : « Affichage de N lignes », « Affichage des 2 000
premières lignes » (traduction corrigée), « Aucun résultat », « Filtre », « Résumer », « Joindre des données »,
« Colonne personnalisée », « Trier », « Afficher le SQL », « SQL pour cette question », « Convertir cette question en
SQL », « Discount est vide ». Le français du texte et des cartes est correct.

**Synchronisation des gestes** (mot → geste) : exécutions à 0:30,0 (« Gizmo » 30,1), 0:38,2 (« moins » 38,2), 0:44,7
(« 56 » 45,2), 0:53,9 (« voulu » 53,7), 1:00,4 (« Même » 60,4), 1:10,1 (« wallet » 69,9), 1:18,2 (« Égal » 78,1),
1:26,1 (« IS NULL » 85,5), 1:29,5 (« inverse » 89,5), 1:50,4 (« ligne » 110,4), 2:22,6 (« inner » 142,2), 2:26,3
(« join » 146,0), 2:36,6 (« null » 156,2), 2:50,9 (« taille » 170,9), 3:01,7 (« tailles » 181,4) ; clic sur
« Afficher le SQL » à 3:20,6 (« SQL » 200,3) ; survols de 3:22 à 3:29 sur leurs mots. Tous les écarts sont inférieurs
à 1 s (le plus grand, 0,8 s, est l'apparition de « Résumer » dans l'animation du pont ; `retards.json` va jusqu'à
0,8 s).

**Montage** : raccords animation ↔ Metabase relevés à 10 images/s à 0:21,8, 1:31,7, 1:45,1, 1:59,9, 2:20,4, 2:37,9,
2:49,3, 3:03,5, 3:19,1 et 3:30,5. Ce sont des fondus propres, sans image de chargement, sans flash, sans coupe visible
et sans page intermédiaire. Les zooms entrent et sortent sous les plans animés. Le début (miniature 2,5 s → titre) et
la fin (fondu, puis logo Metabase de 3:43,7 à 3:45,9) sont propres. Pas de temps mort : le plus long silence en cours
de vidéo dure 2,3 s (1:29,9 → 1:32,2, temps de lecture du résultat IS NOT NULL puis entrée de l'animation GROUP BY).

**Motion design** : titres en 54 px, corps de 30 à 44 px, code en 31 à 40 px (sauf M4). Rien ne déborde du cadre ni
des cartes. Pas de chevauchement à l'arrêt (sauf le passage en mouvement M5).

**Voix** : intelligible, débit régulier. Reconnus par Whisper large-v3 : WHERE, AND, OR, LIKE, NULL, IS NULL,
IS NOT NULL, GROUP BY, COUNT, SUM, AVG, INNER JOIN, LEFT JOIN, CASE WHEN, ELSE, END, SELECT, « Ces quatre briques »
(le « rubriques » de medium est une erreur de Whisper), et les nombres (1746, 1112, 1136, 24). Exceptions : IN (C2),
IS de la réplique 22 (M1).

**Son** : version habillée à −16,3 LUFS intégrés (cible −16 ±0,5), crête vraie à −4,2 dBFS (≤ −1), LRA 4,0 LU.
Version sans habillage à −16,3 LUFS, crête vraie à −1,5 dBFS.

**Livrables** : vidéo habillée 225,9 s = 2,5 s de miniature + version sans habillage (221,4 s) + carte de fin.
Miniature 1280×720 lisible (« Avancé », « Les briques du SQL », éditeur avec GROUP BY). Les noms de fichiers
correspondent à `fiche.json` (titre de 67 caractères). La description, les renvois (02, Intermédiaire 05, 04) et la
version Metabase 0.65.9.4 sont cohérents avec la vidéo.

---

*Méthode : 226 images à 1 i/s (planches), une trentaine d'images en pleine résolution aux moments clés, relevés à
10 i/s autour de chaque exécution et de chaque raccord, mots de `mots.json` (+2,5 s) comparés aux images, nouvelle
transcription complète avec faster-whisper large-v3 (audio passé en tableau numpy 16 kHz), puis extraits ciblés avec
et sans consigne, et mesure du son avec ffmpeg ebur128. Aucune modification en dehors de `qa/`.*
