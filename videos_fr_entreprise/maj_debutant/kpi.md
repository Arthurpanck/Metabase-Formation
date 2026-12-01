# kpi — Cartes d'indicateurs : gestes calmes
Fichier livré : videos_fr_entreprise/1-debutant/14 - Cartes d'indicateurs Metabase - nombre, tendance, jauge, progression.mp4  (74,6 s → 104,9 s, 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz)

## Ce qui a été fait
- **Nouvelle prise complète** (Metabase 0.65.6.3 FR, même version que la v1 ; compte neuf + `preparer_donnees.py --reset`),
  gestes ralentis selon la règle 7 : chaque clic passe par `clic()` (`projets/kpi-cards/scenes.js`) avec un trajet du
  curseur de 0,7 à 0,9 s, un **arrêt de 0,45 s sur la cible avant le clic**, et au moins ≈ 1,2 s entre deux clics. Saisie à
  100-150 ms par caractère (avant : 60-75). Trajets mesurés sur les ancres : 44, **tous ≥ 0,7 s** (avant : 0,35 à 0,6 s).
  Passage le plus resserré de la v1 (plages de la jauge : 5 champs en 4 s, trajets de 0,35 s) : 5 champs en 7 s.
- **Recalage sur la voix** : la voix de la v1 (Clémence, `eleven_v4`) est découpée aux pauses naturelles en 33 fragments
  (`source_v1` dans `script_fr.json`, outil de projet `projets/kpi-cards/remonter_voix.py`) et chaque fragment est posé sur
  son geste, par exemple « Nombre de décimales à zéro » pendant la saisie du 0, « jaune jusqu'à 4 » pendant la saisie du 4, « la Jauge »
  au clic sur Jauge. Ainsi, aucun mot n'est regénéré. « Sauvegardez » est réutilisé pour la Jauge, « Puis sauvegardez » et « Dans les
  réglages » pour la Progression, où ces gestes n'étaient pas commentés.
- **Nouvelle réplique** (une seule, 33 caractères), sur la saisie du libellé de la comparaison, qui était muette :
  « Libellé : « Objectif », puis « Terminé ». » (lu « Libellé : Objectif, puis Terminé. ») à 41,7 s.
- **Fin** : la carte de fin de projet (« À suivre ») est retirée (règle 3) ; « À suivre : notre vidéo “Créer un tableau de
  bord” » est dite sur le tableau de bord, après un dézoom, et la vidéo s'arrête 1,0 s après le dernier mot (103,9 → 104,9 s).
  Pas de fondu final. Le début est inchangé (titre et schéma animé, voix dès 0,0 s).
- **Zooms** recalés (réglages du Nombre ; comparaison + Affichage de la Tendance ; plages de la Jauge ; ligne des cartes puis
  panoramique vers le tableau), plus un zoom **nouveau** sur l'objectif de la Progression, qui n'en avait pas.
- **Dates figées** (`preparer_donnees.py`) : « 12 mois précédents » et « mois dernier » suivent la date du jour, et la base
  d'exemple ne bouge pas. Au 01/12/2026, ces filtres donnaient d'autres valeurs que celles que disent la voix et le schéma
  animé (20,6k, 354). Les filtres sont désormais fixes : nov. 2025 → oct. 2026 (Tendance) et oct. 2026 (Progression). On
  retrouve 20 555,39 / +7.4 % / −17.78 % / 20,6k / 354.
- Coupes entre questions : `anchor(t - 0.04)` au lieu de `t - 0.02`. À `t - 0.02`, l'écart égalait `ecart_ancres_min`
  (0,02) et `composer.py` ignorait l'ancre suivante, si bien que l'ancienne page restait 1 s de trop à la coupe vers la
  Tendance. Correction reportée aussi dans `anchors_reference.json` (4 ancres, même effet). `recaler(t)` après chaque coupe
  (PIÈGES v68).
- **Logo de la carte de titre** : branche de base fusionnée (commit 9a39e0d, vrai motif de points Metabase), `cartes.py` relancé, `cartes/intro_titre.png` régénéré et vérifié à l'image ; vidéo rendue à nouveau (mêmes durée et LUFS).
- `storyboard.json` : instants recalés sur la v2 (`t_v1` / `fin_v1` conservés) ; `README.md` du projet complété (section v2).

## Contrôles
- Images : planche de 33 images de 0,5 à 104,6 s, puis rendus de test à 6 images/s des 4 coupes (25,8 / 54,8 / 75,2 /
  91,1 s). Les 4 coupes sont nettes, sans page blanche ni ancienne page. Images vérifiées aussi au début, à la saisie de
  25000, à « vs. Objectif −17.78 % », aux plages et au zoom de la Progression, puis sur la dernière image (tableau de bord
  entier, curseur au repos).
- Transcription Whisper `medium` de la vidéo livrée : les 34 répliques et fragments sont reconnus dans l'ordre. La nouvelle réplique
  donne « Liberler, objectif, puis terminer » (homophones Libellé / Terminé ; non regénérée, RETEX §72). Les instants
  Whisper de « Sauvegardez » sont décalés de +1 s, mais le signal confirme la voix à 51,5 et 71,6 s, comme prévu.
- LUFS intégré : −16,2.
- Glossaire : `glossaire.py verifier … storyboard.json --ecran travail/kpi-cards/ecran` donne **0 bloquant**, sur les fragments
  regroupés par phrase. Le vérificateur attribue toute la phrase anglaise à la première réplique de sa fenêtre ; les
  fragments seuls donnaient 4 faux bloquants (« Nombre de décimales », etc., présents dans le fragment suivant).
  « Libellé », « Objectif » et « Terminé » sont vérifiés à l'écran.
- ElevenLabs : 1 génération (33 caractères), aucune regénération ; compteur du compte (partagé avec les sessions parallèles) 90 382 → 91 817 sur 131 000.

## Écarts connus
- Le sélecteur de période de la courbe affiche maintenant « nov. 1, 2025 – oct. 31, 2026 », au format de date anglais
  (traduction 0.65.6.3), à la place de « 12 mois précédents ». Il est visible ≈ 3 s, et la voix n'en parle pas.
- Une pause muette de ≈ 3 s entre « Puis sauvegardez » (Progression) et « Sur le tableau de bord » : on y voit la fenêtre
  d'enregistrement, puis le clic sur le fil d'Ariane.
- La v1 reste dans `videos_fr/` (avec sa carte de fin) ; `sous_titres_fr.json` n'a pas été recalé sur la v2 (sous-titres
  non rendus, comme en v1).
- Imperfections de Metabase 0.65.6.3 déjà présentes en v1 : titres automatiques pendant l'édition, pourcentages au point décimal,
  noms de tables et colonnes en anglais.

## Pour RETEX
- Remonter une vidéo plus lentement **sans regénérer la voix** : on découpe la piste voix livrée dans ses silences (< −40 dB,
  marges −0,06 / +0,08 s), puis on repose chaque fragment sur son geste (`remonter_voix.py`). On peut réutiliser un fragment
  (« Sauvegardez ») pour commenter un geste qui était muet.
- Pause avant clic : `clickAt(t - 0.45, loc, {pause: 380})` puis `anchor(t + 0.05)`, sinon l'arrêt est comprimé au montage.
- `anchor(t - 0.02)` / `anchor(t)` avec `ecart_ancres_min` 0,02 : l'ancre `t` est ignorée (comparaison stricte) ; prendre `t - 0.04`.
- Les filtres relatifs (« mois dernier ») d'un `preparer_donnees.py` changent les valeurs filmées d'un mois à l'autre :
  figer les dates dès qu'une valeur est dite à la voix ou dessinée sur une carte.
- `glossaire.py` avec une voix fragmentée : vérifier sur les fragments regroupés par phrase du storyboard.
