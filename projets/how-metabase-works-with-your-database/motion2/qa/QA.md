# QA indépendante : Avancé 01, motion design refait (« motion2 »)

Fichier jugé : `01 - Metabase et votre base - SQL, cache, modèles et transformations.mp4` (APRÈS)
Référence : `orig.mp4` (AVANT). Bornes des plans : `plans.json`. Voix : `mots.json` (Whisper medium).
Méthode : décodage complet des deux vidéos. J'ai regardé des planches à 1 image/s sur les 11 plans, une centaine d'images
en pleine taille 1920 px ou recadrées (images exactes, plus serrées aux moments animés), les images de raccord
(début − 1, début, fin − 1, fin) de chaque plan, AVANT et APRÈS aux mêmes instants, et une mesure des hauteurs de capitales
en pixels. Je n'ai pas tenu compte des conclusions de l'auteur. J'ai lu `anim/anim.html` seulement pour comprendre la
cause des défauts vus à l'image.

## Verdict global

**NON LIVRABLE en l'état, mais proche.** Les trois verrous techniques sont respectés : même durée, même nombre d'images,
son identique au bit près, aucune modification hors des bornes. Le style est cohérent et propre sur la majorité des plans.
Le minutage suit très bien la voix : la plupart des idées apparaissent à moins de 0,5 s du mot. La lisibilité est bonne :
titres de 54 px, presque tous les libellés à 30 px ou plus.

Il reste **1 constat bloquant** : un panneau de 12 s dont le texte déborde, avec des libellés tronqués. Il reste aussi
**12 constats à corriger** : un titre faux pendant 4,4 s, deux erreurs de sens dans un schéma (icône contradictoire,
flèche à l'envers), la table de la transformation dessinée hors de la base, et des jetons animés qui recouvrent
régulièrement les libellés fixes. Enfin, **14 constats sont mineurs**.

| Gravité | Nombre |
|---|---|
| BLOQUANT | 1 |
| À CORRIGER | 12 |
| MINEUR | 14 |

## Vérifications techniques (toutes conformes)

| Contrôle | Résultat |
|---|---|
| Durée / images | APRÈS = AVANT : 426,967 s, 12 809 images, 1920×1080, 30 i/s |
| Son | `ffmpeg -map 0:a -c copy -f md5` : `24b6edcb846398218f0a38113042a051` pour les deux fichiers, identique |
| Hors des bornes de `plans.json` | Écart moyen image par image (192×108, niveaux de gris) : au plus 0,11/255. Aucune image au-dessus de 1/255. Les images 1920 px échantillonnées sont à 50–67 dB de PSNR, ce qui correspond à un simple ré-encodage (voir M14) |
| Dans les bornes | Les 11 plans diffèrent bien de l'AVANT, sur toute leur durée |
| Saccades | Aucune image dupliquée au milieu d'un mouvement. Un seul saut d'une image, à 2:38,93 (voir C1) |
| Fondu de la miniature (0:02,13 → 0:02,50) | Fondu enchaîné régulier sur 11 images, sans image parasite |
| Fondu vers la fin animée (7:03,80 → 7:04,20) | Fondu régulier vers le fond clair 242/255. Il raccorde au premier niveau de la fin animée (242/255, identique à l'AVANT) |
| Raccords plans / Metabase | Ce sont des coupes franches, comme dans l'AVANT. Aucune image vide ni flash aux 22 raccords |

### Tailles de texte mesurées (hauteur des capitales en pixels, convertie en corps Lato : capitale = 0,7165 em)

| Texte | Corps mesuré |
|---|---|
| Titre de plan (« Une couche visuelle… ») | 54 px ✔ |
| Libellés « Requête », « Résultats », « Votre base de données » | 39 px ✔ |
| Pastilles (« Ne stocke pas vos données », « Métadonnées », « Tout le monde consulte »…) | 31 px ✔ |
| Cartes « Si… », « Metabase propose », « Dans Metabase : une vue » | 33–35 px ✔ |
| Code SQL généré (plan F), SQL de la démo (plan B) | 31 px ✔ |
| « ventes_mensuelles », « une vraie table », « le nombre », « posée sur votre base » | 32–34 px ✔ |
| **Mini-table « Résultats » (Doohickey 12…)** | **26 px ✘** |
| **Code SQL de la carte « Transformation »** | **≈ 25 px ✘** |

Le contraste est bon partout. Aucun texte n'est trop pâle, en dehors des états volontairement estompés (fond assombri du
plan I et fondus).

### Exactitude Metabase vérifiée sans écart

- Le libellé « Afficher le SQL » (icône `>_`) est **exactement** l'infobulle de l'interface FR filmée à 2:31,5.
- Le SQL généré est conforme à celui que Metabase affiche à l'écran : `"PRODUCTS"."CATEGORY" AS "CATEGORY"`, `COUNT(*) AS "count"`.
- Les sections de l'éditeur graphique (Données / Filtre / Résumer) sont conformes à l'interface.
- Le contenu de la base de l'application est exact : utilisateurs, paramètres, requêtes, tableaux de bord, journaux,
  métadonnées, types de colonnes, valeurs des champs.
- Le cache est exact : seuls les résultats sont stockés, dans la base de l'application, et la base n'est pas sollicitée
  lors d'un succès de cache.
- Synchronisation = structure. Analyse = échantillons pour les listes de filtres, désactivable, pas à chaque requête.
- Modèle ≈ vue côté Metabase, recalculé à chaque fois. Transformation = SQL exécuté par Metabase, à la demande, planifiée
  ou incrémentale.

---

## BLOQUANT

### B1. 3:36,00 → 3:48,50 : le panneau « Ce que range la base de l'application » déborde et laisse des restes tronqués
Preuve : `BLOQUANT_3m47_panneau_base_appli_texte_qui_deborde.png` (image 6810).

- La pastille **« Valeurs des champs » sort du cadre du panneau** : son bord droit est à x ≈ 852 alors que le cadre
  est à x ≈ 838. « Types de colonnes » touche le cadre.
- Le panneau couvre en partie le libellé estompé « Votre base de données », dont on ne lit plus que **« e base de
  données »**.
- Le « e » final du libellé « Requête » dépasse seul à droite du panneau (x ≈ 840, y ≈ 620).
- Le haut de la pastille estompée « Distincte de votre base » dépasse au-dessus du panneau (y ≈ 545).
- Le panneau reste coincé en bas à gauche, alors que toute la moitié droite de l'image est vide.

**Correction** : centrer le panneau et l'agrandir (par exemple x 360–1560, y 200–980) pour que les deux colonnes et
l'arborescence « Métadonnées → Types de colonnes / Valeurs des champs » tiennent avec 30 px de marge intérieure. Ou bien
masquer complètement le schéma de fond (opacité 0) le temps du panneau, au lieu de l'estomper à 25 %.

---

## À CORRIGER

### C1. 2:34,50 → 2:38,93 : titre faux sur les cartes « fonctions utiles », qui disparaissent ensuite en une image
Preuve : `A_CORRIGER_2m34-2m39_titre_faux_et_cartes_qui_disparaissent.png`.
Pendant 4,4 s, l'en-tête reste **« Tout finit en SQL »** (titre du plan F) alors que l'image montre les trois cartes
« Si… vous agrégez / colonne de date / catégories » avec « Metabase comprend toute la requête ». À 2:38,93 → 2:38,97,
les cartes **passent de l'opacité 1 à 0 d'une image à l'autre** (seul saut du film), pendant que le schéma apparaît en fondu.
**Correction** : afficher « L'éditeur graphique : des fonctions utiles » (ou « Toute sa magie ») de 2:34,5 à 2:39,0, puis
faire disparaître les cartes en fondu sur 0,35 s.

### C2. 5:52,8 → 6:02,1, 6:25,5 → 7:04,1 : la table écrite par la transformation est dessinée hors de « Votre base »
Preuve : `A_CORRIGER_6m00_table_ecrite_hors_de_votre_base.png`.
La voix dit « écrire une vraie table **dans votre base** » (352,2–354,5 s), mais la table « ventes_mensuelles » est dessinée
à droite du cylindre (x 1250–1480), sans lien avec lui. La flèche « écrit » aboutit à la table et non à la base. On lit
deux stockages distincts, ce qui affaiblit le contraste voulu avec « Rien n'est écrit dans votre base » pour le modèle.
**Correction** : faire entrer la table dans le cylindre (nouvelle « tranche » orange), ou la poser contre lui avec une
accolade « dans votre base ». Faire aboutir la flèche « écrit » sur le cylindre.

### C3. 0:41,0 → 0:43,7 : « Voit : requête + résultats » est illustré par un œil **barré**
Preuve : `A_CORRIGER_0m42_icone_oeil_barre_sur_voit.png`.
Un œil barré signifie « ne voit pas » : l'icône contredit le texte et la voix (« il ne voit que la requête et les
résultats »). On retrouve le même œil barré à côté de « Ne lit pas le code SQL » (1:09,7 → 1:30,6), où il est juste.
**Correction** : utiliser un œil ouvert (non barré) pour « Voit : requête + résultats ».

### C4. 1:08,50 → 1:30,60 : la flèche « envoyée telle quelle » va de Metabase vers la requête SQL
Preuve : `A_CORRIGER_1m22_fleche_envoyee_telle_quelle_a_l_envers.png`.
La flèche bleue part du panneau Metabase et pointe vers le bloc « Requête SQL ». Le plan ne contient aucune base de
données. Le message réel (54,8–62,1 s : « Metabase l'envoie telle quelle à la base ») devient donc « Metabase envoie à la
requête ».
**Correction** : afficher Requête SQL → Metabase → petite base (cylindre) à droite, avec « envoyée telle quelle » sur la
flèche Metabase → base. Ou, au minimum, retourner la flèche (SQL → Metabase) et libeller « transmise telle quelle à la base ».

### C5. Jetons animés qui recouvrent les libellés fixes (défaut récurrent)
Preuve : `A_CORRIGER_jetons_mobiles_qui_recouvrent_les_libelles.png`.

| Instant | Collision |
|---|---|
| 0:24,40 → 0:24,70 | La pastille mobile « Requête » passe sur le libellé fixe « Requête » (« Req● Requête ») |
| 4:00,10 → 4:00,60 | La pastille mobile « Métadonnées » recouvre le libellé « Métadonnées », puis la pastille « SQL ou MongoDB » |
| 4:36,0 | La pastille mobile « Requête » chevauche le haut du cylindre et la pointe de flèche |
| 4:37,0 | La pastille mobile « Résultats » recouvre le libellé « Résultats » |
| 4:39,0 → 4:39,2 | La pastille « Résultats » rentre dans la pastille « Cache », et la flèche verte traverse son texte |
| 4:46,8 → 4:47,4 | Les résultats lus du cache remontent par la flèche « Métadonnées » et recouvrent ce libellé et « SQL ou MongoDB » |
| 5:38,7 → 5:39,1 | « Requête du modèle » recouvre le libellé « Requête », puis la pastille « Synchronisation » |
| 5:41,0 | La pastille mobile « Résultats » recouvre le libellé « Résultats » |
| 6:26,2 → 6:26,6 et 6:28,0 | « Table déjà calculée » (et son point lumineux) traverse le libellé « Résultats » et la flèche « écrit » |

**Correction** : décaler la trajectoire des jetons de 60–80 px du côté opposé au libellé (ou faire passer les jetons
au centre de la flèche et décaler les libellés). Masquer le libellé fixe pendant le passage du jeton de même nom. Donner au
cache → Metabase un chemin propre, distinct de « Métadonnées ».

### C6. 0:29,60 → 0:30,30 : la carte « Résultats » percute le panneau Metabase
Preuve : `A_CORRIGER_0m30_carte_resultats_sur_le_panneau.png`.
La mini-table monte à droite de la flèche verte, rentre dans le bas du panneau Metabase et dans le cadre du graphique,
puis s'efface en transparence par-dessus. Le bord du cadre du graphique se voit à travers la carte.
**Correction** : arrêter la carte sous le panneau (y ≤ 470) et la faire « se fondre » dans le cadre du graphique : réduction
plus fondu, puis départ des barres.

### C7. 2:30,30 → 2:30,97 : « Afficher le SQL » s'affiche 0,6 s puis coupe
Preuve : `A_CORRIGER_2m30_afficher_le_sql_flash_0s6.png`.
La pastille apparaît à 150,30 s et le plan coupe à 150,97 s. Le mot « afficher » est dit à 151,38 s, déjà sur l'écran
Metabase. Le résultat est un flash à peine lisible, en avance de 1,1 s.
**Correction** : la faire apparaître à « Ce SQL » (148,98 s), pour au moins 1,8 s de lecture, ou la supprimer. L'écran
Metabase montre de toute façon l'infobulle réelle à 151,5 s.

### C8. 1:20,4 → 1:27,03 : « ventilation / exploration détaillée » barrées hors champ
Preuve : `A_CORRIGER_1m22-1m27_ventilation_barree_hors_champ.png`.
Les trois pastilles apparaissent à 80,4 s, alors que les exemples sont dits de 84,58 à 88,04 s (4 s d'avance). Le plan B
coupe à 82,90 s sur des pastilles intactes. Au retour du plan C à 87,03 s, « Ventilation » et « Exploration détaillée »
sont **déjà barrées** : le barrage a eu lieu pendant le plan Metabase. Seul « Graphique automatique » se barre à l'écran
(≈ 87,8 s, juste).
**Correction** : dans le plan B, laisser « Sans comprendre la requête : » sans pastilles. Dans le plan C, faire apparaître
puis barrer les trois pastilles successivement dès 87,1 s (87,1 / 87,4 / 87,8 s), ou faire repartir C avec les trois
pastilles intactes et les barrer en cascade.

### C9. 2:55 → 3:20 et 5:30 → 5:36 : panneaux de droite hors des marges
Preuve : `A_CORRIGER_3m08_marges_panneaux_droite.png`.
Les panneaux « Structure de votre base », « Analyse : Category » et « Modèle « Commandes » » vont jusqu'à x ≈ 1840
(80 px du bord) et, pour « Analyse », jusqu'à y ≈ 1050 (**30 px du bas**). La pastille « Jamais la colonne entière »
descend à y ≈ 1037. L'exigence est d'environ 120 px de marge.
**Correction** : réduire les panneaux de droite à x ≤ 1800 et y ≤ 960 (empiler plus serré ou réduire la liste à 5
valeurs), ou décaler tout le schéma de 40 px vers la gauche.

### C10. 6:31,37 → 6:32,93 : écran vide « Lequel choisir ? »
Preuve : `A_CORRIGER_6m32_ecran_vide_lequel_choisir.png`.
On voit 1,6 s avec le seul titre sur fond vide, le temps que la carte « Modèle » apparaisse. C'est le seul vrai « blanc »
du film.
**Correction** : faire entrer les deux cartes vides « Modèle » et « Transformation » dès 391,4 s (à « lequel »), puis
remplir les puces aux mots, comme c'est déjà le cas.

### C11. Textes sous 30 px
- 0:28,9 → 0:30,3 : mini-table « Résultats », lignes à 26 px et en-tête à 28 px.
- 5:09,5 → 7:04,1 : code SQL de la carte « Transformation » ≈ 25 px. Il reste à l'écran plus d'une minute au total.

**Correction** : porter la mini-table à 30 px (largeur 290). Passer le code de la carte « Transformation » à 30 px, sur
2 lignes (`SELECT mois, categorie, sum(total)…` / `FROM orders …`), ou le remplacer par le libellé « SQL : ventes par mois ».

### C12. Pastilles collées au schéma
- 3:17,6 → 3:23,0 : « Pas à chaque requête » touche le cylindre (bord droit x ≈ 835, cylindre x ≈ 838). La courbe de
  synchronisation passe sous la pastille.
- 3:48,5 → 4:04,0 : « Production : PostgreSQL séparé » touche le libellé « Requête » (5 px d'écart vertical, chevauchement
  horizontal x 700–745). Elle est de plus éloignée de la base de l'application qu'elle qualifie.

**Correction** : placer « Pas à chaque requête » à côté de la pastille « Analyse » (même ligne, à droite de
l'interrupteur) ou plus à gauche (x ≤ 760). Placer « Production : PostgreSQL séparé » sous le cylindre « Base de
l'application » (vers x 120–600, y 560), à la place de « Distincte de votre base ».

---

## MINEUR

| # | Instant | Constat | Correction proposée |
|---|---|---|---|
| M1 | 2:51,5 → 2:54 ; 3:04 → 3:08 | Le cadre de surbrillance « Synchronisation / Analyse » est plus étroit que la pastille « Synchronisation », qui en sort à droite (largeur fixe 300 px dans le code). Les deux pastilles flottent entre la courbe et la flèche « Requête », sans lien visuel avec la courbe de synchronisation. | Calculer la largeur du cadre sur la pastille. Poser les pastilles sur la courbe de synchronisation. |
| M2 | 3:47,6 → 3:48,6 ; 6:53,8 → 6:54,4 | Fondus enchaînés où deux compositions se superposent à mi-opacité : textes lisibles l'un sur l'autre (`MINEUR_3m48_fondu_superpose.png`). | Fondu en deux temps : sortie de la première composition sur 0,3 s, puis entrée de la suivante. |
| M3 | 4:39,0 → 7:04,1 | Pastille « Cache » pleine : l'icône est verte sur fond vert, donc invisible, et le texte paraît décalé à droite (`MINEUR_4m59_pastille_cache_icone_invisible.png`). | Dessiner l'icône en blanc quand la pastille est pleine. |
| M4 | 4:46,4 → 4:47,4 | Les résultats lus du cache empruntent la flèche « Métadonnées », ce qui laisse entendre que résultats et métadonnées voyagent ensemble (voir aussi C5). | Ajouter une flèche verte « Cache → Metabase » distincte. |
| M5 | 1:29,50 → 1:30,55 | Le titre passe à « L'éditeur graphique » environ 1 s avant que le contenu « boîte noire » sorte. | Changer le titre à 90,5 s, pendant la sortie. |
| M6 | 5:26,40 → 5:26,90 | Au retour du plan J, la carte « Transformation » est visible 0,5 s puis s'efface, avant de revenir à 5:47. | Commencer J sans la carte (elle n'est pas encore à l'ordre du jour), ou la garder estompée. |
| M7 | 0:09 → 0:40, 2:39 → 2:55, 3:21 → 5:09 ; 6:33 → 6:53 | Composition déséquilibrée : le tiers droit (x 1300–1800) reste vide pendant que le schéma occupe la gauche. Dans « Lequel choisir ? », le bas de l'image (y > 690) est vide. | Centrer le schéma tant que la colonne de droite est vide, ou y placer les pastilles explicatives. Descendre ou agrandir les cartes. |
| M8 | tout le film | Apostrophes droites dans les titres et libellés (« L'éditeur », « La base de l'application », « Base de l'application ») alors que l'ouverture utilise l'apostrophe typographique (« d’horizon »). | Utiliser partout l'apostrophe ’. |
| M9 | 2:04,97 → 2:39 ; 3:36 → 3:48 | « Si… Vous agrégez » (majuscule après les points de suspension, construction différente de « Si… Catégories »). « Paramètres » illustré par une horloge, la même icône que « Synchronisation ». | « Si vous agrégez / Si colonne de date / Si catégories », ou « Agrégation / Date / Catégorie ». Icône engrenage pour « Paramètres ». |
| M10 | 2:15,0 | « Diagramme en barres » est montré à 135 s, alors qu'il est dit à 141,3 s. La borne du plan E (135,5 s) l'impose. | Acceptable. Sinon, faire apparaître le résultat en dernier dans le plan E. |
| M11 | 3:24 → 7:04 | La flèche de synchronisation va directement de « Votre base » à « Base de l'application », sans passer par Metabase. C'est Metabase qui lit la structure puis écrit dans sa base. | Simplification tolérable (même parti que l'AVANT). Idéalement : base → Metabase → base de l'application. |
| M12 | 5:35 → 5:47 | « Ne stocke rien » / « Rien n'est écrit ici » est catégorique. Metabase propose la persistance des modèles (option d'administration), qui écrit des tables dans un schéma de votre base. | Conforme à la voix, aucune modification exigée. Éventuellement une note dans la description de la vidéo. |
| M13 | 0:08,60 → 0:09,17 ; 1:30,53 → 1:30,90 | Courts écrans « titre seul » de 0,6 s et 0,4 s entre deux compositions. | Avancer de 0,3 s l'entrée de la composition suivante. |
| M14 | plans Metabase | Les plans Metabase hors bornes sont identiques à l'AVANT, mais **ré-encodés** : PSNR de 50 à 67 dB, écart maximal de 9 à 16 niveaux. La perte est invisible, mais ce n'est pas une copie au bit près. | Pour une prochaine passe, remplacer seulement les segments refaits (découpe aux images clés) afin de garder le flux d'origine. |

## Images jointes (`motion2/qa/`)
- `BLOQUANT_3m47_panneau_base_appli_texte_qui_deborde.png`
- `A_CORRIGER_2m34-2m39_titre_faux_et_cartes_qui_disparaissent.png`
- `A_CORRIGER_6m00_table_ecrite_hors_de_votre_base.png`
- `A_CORRIGER_0m42_icone_oeil_barre_sur_voit.png`
- `A_CORRIGER_1m22_fleche_envoyee_telle_quelle_a_l_envers.png`
- `A_CORRIGER_jetons_mobiles_qui_recouvrent_les_libelles.png`
- `A_CORRIGER_0m30_carte_resultats_sur_le_panneau.png`
- `A_CORRIGER_2m30_afficher_le_sql_flash_0s6.png`
- `A_CORRIGER_1m22-1m27_ventilation_barree_hors_champ.png`
- `A_CORRIGER_3m08_marges_panneaux_droite.png`
- `A_CORRIGER_6m32_ecran_vide_lequel_choisir.png`
- `MINEUR_3m48_fondu_superpose.png`
- `MINEUR_4m59_pastille_cache_icone_invisible.png`
