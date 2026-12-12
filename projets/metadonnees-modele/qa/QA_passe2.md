# QA indépendante, 2ᵉ passe : « Métadonnées d'un modèle Metabase : noms, descriptions et types » (v5)

Vidéo jugée : `travail/metadonnees/hab/v5_habillee.mp4` (135,33 s, 1920×1080, 30 i/s), comparée à `travail/metadonnees/v5.mp4`
(131,73 s). Repère : **H** = habillée, **NH** = non habillée (repère de `script_fr.json` et `mots.json`), **H = NH + 2,5**.

Méthode : planches 2 i/s de toute la vidéo habillée ; images 10 i/s de toute la démonstration (NH 47 → 109,4) et 30 i/s aux
transitions (ouverture de l'éditeur, enregistrement) ; images pleine résolution pour juger la lisibilité en 1080p ;
`vitesse_curseur.py` (10 i/s, NH 47 → 109,3, avec les instants de clic tirés de `scenes.js` et `mots.json`) ; faster-whisper
`medium` sur la vidéo habillée entière et, à part, sur p3 seule ; `ebur128` ; `silencedetect` (−45 dB, 1,5 s) ; contrôle en
lecture seule dans Metabase 0.65.9.3 (`GET /api/card/60`, `POST /api/dataset` sur la requête brute du modèle).

## Verdict : **À CORRIGER**

Les huit corrections « à corriger » de la 1ʳᵉ passe sont faites ou presque (une partielle : les écrans de chargement, réduits à
une image chacun). Les mineurs annoncés sont corrigés. Rien de faux, son conforme, synchronisation voix/geste ≤ 1 s partout.
Mais le passage au plein cadre fait apparaître un défaut que les zooms cachaient : à chaque changement de colonne (d4, d5, d6),
le curseur traverse tout l'écran entre l'en-tête (à gauche) et le panneau (à droite) en 0,1 à 0,3 s, presque une
téléportation en d5. C'est la même famille de défaut que les n° 6 et 7 de la 1ʳᵉ passe (classés à corriger).

## État des corrections annoncées

| # | Correction annoncée | État | Mesure |
|---|---|---|---|
| 1 | `crm_url` renommée `crm_lnk`, « Aucun type sémantique » avant le geste, URL = vrai changement | **corrigé** | NH 81,4 (H 83,9) : `crm_lnk` choisie → « Type de colonne : Aucun type sémantique », « Afficher comme : Automatique ». Liste ouverte 84,1, « URL » survolée 84,2, choisie 84,9 → « Lien » + « Texte du lien » / « URL du lien » apparaissent. Requête brute (`POST /api/dataset`) : `crm_lnk` type/Text, aucun type sémantique ; carte p3 « crm_lnk → texte » cohérente. État final carte 60 : Fiche CRM type/URL, details-only, link_text « Ouvrir la fiche ». |
| 2 | Plus d'écran de chargement à l'ouverture de l'éditeur ni après « Enregistrer », curseur écarté de « + Nouveau » | **partiel** | Ouverture : 1 image (NH 54,433 / H 56,93) « …fait de la science… » + spinner, puis 6 images (NH 54,47 → 54,63) avec le panneau mais le tableau vide (numéros de ligne seuls), le tout encore zoomé ×1,5 ; tableau à 54,67. Enregistrement : 1 image (NH 90,333 / H 92,83) « On fait de la science… » sur le tableau estompé **aux anciens noms** (acct_id, cust_seg_cd, rev_tot, crm_lnk, valeurs brutes), curseur sur « + Nouveau » survolé (bleu foncé) pendant 2 images (90,333-90,367), puis saut sur « Éditeur » (survolé, 90,4) et descente vers le centre. Nette amélioration (v4 : 4 images de chargement et « + Nouveau » survolé 0,5 s), mais pas « plus aucun ». Voir N2. |
| 3 | Plus aucun zoom pendant l'édition (plein cadre) | **corrigé** (reliquat à l'entrée) | `config.json` : 4 zooms seulement (menu 52,83-55,1 ; infobulle 95,18-98,38 ; vue détaillée 101,54-103,79 ; Filtre 106,24-109,5). De NH 55,1 à 95,18 (d3 à d8), plein cadre fixe : en-têtes et panneau toujours visibles ; on voit `acct_id` devenir « ID », etc. Reliquat : l'éditeur apparaît (54,43) dans le zoom du menu, puis dézoom 54,65 → 55,1 sur l'éditeur déjà ouvert (lié au n° 2). |
| 4 | Rendu sans flou de mouvement | **corrigé** | Images 10 et 30 i/s de chaque transition de zoom (52,8-53,3 ; 54,6-55,1 ; 95,2-95,7 ; 97,9-98,4 ; 101,5-102,0 ; 103,3-103,8 ; 106,2-106,7) : texte net, aucune traînée. Plus de va-et-vient (0 cycle pendant l'édition, contre 6 en v4). |
| 5 | Clic « Filtre » calé sur le mot, après un arrêt ; plus de page vide zoomée | **corrigé** | Curseur sur « Filtre » dès 105,3, enfoncé 106,05-106,1, liste ouverte 106,2 ; « filtre » dit à 106,14 → écart ≈ 0 ; arrêt 0,75 s ; rezoom 106,24, après l'ouverture. Fermeture de la vue détaillée : dézoom 103,29-103,79 sur la fiche encore ouverte, puis tableau ; plus d'image vide. |
| 6 | Trajet vers « … » plus lent, arrêt, zoom sur le menu une fois ouvert | **corrigé** | Trajet NH 51,0 → 52,0 (≈ 1 450 px en 1,0 s ; moyenne 1 450 px/s, pointe ≈ 3 440 px/s, encore marqué RAPIDE par l'outil à cause de la distance) ; arrêt 0,78 s sur « … » (52,0 → 52,78) ; menu ouvert 52,8 ; zoom à partir de 52,83. |
| 7 | Vue détaillée : zoom seulement une fois le curseur sur « Ouvrir la fiche » | **corrigé** | Curseur parti de l'ID à 100,6, toujours dans le champ, trajet de 1,4 s (≈ 1 600 px ; moyenne 1 150 px/s, pointe 3 000 px/s) ; sur « Ouvrir la fiche » à 101,4 ; zoom à 101,54. |
| 8 | p3 régénérée | **corrigé** | Whisper medium sur p3 seule (H 37,2 → 43,5) : « Pour un modèle SQL, c'est vital. Metabase y voit du texte et des nombres, pas leur sens. » mot pour mot. Sonie p3 −16,5 LUFS, comme p2 (−16,5) et p4 (−16,7) : raccord inaudible. Carte : « Indispensable pour un modèle SQL », « nombre / texte » sur « texte et des nombres » (NH 38,5-39,0), « ? » sur « pas leur sens » (40,5). |
| m | Infobulle native du bouton « … » | **corrigé** | Aucune infobulle de NH 52,0 à 54,4 (curseur posé sur « … » puis dans le menu). |
| m | Focus parasite (Tab) | **corrigé** | Après la description (70,0 : curseur de texte), contour retiré dès 70,1, aucun champ voisin mis en valeur ; idem après « Texte du lien ». |
| m | Arrêts avant « Enregistrer » et l'ID | **corrigé** | « Enregistrer les modifications » : curseur posé de 89,5 à 90,27 (0,79 s). ID 1 : curseur immobile sur la cellule de 97,6 à 98,5 (dans la page ; l'outil mesure 0,36 s car le dézoom 97,88-98,38 déplace l'image) ; clic 0,1 s après la fin du dézoom, vue détaillée 98,6. |
| m | « (édition libre) » sur la carte des droits | **corrigé** | H 122,5 → 125 : « page d'administration « Métadonnées des tables » : administrateurs uniquement (édition libre) », lisible (≈ 22 px). |

## Nouveaux constats

| # | Gravité | Instant H / NH | Constat mesuré | Correction suggérée |
|---|---|---|---|---|
| N1 | **À CORRIGER** | d4 H 67,4 → 68,9 / NH 64,9 → 66,4 ; d5 H 76,9 → 78,2 / NH 74,4 → 75,7 ; d6 H 82,9 → 84,3 / NH 80,4 → 81,8 | **Traversées éclair entre l'en-tête et le panneau**, devenues visibles en plein cadre (en-têtes à x ≈ 200-560, champs du panneau à x ≈ 1 470-1 890). Allers vers l'en-tête : d4 ≈ 1 420 px en 0,7 s (pointe ≈ 4 000 px/s, 65,1 → 65,3 : 800 px en 0,2 s), d5 ≈ 1 250 px en 0,7 s (pointe 4 100 px/s), d6 ≈ 1 210 px en 0,7 s (pointe 3 600 px/s). Retours vers « Nom d'affichage » juste après le clic : d4 ≈ 1 260 px en 0,3 s (dont 1 050 px en 0,2 s), **d5 1 023 px en 0,1 s** (75,5 → 75,6 : le curseur saute de l'en-tête au libellé du panneau entre deux images, ≈ 10 000 px/s), d6 ≈ 960 px en 0,3 s (875 px en 0,2 s). `vitesse_curseur` : TRAVERSÉE RAPIDE ×3, RAPIDE ×3. Arrêts avant les clics d'en-tête : 0,26-0,28 s (< 0,4 s). Le spectateur perd le curseur à chaque changement de colonne. | Dans `taper()`, remplacer `clickAt(t, loc, {dur: 0.5})` par un survol de ≥ 1,0 s qui finit avant le clic (comme `cliquer()`), et poser une ancre avant le déplacement ; dans `choisirColonne()`, passer à `cliquer()` avec `dur` ≥ 1,2 s (arrêt 0,45 s). Vérifier ensuite qu'aucun trajet ne dépasse ≈ 1 500 px/s. |
| N2 | MINEUR | H 56,93-57,13 / NH 54,43-54,63 ; H 92,83-92,87 / NH 90,33-90,37 | Résidus de chargement (détail au n° 2 ci-dessus) : à l'ouverture, 1 image de spinner « …fait de la science… » puis 0,2 s de tableau vide, en zoom ×1,5 ; après « Enregistrer », 1 image de spinner sur le tableau **aux anciens noms** et 2 images « + Nouveau » survolé, puis saut du curseur sur « Éditeur » (survolé). Chaque éclair dure 33 ms, mais se voit comme un flash. | Mettre l'ancre de reprise après le rendu complet (cellules et en-têtes du nouvel état peints), ou figer la dernière image propre jusque-là ; déplacer le curseur hors de la barre du haut **avant** le clic de reprise (il est sur « Enregistrer », juste au-dessus de « + Nouveau »). |
| N3 | MINEUR | H 110,4 → 111,1 / NH 107,9 → 108,6 (d10) | La description de « Segment client » dans la liste « Filtre » n'est visible que 0,7 s : le curseur repart vers sa position de repos dès 108,4 (`mouse.move(REPOS)`), l'infobulle disparaît à 108,7, et la liste reste nue 0,2 s avant le fondu (108,85). C'est l'effet que la phrase annonce. | Garder le survol de l'icône ⓘ jusqu'au fondu de sortie (déplacer le curseur après `anchor(T('r1'))`, ou pas du tout). |
| N4 | MINEUR | H 73,1 → 74,1 / NH 70,62 → 71,6 (d4) | « Catégorie » est choisie 1,0 s après le mot (liste ouverte 70,8, soit +0,2 s ; choix 71,6) : à la limite de 1 s. | Avancer le clic sur l'option de 0,3 s (`typeColonne`, `clickAt(t + 0.75)` → `t + 0.5` pour d4). |
| N5 | MINEUR | H 61,8 / NH 59,32 ; H 63,5 / NH 60,98 (d3) | Arrêts avant clic de 0,32 s (ouverture de la liste « Colonne de la base de données associée ») et 0,38 s (« ID ») : sous 0,4 s. | +0,1 à 0,2 s d'arrêt. |
| N6 | MINEUR | H 106,3 → 106,6 / NH 103,8 → 104,1 | Après Échap, le curseur garde 0,3 s la forme « main » au-dessus d'une zone vide du tableau (état de survol du lien « Ouvrir la fiche » resté affiché). | Bouger le curseur d'un pixel après Échap, ou ne pas s'en soucier. |
| N7 | MINEUR | — (documentation) | `RAPPORT.md` l. 60 (texte de d6) et `README.md` l. 17 (colonnes du modèle) disent encore `crm_url`, alors que `script_fr.json`, `preparer_donnees.py`, la carte p3 et Metabase disent `crm_lnk`. | Remplacer par `crm_lnk`. |
| N8 | MINEUR (non repris) | voir 1ʳᵉ passe | Mineurs de la 1ʳᵉ passe qui ne figuraient pas dans la liste des corrections, toujours présents : n° 10 (menu : « 0 % » rouge, plus « 8 % », et « Revenir à la question enregistrée », non expliqués) ; n° 12 (1er trajet NH 48,2 → 49,3 : saut de ≈ 490 px entre 48,2 et 48,3, puis ≈ 900 px en 1 s, RAPIDE) ; n° 14 (voix « texte **de** lien », champ « Texte **du** lien ») ; n° 15 (« Affichage des 2 000 lignes premiers », traduction de Metabase) ; n° 17 (numérotation 08/09 de la fiche à faire à la publication). | Voir la 1ʳᵉ passe. |

## Lisibilité du plein cadre en 1080p (pendant l'édition)

Images pleine résolution à NH 69,3 (frappe de la description) et 87,2 (texte du lien) : libellés du panneau ≈ 16 px de haut,
contenu des champs ≈ 17 px, en-têtes du tableau ≈ 15 px. **Tout est lisible** : « Nom d'affichage », « Colonne de la base de
données associée », « Aucun type sémantique », « Offre souscrite : BAS = Basic, … », « Texte du lien : Ouvrir la fiche ».
La frappe de la description (36 car./s) est rapide mais le texte complet reste affiché 4 s ensuite (70,0 → 74,4). Le curseur
se pose juste sous la ligne tapée sans la masquer. Zone vide au centre (x ≈ 660 → 1 440, 40 % de la largeur), sans gravité :
c'est le prix du plein cadre, et c'est lui qui crée les longues traversées du N1.

## Synchronisation voix ↔ gestes (repère NH ; H = NH + 2,5)

| Réplique | Mot (mots.json) | Geste / effet visible | Écart |
|---|---|---|---|
| d1 | « Voici » 47,52 ; « techniques » 51,08 | démo en fondu 47,15 → 47,65 ; survol `cust_seg_cd`, encart « Aucune description / Aucun type spécial » 49,8 → 50,6 ; `rev_tot` 50,8 | ≤ 0,5 s ✓ |
| d2 | « Menu » 52,38 ; « Modifier » 54,20 | menu ouvert 52,8 ; clic 54,40, éditeur 54,43 | +0,4 / +0,2 s ✓ |
| d3 | « associe » 59,32 ; « accounts » 60,06 ; « ID » 60,98 | liste 59,4 ; « Accounts » 60,1 ; nom « ID » + « Clé d'entité » 61,1 | ≤ 0,15 s ✓ |
| d4 | « colonne » 65,88 ; « devient » 66,60 ; « décris » 68,64 ; « catégorie » 70,62 | en-tête 65,9 ; frappe 66,8 ; description ≈ 68,4 ; liste 70,8, choix 71,6 | ≤ 0,2 s ✓ ; choix +1,0 s (N4) |
| d5 | « total » 75,36 ; « devient » 75,70 ; « devise » 78,00 | en-tête 75,4 ; frappe 75,9 ; liste 77,7, « Devise » 78,5 (« US Dollar ») | ≤ 0,5 s ✓ |
| d6 | « CRM » 81,36 ; « devient » 81,96 ; « URL » 84,48 ; « Texte » 85,10 ; « détaillée » 88,28 | en-tête 81,4 ; frappe 82,1 ; liste 84,1, URL 84,9 ; frappe 85,5 ; radio 88,3 | ≤ 0,4 s ✓ |
| d7 | « enregistre » 90,14 | clic 90,27, nouveaux noms 90,37 | +0,1 s ✓ (N2) |
| d8 | « langue » 94,30 ; « survol » 95,48 | montants « 6 199,90 » survolés 94,3 ; en-tête 95,0, infobulle 95,5 | 0 s ✓ |
| d9 | « clic » 98,26 ; « fiche CRM » 101,58 | clic 98,5, vue détaillée 98,6 ; « Ouvrir la fiche » 101,4 | +0,3 / −0,2 s ✓ |
| d10 | « filtre » 106,14 ; « nom » 107,56 ; « description » 107,96 | clic 106,05-106,1, liste 106,2 ; « Segment client » 107,1 ; infobulle 107,9 | ≤ 0,5 s ✓ |

Motion design : inchangé hors p3 ; o1-p4, r1, k1 toujours calés sur leurs mots ; fondus d'entrée (NH 47,15-47,65) et de
sortie (108,85-109,35) propres, sans image noire ni flash.

## Vérifié et trouvé correct

- **Son** (vidéo habillée) : −16,4 LUFS intégré, LRA 3,7 LU, crête vraie −4,4 dBFS. Silences ≥ 1,5 s : H 0 → 3,04
  (miniature + 0,54 s), 35,78 → 37,47, 43,51 → 45,89, **73,84 → 77,60 (3,75 s, le plus long, < 4 s ; NH 71,3 → 75,1, déjà
  présent en v4)**, 93,40 → 95,06, fin 133,62 → 135,34 (**1,72 s ≤ 2 s**).
- **Whisper medium** (vidéo entière) : 289 mots de part et d'autre du script (`texte_oral`), seules différences = homophones
  (« ses »/« ces », « Comptes clients »/« Compte client », « aux noms bien techniques »/« au nom bien technique », « aux
  dollars »/« au dollar », « Vues détaillées »/« vue détaillée », « reprend noms et descriptions »/« reprends nom et
  description », « nommez »/« nommer », « À »/« A ») ; « Accounts », « ID », « URL », « SQL », « CRM » reconnus.
- **Exactitude** : types bruts de la requête SQL (`POST /api/dataset`) = BigInteger, Text, Float, Text, aucun type
  sémantique : la carte p3 (« nombre / texte / nombre / texte ») et la phrase p3 sont exactes. État final du modèle 60 conforme à
  ce que montre la vidéo (ID type/PK, Segment client type/Category + description, Chiffre d'affaires type/Currency, Fiche CRM
  type/URL, details-only, « Ouvrir la fiche »). Libellés montrés identiques à l'interface.
- **Infobulles parasites** : aucune hors celles voulues (encart d'en-tête en d1, description en d8 et d10).
- **Miniature, carte de fin, fiche** (titre 62 caractères) : inchangées et conformes.
