# enregistrer — Enregistrer une question dans un tableau de bord (refonte : nouveau script, nouvelle voix, nouvelle prise)
Fichier livré : videos_fr_entreprise/1-debutant/16 - Enregistrer une question dans un tableau de bord Metabase.mp4  (79,42 s → 89,50 s, 1920×1080, 30 i/s, H.264 yuv420p crf 17, AAC 48 kHz, −16,4 LUFS)

Projet : `projets/new-in-metabase-53-save-questions-in-dashboards/` (même slug ; `scenes.js`, `script_fr.json`,
`storyboard.json`, `preparer_donnees.py`, `config.json`, `README.md` réécrits ; `textes.json`, `carte_fin.py` et
`fin_fr.png` de l'ancienne version supprimés). Metabase **0.65.8** (image `mirror.gcr.io/metabase/metabase:latest`
du jour), FR. Glossaire officiel 0.65.8 extrait : `i18n/metabase-v0.65.8/fr.json`, et `i18n/actuel` pointe dessus
(générique, à garder une seule fois si d'autres sessions l'ont aussi ajouté : contenu identique).

## Ce qui a été fait
Ancienne version : traduction fidèle de l'original « New in Metabase 53 » (tableau de bord en vrac, collection
« Expérience chatons », annonce de version, « cette fonction » jamais nommée). **Tout est refait** : script original,
16 répliques de Clémence, prise Metabase rejouée et calée mot à mot sur la voix (table `T` de `scenes.js`).

Plan : problème → solution → démonstration pas à pas → preuve → rangement automatique → conclusion d'une phrase.
Aucune mention de version, de nouveauté, de Pro / Enterprise. Une seule coupe (vers la question à enregistrer) ; tout le
reste s'enchaîne par des clics visibles.

| t (s) | Écran | Réplique (mot pour mot) |
|---|---|---|
| 0,3 | collection « Exemples » (40 éléments) | Dans Metabase, chaque question enregistrée va dans une collection. |
| 4,7 | la liste défile lentement | Or beaucoup ne servent qu'à un seul tableau de bord, et les collections finissent encombrées, comme celle-ci. |
| 11,6 | idem | La solution : enregistrer la question directement dans son tableau de bord. |
| 17,2 | coupe : question non enregistrée (commandes par mois, courbe) ; clic « Sauvegarder » | Voici une question : le nombre de commandes par mois. Je clique sur « Sauvegarder ». |
| 23,2 | fenêtre « Enregistrer une nouvelle question » (zoom ×1,3 de 22,3 à 39,7 s) ; nom tapé | Je la nomme « Commandes par mois ». |
| 26,0 | survol puis clic du champ d'emplacement | Sous « Où souhaitez-vous enregistrer ceci ? », je choisis un tableau de bord, pas une collection : |
| 32,6 | sélecteur : « Ventes » → « Suivi des ventes » → bouton | « Ventes », « Suivi des ventes », puis « Sélectionner ce tableau de bord ». |
| 37,8 | clic « Sauvegarder » | Et « Sauvegarder ». |
| 40,4 | « Suivi des ventes » en édition, la carte placée à côté de « Chiffre d'affaires » ; « Sauvegarder » | Le tableau de bord s'ouvre, la carte déjà en place. Je sauvegarde le tableau de bord. |
| 46,3 | clic sur le fil d'Ariane « Ventes » : 2 éléments seulement | Dans la collection « Ventes », rien de plus : la question est rangée dans son tableau de bord. |
| 52,0 | barre latérale ouverte, clic « Exemples » | Et une collection déjà encombrée, comme « Exemples » ? Metabase la range pour vous. |
| 57,4 | menu à trois points → « Déplacer les questions dans leurs tableaux de bord » | Dans le menu à trois points, choisissez « Déplacer les questions dans leurs tableaux de bord ». |
| 63,0 | fenêtre d'explication (zoom ×1,3 de 62,5 à 77,5 s) ; « Prévisualiser les modifications » | Chaque question présente sur un seul tableau de bord y sera déplacée. « Prévisualiser les modifications » les liste. |
| 70,8 | « Déplacer ces 22 questions dans leurs tableaux de bord ? » ; « Déplacer ces questions » | Ici, vingt-deux questions vont dans « Aperçu e-commerce ». On confirme : « Déplacer ces questions ». |
| 77,8 | « Exemples » allégée, défilement | La collection est allégée ; chaque question se retrouve dans son tableau de bord. |
| 82,8 | idem | Une question pour un seul tableau de bord ? Enregistrez-la dedans : vos collections restent claires. |

Lisibilité (règle 7) : `clic()` = trajet calme (0,7-1,0 s) + arrêt de 0,4 s sur la cible avant le clic ; chaque geste
est nommé par la voix au moment où il se fait ; survols placés hors des liens et des infobulles (marge droite des
listes) ; le curseur s'écarte dès que « Sauvegarder » disparaît (sinon infobulle Metabot).
Données (`preparer_donnees.py`) : contenu d'exemple traduit (« Exemples », « Aperçu e-commerce ») ; collections
« Marketing », « Produit », « Ventes » ; « Suivi des ventes » avec une carte « Chiffre d'affaires » ; administrateur
renommé Camille Martin (plus de « Metabot Demo » à l'écran) ; `--reset` annule le rangement de la prise précédente.

## Contrôles
- Images : planches à ~2 s sur toute la vidéo et images fines aux transitions (coupe 16,6 s, entrée/sortie des deux zooms,
  ouverture du tableau de bord 39-41 s, fin 86-89,4 s) : pas de bande de fond pendant les zooms (zone sans bande
  calculée pour ×1,3 : cx CSS 484-1032, cy 387-396), pas de bulle d'URL, titre corrigé « Déplacer ces 22 questions… ».
- Trois prises : prise 1 (infobulles date / Metabot / nom, liste « Ventes » filmée vide), prise 2 (grille vide à
  l'ouverture du tableau de bord, fin sur fond seul), prise 3 livrée. Deux `TERMINÉ` en `--debug` avant les prises.
- Transcription Whisper `medium` de la vidéo finale : les 16 répliques reconnues, dans l'ordre ; écarts = homophones
  seulement (« Vente(s) », « Prévisualisez », « Déplacez », « comme exemple », « l'arrange »). Dernier mot à 88,3 s,
  fin à 89,5 s ; voix dès 0,3 s.
- Volume : −16,4 LUFS intégré. Voix assemblée sans accélération (tempo 1,00, décalage −0,06 s).
- Glossaire : `glossaire.py verifier script_fr.json storyboard.json --ecran travail/enregistrer/ecran3` → **0 bloquant**
  (glossaire 0.65.8 + 289 libellés capturés), avant toute génération.
- ElevenLabs : test sur la réplique 1, puis les 15 autres, une prise chacune, aucune régénération ; ≈ 1 270 caractères
  envoyés (compteur du compte partagé avec les sessions parallèles : 90 397 → 92 059 sur 131 000).

## Écarts connus
- Ouverture du tableau de bord (≈ 39,7 s) : une image (≈ 0,1 s) de grille vide avant les cartes. L'image filmée avait
  ~2 s de retard sur le DOM à cet endroit ; ancres 39,0 / 41,3 retardées à la main dans `anchors_reference.json`
  (de 1,0 s : 49,157 → 50,157), sans pouvoir aller plus loin sans casser l'ordre des ancres.
- Titre automatique de la question avant renommage « Nombre par Created At: Mois » / « Orders, Nombre, Regroupé par
  Created At: Mois » et noms de colonnes en anglais (base d'exemple) ; carte « Chiffre d'affaires » affichée « 2M € »
  (nombre compacté par la largeur de la carte).
- Dates « décembre 1, 2026 » (format de la colonne en 0.65.8 FR).
- En fin de vidéo le curseur repose sur une ligne de la liste (léger surlignage, sans infobulle).
- `sous_titres_fr.json` à jour mais non rendu (playlist sans sous-titres).

## Pour RETEX
- `composer.py` applique par défaut un **fondu de fin de la fenêtre à `duree − 2,9 s`** : sans carte de fin, la vidéo
  finit sur le fond seul. Pour une vidéo dont la carte de fin est ajoutée plus tard : `montage.fondu_fin` après `duree`.
- `typeLines()` envoie Échap après chaque ligne : dans une fenêtre Metabase, il la ferme. Taper avec `keyboard.insertText`.
- Script calé sur la voix : générer les clips d'abord, Whisper `medium` **par clip** (mots horodatés), placer les répliques
  avec des trous pour les gestes, puis une table `T` unique des gestes posés sur les mots ; assemblage sans dérive.
- 0.65.8 : traduction « Déplacer ces ${ 0 } questions… » toujours fautive ; le tableau de bord se sauvegarde par
  « Sauvegarder » (pas « Enregistrer ») ; la barre latérale reste fermée après un tableau de bord.

## Proposition de titre / description YouTube
**Titre** (57 caractères, inchangé car déjà juste) : Enregistrer une question dans un tableau de bord Metabase
Variante plus parlante (66 caractères) : Questions de tableau de bord Metabase - enregistrer et ranger

**Description** :
Vos collections Metabase débordent de questions qui ne servent qu'à un seul tableau de bord ? Enregistrez-les
directement dans ce tableau de bord.

Dans cette vidéo :
- enregistrer une nouvelle question dans un tableau de bord (« Où souhaitez-vous enregistrer ceci ? » → « Sélectionner
  ce tableau de bord ») : la carte est placée d'office ;
- vérifier que la collection reste propre : la question vit dans son tableau de bord ;
- ranger une collection déjà encombrée en un clic avec « Déplacer les questions dans leurs tableaux de bord » et
  « Prévisualiser les modifications ».

Prérequis : savoir créer un tableau de bord (« Créer un tableau de bord dans Metabase »).
