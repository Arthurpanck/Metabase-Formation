# Fusion « Paramètres SQL simples + plusieurs valeurs (IN) » : Avancé 06 (session C2, 12 décembre 2026)

**Livrable** : `video.mp4` (**7:53**, 473,0 s, 1920×1080, 30 i/s, stéréo, **−16,0 LUFS**, crête −1,2 dBFS), habillée
(`habiller.py --mode contenu` : miniature d'ouverture + fin animée commune), `miniature.png` (1280×720, pastille Avancé),
`fiche.json` (titre, description, hashtags, durée, rang final proposé, prérequis).
Branche `claude/sql-parametres`. **Aucune nouvelle prise Metabase** : remontage des deux vidéos livrées.

**Titre proposé** : « Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN » (71 caractères ;
miniature « Paramètres SQL / simples et IN »). **Rang final : Avancé 06.**

> **L'ex-05 « Variable SQL à plusieurs valeurs dans Metabase avec IN » (1:10) disparaît de la playlist** : elle est
> fusionnée ici (section finale avant le résumé). À l'intégration : retirer `3-avance/05 - Variable SQL à plusieurs
> valeurs dans Metabase avec IN.mp4`, sa miniature et son entrée de `playlists.json` (slug
> `new-in-metabase-56-select-multiple-values-in-sql-variables`), et remplacer partout le titre de l'ex-04 par le nouveau
> (`renommages.json`). La playlist Avancé passe de 12 à 11 fichiers (10 + bonus Power BI) comme prévu.

## Déroulé (instants de la vidéo livrée ici)

| Instant | Passage | Origine |
|---|---|---|
| 0:00-0:02 | miniature | `habiller.py` |
| 0:02-0:10 | **« Dans la vidéo précédente, les filtres de champ reliaient une variable SQL à une vraie colonne de la base. »** sur l'animation d'aperçus | voix nouvelle n° 1 (raccourcie au montage) sur l'image de l'ex-04 |
| 0:13-0:18 | **« À côté des filtres de champ, voici les paramètres SQL simples. »** pendant l'apparition des deux cartes | voix nouvelle n° 7 (après QA) |
| 0:18-0:27 | **« Les paramètres simples servent quand aucune vraie colonne n'est derrière le filtre, une colonne calculée par exemple, ou quand on veut juste substituer une valeur. »** (étiquette « Reliés à une colonne de la base » à l'écran) | voix nouvelle n° 2 |
| 0:31-1:35 | pourquoi des variables, substitution animée, `WHERE plan = {{plan_param}}`, types de variables | ex-04 |
| 1:36-1:45 | **« Ici, un filtre de champ irait aussi, puisque plan est une vraie colonne. Mais pour montrer le principe, un paramètre simple suffit. »** | voix nouvelle n° 3 ; deux coupes invisibles (3,4 s et 1,9 s d'images fixes) |
| 1:46-5:56 | Texte, liste déroulante, erreur sans valeur, « Toujours exiger une valeur », `[[ … ]]`, crochets mal placés, date et `cast(… as date)` | ex-04 (3 blancs de plus de 4 s raccourcis sur des images fixes) |
| 5:57-6:57 | **Section IN** : « Voyons comment choisir plusieurs valeurs dans une variable SQL » → nouvelle requête `CATEGORY = {{CATEGORY}}`, Widget, infobulle de « Plusieurs valeurs », `=` → `IN`, Widget + Gizmo | ex-05, images et voix d'origine, **fond bleu recoloré** vers le fond clair de la 04 |
| 6:58-7:51 | « Résumons. » + carte récapitulative à **5 lignes** (ajout « Plusieurs valeurs avec IN ») + **renvoi oral vers la 07** | carte re-rendue (`recap/`), voix d'origine du résumé + voix nouvelles 4, 5, 6 |
| 7:51-7:53 | fin animée commune | `habiller.py` |

## Ce qui a été changé, et pourquoi

1. **Ouverture recadrée.** L'ex-04 ouvrait sur « Pour relier vos questions SQL à un filtre de tableau de bord… ajoutez
   des variables » puis posait le filtre de champ comme le bon choix avant d'enseigner l'autre famille. Elle commence
   maintenant par le rappel de la vidéo précédente (filtres de champ, Avancé 05), présente les deux cartes « Filtres de
   champ / Paramètres SQL simples » (« À côté des filtres de champ, voici les paramètres SQL simples. »), puis dit quand
   prendre les paramètres simples. La voix d'origine sur les cartes (« Metabase a deux types de variables SQL… Pour ajouter
   un filtre sur une vraie colonne… ») est retirée après la QA : « deux types » est faux (la liste « Type de variable »
   de la v0.65 montre Texte, Nombre, Date, Booléen, Filtre de champ, Regroupement temporel, Table, et la 05 vient de
   présenter le regroupement temporel), et « vraie colonne » revenait trois fois en 30 s. Les images fixes qu'elle
   couvrait sont retirées (12,6-13,9 ; 14,4-18,4 ; 22,6-27,0 ; 39,6-47,9 s de la 04 livrée).
   **Écart à la consigne** : la consigne proposait « (CTE, union, calcul) » ; @parent a demandé en cours de session de
   retirer CTE et UNION (C1 a vérifié dans la doc et dans la v0.65.9.4 qu'un filtre de champ marche aussi dans une CTE
   quand l'alias est renseigné : la phrase aurait contredit la 05). Formulation retenue : « une colonne calculée par
   exemple ». La phrase d'origine « …en filtrant le résultat d'une CTE ou d'une UNION… » disparaît donc aussi.
2. **Aparté** « dans la réalité, un filtre de champ conviendrait mieux ici… Mais je reste simple pour l'exemple »
   (15 s) remplacé par une phrase de 8 s qui assume le choix (le spectateur sort de la vidéo sur les filtres de champ et
   se fait l'objection) ; « plan est une vraie colonne » tombe sur le zoom de l'éditeur sur `where plan = …`.
3. **« Il existe aussi un moyen de prendre la date du jour comme valeur par défaut… arrêtons-nous là » : COUPÉE**, avec la
   phrase qui l'amenait (« Notez que j'ai mis une date fixe par défaut, et non une date dynamique… »).
   Vérifié dans **Metabase v0.65.9.4** (instance neuve, éditeur SQL, variable de type « Date ») : la « Valeur par défaut
   du widget de filtre » n'ouvre qu'un calendrier à date fixe (« Ajouter l'heure », « Ajouter un filtre »), aucune option
   relative ni « aujourd'hui » : capture `preuves/variable_date_valeur_par_defaut_v0.65.9.4.png`. Rien à montrer, donc
   pas d'affirmation.
4. **Section IN** (ex-05) : images et voix d'origine de 10,4 s à 65,45 s de l'ex-05 (de « Je clique sur « Nouveau » »
   à « On a bien Gizmo et Widget »), précédée de sa propre phrase d'ouverture « Voyons comment choisir plusieurs valeurs
   dans une variable SQL. » posée sur la première image (accueil) tenue 5 s. Retirés : la carte de titre bleue de
   l'ex-05, « Je vous montre », « À bientôt », sa miniature et sa fin.
   **Fond recoloré** (`recolorer.py`) : l'ex-05 était filmée sur le fond bleu uni des « New in Metabase » ; il passe au
   dégradé clair de la 04 avec la même ombre portée que `composer.py`. Fond = pixels bleus connectés au bord en composantes
   > 20 000 px (les boutons bleus de Metabase coupés par le bord d'une vue zoomée restent intacts : vérifié sur les 124
   images où un bout de bleu touche le bord, ce sont tous des boutons) ; anneau anticrénelé par projection bleu → blanc.
5. **Carte récapitulative re-rendue avec 5 lignes** (`recap/recap.html`, mêmes styles que `anim/anim.html` : Lato 32 px
   CSS = ≈ 44 px à l'image, titre 50 px CSS ≈ 69 px) : « Plusieurs valeurs avec IN » ajoutée, mise en page resserrée
   (5 × 98 px). Échelle (dpr 1,3875), cadrage (rognage 19 px / 1 px) et couleur (correction par canal, écart 0,5-1,3
   niveau) calés sur l'image de la carte d'origine dans la vidéo livrée ; apparitions aux mêmes mots que l'original.
6. **Renvois** : oral « Dans la vidéo suivante, on relie ces questions SQL à un filtre de tableau de bord. » (vers 07) ;
   écrits dans `fiche.json` (« À voir avant » : Avancé 05 ; « Vidéo suivante conseillée » : Avancé 07).
   Le titre de la 05 cité dans la fiche est l'ancien titre des filtres de champ : à remplacer par celui que C1 donne.

## Voix
7 répliques nouvelles, **726 caractères** (plafond 800 ; 664 avant QA + 62 pour la réplique 7), Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`,
`generer_voix_api.py` (une réplique par appel, n° 3 testée seule d'abord), **aucune régénération**. La réplique 1 est coupée après « …de la base. » (`voix/01_court.wav`) : « Voyons maintenant l'autre famille : les paramètres simples » (≈ 60 caractères payés) n'est plus utilisée. Texte et intention
anglaise : `script_nouveau.json`, `storyboard_nouveau.json`. Glossaire `glossaire.py verifier … --ecran` : **0 bloquant**
(`glossaire_nouveau.md` ; écran capté sur v0.65.9.4 par `ecran.js` : éditeur SQL, panneau « Variables et paramètres »,
« Plusieurs valeurs », variable Date). Whisper medium sur chaque clip isolé : texte exact (`voix/mots_nouveaux.json`).
Tout le reste de la voix vient des bandes son livrées (ex-04, ex-05).

## QA indépendante
Opus, effort high, sans le raisonnement du monteur (`travail/sqlp_fusion/qa/QA.md`, non versionné) : 1 bloquant (« deux types de variables »), 2 à corriger (redite de l'ouverture ; titre de la 05 dans la fiche à confirmer à l'intégration), mineurs (respirations de 0,8 s avant « Résumons. » et avant le renvoi, bruit résiduel à une coupe) : tous corrigés sauf ceux listés en « Écarts connus ». 2e passe sur la version corrigée : **publiable**, aucun bloquant ; restait « titre de la 05 dans la fiche » (à régler à l'intégration) et trois mineurs dans l'ouverture (fin du chargement de l'aperçu non montrée, carte « Filtres de champ » 1 s après son mot, blanc de 3,96 s) : les trois corrigés ensuite (aperçu jusqu'au résultat, cartes recalées sur leur apparition réelle à 19,4 s de la source ; blanc ramené à 3,86 s).

## Contrôles
- Sonie −16,0 LUFS (gain +0,6 dB et limiteur après habillage, la somme sortait à −16,6), crête −1,2 dBFS.
- `silencedetect -45 dB` : aucun blanc de plus de 4 s (le plus long : 3,99 s ; trois blancs hérités de la 04, de 4,1 à 4,9 s, raccourcis par
  des coupes sur images fixes : 139,6-141,0 ; 289,6-290,6 ; 342,5-343,8 s de la 04 livrée).
- Whisper medium sur la vidéo finale : toutes les répliques, dans l'ordre (seules erreurs de Whisper déjà connues :
  « double à collade », « SQL valide » pour « invalide »).
- Coupes « invisibles » : écart d'image moyen ≤ 0,16 niveau entre les deux bords de chaque coupe.
- Planches et images à pleine résolution : jonctions démo → IN (fondu 0,5 s), IN → résumé, carte à 5 lignes.

## Refaire
```bash
V4="videos_fr_entreprise/3-avance/04 - Paramètres SQL dans Metabase - variables, listes, filtres facultatifs.mp4"
V5="videos_fr_entreprise/3-avance/05 - Variable SQL à plusieurs valeurs dans Metabase avec IN.mp4"
F=projets/sql-parameters-and-filters/fusion; T=travail/sqlp_fusion
python3 $F/recolorer.py "$V5" 10.0 67.0 "$V4" 150 $T/in_clair.mp4
ffmpeg -i $F/voix/01.mp3 -t 6.45 -af afade=t=out:st=6.40:d=0.05 -ar 48000 $F/voix/01_court.wav
ffmpeg -ss 2.5 -t 3.8 -i "$V5" -vn -ac 2 -ar 48000 $T/voyons.wav
ffmpeg -ss 405.7 -t 38.5 -i "$V4" -vn -ac 2 -ar 48000 $T/recap_voix.wav
NODE_PATH=$(npm root -g) node $F/recap/rendre.js $T/recap5 --dpr 1.3875
python3 $F/recap/composer_recap.py $T/recap5 $T/recap5.mp4 55.0 titre=0.15 c_colonne=6.1 c_val=10.9 c_subst=18.4 c_crochets=29.5 c_in=42.1
python3 outils/montage/remonter.py $F/montage.json
python3 outils/montage/habiller.py $T/remonte.mp4 --titre $'Paramètres SQL\nsimples et IN' --playlist Avancé --mode contenu \
        --sortie $T/habille.mp4 --png $F/miniature.png
ffmpeg -i $T/habille.mp4 -c:v copy -af "volume=0.6dB,alimiter=limit=0.87:level=false:attack=2:release=50" -c:a aac -b:a 192k $F/video.mp4
```

## Écarts connus
- La section IN vient d'une autre instance (compte « Matthew », base d'exemple en majuscules `PRODUCTS`, fenêtre un peu
  plus étroite que dans la 04) : visible mais cohérent (nouvelle question, nouvel exemple annoncé par la voix).
- « Plusieurs valeurs » de l'ex-05 : radio et infobulle identiques dans la v0.65.9.4 (vérifié).
- Durée 7:53 (7:28 + 1:10 avant fusion).
- « Texte, nombre ou date pour les paramètres simples » (voix d'origine de la 04) alors que la liste montre aussi « Booléen » : incomplet mais pas faux (QA, mineur, gardé).
- Fin de « …2024 » avant la section IN coupée à −47 dBFS (QA, mineur, inaudible).
