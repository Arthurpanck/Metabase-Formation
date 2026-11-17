---
name: traduire-video
description: Traduire une vidéo de démo Metabase anglaise en français (interface Metabase actuelle rejouée en français, même tempo, doublage ElevenLabs, sans validation humaine). Usage /traduire-video videos_en/<fichier>.mp4
---

# /traduire-video

Argument : le chemin de la vidéo anglaise (dans `videos_en/`). Tout est automatique : le storyboard vient de la vidéo elle-même et aucune étape n'attend de validation humaine. Seuls les blocages externes (crédits ElevenLabs, voix indisponible) remontent à l'utilisateur.

Lire d'abord `CLAUDE.md`, `docs/PROCEDURE.md` et `docs/PIEGES.md`.

## Principe : la traduction se fait en voyant l'écran

Le texte français s'écrit **après** le test à vide du scénario, avec sous les yeux l'écran français réel de chaque passage. Le traducteur reçoit `contexte_ecran.py` : captures horodatées, libellés exacts des éléments cliqués, termes officiels. Le vérificateur `glossaire.py verifier` ne sert que de filet de sécurité final.

## Modèles (voir docs/AMELIORATIONS.md §1)

| Rôle | Modèle | Pourquoi |
|---|---|---|
| Chef d'orchestre (cet agent) | Opus, effort élevé pour une **nouvelle** vidéo ; effort moyen pour refaire un projet existant | écrire et déboguer le scénario, adapter à la version actuelle, arbitrer |
| ANALYSE | Sonnet | transcription, zooms, storyboard : outils déterministes plus un peu de vision |
| TRADUCTEUR VOYANT | Opus | qualité d'écriture orale, vision, arbitrage entre écran, glossaire et créneau (voir le comparatif dans RETEX §8) |
| VOIX | Haiku ou Sonnet | appels MCP, téléchargements, assemblage : purement mécanique |
| QA | Opus | regard neuf, vision, jugement de gravité |
| Scénario par scène (nouvelle vidéo longue) | Opus | sélecteurs, animations et diagnostics : la partie la plus difficile |

Utiliser `subagent_type: general-purpose` avec `model` (et non `fork`, qui impose le modèle du parent), et une consigne autonome qui donne les chemins, les formats de sortie et les contrôles à passer.

## Orchestration

Chronométrer chaque phase (`date +%s`) et reporter les temps dans `docs/RETEX.md` à la fin.

1. **Préparer** (principal) : `slug` = titre en minuscules, mots séparés par des tirets ; `mkdir -p projets/<slug> travail/<slug>` ; copier `projets/metabase-en-2-min/{config.json,preparer_donnees.py}` comme base ; lancer `bash outils/installer.sh`.
2. **En parallèle**, dans le même message :
   - **Sous-agent ANALYSE** : `planches.sh`, `transcrire.py`, `detecter_zooms.py`, `storyboard.py`, puis lire les planches (vision) et compléter `projets/<slug>/storyboard.json` (actions minutées, cibles, instants relevés à 4 images/s autour des clics). **Il n'écrit pas de texte français.**
   - **Principal** : `demarrer_metabase.sh`, `configurer_metabase.py --langue fr`, `extraire_i18n.sh fr`, écrire ou adapter `preparer_donnees.py` (objets déjà présents dans l'original, noms traduits), puis `--instantane`.
3. **Scénario** (principal, ou un sous-agent par scène pour une vidéo longue, chacun avec son compte Metabase neuf) : écrire `projets/<slug>/scenes.js` à partir de `storyboard.json` et **l'adapter à la version actuelle de Metabase** (PROCEDURE §3 bis). Boucler sur `moteur.js projets/<slug> --debug --explore --dbg travail/<slug>/ecran` jusqu'à `TERMINÉ` deux fois de suite.
4. **Traduction voyante** :
   - `contexte_ecran.py --captures travail/<slug>/ecran --phrases projets/<slug>/storyboard.json --sortie travail/<slug>/contexte` ;
   - puis le **sous-agent TRADUCTEUR VOYANT** (Opus) : il lit `contexte.md`, **regarde les planches**, écrit `script_fr.json` et `sous_titres_fr.json`, et passe `glossaire.py verifier … --ecran` à **0 bloquant** sur les deux fichiers.
   - Le principal relit le résultat : longueurs, cohérence avec l'écran.
5. **Voix** (sous-agent VOIX, en parallèle de l'étape 6) : ElevenLabs via MCP.
   - Retirer les guillemets « » du texte envoyé à la synthèse vocale : ils servent au contrôle, pas à l'oral.
   - Tester la voix sur la réplique 1, puis générer une réplique par génération, sans jamais relancer pour « réessayer ».
   - Sonder le statut de la prise A uniquement, télécharger immédiatement dans `travail/<slug>/clips/NN.mp3`.
   - Lancer `assembler_voix.py`, puis vérifier par transcription. Si une prise A est mal prononcée, prendre la prise B.
   - Rapport : décalages > 0,5 s, crédits consommés.
6. **Enregistrer** : `preparer_donnees.py --reset`, `nouvel_utilisateur.py`, `moteur.js --record`.
7. **Montage** : mettre les zooms de `detecter_zooms` avec un centre `"auto"` dans `config.json`, puis lancer `rendu_parallele.py` (voix FR, sans sous-titres, plus une version sous-titrée si demandée).
8. **QA** (sous-agent QA) : `comparer.py` original/traduit et transcription de la voix FR. Liste d'écarts : tempo > 0,5 s, zoom mal centré, artefacts, texte. Corriger, puis re-rendre le passage concerné (`--debut/--fin`).
9. **Livrer** : `videos_fr/`, une ligne dans `videos_fr/README.md`, le RETEX, puis commit et push.
