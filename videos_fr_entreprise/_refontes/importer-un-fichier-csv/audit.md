# Audit A3b — « Importer un fichier Excel ou CSV dans Metabase, pas à pas » (L2, Débutant)

Fichier livré : `videos_fr_entreprise/_refontes/importer-un-fichier-csv/video.mp4`, **195,23 → 200,23 s** (3:20),
1920×1080, 30 i/s, H.264 yuv420p (crf 17), AAC 48 kHz mono, **−15,9 LUFS** (crête −1,3 dBFS). Branche `claude/audit-a3-l2-f2`.

**Verdict : corrigé.** Plus aucune trace d'administration : les passages Metabase sont refilmés avec un compte **non
administrateur** (Metabase 0.65.8). Plus de « Collections personnelles des autres utilisateurs », plus d'« Ajoutez vos
données », plus de toast « Uploads activés », plus de page d'administration. La conversion xlsx → csv (LibreOffice
Calc, « Enregistrer sous », « Texte CSV ») est là, et le passage sur les autres types de données (bases de stockage)
n'y est pas. Les gestes trop rapides de la prise sont ralentis.

## Ce qui a été fait
1. **Prise sans administrateur** (`projets/importer-un-csv-sans-admin/`, préparé par la session A3 coupée) :
   compte neuf `admin: false`, groupe « Importeurs CSV » (voir / constructeur de requêtes sur PostgreSQL, écriture
   dans « Zone de dépôt »), imports activés hors champ par `preparer_donnees.py --reset`. Ajout de l'audit A3b : la
   section **« Bien démarrer » de la barre latérale est repliée** (elle contient « Ajoutez vos données »), et de
   nouveau après le rechargement de la page « Bases de données » (`replier()` dans `scenes.js`). Contrôle sur les
   captures `--debug --explore` : « Ajoutez vos données » et « autres utilisateurs » absents des 65 arbres
   d'accessibilité. Écran virtuel `:97` 2400×1600 (fenêtre de 1600×920 à ×1,5).
2. **Rendu** `rendu_parallele.py` avec la voix de la vidéo d'origine (`2-intermediaire/11`, mêmes instants).
3. **Remontage** `remonter.py projets/importer-un-csv-debutant/montage_audit_a3.json` : début (plan, vérifications,
   LibreOffice, 0-84,93 s) et carte « En résumé » repris de la vidéo L2 ; « Pour importer, ouvrez la collection »
   (37,85-43,3 s) et 99,0-190,2 s de la nouvelle prise ; bulle d'adresse de Chrome masquée (221 images).
4. **Lisibilité** : `figer_ralentir.py audit/spec_lisibilite.json` (+5,0 s), puis niveau : la sortie de
   `figer_ralentir.py` est 3 dB trop basse (−19,4 LUFS), +3,6 dB avec limiteur à −1,5 dBFS (sans limiteur : crête +2,5 dBFS).

## Défaut d'outil corrigé (générique) : `outils/montage/composer.py`
Le premier rendu avait l'image **4 à 7 s en retard** sur la voix à partir de ≈ 120 s (boîte « Ouvrir » à 170 s au lieu
de 164,7 s, écran vide zoomé à 166-169 s), alors que les ancres de la prise étaient justes. Cause : sous forte charge,
la capture a perdu jusqu'à 212 images (7 s à 140 s) ; en rendu parallèle, chaque segment se plaçait dans la prise par
`CAP_PROP_POS_FRAMES`, qu'OpenCV convertit en temps à 30 i/s constant : le segment démarrait plusieurs secondes trop
tôt et le restait. Correctif : recherche par l'horodatage réel de l'image visée (`CAP_PROP_POS_MSEC`), puis rang relu
sur l'horodatage obtenu ; repli au début si la recherche tombe trop loin. Sans effet sur une capture sans pertes.
Vérifié : `composer.py --debut 164 --fin 166` montre la boîte « Ouvrir » à 164,7 s comme la source. Le rendu de la
vidéo if/case (même session) n'était pas touché (≤ 1 image d'écart au début de ses segments).

## Passages relevés (règle 7), curseur à 10 i/s (30 i/s sur les sauts)
| Passage (avant) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 97,4-97,9 | du fichier vers « Ouvrir » (zoom ×2,1) | 789 px en 0,4 s | ralenti ×2 + arrêt 0,3 s | ≈ 0,8 s + arrêt |
| 108,8-109,2 | vers la base PostgreSQL | 225 px en 0,2 s | ralenti ×2 | 0,4 s |
| 110,4-110,85 | vers la table importée | 401 px en 0,5 s (pointe 1 550) | ralenti ×2 | 0,9 s |
| 112,2-112,4 | saut de recalage vers l'en-tête `_mb_row_id` | 587 px en 0,2 s (pointe 4 070) | trajet recomposé 0,7 s (`fond: t0`, `sprite: curseur`) | glissé continu, sans fantôme |
| 152,85-153,55 | du tableau vers le fil d'Ariane « Zone de dépôt » | ≈ 1 300 px en 0,67 s | ralenti ×2 (un premier essai de trajet recomposé à 153,9 s glissait sur la page « Chargement » : retiré) | 1,35 s, arrêt 0,5 s avant le clic |
| 154,6-155,05 | vers le bouton d'import | 967 px en 0,4 s (pointe 3 620) | ralenti ×2 + arrêt 0,3 s | 0,9 s + arrêt |
| 155,5-155,85 | dans la fenêtre « Ouvrir » | 611 px en 0,3 s (pointe 4 090) | ralenti ×2,5 | 0,9 s |
| 171,0-171,6 | vers « Ajouter au modèle » | 878 px en 0,6 s (pointe 3 360) | ralenti ×2 + arrêt 0,3 s | 1,2 s + arrêt |
Laissés : petits trajets de 300-600 px en 0,3-0,5 s **dans les zooms ×2,1** de la prise d'origine (éditeur de
métadonnées, boîte « Sélectionner la destination de l'upload » : 150-300 px réels), chacun suivi d'un arrêt.

## Contrôles
- **Demande** (REFONTE §2, ligne 11, et consigne A3b) : aucune partie administration (« on s'en fiche ») : **oui**,
  vérifié sur les planches à 2 i/s (barre latérale : Accueil, Bien démarrer replié, Nos analyses, Votre collection
  personnelle, Zone de dépôt, Bases de données, Modèles, Métriques, Corbeille) et dans la transcription ; xlsx → csv
  avec « Enregistrer sous » : **oui** (48-84 s, LibreOffice Calc) ; pas de passage sur les autres types de données :
  **oui** ; place en Débutant : fiche inchangée (n° 05).
- **Vidéo en entier** : planches à 2 i/s de 0 à 200 s, 6-10 i/s aux raccords (84,9 ; 98 ; 153-157 ; 158) — transitions
  identiques à la version L2.
- **Transcription** (Whisper `medium`) : toutes les répliques, dans l'ordre ; homophones : « Libre Fiscalque »
  (LibreOffice Calc), « MB Row ID » (_mb_row_id). Aucune mention de version, YouTube, URL, Cloud, administration ;
  aucun « Merci d'avoir regardé » ; aucun renvoi vers une autre vidéo.
- **Silences** : aucun blanc de plus de 4 s. **Tics** (`clics.py`) : 0. **Logo** (`logos.py`, 2 i/s) : aucune grille
  de points (pas de carte à logo ; celui de la barre de Metabase est le vrai).
- **Glossaire** : aucune nouvelle réplique. **Format** : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ; fin 0,4 s après
  la dernière parole, sur la carte « En résumé ».

## Écarts restants (mineurs)
- « J'importe ce nouveau fichier » ≈ 1,5 s avant le clic sur le bouton d'import (pendant le retour à la collection).
- Brefs chargements de Metabase (« On fait de la science… », 0,5-1,5 s) à l'ouverture du modèle et des métadonnées.
- Mot « upload » dans deux libellés officiels de Metabase.

## ElevenLabs
Aucune génération.
