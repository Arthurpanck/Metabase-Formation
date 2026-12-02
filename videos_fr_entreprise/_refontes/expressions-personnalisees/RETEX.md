# RETEX — R1 « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (refonte de déc. 2026)

À fusionner dans `docs/RETEX.md` par le chef d'orchestre. Projet : `projets/expressions-personnalisees/`. Metabase **v0.65.8**
(image `mirror.gcr.io/metabase/metabase:latest` du 02/12/2026, fr, base d'exemple **SQLite**), voix Clémence `eleven_v4` (API REST).

## Ce qui a été fait
Fusion des n° 02 (`custom-expressions`, illustration) et 03 (`how-to-create-custom-columns`, introduction) en une création
de 6 min 31 sans original : 3 diapositives d'introduction (formule comme dans un tableur ; usages ; trois endroits), 4 parties
annoncées par une carte de section, bonnes pratiques, « À retenir ». Le zoom sur l'écriture de la 03 (regexExtract,
datetimeDiff) est **transposé sur `case`** : autocomplétion, aide de la fonction, crochets, erreur réelle « Colonne inconnue :
Moyenne » provoquée par l'oubli des guillemets, ordre des conditions, Auto-format, navigateur de fonctions. Retiré à la demande
de l'utilisateur : tout calcul de dates (datetimeDiff, jours → semaines), extraction d'URL (et `regexExtract`, de toute façon
indisponible sur SQLite), passages vides des deux anciennes vidéos. Ajouté après recherche (doc_fr, docs et Learn metabase.com,
web) : valeurs vides et `coalesce`, `CountIf` / `SumIf`, `Distinct`, ratio de deux agrégations (taux de remise **pondéré**,
avec un constat métier : 1,46 % sur les petites commandes contre 0,44 % sur les grandes), regroupement par une colonne
personnalisée, « Mettre à jour » pour modifier une colonne, raccourcis « Combiner / Extraire des colonnes », réutilisation par
modèle ou métrique, et « pour les dates, pas de formule » (regroupement par période, filtres relatifs).

## Méthode (création à partir de deux vidéos existantes)
- **Analyse** (Sonnet `medium`) et **Recherche** (Sonnet `medium`) en parallèle de l'installation : planches + transcription des
  deux vidéos (`analyse.md` : instants de l'intro, du zoom d'écriture, de l'illustration) ; fiche de recherche (emplacements,
  syntaxe, fonctions disponibles **sur SQLite**, pièges, 12 exemples, liens). Trois explorations `--debug --explore` ont donné
  les vrais messages d'erreur FR avant d'écrire une ligne de texte.
- **`plan.py` → `storyboard.json`** : les 70 phrases (intention anglaise, brouillon FR, image, durée minimale d'action) ; les
  instants se calculent à la suite. `scenes.js` lit les instants **par id** (`T('c3', 4.9)`) : changer le texte ou la voix ne
  demande pas de réécrire le scénario.
- **La voix donne le tempo** : `plan.py --voix clips/` recale chaque créneau sur la durée réelle du clip (7 min 25 estimées →
  6 min 45) ; `mots.py` (Whisper `small` sur chaque clip) donne l'instant de chaque mot, et les décalages des gestes ont été
  recalés sur leurs mots (Tab, « Terminé », « 100 », « or »…). Une seule prise après la voix.
- **`montage.py`** écrit `config.json > montage` (26 diapositives, 8 zooms, durée) depuis le storyboard et `zones.json` (cadre de
  l'éditeur d'expressions mesuré pendant la prise par `scenes.js`) : les zooms suivent l'éditeur où qu'il s'ouvre.
- Diapositives : fond, logo et paysage de la 03 (`how-to-create-custom-columns/cartes/diapo1_0.png`, titre effacé), Lato,
  code coloré comme l'éditeur (DejaVu Sans Mono, copiée dans `polices/` du projet). Les originaux anglais de `videos_en/` sont des
  pointeurs LFS dans ce conteneur : on ne peut pas y reprendre d'images.

## Pièges rencontrés (nouveaux)
1. **Autocomplétion d'une fonction en 0.65.8** : Tab sur `case` insère le **modèle d'arguments** `case(condition, sortie, …)` ;
   la frappe remplace le premier argument et le reste du modèle (« sortie ») reste. Taper `se(` à la main garde l'aide de la
   fonction sans modèle.
2. `keyboard.insertText` ne ferme ni crochets ni parenthèses (éditeur CodeMirror) : il faut taper `)` soi-même — et la
   priorité des erreurs fait qu'une parenthèse manquante masque « Colonne inconnue ».
3. Avec une étape « Colonne personnalisée » et sans filtre ni résumé, l'éditeur n'affiche plus « Ajoutez des filtres… » ni
   « Choisissez une fonction… » mais des **boutons d'étapes** « Filtre / Résumer / Trier / Limite de lignes ».
4. Les cellules vides n'ont pas d'élément `cell-data` : repérer les lignes par la 1ʳᵉ colonne (ID) pour pointer une case vide.
5. En-tête « Discount ($) » (unité ajoutée) : chercher l'en-tête par `^Discount( \(.*\))?$`.
6. `locator.hover().catch()` sur un élément absent attend **30 s** (délai par défaut) avant d'échouer : 44 s de retard dans la
   prise d'essai. Lire la boîte du menu (`boundingBox`) et y déplacer la souris.
7. Survol d'un en-tête de colonne : carte « Aucune description » ; viser une cellule. Fermer les réglages d'une colonne : Échap
   (cliquer « dans le vide » tombe sur une cellule quand le tableau occupe toute la largeur et ouvre son menu).
8. ElevenLabs lit le trait d'union : « caount-if » → « caount tiret if ». Écrire « caount if » dans `texte_oral` (1 réplique
   régénérée). « kéïsse » donne bien « case » à l'anglaise (Whisper entend « Keis »).
9. Avec `zoom_point_fixe` le point garde sa place à l'écran : un éditeur près du bord gauche reste à gauche. Sans point fixe, la
   fenêtre est bloquée aux bords : même résultat, mais le cadre de l'éditeur ×1,7 reste entièrement lisible.

10. **Navigateur de fonctions** : il s'ouvre sur « Conversions : date, datetime, text, today » et le focus reste dans
   l'éditeur (impossible de taper la recherche avant que la liste soit filmée) ; la recherche n'est pas conservée d'une
   ouverture à l'autre. Pour une vidéo sans dates : survoler l'icône « f » (infobulle) sans l'ouvrir.
11. **Saisie lettre à lettre et autocomplétion** : « Mo… » propose month / monthName, « Sub… » datetimeSubtract. Option
   `taper(…, { mots: true })` : chaque mot inséré d'un bloc, l'autocomplétion ne propose que le mot complet.
12. Correction d'une valeur juste avant la parenthèse finale : ←, puis effacer, pour garder « ) » (sinon « Parenthèse fermante
   attendue » remplace l'erreur corrigée) ; puis Fin pour fermer la bulle d'aide de la fonction, qui masque Auto-format.
13. Fenêtre 1360×860 plutôt que ×800 : les bulles d'aide sous l'éditeur ont 60 px de plus (l'exemple de l'aide reste
   partiellement coupé par le bas de la page).
14. Durées minimales des phrases (`min` de plan.py) : les ramener à « dernière action + 0,3 s » une fois les gestes calés sur la
   voix, sinon 4 à 5 s de silence sur image figée (QA v1, e6 et f3).

## QA (Opus 5.5 `high`)
v1 (405 s) : 1 bloquant (fonctions de date dans le navigateur de fonctions), 6 à corriger (silences de 4-5 s, fonctions de date
au passage dans l'autocomplétion, bulles d'aide coupées, prononciation de « case » en r1 à vérifier), 12 mineurs (infobulle
« Ctrl+clic » sur Orders, « on entoure » alors que l'expression était retapée, « l'erreur disparaît » pendant une autre erreur…).
Une fausse alerte : clic « 3 s trop tôt » sur Filtre = simple survol. Corrigé dans `scenes.js` / `plan.py` / `config.json`,
1 réplique régénérée (e11, réécrite pour le survol), nouvelle prise et nouveau rendu (v2, 391 s). Non corrigé : « case » en r1
(Whisper entend « keyis », pas de défaut net : pas de régénération « pour voir ») et la ligne sur les dates (b7), qui exprime la
consigne de l'utilisateur.

## Outils
Aucun outil de `outils/` modifié. Outils propres au projet : `plan.py`, `montage.py`, `mots.py`, `cartes.py` (génériques dans
leur principe, réutilisables pour une autre création).

## Modèles et effort réellement utilisés
| Rôle | Modèle, effort |
|---|---|
| Chef d'orchestre | Opus 5.5 (effort de la session) |
| Analyse des deux vidéos | Sonnet 5.5 `medium` (224 k jetons, 6 min 35) |
| Recherche (doc_fr, metabase.com, web) | Sonnet 5.5 `medium` (143 k jetons, 2 min 30) |
| Rédacteur voyant (script, sous-titres, textes des diapositives) | Opus 5.5 `high` (231 k jetons, 6 min 30) |
| Voix | faite par le chef d'orchestre (une commande `generer_voix_api.py`, la prise attendait la voix) |
| QA | Opus 5.5 `high` |

## ElevenLabs
70 répliques + 1 test (réutilisé) + 2 régénérations (a2, trait d'union lu ; e11, réécrite après QA) : **5 561 caractères envoyés**. Compteur du compte
partagé : 92 373 au début de la session, 96 682 après la voix (d'autres sessions consommaient en même temps).

## Temps (horloge murale, 02/12/2026)
| Phase | Durée |
|---|---|
| Lecture des consignes, installation, Metabase 0.65.8 FR, glossaire ; analyse et recherche en parallèle ; explorations | ≈ 10 min |
| Plan (storyboard), scénario, 2 TERMINÉ (dont `--explore`), diapositives, contexte d'écran | ≈ 25 min |
| Rédaction voyante (parallèle : prise d'essai) ; relecture, glossaire à 0 bloquant | ≈ 10 min |
| Voix (test, 69 clips, 1 régénération), horodatage par mot, recalage du scénario | ≈ 10 min |
| Prise, test de montage, rendu complet (700 s) | ≈ 25 min |
| QA (9 min), corrections, prise 2, rendu final, livraison | ≈ 45 min |
