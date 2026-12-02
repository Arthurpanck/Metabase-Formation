# trouver — vidéo 04 « Trouver ses données » refaite en version communautaire
Fichier livré : videos_fr_entreprise/1-debutant/04 - Trouver ses données dans Metabase - recherche, palette et collections.mp4
(376,27 s → **275,97 s** ; original 424,10 s ; 1920×1080, 30 i/s, H.264 High yuv420p, AAC 48 kHz, −15,9 LUFS intégré)

## Ce qui a été fait
- **Nouvelle prise complète** dans Metabase **0.65.8 OSS** (image `mirror.gcr.io/metabase/metabase:latest`, aucune
  fonction payante active), compte neuf + `preparer_donnees.py --reset` avant chaque prise (3 prises, la 3ᵉ livrée).
  `preparer_donnees.py` ne crée plus la collection « Analyses d'utilisation » reconstituée : seuls le contenu d'exemple de
  Metabase (traduit) et la Sample Database sont à l'écran. Aucun modèle vérifié, aucune collection officielle, aucun
  menu ni texte Pro / Enterprise.
- **Nouvelle ligne de temps resserrée (4 min 36)**, palette de commandes en tête (0:08-0:50) et reprise pour ouvrir
  Orders (1:50-2:02) et pour « Nouvelle collection » (3:38). Plan : palette (récents, actions, recherche « sample
  database ») → page de résultats et filtres → base et tables → « Bases de données » et « Modèles » → palette « order » →
  « En savoir plus sur cette table » (Détails, Modifier / Sauvegarder, Champs de cette table, Questions sur cette table)
  → collections (barre latérale, « + », palette) → collection Exemples, épingler, favoris → conclusion.
- **Voix** : 50 répliques **reprises** de la version livrée par S8 (déjà sans Pro), découpées sur les silences
  (`v2/repliques.py`) et reposées sur la nouvelle ligne de temps ; aucune accélération. Répliques v1 retirées pour
  resserrer : 13 (« On y reviendra… »), 34 (« Questions potentiellement utiles »), 43 (« Voyez-les comme des dossiers… »),
  54 (« carte compacte… Désépingler »), 58 (import CSV), 59 (menu de la collection).
- **Une seule nouvelle réplique Clémence** (eleven_v4, API REST, 1 génération, 168 caractères), parce que la palette 0.65.8
  ne propose pas « Nouvelle requête SQL » quand on tape : la voix dit maintenant ce que l'écran montre en tapant « nouveau ».
  Mot pour mot : **« C'est très pratique : on y retrouve ses « Récents », les éléments déjà ouverts, et, en tapant, des
  actions : « Nouveau modèle », « Nouveau tableau de bord », « Nouvelle question »… »** (gain +5,4 dB pour égaler les
  répliques voisines ; prise brute : `maj_debutant/trouver/r04_palette_actions_brut.mp3`).
- **Gestes lisibles (règle 7)** : tous les trajets durent ≥ 0,7 s, pause de 0,4 s avant chaque clic, chaque geste calé sur
  le mot qui le décrit (`W(n, mot)` lit l'horodatage des mots dans `script_fr.json`). Mesure (anchors de la prise, px CSS) :
  v1 = 28 clics sur 29 et 27 survols sur 78 avec un trajet < 0,6 s ; v2 = 0 trajet de plus de 150 px en moins de 0,6 s sur
  213 anchors, vitesse médiane 440 px/s. Prise 1 : 3 trajets à 0,42-0,5 s relevés (survol Accounts → Orders, en-têtes de la
  table, menu « … » → « Épingler ceci ») et corrigés ; prise 2 : saut de page en mode édition des champs (liste ouverte sur
  CREATED_AT, hors écran) → champ Subtotal, visible sans défilement ; prise 3 : rien à reprendre.
- **Carte de titre** refaite : « Bien démarrer / Trouver ses données dans Metabase », capture 0.65.8 de « Bases de
  données > Sample Database », logo = vrai motif (repris de l'original, vérifié point par point : `..o..`, `xooox`,
  `xxoxx`, `xoxox`, `xooox`, `..o..`, sans damier). Dite sur la 1ʳᵉ réplique, fondu 1 s ; voix dès 0,3 s.
- **Fin** : pas de carte de fin ni de fondu ; la vidéo s'arrête 1,0 s après « À vous d'explorer, maintenant ! ».
- 8 zooms recalculés sur la nouvelle ligne de temps (`v2/montage.py`) : palette, colonne de filtres, section « Données »,
  icône livre, page Détails, en-têtes des champs, menu « Épingler ceci », Favoris.
- Projet : `scenes.js` réécrit (une seule partie) ; `scenes_a/b/c.js`, `NOTES_A/B/C.md`, `carte_fin.png` (v1, instants de
  l'original, collection Pro reconstituée) supprimés, toujours dans l'historique ; notes v2 : `v2/NOTES.md`.

## Contrôles
- Moteur : `--debug` TERMINÉ 3 fois de suite (après `--reset` et compte neuf), puis 3 prises TERMINÉ.
- Images : 112 captures `--explore` regardées ; planches du rendu à 1 image / 3 s (prise 1) et 1 image / 2 s (prise 2) ;
  24 images clés de la prise 3 (début 0,2 s, carte 7,8 s, actions de la palette, filtres, Bases de données, Modèles,
  palette « order », icône livre, Détails, champs (liste de Subtotal), Nouvelle collection, menu « Épingler ceci », carte
  épinglée, Favoris, dernière image 275,8 s). Barre latérale : Nos analyses, Votre collection personnelle, Exemples,
  Collections personnelles des autres, Favoris — pas d'« Analyses d'utilisation ».
- Transcription Whisper `medium` du fichier final : 51/51 répliques reconnues (les répliques 32-33, sautées par Whisper
  sur le fichier entier, vérifiées sur une fenêtre 178-192 s) ; aucun « Pro », « Enterprise », « vérifié », « officielle »,
  « analyses d'utilisation », « SQL », « version » ; la nouvelle réplique est entendue (« …des actions. Nouveau(x)
  modèle(s), nouveau(x) tableau(x) de bord, nouvelle(s) question(s) »).
- LUFS : −15,9 intégré. Format vérifié (`ffprobe`) : 1920×1080, 30/1, yuv420p, AAC 48 kHz.
- Glossaire : `glossaire.py verifier script_fr.json v2/transcription_en_v2.json --ecran <captures 0.65.8>` → **0 bloquant**
  (la transcription anglaise est recalée sur la nouvelle ligne de temps, sinon le contrôle par fenêtres de temps compare
  des phrases sans rapport). « Nouveau modèle », « Nouveau tableau de bord », « Nouvelle question » lus à l'écran.

## Écarts connus
- La réplique 7 dit que la recherche « trouve aussi des tables et les questions qui les utilisent » alors que « sample
  database » ne renvoie qu'un résultat (dit juste avant) : c'est une explication, pas une description de l'écran.
- Réplique 38 : « Tapez nouvelle collection, puis Entrée sur Nouvelle collection pour la créer » : l'action est
  montrée dans la palette puis la palette est refermée (Échap), aucune collection n'est créée (comme l'original).
- Le glossaire du dépôt (`i18n/actuel`) pointe sur 0.65.6.3 ; la prise est en 0.65.8 (glossaire `i18n/metabase-v0.65.8/`
  présent) : l'écran capturé fait foi, aucun libellé cité n'a changé.
- Le surtitre de la carte reste « Bien démarrer », comme les autres vidéos de la série d'origine.

## Pour RETEX
- Vidéo resserrée sans nouvelle voix : découper la voix déjà livrée réplique par réplique (bornes Whisper affinées sur
  les silences, minimum d'énergie entre deux répliques collées) et écrire `script_fr.json` avec les **mots horodatés** :
  `scenes.js` cale chaque geste sur un mot (`W(n, 'mot')`), la ligne de temps se recalcule si un écart change.
- `glossaire.py verifier` compare voix EN et script FR par fenêtres de temps : sur une ligne de temps nouvelle, lui donner
  une transcription EN **recalée** (mots des passages retirés supprimés), sinon il bloque à tort.
- Règle 7 vérifiable sans regarder : trajets > 150 px en < 0,6 s et anchors non monotones dans `anchors.json` ; un geste
  sur un élément hors écran (`y` < 0 ou > 900) signale un défilement brusque ou un curseur hors champ.
- Palette 0.65.8 : vide = « Récents » seulement ; « nouveau » → Nouveau document / modèle / tableau de bord / Nouvelle
  question / recherche ; l'option de la table a pour nom accessible « Orders » seul (pas « Orders Sample Database… »).

## Proposition de titre / description YouTube
Titre (68 car., inchangé) : **Trouver ses données dans Metabase - recherche, palette et collections**

Description :
> Vous savez déjà poser une question et créer un tableau de bord ? Voici comment retrouver vite ce dont vous avez besoin
> dans Metabase. La palette de commandes (Ctrl+K, ou Cmd+K sur Mac) ouvre vos éléments récents, lance des actions et
> cherche partout ; la page de résultats se filtre par type de contenu, créateur ou date. On parcourt ensuite les bases de
> données et les modèles, on ouvre la fiche d'une table (« En savoir plus sur cette table ») pour lire et modifier sa
> description, ses champs et les questions qui l'utilisent, puis on range son travail dans les collections : épingler une
> question, l'ajouter aux favoris.
>
> 00:00 La palette de commandes
> 00:50 Filtrer les résultats de recherche
> 01:11 Bases de données et modèles
> 01:50 Ouvrir une table avec la palette
> 02:12 La fiche d'une table : détails, champs, questions
> 03:22 Les collections
> 03:44 La collection Exemples : épingler, ajouter aux favoris
