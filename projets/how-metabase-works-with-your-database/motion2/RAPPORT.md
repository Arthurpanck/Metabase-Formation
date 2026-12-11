# Avancé 01 — motion design refait (« motion2 »)

Vidéo : « Metabase et votre base : SQL, cache, modèles et transformations » (Avancé 01, 7:07, habillée).
Demande : « La voix est parfaite, mais le motion design est horrible : refais-le en méga clean. »
Branche `claude/avance-01-motion`. Rien n'est modifié dans `videos_fr_entreprise/`, `playlists.json` ni `PLAYLISTS.md`.

## Livrables (ce dossier)

| Fichier | Contenu |
|---|---|
| `01 - Metabase et votre base - SQL, cache, modèles et transformations.mp4` | vidéo habillée, même nom que l'actuelle, à poser à la place de `videos_fr_entreprise/3-avance/01 - ….mp4` |
| `01 - … (sans habillage).mp4` | version non habillée : images 75 → 12712 (2,50 s → début du fondu vers la fin animée), 421,27 s |
| `controles/avant_apres_1..4.jpg` | planches avant / après aux mêmes instants (46 instants, tous les plans refaits) |
| `controles/raccords.jpg` | pour chaque plan : image d'avant, 1re image, dernière image, image d'après |
| `controles/point_etape_A_B_C.png` | point d'étape envoyé avant l'agrandissement des textes (version 1, remplacée) |
| `controles/controles.txt` | sortie de `controler.py` (format, son, écarts image par plan) |
| `qa/QA.md` | relecture indépendante (sous-agent Opus, effort `high`) et images de preuve |
| `anim/anim.html`, `anim/rendu.js` | l'animation (SVG rendu image par image) et son rendu Playwright → ffmpeg |
| `plans.json` | bornes des 11 plans refaits (images de la vidéo habillée) |
| `mots.json` | mots horodatés de la voix (Whisper medium) |
| `rendre_plans.sh`, `assembler.py` | rendu des plans (3 en parallèle), assemblage habillé + non habillé |

Titre, miniature et durée **inchangés** (miniature d'ouverture reprise telle quelle, image pour image).

## Méthode

1. **Image de référence** : il n'existe pas de version non habillée de la dernière vidéo dans git (la QA fusion `f1d7aee`
   a corrigé la vidéo habillée en place). On part donc de la vidéo habillée actuelle : miniature (0-2,10 s), fondu
   (2,10-2,50 s), contenu, fondu vers la fin animée (423,77-424,17 s), fin animée commune.
2. **Relevé des plans** : luminance moyenne image par image (96×54) : schéma « tableau lumineux » ≈ 23, Metabase ≈ 245,
   toutes les coupes sont franches. 11 plans sombres relevés. La mascotte « boîte noire » était **incrustée sur un plan
   Metabase zoomé** (68,50-74,63 s puis 78,53-82,87 s, dézoom compris) : ces images sont reprises dans le plan B.
   Provenance de la section « modèles et transformations » : refonte du 2 décembre (`claude/refonte-avance-01`, RETEX §82 :
   12 répliques nouvelles, prise du Studio de données), puis audit A5 et QA fusion (RETEX §82,
   `videos_fr_entreprise/qa-fusion-2026-12/avance-01.md`).
3. **Mots horodatés** : Whisper medium sur la piste son (`mots.json`). Chaque apparition, flux ou mise en évidence est
   écrite dans `anim.html` avec l'instant du mot qui l'annonce (objet `W`, en clair).
4. **Rendu** : une seule page SVG, `window.render(t)` avec `t` = instant absolu de la vidéo habillée ; chaque plan est
   rendu sur ses bornes exactes (`rendu.js plan <début> <fin>`), donc même nombre d'images, synchro au millième.
   ≈ 12 images/s par navigateur, 3 en parallèle : 9 117 images en ≈ 13 min.
5. **Fondus d'habillage reconstruits dans le rendu** : images 64-74 = miniature (PNG de l'image 30) fondue vers la
   1re image nouvelle, comme `habiller.py` (xfade linéaire de 12 images) ; images 12713-12724 = dernière image tenue,
   fondue vers les images 1-11 du clip `outils/montage/fin/fin_logo_metabase.mp4`. Pas de rehabillage.
6. **Assemblage** (`assembler.py`) : un seul graphe ffmpeg en YUV (`trim` sur la vidéo actuelle + plans, `concat`), sans
   passage par le RVB (PIÈGES v95) ; libx264 `slow` crf 17 ; son copié (`-c:a copy`). `remonter.py` n'a pas servi
   (pas de coupe ni de voix nouvelle) : la correction YUV de `claude/filtres-types` est donc sans objet ici.

## Plans refaits

Instants dans la vidéo habillée (s). Images : `plans.json`.

| Plan | Bornes | Durée | Voix | Ce qui est montré (mot qui déclenche) |
|---|---|---|---|---|
| A | 2,13 → 55,30 | 53,17 | tour d'horizon ; Metabase interroge et visualise ; requête, résultats ; vos données restent dans votre base ; deux façons de créer une requête | carte d'ouverture (logo officiel, 5 thèmes égrenés sur « principales façons ») ; panneau Metabase (9,0), votre base (« base », 10,9), graphique (« visualiser »), « Couche visuelle posée sur votre base » (« couche ») ; pastille Requête créée (« requête », 18,76), flèches (« connecte »), la requête descend (« envoie »), la base s'illumine (« exécute »), le tableau Résultats monte (« renvoie ») et devient le graphique (« Metabase en fait un graphique ») ; données dans la base + « Vos données restent ici » (« restent »), « Ne stocke pas vos données » (« stocke »), flux requête/résultats + « Voit : requête + résultats » (« voit ») ; pastilles « SQL » (« SQL »), « … ou MongoDB » (« MongoDB »), « Éditeur graphique » (« éditeur ») ; SQL mis en évidence (« Quand vous écrivez ») |
| B | 68,50 → 82,90 | 14,40 | votre requête SQL est une boîte noire ; Metabase ne lit pas le code ; quelle table, quelle colonne, quelles agrégations ; sans comprendre… | la même requête que l'écran Metabase (`SELECT count(*), CATEGORY …`) recouverte par une boîte noire « ? » ; Metabase « Ne lit pas le code SQL » (« lit ») ; « Quelle table ? », « Quelles colonnes ? », « Quelles agrégations ? » au mot ; « Sans comprendre la requête : » (« sans »), fonctions verrouillées (« peut ») |
| C | 87,03 → 94,10 | 7,07 | … pas de graphique automatique ; mais il y a une autre façon, l'éditeur graphique | « Ventilation », « Exploration détaillée » déjà barrées (dites pendant le plan Metabase), « Graphique automatique » barrée au mot ; la composition sort entièrement à gauche (« autre ») et l'éditeur graphique (Données Products, Filtre Created At 12 derniers mois, Résumer Nombre par Category, comme la démo) entre (« éditeur graphique ») |
| D | 124,97 → 127,53 | 2,57 | ou, si la requête utilise une colonne de date… | 3 cartes « Si… → Metabase propose » : « Vous agrégez → Voir ces enregistrements » (déjà dite), « Colonne de date → Filtre calendrier » (« date ») |
| E | 133,50 → 135,50 | 2,00 | s'il voit que vous regroupez par une variable catégorielle… | 3e carte « Catégories → Diagramme en barres » (« catégorielle ») |
| F | 145,17 → 150,97 | 5,80 | toute requête de l'éditeur graphique est traduite en SQL ; ce SQL, vous le voyez avec « Afficher le SQL » | éditeur graphique → « traduite en SQL » (« traduite ») → SQL généré (repris de l'écran Metabase 2:32, lignes tapées) ; mise en évidence (« Ce SQL ») ; bouton « Afficher le SQL » (« voyez ») |
| G | 154,50 → 176,77 | 22,27 | il peut déployer toute sa magie ; mais comment sait-il… sans stocker vos données ? synchronisation et analyse ; la synchronisation récupère la structure | les 3 cartes en surbrillance + « Metabase comprend toute la requête » (« comprend ») ; schéma : « Created At : une date ? » (« date »), « Category : quelles valeurs ? » (« catégorie »), « Sans stocker vos données » (« stocker ») ; flèche de synchronisation (« synchronisation »), pastilles « Synchronisation » / « Analyse » ; « Structure » remonte la flèche (« récupère ») ; fiche « Structure de votre base » : tables, colonnes, types (« structure ») |
| H | 182,93 → 188,17 | 5,23 | l'analyse échantillonne les colonnes, par exemple pour préremplir les listes des filtres | fiche « Analyse : Category » : quelques valeurs prises (« échantillonne »), liste de filtre à cases (« pré-remplir ») |
| I | 194,43 → 311,40 | 116,97 | jamais la colonne entière ; analyse désactivable ; pas à chaque requête ; métadonnées stockées dans la base de l'application ; base distincte ; ce qu'elle range ; production ; Created At est une date grâce à elle ; cache ; seuls les résultats ; vos données restent dans votre base ; modèles et transformations | « Jamais la colonne entière » ; interrupteur qui passe à « désactivé » (« désactivée ») ; « Pas à chaque requête » ; « Métadonnées » le long de la flèche (« récupérer »), la base de l'application apparaît sur la flèche (« stocker ») ; « Distincte de votre base » ; fiche (reste estompé) : Utilisateurs, Paramètres, Requêtes, Tableaux de bord, Journaux, Métadonnées → Types de colonnes, Valeurs des champs (au mot) ; « Production : PostgreSQL séparé » ; métadonnées vers Metabase + « Created At : date » (« grâce à ») ; tableau de bord « Chiffres clés » (« Imaginez ») et 3 utilisateurs (« consulte ») ; requêtes répétées à chaque consultation ; requête / exécution / résultats au mot ; « Cache » (« cache ») ; « Trimestriels : changent peu », « Inutile de tout relancer » ; exécutée, résultats stockés dans le cache (« stockés ») ; relance → résultats depuis le cache, votre base « Pas sollicitée » (« et non de votre base ») ; fiche « Clients ce trimestre » : 1 284 en cache / les clients pas en cache ; « Vos données restent ici » ; pastille « Modèle » et carte « Transformation » annoncées (« modèles », « transformations ») |
| J | 326,40 → 362,13 | 35,73 | le modèle vit dans Metabase ; métadonnées soignées ; ne stocke rien ; requête relancée, tout recalculé ; une sorte de vue ; rien n'est écrit ; une transformation : requête SQL qui écrit une vraie table ; à la demande, planifiée, incrémentale ; seules les nouvelles lignes | « Modèle » en évidence dans Metabase (« vit ») ; fiche « Modèle « Commandes » » : Nom, Description, Type de colonne au mot ; « Ne stocke rien » ; « Requête du modèle » descend (« repart »), la base recalcule ; « Modèle ≈ une vue » (« vue ») ; « Rien n'est écrit ici » ; carte « Transformation » (« transformation »), SQL de la démo, lien « exécute », « écrit » une table `ventes_mensuelles` « une vraie table » (« vraie table ») ; « À la demande », « Planifiée », « Incrémentale » au mot ; 2 lignes nouvelles en vert (« nouvelles lignes ») |
| K | 385,47 → 424,17 | 38,70 | vos questions lisent une table déjà calculée ; rapide sur de gros volumes ; lequel choisir ; modèle… transformation… ; les deux se combinent ; voilà un aperçu ; la documentation | « Table déjà calculée » remonte vers Metabase (« lisent »), « Rapide, gros volumes » ; comparaison Modèle / Transformation, chaque ligne au mot ; « Transformation → Table préparée → Modèle → Vos collègues » (« prépare », « présente ») ; schéma complet en résumé (« Voilà ») ; « Documentation Metabase » (« documentation ») ; fondu vers la fin animée |

Total refait : **303,90 s** sur 426,97 s. Plans Metabase gardés tels quels (123 s).

## Choix graphiques

- Style des vidéos récentes (métriques, « Visualiser autrement », graphique complexe, diapositives des tableaux de bord
  interactifs) : fond `#E9F3F7` avec halo radial, Lato, bleu Metabase `#509EE3`, marine `#103A68`, panneaux blancs
  ombrés à coins arrondis, pastilles, icônes vectorielles nettes, logo officiel (`outils/montage/carte_fin/logo_metabase.svg`,
  et son seul motif de points en en-tête).
- **Un seul schéma persistant** qui se construit au fil de la vidéo, toujours aux mêmes places : Metabase en haut,
  votre base en bas, Requête (bleu, descend) / Résultats (vert, monte) ; base de l'application et cache à gauche
  (couleur « appli » `#3D5A80`) ; modèle (violet) dans Metabase ; transformation et table `ventes_mensuelles` (ambre) à
  droite. Les plans courts (boîte noire, fonctions, traduction, comparaison) ont leur propre composition.
- Code couleur constant : bleu = requête / SQL, vert = résultats / éditeur graphique / cache, violet = modèle,
  ambre = transformation, rouge = ce que Metabase ne fait pas.
- **Lisibilité** (demande de la session parente après le point d'étape) : texte ≥ 30 px partout en 1920×1080
  (pastilles 30 px, libellés de flèches 38 px, titres de plan 52 px, ouverture 84 px), code SQL 24-36 px ; surtitre
  « Metabase et votre base » supprimé ; schéma sur toute la largeur utile (marges ≈ 120 px) ; fiches de détail à droite,
  ou en surimpression avec le reste estompé (contenu de la base de l'application, comparaison).
- Animations douces : apparitions avec léger rebond, flèches tracées, pastilles qui voyagent le long des flèches,
  surbrillances ambre au mot, titres de plan en fondu enchaîné.
- Données cohérentes avec les écrans filmés : requête SQL et résultats (12, 21, 21, 17), éditeur graphique (Products,
  Created At 12 derniers mois, Nombre par Category), SQL généré, SQL de la transformation, table `ventes_mensuelles`.

## Erreurs corrigées au passage

- **Mascotte « boîte noire »** (écran à visage, sans rapport avec une boîte noire) incrustée sur l'éditeur SQL filmé,
  et qui réapparaissait pendant le dézoom vers les résultats : remplacée par une vraie boîte noire posée sur la même
  requête, avec la chaîne complète « votre requête SQL → Metabase (ne lit pas le code) → envoyée telle quelle → votre base ».
- Schéma « tableau lumineux » écrit à la main (Caveat), sombre, en rupture avec le reste de la série et peu lisible
  (libellés serrés contre les traits, « Éditeur & SQL » collé à l'axe) ; vignette de tableau de bord au contenu en
  anglais qui apparaissait d'un coup (≈ 4:09) : remplacés.
- Le cache est maintenant montré comme un flux (requête → résultats → cache ; relance servie par le cache, votre base
  « pas sollicitée ») au lieu d'un mot posé sur le schéma.
- Modèle et transformation : le modèle vit dans Metabase (vue, recalcul, rien d'écrit) ; la transformation écrit une
  vraie table **dans** votre base (tranche dans le cylindre, à la demande, planifiée, incrémentale, nouvelles lignes).

## Contrôles

Détail : `controles/controles.txt` (sortie de `controles/controler.py`).

| Contrôle | Résultat |
|---|---|
| Durée, images | 426,967 s, 12 809 images avant et après (1920×1080, 30 i/s) : identique |
| Son | même MD5 des paquets audio (`24b6edcb846398218f0a38113042a051`) : identique au bit près ; −16,4 LUFS, crête −4,4 dBFS avant et après |
| Whisper medium (fr) | 937 mots avant, 937 après, transcription identique mot pour mot |
| Plans Metabase gardés | écart moyen 0,00-0,02 niveau (gris 192×108), luminance moyenne inchangée (±0,01) : réencodés une fois (crf 17), pas de dérive de couleur |
| Raccords | `controles/raccords.jpg` : 22 coupes franches propres ; fondu de la miniature (2,10-2,50 s) et vers la fin animée (423,77-424,17 s) reconstruits ; fin animée identique (écart 0,00) |
| Synchro image / voix | par construction : chaque déclenchement est l'instant Whisper d'un mot (objet `W` de `anim.html`) ; relue par la QA (« à moins de 0,5 s presque partout ») |
| Lisibilité | texte ≥ 30 px (mesuré par la QA : pastilles 31 px, libellés 39 px, titres 54 px), marges ≥ 120 px |
| Planches | `controles/avant_apres_1..4.jpg` (46 instants), planches pleine taille de chaque plan regardées à chaque version |

## QA indépendante

Sous-agent Opus 5.5, effort `high`, sans connaître les conclusions de l'auteur (`qa/QA.md`, puis `qa/QA_v3.md`).

- **1re passe (v2)** : NON LIVRABLE, 1 bloquant, 12 à corriger, 14 mineurs. Bloquant : panneau « Ce que range la base
  de l'application » qui débordait sur le schéma estompé. À corriger : titre faux et cartes coupées net à 2:34-2:39 ;
  table de la transformation dessinée hors de la base ; œil barré sur « Voit » ; flèche « envoyée telle quelle » à
  l'envers et sans base ; jetons animés sur les libellés ; carte Résultats dans le panneau ; « Afficher le SQL » 0,6 s ;
  « Ventilation / Exploration » barrées hors champ ; marges des panneaux de droite ; écran vide « Lequel choisir ? » ;
  deux textes à 25-26 px ; pastilles collées au schéma.
- **Corrections** : panneau centré, schéma masqué pendant la fiche ; titre « toute sa magie » et fondus en deux temps
  (sortie puis entrée) ; table en tranche ambre dans le cylindre, « écrit dans votre base » ; œil ouvert ; requête SQL →
  Metabase → votre base ; libellés estompés au passage des jetons, jetons effacés avant l'arrivée, chemin propre
  cache → Metabase ; mini-table à 30 px arrêtée sous le panneau ; « Afficher le SQL » sur « Ce SQL » ; pastilles en
  cascade dans le plan C ; fiches de droite dans x ≤ 1800, y ≤ 960 ; cartes de comparaison vides dès « lequel » ; code
  de la transformation remplacé par « ventes par mois » (30 px) ; apostrophes typographiques ; titres des cartes ;
  icône engrenage pour « Paramètres ».
- **2e passe (v3)** : **livrable**, bloquant corrigé, 10 des 12 « à corriger » corrigés, 2 devenus mineurs ; 5 mineurs
  nouveaux, aucun bloquant ni à corriger. Deux mineurs ensuite corrigés en v4 (halo de la tranche, flèches du cache trop
  proches), plus les titres des plans F et G posés avant la coupe.

## Écarts

- **Mineurs laissés** (QA v3) : quelques recouvrements de jetons de moins de 0,4 s (4:37, 4:39, 4:46, 5:38) ; pastilles
  « Synchronisation / Analyse » à côté de la courbe plutôt que dessus ; « Pas à chaque requête » en bas à gauche ;
  « Sans comprendre la requête, pas de : » ≈ 5 s sans suite à la fin du plan B (la liste arrive au retour du plan C,
  quand elle est dite) ; tiers droit vide pendant la construction du schéma (plan A) ; courts écrans « titre seul » de
  0,2-0,3 s entre deux compositions.
- **Simplifications voulues** : la synchronisation est dessinée de votre base vers la base de l'application (c'est
  Metabase qui lit puis écrit) ; « le modèle ne stocke rien » suit la voix (la persistance des modèles existe en option).
- **Plans Metabase réencodés une fois** (crf 17, écart moyen ≤ 0,02 niveau, PSNR 50-67 dB) : invisible, mais ce n'est
  pas une copie au bit près ; une découpe aux images clés aurait gardé le flux d'origine.
- Police du code (« ventes_mensuelles », SQL) : JetBrains Mono / DejaVu Sans Mono du système, pas une police du dépôt.
- Durée, titre, miniature : inchangés. Rien n'est modifié dans `videos_fr_entreprise/`, `playlists.json`,
  `PLAYLISTS.md` : l'intégration consiste à remplacer le fichier `3-avance/01 - ….mp4` par la vidéo de ce dossier.
