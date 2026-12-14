# QA indépendante : Avancé 05, « Filtres de champ et regroupement temporel en SQL dans Metabase »

Fichier contrôlé : `05 - Filtres de champ et regroupement temporel en SQL dans Metabase.mp4` (habillé, 513,47 s = 8:33,
1920×1080, 30 i/s, AAC 48 kHz stéréo). Tous les instants ci-dessous sont ceux de la **vidéo habillée**. Pour la version sans
habillage, retirer 2,5 s.

## Verdict global

**Publiable après corrections. Aucun point BLOQUANT. Trois points À CORRIGER, dix MINEURS.**

Le cahier des charges est tenu sur le fond :
- la vidéo présente elle-même les variables `{{…}}` et ne renvoie plus à une vidéo antérieure ;
- le piège de l'alias de table est traité de façon concrète, sur des captures réelles ;
- la section sur le regroupement temporel explique l'échelle et la double présence `SELECT` / `GROUP BY` ;
- la vidéo n° 06 (paramètres simples) et la n° 07 (filtre de tableau de bord) sont annoncées sans être traitées ;
- la sonie et la crête sont conformes et aucun blanc ne dépasse 4 s ;
- le fond bleu de l'ex-07 a entièrement disparu ;
- la miniature est correcte.

Restent à corriger :
- une erreur de fait héritée de l'ex-06 (« sous-requête »), que les nouvelles cartes contredisent maintenant dans la même
  vidéo ;
- deux des dix coupes « dans les blancs » qui ne sont pas invisibles, contrairement à ce qu'affirme le rapport ;
- une carte qui disparaît avant qu'on ait pu la lire.

Le rapport du monteur est par ailleurs incomplet : la section « Contrôles » est vide et la durée n'est pas renseignée dans la
fiche.

## Constats

### 1. À CORRIGER : saut de curseur et de toast à une coupe (6:05,47)
- **Constat** : la coupe source 371,52 → 372,12 s (`COUPES_FF`, segment ff_c5 → ff_c6) ne tombe pas sur une image fixe.
  Entre deux images consécutives (6:05,44 → 6:05,47), le curseur saute d'environ 600 px : il quitte la courbe et se retrouve
  sur la croix du toast « Enregistré / Ajouter ceci à un tableau de bord ». Le toast se ferme ensuite. La détection image
  par image donne une zone modifiée de 580 à 1154 px en x à cet instant précis.
- **Preuve** : `p01_saut_curseur_6m05.png`. C'est une planche de 12 images consécutives depuis 6:05,30 : le curseur est sur
  la courbe aux images 0 à 4, puis sur la croix du toast dès l'image 5.
- **Correction** : déplacer ces 0,6 s de coupe vers un passage où le curseur est réellement immobile, dans le même blanc
  (source 369,3 → 371,5 s, ou après la fermeture du toast). À défaut, remplacer la coupe franche par un fondu de 6 à 8
  images. Si on supprime simplement la coupe, le blanc passe à 4,05 s, donc au-dessus de la norme.

### 2. À CORRIGER : « Metabase insère une sous-requête » est faux et contredit la carte « alias » (3:25-3:38)
- **Constat** : voix héritée de l'ex-06 : « pour ce filtrage intelligent… Metabase insère une sous-requête à la place du
  bloc entre accolades. D'où l'erreur de syntaxe, on obtient category égale sous-requête ».
  - Un filtre de champ est remplacé par une **condition** complète (colonne, opérateur et valeur), pas par une sous-requête.
    Le monteur l'a lui-même vérifié par l'API (RAPPORT : « Metabase écrit `("PRODUCTS"."CATEGORY" = 'Gizmo')` »).
  - Avec une vraie sous-requête, `category = (SELECT …)` serait du SQL valide et ne produirait pas l'erreur affichée
    (`syntax error at or near "="`). C'est le second `=` qui provoque l'erreur.
  - Depuis la fusion, la vidéo se contredit : à 6:39-6:55, la carte nouvelle dit « Metabase écrit PRODUCTS.CATEGORY » puis
    « Metabase écrit p.CATEGORY = 'Gizmo' ». C'est donc une condition.
- **Preuve** : transcription large-v3, 205,34-217,88 s, « Metabase insère une sous-requête à la place du bloc en
  tracolade. D'où l'erreur de syntaxe, on obtient category égale sous-requête. » Voir aussi `p09_erreur_sous_requete_3m31.png`
  (message d'erreur réel) et `p03_alias_casse_6m49.png` (texte de la carte).
- **Correction** : régénérer deux courtes répliques (environ 130 caractères), par exemple « Metabase remplace le bloc par une
  condition complète, colonne comprise. » et « D'où l'erreur : on obtient category égale, suivi d'une autre condition. »
  Les poser à la place de la voix d'origine entre 3:25,3 et 3:37,9 ; l'image reste celle de l'erreur. À défaut de crédits,
  couper au moins « une sous-requête » / « sous-requête » et poser un carton texte « Metabase insère une condition :
  PRODUCTS.CATEGORY = 'Gizmo' ».

### 3. À CORRIGER : la carte « Pourquoi {{date}} deux fois ? » disparaît avant d'être lue (7:33,7-7:35,9)
- **Constat** : le dernier état de la carte (deux_3) ajoute « Même expression aux deux endroits. », « Avec « Année » : une
  ligne par année. » et un tableau de 5 lignes. Il apparaît à 7:33,73, **après** la fin de la voix (7:33,44), et part en
  fondu vers la démo dès 7:35,87. Il reste donc environ 1,8 s pleinement visible, sans voix, pour deux phrases et un tableau.
- **Preuve** : `p04_carte_deux_fois_trop_courte.png`, planche de 454,40 à 457,15 s.
- **Correction** : tenir deux_3 au moins 4 s (cela allonge la vidéo d'environ 2,5 s ; le blanc qui en résulte reste sous
  4 s), ou faire entrer le tableau en même temps que « le GROUP BY fait un groupe par période ».

### 4. MINEUR : saisie instantanée du nom « Valeurs par défaut » à une coupe (6:03,23)
- **Constat** : la coupe source 366,87 → 369,27 s tombe pendant la frappe. Le champ « Nom » passe de « Valeurs| » à
  « Valeurs par défaut » d'une image à l'autre (zone 763-971 × 478-509 px). Le défaut est peu visible, parce que la voix dit
  « nommée Valeurs par défaut » au même moment, mais l'affirmation du rapport (« uniquement là où l'image est strictement
  fixe… écart ≤ 0,07, invisible ») est fausse pour cette coupe et pour celle du constat 1.
- **Preuve** : `p02_saisie_instantanee_6m03.png` (images à 6:03,200 et 6:03,234).
- **Correction** : décaler la coupe après la fin de la frappe, et corriger la phrase du rapport.

### 5. MINEUR : changement de section sans respiration (7:01,8-7:02,5)
- **Constat** : « …relier une question SQL à un filtre de tableau de bord. » s'arrête à 7:01,78. « Autre type de variable
  relié à une colonne… » commence à 7:02,49, soit **0,7 s** de silence (−45 dB), alors que c'est le passage à la nouvelle
  partie. La carte de section entre en fondu pendant ces 0,7 s. Les autres jonctions de sujet respirent : 1,2 s avant la
  documentation, 1,7 s avant le résumé final.
- **Preuve** : `p05_jonction_section_7m02.png` et la mesure silencedetect (421,78-422,49 s).
- **Correction** : avancer la carte de section de 0,3 s en gardant la voix, ou décaler la réplique n_section de 0,5 à 0,8 s
  pour obtenir environ 1,2-1,5 s de pause.

### 6. MINEUR : retour à l'image de la démo entre deux cartes (6:55,0-7:02,2)
- **Constat** : après la carte « alias » et « La documentation détaille toutes ces limites », l'image revient 7 s sur l'image
  fixe de fin de l'ex-06 (la question « Valeurs par défaut ») pendant « Et comme je le disais, c'est ce type de filtre qu'il
  faut pour relier une question SQL à un filtre de tableau de bord », puis repart sur la carte de section. C'est un aller-retour
  visuel sans rapport avec la phrase. L'idée est d'ailleurs dite trois fois : à 0:32, à 6:55 et dans la voix de fin à 8:26.
- **Preuve** : `p06_retour_image_demo_6m55.png`.
- **Correction** : faire passer cette phrase sur la carte « alias » prolongée, ou la supprimer : la carte de fin « Ensuite :
  relier ces variables à un filtre de tableau de bord » suffit, et le blanc reste sous 4 s.

### 7. MINEUR : carte « alias » : casse incohérente entre la voix, le champ et la légende (6:39-6:55)
- **Constat** :
  - la voix dit « Indiquez alors p.category » ;
  - le champ capturé contient « p.CATEGORY » ;
  - la légende dit « Avec p.category, Metabase écrit p.CATEGORY = 'Gizmo' ». Or Metabase recopie l'alias tel qu'on le
    tape : si l'on tape « p.category », il écrit « p.category ».

  Le SQL de la carte (base SQLite 0.65.9.4 : `PRODUCTS`, `{{categorie}}`, message « no such column ») ne ressemble pas non
  plus à celui de la démo (`products`, `{{category_filter}}`, erreurs PostgreSQL). C'est correct, mais un apprenant n'aura pas
  le même message sur la base de la démo.
- **Preuve** : `p03_alias_casse_6m49.png`.
- **Correction** : légende « Avec l'alias p.CATEGORY, Metabase écrit p.CATEGORY = 'Gizmo' » (ou recapturer avec
  « p.category »). Éventuellement, préciser « message variable selon la base ».

### 8. MINEUR : petits textes dans la carte « alias » (6:39-6:55)
- **Constat** : dans les captures réduites, le surtitre « PRODUCTS » mesure environ 20 px de corps, les numéros de ligne
  environ 20 px, et les en-têtes « CATEGORY / nombre » environ 26 px. C'est sous le minimum de 30 px. Le reste de la carte
  est conforme : titre 56 px, légendes 32 px, code environ 29 px.
- **Preuve** : `p08_alias_petits_textes_6m49.png`.
- **Correction** : agrandir légèrement les captures de droite (échelle × 1,2), ou accepter l'écart comme détail d'interface
  non indispensable.

### 9. MINEUR : la définition de la variable n'est pas mise en valeur à l'image (1:47,5-1:50,6)
- **Constat** : la phrase nouvelle « Ce bloc entre doubles accolades, c'est une variable. », centrale pour une première vidéo
  sur les variables, est dite sur une image figée en plan large. Le bloc `{{category_filter}}` y mesure environ 10 px de
  haut. Il n'y a ni zoom ni surlignage. La voix et l'image concordent (le curseur est à côté du bloc), mais le moment clé
  n'est pas souligné.
- **Preuve** : `p07_bloc_variable_1m49.png`.
- **Correction** : pendant l'image figée de 3,6 s, ajouter un zoom ou un encadré sur la ligne 6 (`WHERE {{category_filter}}`).

### 10. MINEUR : pause longue autour de la greffe « Par réflexe » (3:06,1-3:09,4)
- **Constat** : retirer « Si vous connaissez déjà les variables SQL de Metabase » laisse **3,3 s** de silence entre « Notez la
  syntaxe spéciale du filtre de champ. » et « Par réflexe, vous écririez… », au milieu d'une même idée. La greffe elle-même
  est propre : ni mot coupé ni claquement, et large-v3 comme medium entendent « Par réflexe, vous écririez sans doute
  category égale devant les accolades ».
- **Correction** : raccourcir de 1 à 1,5 s par une coupe dans l'image à cet endroit (vérifier que l'image est fixe), ou
  accepter tel quel.

### 11. MINEUR : répliques nouvelles environ 1 LU plus faibles que la voix d'origine
- **Constat** : sonie par passage (ebur128) :
  - répliques nouvelles : n_plan −16,3, n_variable −16,9, n_alias −16,9, n_section −16,7, n_deux_fois −16,7, n_fin −16,9 LUFS ;
  - voix d'origine voisine : ex-06 −15,6 / −15,7 / −15,7, ex-07 −15,8 LUFS.

  L'écart est perceptible à l'oreille sur les enchaînements directs, par exemple 6:38,9 → 6:39,6 (passage d'origine → n_alias).
  La hauteur de voix est homogène (F0 médiane de 210 à 239 Hz partout) et rien ne trahit un changement de locutrice. Le timbre
  des répliques nouvelles est un peu plus sourd (−1 à −2 dB au-dessus de 4 kHz), mais il reste dans la dispersion des passages
  d'origine.
- **Correction** : appliquer +1 dB aux clips nouveaux avant le mixage.

### 12. MINEUR : approximations de vocabulaire héritées des voix d'origine
- **Constat** :
  - à 1:10, la voix dit « where **catégorie** égale gizmo » alors que l'écran montre `category` ; plus loin, la même voix dit
    « category égale » ;
  - à 7:19 et 7:46, l'ex-07 dit « count étoile sur **product** » et « on veut **product** » alors que l'écran montre
    `products` / « Products ».

  Ce n'est pas faux sur le fond.
- **Correction** : aucune obligation. À reprendre seulement si une régénération a lieu de toute façon (constat 2).

### 13. MINEUR : rapport et fiche incomplets
- **Constat** :
  - `RAPPORT.md`, section « Contrôles » : « (complétés après le rendu final, voir plus bas) », mais rien ne suit ;
  - la ligne « Durée habillée : voir Contrôles » renvoie donc à du vide ;
  - `fiche.json` : `duree_s` et `duree` valent `null` ;
  - le déroulé annonce 508,6 s pour la version non habillée, alors que le fichier mesure 508,44 s ;
  - les affirmations sur les coupes sont inexactes (constats 1 et 4) ;
  - `glossaire_nouveau.md` mentionne « glossaire Metabase v0.65.9.2 », le rapport « écran capté sur v0.65.9.4 ».
- **Correction** :
  - renseigner 513,47 s (8:33) dans la fiche ;
  - compléter « Contrôles » avec les mesures : −16,0 LUFS, crête vraie −1,7 dBTP, LRA 5,8 LU, plus long blanc 3,85 s
    (2:59,5) ;
  - corriger la phrase sur les coupes ;
  - harmoniser la version du glossaire.

## Vérifié sans trouver de problème

- **Visionnage complet** :
  - planches de 2 en 2 s sur les 8:33 (17 planches) ;
  - planches à 4 i/s sur ±1,5 s autour de chaque jonction : titre → démo (5,8 s), fin de l'image figée (14,2 s), image figée
    « variable » (107,2-110,8 s), démo → alias, alias → démo, démo → section, section → ex-07, ex-07 → « deux fois »,
    « deux fois » → ex-07, ex-07 → résumé, résumé → fin animée ;
  - analyse image par image des 10 coupes dans les blancs. Sept sont invisibles (29,5, 41,8, 69,1, 86,3, 209,7, 249,6,
    315,3 s). À 281,4 s, le curseur poursuit un mouvement continu, sans saut. Les deux autres font l'objet des constats 1 et 4.
- **Cartes à pleine résolution** (titre, alias_0/1, section_0/1, deux_0…3, fin_1/2) :
  - aucune faute de français ;
  - titres de 56 px, textes de 30 à 44 px (hors constat 8) ;
  - le schéma « deux fois » remplit l'image ;
  - les états successifs apparaissent sur le mot annoncé : « Indiquez » 6:46,7 / carte 6:46,3 ; « jour » 7:10,2 /
    pastilles 7:10,0 ; « SELECT » 7:29,9 / flèche 7:29,6 ; « GROUP » 7:31,4 / flèche 7:31,1 ; « paramètre » vers 8:23,5 /
    « À suivre » 8:22,9 ;
  - le tableau 54 / 75 / 53 / 18 de la carte correspond au résultat réel de la démo (8:00).
- **Ancien titre et ancien fond** :
  - aucun reste de « des filtres malins » à l'image, dans la voix, sur les cartes ou dans la fiche ;
  - l'accroche « des filtres intelligents qui connaissent vos données » est une phrase de voix correcte, pas un titre ;
  - le fond bleu #58A2E1 de l'ex-07 n'apparaît nulle part : balayage de 318 images à 5 i/s sur les bords, les seuls pixels
    bleus détectés sont le bouton d'exécution coupé par un zoom ;
  - la carte de titre bleue de l'ex-07 n'est pas reprise ;
  - le dégradé recoloré se raccorde à celui de l'ex-06 sans halo autour de la fenêtre (vérifié à 7:18 et 8:03).
- **Carte de titre interne (2,5-5,8 s)** : opaque dès la première image, nouveau titre « Filtres de champ et regroupement
  temporel en SQL », coupe sèche vers la démo, sans trace de l'ancien titre.
- **Transcription** (faster-whisper medium et large-v3, `transcription_*.txt`) :
  - aucun mot coupé aux jonctions ;
  - les doutes de medium sont levés par large-v3 : « la démon » → « la démo », « le SELECT la fiche » → « le select
    l'affiche », « on relira » → « on reliera » ;
  - un seul bruit isolé détecté dans toute la bande, à 4:53,7 (5 ms, −41,6 dB), inaudible.
- **Cahier des charges, renvois** :
  - plus aucun « si vous connaissez déjà les variables » ni « comme on l'a vu avec les paramètres » ;
  - « Et comme je le disais » renvoie à 0:32 dans la même vidéo ;
  - la variable est présentée et nommée (1:36-1:50) ;
  - les paramètres simples sont annoncés « vidéo suivante » ;
  - le tableau de bord est seulement annoncé ;
  - le contenu de l'ex-07 est intégralement repris (Nouveau → Requête SQL, type, champ, Année, Courbe, Trimestre, Mois),
    sauf son intro de 7 s, remplacée à juste titre par la carte de section. Rien n'est en double.
- **Faits** (documentation officielle consultée) :
  - syntaxe `WHERE {{var}}` sans « colonne = » ;
  - réglage « Alias de table et de champ » requis seulement si la requête utilise un alias ;
  - un filtre de champ ne vise qu'un champ de la base, d'où le paramètre simple pour une colonne calculée ;
  - regroupement temporel : « include the parameter in both the SELECT and GROUP BY » ; il ne filtre pas, il change
    l'agrégation ;
  - la limite « pas tous les types de données » est exacte.
- **Terminologie** : la voix et les cartes reprennent les libellés de l'écran français : « Type de variable », « Filtre de
  champ », « Champ à associer », « Type de widget de filtre », « Mois et année », « Toutes les options », « Valeur par défaut
  du widget de filtre », « 3 derniers mois », « Alias de table et de champ », « Regroupement temporel », « Variables et
  paramètres ».
- **Normes son** :
  - −16,0 LUFS intégrés, crête vraie −1,7 dBTP, LRA 5,8 LU ;
  - plus long blanc dans le contenu : 3,85 s (2:59,5-3:03,3) ; aucun blanc au-dessus de 4 s, hors la fin animée sans voix ;
  - une seule voix féminine, de hauteur homogène.
- **Synchronisation** : les coupes retirent le son et l'image ensemble ; aucune dérive constatée entre les actions nommées et
  l'image (Gizmo coché, « Ajouter un filtre », « Toutes les options », « Sauvegarder », Année / Trimestre / Mois).
- **Habillage** : miniature de 0 à 2,1 s, fondu, contenu dès 2,5 s, carte de résumé, puis fin animée commune (logo en points)
  jusqu'à 8:33,47.
- **Miniature** `miniature.png` : 1280×720, pastille « Avancé », titre « Filtres de champ et regroupement temporel », capture
  lisible.
- **Fiche** :
  - titre de 62 caractères, identique au fichier ;
  - la description décrit fidèlement le contenu ;
  - le prérequis « Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage » est bien la vidéo 04 de l'ordre final ;
  - « vidéo suivante conseillée : paramètres simples et à plusieurs valeurs (n° 06) » est cohérent ;
  - les liens de documentation sont corrects ;
  - seule la durée manque (constat 13).
