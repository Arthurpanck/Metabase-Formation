# Retour d'expérience — refonte de l'Avancé 01 (décembre 2026)

Session parallèle (4 sessions lancées par le chef d'orchestre). Branche `claude/refonte-avance-01`.
Livré : `videos_fr_entreprise/_livraisons/avance-01-comment-metabase-interroge.mp4` (6:45, avant 7:12) et sa fiche `.md`.
Metabase **0.65.8** (`mirror.gcr.io/metabase/metabase:latest`, fr, mode clair) ; voix Clémence `eleven_v4` par l'API REST.

## Demande
Moins de blancs (coupes subtiles), intonations étranges corrigées, nouvelle partie « modèles vs transformations » sur le
schéma de la vidéo, fin sans silence avec l'animation commune.

## Méthode : retoucher la vidéo rendue au lieu de refaire la prise du début
La prise d'origine (`raw.mkv`) et les clips n'étant pas versionnés, tout le début est retravaillé **sur la vidéo déjà rendue** ;
seule la nouvelle fin est une prise neuve. Fichiers dans `refonte/` :

| Fichier | Rôle |
| --- | --- |
| `script_refonte.json` | 7 répliques remplacées (instants dans la vidéo de départ, ancre début/fin, motif) et 12 nouvelles |
| `minuter.py` | place les répliques de la nouvelle partie à la suite (pauses 0,4-1 s, 6,3 s laissées à l'exécution réelle) et relève chaque mot (Whisper medium) → `minutage.json` |
| `scenes.js`, `config.json` | prise de la nouvelle partie : chaque geste du schéma ou de Metabase est calé sur un **mot** de la voix (`T('N4', 'requete')`) |
| `construire_montage.py` | zooms : schéma plein cadre ; Studio en fenêtre sur le fond de la série, un seul zoom ×1,7 avec panoramiques (SQL → exécution → cible → table) ; pas de fondu de fin (fin commune ajoutée ensuite) |
| `monter.py` | `voix` : piste de la nouvelle partie ; `final` : coupes des blancs, nouvelles répliques posées, raccord avec la nouvelle partie |

`preparer_donnees.py --entrepot [--reset]` : PostgreSQL frère (`entrepot`, port 5433) avec Orders et Products copiées de la base
d'exemple, base « Entrepôt de données », transformations activées, transformation « Ventes mensuelles » recréée « jamais
exécutée » avant chaque prise, table `ventes_mensuelles` supprimée, propriétaire « Admin Démo ».

`anim/anim.html` : nouveaux éléments (cadre arrondi, petite table, horloge), commandes `masquer:` / `afficher:` /
`estomper:`, `page:2` (fondu croisé vers le tableau comparatif), `flux:<flèche>:inverse:rose|jaune`, centrage des textes par
`translate` (la surbrillance `scale` ne les décale plus). Les scènes d'origine (`scenes_anim.js`) ne sont pas touchées.

## Temps (horloge murale, 2/12/2026, départ 16:51 UTC)

| Phase | Qui (modèle, effort) | Durée |
| --- | --- | --- |
| Lecture des consignes, projet, RETOUCHES, `installer.sh`, Metabase 0.65.8 neuf | principal (Opus 5.5, effort de la session) | 10 min |
| Analyse de la vidéo de départ : Whisper medium mot à mot, différences d'images, 62 blancs, intonation par réplique (Praat : F0, pente finale, débit, pauses internes) | principal | 15 min |
| Sondage du Studio de données (transformation créée, exécutée, cible, table), entrepôt PostgreSQL | principal | 10 min |
| Texte (19 répliques), schéma (aperçus statiques), `scenes.js`, 2 TERMINÉ `--debug --explore`, glossaire 0 bloquant | principal | 30 min |
| Voix : test sur N3, puis 18 répliques, une génération chacune | principal | 3 min |
| 3 prises de la nouvelle partie (corrections : bulle d'URL, base de l'appli réaffichée par `page:1`, fondu de fin par défaut de `composer.py`) + rendus | principal | 30 min |
| Montage (`monter.py`, 3 versions : seuil global → blocs → accélération des tracés), fin commune | principal | 25 min |
| QA : 69 coupes et 8 zones accélérées mesurées, voix, nouvelle partie | sous-agent QA (Opus 5.5, `high`), 13 min | 13 min |
| Corrections QA : prise au ralenti ×6 (2 prises de 8 min), raccords du Studio resserrés, chargement de la table masqué, R4 ancrée au début, crêtes des voix limitées à −4,5 dBFS, tableau « calculée à l'avance », table reliée à la base, nouveau montage | principal | ≈ 50 min |

Pas de sous-agent Analyse, Traducteur ni Voix : pas de vidéo anglaise à traduire (la source est la vidéo FR déjà livrée),
19 répliques seulement ; le principal a gardé la main sur les crédits ElevenLabs (une seule génération par réplique).
ElevenLabs : 19 répliques, ≈ 2 000 caractères, aucune régénération (compteur partagé avec les sessions parallèles : 108 044 → 114 267).

## Ce qui a marché
- **Mesurer l'intonation au lieu de l'écouter** (Praat via `praat-parselmouth`) : F0 médiane par réplique, pente des 0,4 s
  finales, débit (car./s), pauses internes, mots à faible probabilité Whisper. Les 5 répliques signalées étaient aussi
  bancales à l'écrit (phrase cassée, « Mais » orphelin, question tarabiscotée, phrase de 230 caractères).
- **Couper les blancs sur la vidéo rendue** : ne retirer que des images *identiques* à leurs voisines, au milieu des plus
  longues séries, et vérifier le raccord (image avant / image après) ; le son de ces passages est un silence numérique.
- **Minuter la nouvelle partie sur les mots** de la voix générée (Whisper) : tous les tracés tombent sur leur mot dès la 1ʳᵉ prise.
- **Studio de données en édition libre 0.65.8** : transformations SQL, exécution réelle (≈ 5 s), cible cliquable, onglet
  « Paramètres » avec « Transformation incrémentale » ; masquer les entrées « diamant » suffit à ne montrer que ce qui marche.

## Problèmes nouveaux (pour PIÈGES)
1. **Écart moyen global trompeur** pour juger qu'une image est fixe : un texte en cours d'écriture ou un point lumineux
   qui se déplace ne change que 0,03-0,1 niveau en moyenne sur l'image. La 1ʳᵉ version coupait au milieu du tracé de
   « Requête ». Juger par **blocs** (10×10 sur une image 320×180, max des moyennes < 1 niveau).
2. Captures x11grab sous charge : le contenu ne change qu'une image sur 3-4 (doublons) ; une série « fixe » de 2-3 images au
   milieu d'une animation n'est pas une pause → séries d'au moins 3 images et raccord vérifié.
3. `composer.py` applique par défaut un **fondu de fin** (`fondu_fin` = durée − 2,9 s) : à neutraliser quand la fin commune
   est ajoutée ensuite (`[durée + 5, durée + 6]`).
4. CSP de Metabase : `page.addStyleTag` refusé (style en ligne) → masquer par `element.style` dans `page.evaluate`, reposé
   toutes les 150 ms.
5. Deux `ajouter_fin.py` lancés sur le même fichier de sortie (un appel passé en arrière-plan à l'expiration de l'outil) :
   MP4 corrompu. Supprimer la sortie et relancer une seule fois.
6. **Schéma peint à ≈ 5 i/s** dans la prise (QA) : x11grab capture bien 30 i/s, mais Chromium (rendu logiciel, lueurs SVG
   `feGaussianBlur` sur 2400×1334) ne repeint qu'une image sur six ; les tracés avançaient par saccades. Correctif :
   **prise au ralenti ×6** des passages du schéma (`refonte/scenes.js`, `vitesse()`) : transitions CSS ralenties par CDP
   (`Animation.setPlaybackRate`), minuteurs JS par `window.LENT`, attentes du scénario ×6 ; les ancres gardent les instants de
   la vidéo et `composer.py` recale (une nouvelle peinture à chaque image du rendu). Le passage Metabase reste en temps réel.
7. Sous `Animation.setPlaybackRate`, l'horodatage des `requestAnimationFrame` est **lui aussi ralenti** (pas
   `performance.now()`) : une animation en rAF qui mélange les deux horloges, ou qu'on ralentit en plus, part à ×36. Prendre
   l'instant de départ dans le 1er rappel rAF et ne rien multiplier.
8. Whisper (medium) saute parfois une réplique courte après une question (« Réponse : synchronisation et analyse ») sur un
   long fichier : vérifier par l'énergie et une transcription locale avant de conclure qu'elle manque.

## Dosage des coupes
1ʳᵉ version : 95 s retirées sur 432 (pause 0,5 s, tracés accélérés ×2 dès 1,2 s de silence) ; la session chef l'a jugée
trop serrée pour des « cuts subtils ». Version livrée : pause 0,6 s, **0,5 s d'image fixe protégée après chaque mouvement**
(temps de lecture), accélération ×1,5 seulement au-delà de 3 s de silence : 74 s retirées, 6:45. Règle à retenir : couper
les silences sur image *déjà lue*, jamais le temps de lecture d'un élément qui vient d'apparaître.

## Outils
Aucune modification de `outils/`. Évolution générique possible : sortir de `refonte/monter.py` un outil
`outils/montage/resserrer.py` (coupes de blancs sur image fixe + remplacement de répliques) pour les autres vidéos trop lentes.

## Reste imparfait
Voir les « Écarts connus » de la fiche de livraison.
