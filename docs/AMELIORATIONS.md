# Pistes d'amélioration, choix du modèle, sous-agents

> Mise à jour après la v2 : la plupart des pistes ci-dessous sont **faites** et ont été mesurées par un chronométrage complet (voir [RETEX.md §6](RETEX.md#6-v2--chronométrage-avec-les-outils-améliorés-et-des-sous-agents)).

## 1. Quel modèle pour quel rôle ?

> Effort par rôle, équivalences OpenAI et Google, et paramètres d'API : **[MODELES.md](MODELES.md)**.

| Rôle | Modèle et effort conseillés | Base de la recommandation |
|---|---|---|
| Chef d'orchestre, **nouvelle** vidéo | Opus 5.5, `high` (`xhigh` pendant la mise au point du scénario) | écrire et déboguer le scénario (sélecteurs, animations), adapter à la version actuelle, arbitrer les écarts : c'est là que la v1 a perdu le plus de temps |
| Chef d'orchestre, refaire un projet existant | Opus 5.5, `medium` | surtout lancer des outils et lire des rapports (non mesuré à effort moyen) |
| Analyse (transcription, zooms, storyboard) | Sonnet 5.5, `medium` | outils déterministes et vision simple (non mesuré sur Sonnet) |
| **Traducteur voyant** | **Opus 5.5, `high`** | **mesuré** : Sonnet passe le vérificateur mais écrit trop littéralement (RETEX §8). Le test a tourné aux efforts par défaut, Opus `medium` contre Sonnet `high`. |
| Voix (ElevenLabs, téléchargements, assemblage) | Haiku 5.5, `low` | purement mécanique ; JSON volumineux gardé hors du contexte principal |
| QA | Opus 5.5, `high` | regard neuf, vision, jugement de gravité ; a trouvé 4 écarts réels en v2 |
| Scénario par scène (nouvelle vidéo longue) | Opus 5.5, `xhigh` | la partie la plus difficile |

Règle générale : **un modèle fort (Opus ou équivalent) partout où il faut juger** (écrire, arbitrer, contrôler), **un modèle léger partout où il faut exécuter**. La sortie d'un modèle léger doit toujours passer un contrôle automatique (vérificateur, ffprobe, transcription).

## 2. Sous-agents : ce qui a été fait, et le gain mesuré

| Sous-agent | Rôle | Durée mesurée | Gain |
|---|---|---|---|
| **Analyse** | transcription, détection des zooms, storyboard, script FR adapté, sous-titres | 2 min 10, en parallèle de l'installation de Metabase | ~10 min, et plus aucune analyse manuelle |
| **Voix** | 22 générations ElevenLabs, suivi, téléchargement, assemblage, vérification par transcription | 2 min 26, en parallèle de l'enregistrement | ~25 000 tokens de JSON gardés hors du contexte principal |
| **QA** | comparaison original, traduit et v1, grille en 6 points | ~2 min | a trouvé 4 passages 0,7 à 1,5 s en avance, corrigés ensuite |
| Outils A et B (conception) | détection des zooms et storyboard ; flou de mouvement, rendu en parallèle | 5 min 45 et 8 min 50, en parallèle | 2 chantiers faits en même temps |

**Pas encore fait : un sous-agent par scène** pour écrire `scenes.js` d'une **nouvelle** vidéo. C'est la phase la plus longue d'un nouveau projet (environ 60 min en v1). Il faut donner à chaque agent son propre compte Metabase (`nouvel_utilisateur.py`) et son propre tableau de bord, et pouvoir démarrer une scène dans un état précis (`--start /url`, données préparées). C'est le prochain gros gain à aller chercher.

## 3. État des améliorations

| # | Amélioration | État | Détail |
|---|---|---|---|
| 1 | ~~Épingler la version de Metabase~~ | **abandonnée** | Adapter la démo à la version **actuelle** fait partie du travail. Voir PROCEDURE §3 bis. |
| 2 | Environnement préinstallé | **fait** | `outils/installer.sh` (35 s). Ajouté au script de démarrage de l'environnement cloud. Instantané Metabase configuré (`demarrer_metabase.sh --instantane`, redémarrage en ~20 s). |
| 3 | Storyboard automatique | **fait** | `storyboard.py` + complétion par l'agent en vision, **sans validation humaine** : la vidéo d'origine fait foi. |
| 4 | Mode exploration | **fait** | `moteur.js --debug --explore` enregistre l'arbre d'accessibilité (`.aria.yml`) à chaque capture et en cas d'échec. |
| 5 | Recalage doux | **fait** | Anchors au début **et** à la fin de chaque déplacement : seules les attentes sont compressées, le curseur garde sa vitesse naturelle (il montait jusqu'à ×3 en v1). |
| 6 | 60 images/s | **réglable** | `config.json > capture_fps` et `montage.fps`. On reste à 30 par défaut : avec 4 cœurs, 60 i/s augmente le retard pendant la prise. |
| 7 | Détection automatique des zooms | **fait** | `detecter_zooms.py` (19 s), précision ±0,1–0,2 s. Facteur mesuré ×2,00. Centre `"auto"` = position du curseur. Plus juste que le réglage manuel de la v1, qui avait 0,4 à 1,4 s d'avance. |
| 8 | Flou de mouvement des zooms | **fait** | Intégration radiale sur la transformation de la caméra, comme l'original. |
| 9 | Dates des données figées | **non faite** | La base d'exemple H2 est en lecture seule dans Metabase. Il faudrait une base Postgres d'exemple redatée. Écart accepté. |
| 10 | Vitesse native ElevenLabs (`speed`) | **non nécessaire** | Avec un script adapté (≤ 14 caractères/s), l'accélération maximale est tombée à ×1,07, inaudible. |
| 11 | Génération avec horodatage | **non faite** | Le calage par réplique suffit : décalage ≤ 0,15 s en v2. |
| 12 | Dictionnaire de prononciation | **remplacé** | Vérification automatique par transcription (Whisper `medium`) et prise B si la prise A est mauvaise. Exemple : « T'as fan » → « Pas fan », sans nouveau crédit. |
| 13 | Musique de fond | **vérifiée** | L'original n'en a pas (silence à -58 dB entre les phrases). À traiter si une vidéo en contient. |
| 14 | ~~Vote sur la voix~~ | **abandonné** | Pas de validation humaine. La voix est fixée dans `config.json > voix`. |
| 15 | Git LFS | **non fait** | Le proxy Git de l'environnement n'est pas testé avec LFS. À activer si le dépôt dépasse ~500 Mo. |
| 16 | Fiche par vidéo | **fait** | `videos_fr/README.md` |
| 17 | Commande `/traduire-video` | **fait** | `.claude/skills/traduire-video/SKILL.md` : l'orchestration complète avec sous-agents. |
| 18 | Reproductible hors Claude | **fait** (non testé avec un autre agent) | `AGENTS.md`, `docs/MODELES.md` (équivalences et efforts), `docs/ENVIRONNEMENT.md`, `Dockerfile`, doublage REST sans MCP |
| — | Rendu en parallèle | **fait** | `rendu_parallele.py` : 3 min 05 au lieu de 8–9 min (×2,7), raccords vérifiés. |
| — | Relevé fin des actions | **ajouté** | Images de l'original toutes les 0,25 s autour des actions douteuses. Les planches à 2 s de la v1 donnaient jusqu'à 1,5 s d'erreur. |

## 4. Prochaines pistes

1. **Scénario d'une nouvelle vidéo par plusieurs sous-agents** (voir §2), avec démarrage de scène dans un état donné.
2. **Relevé automatique des instants de clic** sur l'original : détecter le curseur et l'animation de clic par différence d'images à 10 i/s, puis remplir `storyboard.actions[].t` sans planches.
3. **Brouillon de `scenes.js` généré** à partir du storyboard et des arbres d'accessibilité (`--explore`), que l'agent corrige ensuite.
4. **Plus de cœurs** (8 ou plus) : moins de retard pendant la prise, rendu ×2, et 60 i/s possible.
5. **Courbe d'entrée des zooms** paramétrable dans `composer.py` (entrée rapide puis ralentie, comme les vidéos Metabase) : aujourd'hui l'easing symétrique atteint ×1,3 0,1 à 0,4 s après l'original (vidéo 011, compensé en avançant les entrées de 0,15 s).
6. **Curseur « barre de texte »** dans `cursor.js` au-dessus des champs de saisie (011 : flèche à la place).
