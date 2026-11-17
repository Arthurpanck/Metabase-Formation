# Consignes pour un agent qui traduit une vidéo Metabase

Objectif : à partir d'une vidéo anglaise posée dans `videos_en/`, produire dans `videos_fr/` la même vidéo avec
**l'interface Metabase en français, rejouée réellement** (pas de retouche d'image), **au même tempo**, doublée en français
(ElevenLabs) et/ou sous-titrée.

## À lire avant de commencer
1. `docs/PROCEDURE.md` : les étapes 0 → 7, chacune avec son contrôle.
2. `docs/PIEGES.md` : les erreurs déjà rencontrées et leur solution ; ne pas les refaire.
3. `projets/metabase-en-2-min/` : un projet complet de référence (scenes.js, config.json, script_fr.json…).
4. `docs/MODELES.md` : modèle **et niveau d'effort** par rôle, avec les équivalences OpenAI et Google.
5. `docs/ENVIRONNEMENT.md` : machine, logiciels, réseau, secrets, `Dockerfile`, doublage sans MCP. Pour un agent qui n'est pas Claude : `AGENTS.md`.

## Règles
- **Un dossier par vidéo** : `projets/<slug>/` (copier le projet de référence). Ne pas modifier `outils/` pour un besoin
  propre à une vidéo ; si un outil doit évoluer, le faire de façon générique et le noter dans `docs/RETEX.md`.
- **Instants = vidéo d'origine.** `clickAt(t, …)` : t est l'instant où l'action a lieu dans l'original. Ne jamais
  « compenser » les lenteurs à la main : le moteur enregistre des anchors et `composer.py` recale tout.
- **Toujours vérifier visuellement** : captures `--debug`, images de `raw.mkv`, planches `comparer.py`. Un script qui
  « passe » ne prouve pas que l'image est bonne.
- **Compte Metabase neuf + `preparer_donnees.py --reset` avant chaque prise.**
- **Doublage** : adapter le texte (plus court que le mot à mot), une réplique par génération, tester la voix sur une
  réplique avant de tout lancer, télécharger les clips immédiatement (URL signées qui expirent). Ne jamais contourner un
  blocage ElevenLabs (offre gratuite, voix désactivée) : prévenir l'utilisateur.
- **Ne pas relancer une génération ElevenLabs pour « réessayer »** : chaque appel consomme des crédits.
- **Terminologie** : aucun texte FR (voix, sous-titres) n'est généré avant `outils/i18n/glossaire.py verifier … --ecran`
  à **0 bloquant** — glossaire officiel extrait de l'image Metabase filmée + libellés réellement capturés à l'écran
  (`--debug --explore`). L'écran fait foi sur le glossaire.
- Ne pas committer : `travail/`, captures brutes (`*.mkv`), `session.txt`, `fresh_user.txt`, `ids.json`, `debug/`.
- Livrer : la vidéo dans `videos_fr/`, une ligne dans `videos_fr/README.md`, les écarts connus, et compléter
  `docs/RETEX.md` si quelque chose de nouveau a été appris.

## Orchestration conseillée : modèle et effort par rôle (détail dans docs/MODELES.md)
Utiliser `/traduire-video` (skill `.claude/skills/traduire-video`). **Toujours fixer l'effort explicitement** : Opus 5.5 est par défaut à `medium`.

| Rôle | Modèle | Effort |
|---|---|---|
| Chef d'orchestre, **nouvelle** vidéo | Opus 5.5 | `high` (`xhigh` pendant la mise au point du scénario) |
| Chef d'orchestre, refaire un projet existant | Opus 5.5 | `medium` |
| Sous-agent **Analyse**, en parallèle de l'installation de Metabase (n'écrit **pas** le texte français) | Sonnet 5.5 | `medium` |
| Sous-agent **Scénario par scène** (vidéo longue) | Opus 5.5 | `xhigh` |
| Sous-agent **Traducteur voyant**, après le test `--debug --explore` : `contexte_ecran.py` lui donne l'écran FR réel de chaque phrase | Opus 5.5 | `high` |
| Sous-agent **Voix**, en parallèle de l'enregistrement | Haiku 5.5 | `low` |
| Sous-agent **QA**, à la fin | Opus 5.5 | `high` |

Rendu : `rendu_parallele.py`. Équivalents hors Claude : Opus correspond à GPT-6.2 Astra ou Gemini 4 Argon, Sonnet à GPT-6.2 Sol ou Gemini 3.8 Flash, Haiku à GPT-6 Luna ou Gemini 3.5 Flash-Lite. L'effort se transpose au même niveau : `reasoning.effort` chez OpenAI, `thinking_level` chez Gemini (MODELES §4).

Chaque sous-agent écrit dans son propre dossier, avec un format de sortie précisé dans la consigne.
Pas de validation humaine : la vidéo d'origine fait foi. On adapte la démo à la version **actuelle** de Metabase (PROCEDURE §3 bis).

## Rappels techniques rapides
- Docker Hub en 429 → `mirror.gcr.io/metabase/metabase`.
- Écran virtuel : `Xvfb :99 -screen 0 2400x1488x24` ; enregistrement : `DISPLAY=:99 node outils/enregistrement/moteur.js projets/<slug> --record travail/raw.mkv`.
- Rendu : `rendu_parallele.py` ≈ 3 min pour 2 min ; tester un passage avec `composer.py --debut/--fin` d'abord.
- Zooms : `detecter_zooms.py` + centre `"auto"` ; clics précis : relevé de l'original à 4 images/s.
- Les processus d'arrière-plan peuvent être tués pendant une pause de session : vérifier `terminé` dans les journaux.
