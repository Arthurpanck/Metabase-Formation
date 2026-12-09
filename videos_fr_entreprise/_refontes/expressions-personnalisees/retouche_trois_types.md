# Retouche « trois types d'expressions » — Intermédiaire 01 (décembre 2026)

Vidéo : `2-intermediaire/01 - Expressions personnalisées Metabase - colonnes, filtres, agrégations.mp4`, retouchée
**sans nouvelle prise** (`outils/montage/retoucher.py` sur la vidéo livrée), même nom de fichier.

## Problème
Vers 0:37 (réplique `i7`), la voix disait « On écrit une expression à trois endroits. » sur une diapositive « Trois
endroits pour écrire une expression » : on ne voyait pas où étaient ces endroits, juste après la liste des usages.

## Textes avant / après

| | Avant | Après |
| --- | --- | --- |
| Voix `i7` | On écrit une expression à trois endroits. | Il existe trois types d'expressions personnalisées : dans les colonnes, les filtres et les agrégations, chacun à sa place dans l'éditeur. |
| Titre de la diapositive (`lieux_titre`) | Trois endroits pour écrire une expression | Trois types d'expressions personnalisées, trois endroits dans l'éditeur |
| Carte 1 (nouvelle ligne `ou`) | — | Où : bouton « Colonne personnalisée » |
| Carte 2 | — | Où : « Filtre » › « Expression personnalisée » |
| Carte 3 | — | Où : « Résumer » › « Expression personnalisée » |

Répliques i8, i9, i10 inchangées. Les libellés ont été vérifiés sur l'image de la vidéo : bulle « Colonne personnalisée »
sur le bouton (1:22), « Expression personnalisée » en bas de la liste du « Filtre » (4:23), et l'éditeur ouvert depuis
« Résumer » (4:57) — instants de la vidéo avant retouche. Ce sont aussi les termes officiels du glossaire 0.65.8 (`Custom column`, `Custom Expression`,
`Filter`, `Summarize`).

Fichiers du projet mis à jour : `cartes_fr.json` (titre + `ou`), `cartes.py` (clé `ou` dans les valeurs par défaut `TX`,
cartes plus hautes avec un trait de séparation, ligne grise coupée entre deux libellés « … », bas des trois cartes
alignés, ligne `lieux_suite` placée sous les cartes), `cartes/intro_lieux_0..4.png` (régénérées ; les autres images
sont identiques), `script_fr.json`, `sous_titres_fr.json` (i7 en 3 blocs de 2 lignes, ≤ 42 caractères),
`storyboard.json`, `plan.py`.

## Voix
Clémence (`i21CEl4V2LyRfaESBSjO`), `eleven_v4`, API REST (`generer_voix_api.py --seul 1`, réglages par défaut comme
les autres répliques) : **une seule génération**, 137 caractères, aucune relance. Clip : `retouche_trois_types/clips/i7_trois_types.mp3`
(8,16 s). Transcription Whisper `medium` du clip : le texte exact.
Glossaire : `glossaire.py verifier` sur i7 (voix et sous-titres) à **0 bloquant**. Sans `--ecran` : les captures
`--debug --explore` de R1 ne sont pas dans le dépôt (comme pour l'audit A1) ; la réplique ne cite aucun libellé, et
ceux des cartes ont été contrôlés sur l'image. Le fichier entier garde 3 bloquants (6 pour les sous-titres) sur
d'autres répliques, déjà présents avant la retouche (même compte sur la version précédente).

## Spec `retoucher.py` : [`retouche_trois_types/spec.json`](retouche_trois_types/spec.json)
Instants de la vidéo livrée d'entrée (miniature comprise : i7 y commence à 36,9 s, pas 34,55 s).
- `remplacer` i7 : prise posée à 36,74 s (creux avant « On »), gain +3,9 dB (niveau de la parole remplacée).
- `figer` 5,30 s à 39,3333 s : la diapositive « titre seul » est tenue pendant la fin de la phrase, juste avant le
  fondu de la carte 1 ; respiration de **0,36 s** entre « …dans l'éditeur. » et « Une colonne personnalisée… ».
- `incrustations` : les 5 nouvelles diapositives sur toute la durée des anciennes, fondus mesurés image par image sur
  la vidéo (milieux à 36,655 / 39,60 / 50,875 / 56,79 / 63,49 s, fondu de sortie vers la carte de section à 70,08 s ;
  fondus linéaires de 0,3 s centrés sur ces milieux) ; `intro_usages_4` sous le premier fondu et `section_1` sous le
  dernier, pour que l'ancienne diapositive ne transparaisse jamais ; couleurs calées sur la vidéo (`reference`).

## Évolutions génériques de `retoucher.py` (notées dans docs/RETEX.md)
- Prises (`remplacer`, `ajouter`) mixées **après** les coupes et images tenues : un `figer` placé pendant une prise
  plus longue que l'originale lui donne la place (avant, la prise était refusée, ou coupée par le silence inséré) ;
  la place disponible compte les `figer` entre la réplique et la suivante.
- Son de sortie **stéréo** si l'entrée l'est (avant : mono) ; stéréo → mono par la moyenne explicite des canaux (la
  conversion implicite d'`aformat` ajoutait ≈ +3 dB à tout le son).
- Crêtes des prises limitées à la crête de l'entrée (−3,3 dBFS ici ; sans limiteur, −0,5 dBFS).
- Incrustation `reference` : la vidéo livrée n'a plus les couleurs des PNG (blanc à 248/250/247, bleus décalés) ;
  transformation affine RGB ajustée sur une image connue (`intro_usages_4.png` à 36,3 s) puis corrigée après un
  passage par yuv420p : écart moyen 0,27 niveau avec la vidéo (1,3 sans le second passage, 6,3 sans calage).
- Coupes au µs (`trim` à 6 décimales) : à 3 décimales, le son après le `figer` glissait de 0,3 ms.

## Durées
| | Avant | Après |
| --- | --- | --- |
| Vidéo livrée | 432,83 s (7:13) | 438,13 s (7:18), +5,30 s |
| Sans miniature ni fin animée (`fiche.json`) | 427,13 s | 432,43 s |
| Playlist Intermédiaire | 76:01 | 76:06 |
| Total des 3 playlists | 215:37 | 215:43 |

## Contrôles faits
- **Images** toutes les 0,25 s de 29 à 79 s (diapo des usages → début de la partie 1) : planches regardées ; aucune
  trace de l'ancien titre ni des anciennes cartes, y compris au milieu des fondus (images pleine résolution à 36,65 et
  75,35 s). Différences d'images successives de 29 à 79 s : seuls changements = les fondus attendus (36,5 ; 44,8 ;
  56,0 ; 62,0 ; 68,7 ; 75,3 ; 78,5 s), aucun saut (≤ 0,07 niveau aux bords des incrustations).
- **Reste de la vidéo** : 38 images hors passage identiques à l'original (écart ≤ 0,03), dernières 3,2 s (fin animée)
  identiques ; son identique à l'original décalé de 5,30 s (résidu médian −47 dB par fenêtre de 0,5 s, recalage par
  corrélation = 0 ms).
- **Son du passage** (Whisper `medium`) : « …là où les menus ne suffisent pas. Il existe trois types d'expressions
  personnalisées : dans les colonnes, les filtres et les agrégations, chacun à sa place dans l'éditeur. Une colonne
  personnalisée calcule une valeur pour chaque ligne… » ; plus rien de l'ancienne phrase. Pauses : 0,65 s avant i7,
  0,36 s avant i8. Niveau de parole : i6 −14,7, i7 −17,4, i8 −16,5 dB (ancienne i7 : −16,8).
- **Format** : 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz stéréo ; −16,3 LUFS (comme avant) ; crête −3,3 dBFS.
- **Contrôle de la playlist** : `videos_fr_entreprise/integration/controles.py` (résultat ci-dessous).

`controles.py -j 4` sur les 58 vidéos : **0 écart**, les 11 contrôles à OK (fichiers, doublons, titres, format,
sonie, miniature, fin animée, fin, liens, prérequis, renvois). Ligne de cette vidéo : 438,13 s, 1920×1080 30 i/s,
AAC 2 canaux, −16,3 LUFS, miniature à 1,27 d'écart, fin animée identique au clip commun
([`integration/controles.md`](../../integration/controles.md)).

## Écarts restants
- Pendant toute la phrase i7 (≈ 8 s), la diapositive ne montre que le titre ; les cartes arrivent ensuite avec i8, i9
  et i10, comme avant.
- `sous_titres_fr.json`, `script_fr.json` et `storyboard.json` gardent la chronologie du projet (avant l'audit A1 et
  avant cette retouche) : la nouvelle i7 (≈ 8 s) n'y tient pas dans le créneau de 2,8 s. Une nouvelle prise complète
  devrait recalculer les créneaux (`plan.py --voix`).
- Numérotation 1-3 des types contre 1-4 des parties (écart A1 déjà connu, inchangé).
