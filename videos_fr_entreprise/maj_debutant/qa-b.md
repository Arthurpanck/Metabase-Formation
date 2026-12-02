# qa-b — QA indépendante des vidéos 03, 14 et 16 (vague 3)

Branche : `claude/debutant-qa-b`. Les trois vidéos ont été examinées avant de lire les rapports `concepts.md`, `kpi.md` et
`enregistrer.md`. Fichiers de travail : [`qa-b/`](qa-b/) (specs `retoucher.py`, nouvelles répliques, pivot du glossaire).

Méthode commune :
- planches à 2 images/s de chaque vidéo en entier ;
- bandes à 10 images/s sur chaque passage suspect ;
- relevé du curseur à 10 images/s. Le curseur est retrouvé par recherche de motif, flèche et main, à 7 échelles. Les
  changements de plan (> 4 % des pixels modifiés) sont écartés, et chaque trajet de moins de 0,5 s est vérifié à l'image ;
- transcription Whisper `medium` complète (mots horodatés) et silences > 2 s ;
- énergie du signal pour placer les débuts et les fins ;
- LUFS et format.

Gravité : **bloquant** (à corriger avant publication), **moyen**, **mineur**.

| Vidéo | Demande remplie ? | Corrigé ici | Restant |
|---|---|---|---|
| 03 Concepts clés | oui : 2:51-3:24, un geste toutes les 1,2 à 1,5 s, deux répliques qui décrivent | « métriques » lu « metrics » (×3) ; geste trop rapide à 5:01 ; renommage muet à 5:19 | silences de 6-7 s pendant des gestes annoncés (acceptables) ; trajet de 0,1 s vers la carte à 5:02 (atténué) |
| 14 Cartes d'indicateurs | oui : trajets de 0,5 à 0,9 s, arrêt avant chaque clic | rien | rien de bloquant |
| 16 Enregistrer une question | oui : problème → solution → pas à pas → rangement → conclusion | réplique ambiguë « « Prévisualiser les modifications » les liste » | mineurs |

---

# 03 — Concepts clés de Metabase
Fichier livré : `videos_fr_entreprise/1-debutant/03 - Concepts clés de Metabase - questions, tableaux de bord et collections.mp4`
(338,76 → **339,43 s**, 1920×1080, 30 i/s, H.264 yuv420p crf 17, AAC 48 kHz mono, −16,3 LUFS)

## Constats
| Instant (fichier reçu) | Constat | Gravité | Suite |
|---|---|---|---|
| 4:02, 4:29, 5:29 | **« métriques » (pluriel) lu à l'anglaise, « metrics »**. Whisper `medium` transcrit « metrics » à chacune des trois occurrences, et « métrique » (singulier, 2 occurrences) correctement. Au spectre, en fin de phrase, on mesure ≈ 200 ms de sifflante 4-9 kHz après le [k] du pluriel (« les métriques. », 244,8-245,0), contre ≈ 80 ms pour le singulier (« une métrique. », 284,8). Piège déjà connu (PIEGES l. 404 et 800). Terme visible à l'écran : « Métriques ». | **bloquant** (terme clé du chapitre, mal prononcé 3 fois) | **corrigé** : 3 répliques régénérées au singulier, voir plus bas |
| 5:01,4-5:02,2 | Clic sur « Superbe tableau de bord » : le squelette s'affiche 0,3 s, les cartes 0,3 s, puis le curseur rejoint le titre de la carte en **0,1 s** et clique **0,17 s** plus tard, avant « Chargement… ». Le tableau de bord est illisible. C'est deux actions en < 0,8 s (règle 7). | moyen | **atténué** : image figée de 0,7 s |
| 5:17,6-5:24,1 | 6,5 s sans voix ; pendant ce temps, le nom est remplacé par « … – VERSION D'ALEX » (5:20) et l'on clique « Sauvegarder » (5:22). Le renommage n'est jamais dit. | moyen | **corrigé** : réplique ajoutée |
| 1:51,0-1:57,9 | 6,9 s sans voix pendant 3 clics (Nombre de lignes, Created At, Product → Category). La voix les a décrits juste avant (1:47-1:51) : elle a 3 à 5 s d'avance sur les clics. | mineur | proposé : décaler de 3 s la demi-réplique « puis le nombre de lignes par mois et par catégorie de produit », tirée de la piste existante (0 crédit) |
| 3:17,6-3:24,5 | 6,9 s sans voix : 4 cartes ajoutées depuis la liste, une par seconde. « Ajoutez d'autres graphiques… » vient d'être dit. | mineur | laissé tel quel : geste répétitif déjà annoncé |
| 4:23,2-4:29,2 | 6 s sans voix : regroupement par Plan, puis « Visualiser ». Annoncé par « comme ce score par plan ». | mineur | laissé tel quel |
| autres silences | 2 à 3,7 s, gestes calmes ou image posée. | — | pas gênants |
| 4:13-4:16 | Avant de prendre « Score de satisfaction client », le curseur reste 3 s sur « Expression personnalisée », dont la voix ne parle pas. | mineur | à reprendre seulement si la scène est refilmée |
| 3:52-3:57 | Va-et-vient : table du modèle, liste « Modèles » 5 s, puis de nouveau la table. | mineur | laissé tel quel |
| 5:02,2 et 5:09,0 | Écrans de chargement de Metabase (« Chargement… » 0,15 s ; « On fait de la science… » 0,5 s après le filtre glissé). | mineur | laissé tel quel (déjà là avant) |
| 0:56,8 | « Désormais, chaque graphique… » : le mot veut dire « une fois le filtre posé », ce n'est pas une annonce de version. | — | gardé |
| logo | Aucune carte de titre ni de fin. Le seul logo est celui de l'interface Metabase. | — | sans objet |
| début / fin | La voix commence à 0,0 s. La fin tombe **1,08 s** après le dernier mot, avec un fondu, sans carte. | — | conforme |
| terminologie | « Visualiser », « Barres », « Voir ces enregistrements », « Superbe tableau de bord », « Enregistrer en tant que nouvelle question », « Prévisualiser… » sont conformes à l'écran. | — | conforme |

Mesure des gestes du passage refait (2:51-3:24) : trajets de 0,6 à 1 s et un clic toutes les 1,2 à 1,5 s, comme annoncé
par la session `concepts`. Les seuls trajets restés courts dans le reste de la vidéo (0,2-0,4 s) sont des survols ou des
repositionnements après un clic, sauf le cas de 5:02 ci-dessus.

## Corrections faites (`retoucher.py`, spec [`qa-b/03.json`](qa-b/03.json))
Voix Clémence (`i21CEl4V2LyRfaESBSjO`), `eleven_v4`, API REST. Une génération par réplique, test sur la première avant
les autres, aucune relancée. Chaque réplique est calée au niveau de la phrase qu'elle remplace (gain +6,0 à +6,7 dB).
- 4:02 : « Autre concept utile : les métriques. » → **« Autre concept utile : la métrique. »**
- 4:29 : « Dans Metabase, tableaux de bord, questions, modèles et métriques se rangent dans des collections. » →
  **« Dans Metabase, chaque tableau de bord, question, modèle ou métrique se range dans une collection. »**
- 5:29 : « Voilà : questions, tableaux de bord, modèles, métriques et collections sont les piliers de Metabase. » →
  **« Voilà : question, tableau de bord, modèle, métrique et collection, les piliers de Metabase. »** (0,5 s de pause
  de part et d'autre)
- 5:19,4 (ajout, gain imposé +6,3 dB) : **« Je la renomme, puis je sauvegarde. »** Le renommage est visible à 5:20 et le
  clic sur « Sauvegarder » à 5:22.
- 5:02,10 : **image figée 0,7 s** (curseur posé sur le titre « Commandes par mois et par catégorie », lien surligné, avant
  le clic), avec 0,7 s de silence inséré dans la pause après « Par exemple, ». Le titre reste ainsi visible 0,85 s avant
  le clic ; la suite est décalée de 0,7 s, image et son ensemble.

## Contrôles
- Whisper `medium` de 3:56 à la fin du fichier livré : les 4 répliques sont reconnues mot pour mot, il n'y a plus aucun
  « metrics », et la phrase d'avant comme celle d'après sont intactes.
- Énergie : aucune trace de l'ancienne sifflante. La fin des phrases remplacées est coupée au vrai silence, à 245,08 et
  274,97 ; l'outil aurait laissé 70 ms de « -s » (voir plus bas).
- Images à 10 i/s de 5:01,6 à 5:03,0 : image tenue sans saut ; dernière image en fondu.
- Durées des pistes : image 339,43 s, son 339,37 s (dans la version reçue, le son dépassait de 0,02 s). Le reste est un
  silence final.
- LUFS : −16,3, inchangé.
- Glossaire : `glossaire.py verifier qa-b/repliques.json qa-b/pivot_en.json` → **0 bloquant**. Il n'y avait pas de
  captures `--debug` dans cette session (aucune prise). « Métriques » et « Prévisualiser les modifications » ont été lus à
  l'image filmée.

---

# 14 — Cartes d'indicateurs
Fichier : `videos_fr_entreprise/1-debutant/14 - Cartes d'indicateurs Metabase - nombre, tendance, jauge, progression.mp4`
(104,9 s, **inchangé**)

## Constats
| Instant | Constat | Gravité | Suite |
|---|---|---|---|
| toute la vidéo, surtout après 0:40 | **Demande remplie.** Les trajets mesurés durent 0,5 à 0,9 s, avec un arrêt visible avant chaque clic. Les alertes du relevé automatique (43,4 / 62,3 / 71,4 / 72,6 / 80,9 s) se sont révélées, à 10 i/s, être des zooms de caméra : le trajet réel dure 0,4 à 0,6 s, sur de courtes distances. Les plages de la jauge (1:02-1:10) sont lisibles. | — | conforme |
| 0:00-0:10 | Carte de titre : **vrai logo** (motif `..o.. / xooox / xxoxx / xoxox / xooox / ..o..`, sans damier), vérifié en pleine résolution. | — | conforme |
| silences | 2 à 3,3 s ; le plus long (1:20,3-1:23,6) tombe pendant la saisie de l'objectif, juste après « Dans les réglages, ». | mineur | pas gênant |
| voix | Style télégraphique (« Le dernier mois, et sa hausse en vert. »), mais clair. Le bouton s'appelle bien « Sauvegarder » à l'écran, comme la voix le dit. Whisper entend « Liberler… terminer » pour « Libellé… Terminé » : ce sont des homophones. | — | conforme |
| 1:40 | « À suivre : notre vidéo “Créer un tableau de bord” » : c'est bien la vidéo suivante (15) de la playlist. | mineur | **à revoir par l'intégration** si l'ordre change |
| 0:26-0:29 | Le sélecteur de période affiche « nov. 1, 2025 – oct. 31, 2026 » (format de date de Metabase), déjà signalé par la session `kpi`. | mineur | laissé tel quel |
| fin | Dernier mot à 103,8 s, fin à 104,9 s (1,1 s), sans carte. | — | conforme |

---

# 16 — Enregistrer une question dans un tableau de bord
Fichier livré : `videos_fr_entreprise/1-debutant/16 - Enregistrer une question dans un tableau de bord Metabase.mp4`
(89,50 s, **durée inchangée**, 1920×1080, 30 i/s, −16,4 LUFS)

## Constats
| Instant | Constat | Gravité | Suite |
|---|---|---|---|
| ensemble | **Demande remplie.** Le problème est posé d'emblée (collection encombrée), puis la solution ; la démonstration est pas à pas, chaque geste est nommé ; viennent ensuite la preuve dans « Ventes », le rangement automatique d'« Exemples » et une conclusion d'une phrase. Aucune mention de version ni de nouveauté. | — | conforme |
| 1:07,6 | « Chaque question … y sera déplacée. **« Prévisualiser les modifications » les liste.** » À l'oral, on entend « Prévisualisez les modifications, les listes » (Whisper aussi) : la phrase ne se comprend pas sans les guillemets. | moyen | **corrigé** |
| 0:33,0-0:33,3 | Trajet de « Ventes » à « Suivi des ventes » en 0,25 s (≈ 375 px, colonne voisine). La voix nomme les deux, et le curseur s'arrête 0,8 s avant le clic. | mineur | laissé tel quel |
| 0:22,6, 0:44,5, 0:55,5 | Repositionnements du curseur en 0,4-0,5 s après un clic, sans clic à la suite. | mineur | laissé tel quel |
| 0:52 | « Et une collection déjà encombrée, comme « Exemples » ? » La tournure est un peu abrupte ; on pourrait dire « Et si une collection est déjà encombrée, comme « Exemples » ? ». Whisper entend « l'arrange » pour « la range » (homophone). | mineur | proposé, non fait |
| 0:16,6 | Coupe franche vers la question, annoncée par « Voici une question ». | — | conforme |
| 0:39,7 | Une image de grille vide à l'ouverture du tableau de bord, déjà signalée par la session `enregistrer`. | mineur | laissé tel quel |
| terminologie | « Sauvegarder », « Où souhaitez-vous enregistrer ceci ? », « Sélectionner ce tableau de bord », « Déplacer les questions dans leurs tableaux de bord », « Déplacer ces questions » : conformes à l'écran. | — | conforme |
| logo, début, fin | Pas de carte de titre. La voix commence à 0,0 s ; la fin tombe 1,2 s après le dernier mot, sans carte. | — | conforme |

## Correction faite (spec [`qa-b/16.json`](qa-b/16.json))
- 1:07,2 : « « Prévisualiser les modifications » les liste. » → **« Je clique sur « Prévisualiser les modifications ». »**
  (1ʳᵉ personne, comme « Je clique sur « Sauvegarder » » plus haut). Le clic sur le bouton tombe à 1:07,4 et la liste
  s'ouvre à 1:08,5. La pause dure 0,5 s avant la réplique et 0,6 s après. Gain +6,6 dB.
- Contrôles : Whisper `medium` sur 1:02-1:12 → « … y sera déplacée. Je clique sur « Prévisualiser les modifications ».
  Ici, 22 questions… ». Énergie sans trace de l'ancienne prise. LUFS −16,4, inchangé. Durée 89,50 s.

---

## ElevenLabs
5 générations, 303 caractères, une prise chacune, aucune relancée. Test sur « Autre concept utile : la métrique. »
avant les quatre autres. Clips versionnés dans [`qa-b/clips/`](qa-b/clips/).

## Outil modifié (générique) : `outils/montage/retoucher.py`
- Nouvelle opération **`figer`** `{"type": "figer", "t": …, "duree": …}` : l'image est tenue à l'instant t et autant
  de silence est inséré ; la suite est décalée d'autant, image et son ensemble. Elle sert à laisser voir un écran avant
  un clic trop rapide, sans nouvelle prise. Choisir t dans une pause de la voix.
- `ajouter` accepte **`gain`** (dB imposé). Le calcul par défaut prend la parole des 10 s suivantes ; quand celles-ci
  sont surtout muettes, il donnait 3 dB de moins que les répliques voisines.
- `remplacer` : la fin de la phrase d'origine est cherchée sur **0,3 s** au lieu de 0,15 s. Après une sifflante finale,
  la recherche s'arrêtait en pleine décroissance, et 70 ms de l'ancien « -s » restaient audibles.

## Pour RETEX
- La synthèse lit « métriques » (pluriel) à l'anglaise, même au milieu d'une phrase ; le singulier passe. Au spectre, on
  voit une sifflante 4-9 kHz de ≈ 200 ms après le [k] (≈ 80 ms au singulier). Une voix reprise d'une version précédente
  garde ce défaut : réécouter les termes à risque quand on recycle une piste.
- Relevé du curseur sans journal du moteur : recherche de motif (flèche et main, 7 échelles) à 10 i/s, plus le
  pourcentage de pixels changés entre deux images, pour écarter zooms et coupes. Seuls les trajets de 0,2-0,5 s qui
  restent sont à vérifier à l'image : 90 % des alertes brutes étaient des changements de plan ou de fausses détections.
- `retoucher.py` `figer` : une image figée de 0,7 s dans une pause de la voix règle un clic trop rapide sans refaire la prise.
