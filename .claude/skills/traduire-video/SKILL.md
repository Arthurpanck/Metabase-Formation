---
name: traduire-video
description: Traduire une vidéo de démo Metabase anglaise en français (interface Metabase actuelle rejouée en français, même tempo, doublage ElevenLabs, sans validation humaine). Usage /traduire-video videos_en/<fichier>.mp4
---

# /traduire-video

Argument : chemin de la vidéo anglaise (dans `videos_en/`). Tout est automatique : le storyboard vient de la vidéo
elle-même, aucune étape n'attend de validation humaine. Seuls les blocages externes (crédits ElevenLabs, voix
indisponible) sont remontés à l'utilisateur.

Lire d'abord `CLAUDE.md`, `docs/PROCEDURE.md`, `docs/PIEGES.md`.

## Orchestration (agent principal = chef d'orchestre, sous-agents = travail parallèle)

Chronométrer chaque phase (`date +%s`) et noter les temps dans `docs/RETEX.md` à la fin.

1. **Préparer** (principal) : `slug` = titre en minuscules-tirets ; `mkdir -p projets/<slug> travail/<slug>` ;
   copier `projets/metabase-en-2-min/{config.json,preparer_donnees.py}` comme base ; `bash outils/installer.sh`.
2. **En parallèle** — lancer dans le même message :
   - **Sous-agent ANALYSE** : `planches.sh`, `transcrire.py`, `detecter_zooms.py`, `storyboard.py`, puis lire les planches
     (vision) et compléter `projets/<slug>/storyboard.json` (actions minutées + cibles) ; lancer
     `outils/i18n/glossaire.py termes` (glossaire officiel de la version filmée) puis écrire
     `projets/<slug>/script_fr.json` (répliques FR adaptées, plus courtes que le mot à mot, une par phrase d'origine) et
     `sous_titres_fr.json`. Rapport : nb d'actions, zooms, répliques.
   - **Principal** : `demarrer_metabase.sh` → `configurer_metabase.py --langue fr` → `extraire_i18n.sh fr` → écrire/adapter
     `preparer_donnees.py` (objets déjà présents dans l'original, noms traduits) → `--instantane`.
3. **Scénario** (principal, ou un sous-agent par scène si la vidéo est longue — chacun avec son compte Metabase neuf) :
   écrire `projets/<slug>/scenes.js` depuis `storyboard.json`, **adapter à la version actuelle de Metabase**
   (voir PROCEDURE §3 bis), boucler `moteur.js --debug --explore --dbg travail/<slug>/ecran` jusqu'à `TERMINÉ` deux fois.
4. **Terminologie** (principal, dès que le scénario passe en `--debug --explore`) :
   `glossaire.py verifier script_fr.json … --ecran travail/<slug>/ecran` puis sur `sous_titres_fr.json` → corriger
   jusqu'à **0 bloquant**. Le sous-agent qui écrit le texte n'a pas vu l'écran : c'est ce contrôle qui le garantit.
5. **Voix** (sous-agent VOIX, lancé seulement quand la terminologie est à 0 bloquant, en parallèle de l'étape 6) : ElevenLabs via MCP — tester la voix sur la
   réplique 1, puis toutes les répliques (une génération par réplique, sans relancer pour « réessayer »), sonder le
   statut en ne demandant que la prise A, télécharger immédiatement `travail/<slug>/clips/NN.mp3`, puis
   `assembler_voix.py`. Rapport : drifts > 0,5 s, crédits consommés. (Le JSON de suivi reste hors du contexte principal.)
6. **Enregistrer** : `preparer_donnees.py --reset`, `nouvel_utilisateur.py`, `moteur.js --record`.
7. **Montage** : zooms de `detecter_zooms` avec centre `"auto"` (position du curseur) dans `config.json`, puis
   `rendu_parallele.py` (voix FR, sans sous-titres ; + une version sous-titrée si demandée).
8. **QA** (sous-agent QA, regard neuf) : `comparer.py` original | traduit + transcription de la voix FR ; liste d'écarts
   (tempo > 0,5 s, zoom mal centré, artefacts, texte). Corriger, re-rendre le passage concerné (`--debut/--fin`).
9. **Livrer** : `videos_fr/`, ligne dans `videos_fr/README.md`, RETEX, commit + push.
