# AGENTS.md : consignes pour tout agent de code (Codex, Gemini, Claude ou autre)

Ce fichier suit la convention `AGENTS.md`. **Les consignes de référence sont dans [`CLAUDE.md`](CLAUDE.md)** et s'appliquent à tout agent, quel que soit le modèle. Ce fichier ajoute ce qui change quand l'agent n'est pas Claude Code.

## Objectif
À partir d'une vidéo anglaise de `videos_en/`, produire dans `videos_fr/` la même vidéo :
- avec l'interface Metabase **actuelle** en français, **rejouée réellement** ;
- au même tempo ;
- doublée en français (ElevenLabs), et sous-titrée si on le demande.

Aucune validation humaine : la vidéo d'origine fait foi.

## À lire, dans l'ordre
1. `CLAUDE.md` : les règles.
2. `docs/PROCEDURE.md` : les étapes et leurs contrôles.
3. `docs/PIEGES.md` : les erreurs déjà connues.
4. `.claude/skills/traduire-video/SKILL.md` : l'orchestration pas à pas. C'est un simple fichier Markdown, lisible par tout agent.
5. **`docs/MODELES.md`** : quel modèle et quel **niveau d'effort** pour chaque rôle, avec les équivalences OpenAI et Google.
6. **`docs/ENVIRONNEMENT.md`** : la machine, les logiciels, le réseau, les secrets, le doublage sans MCP et le `Dockerfile`.

## Modèle et effort : résumé (détail et sources dans docs/MODELES.md)

| Rôle | Claude | OpenAI | Google |
|---|---|---|---|
| Chef d'orchestre, nouvelle vidéo | Opus 5.5, effort `high` | GPT-6.2 Astra, `reasoning.effort: high` | Gemini 4 Argon, `thinking_level: high` |
| Chef d'orchestre, refaire un projet | Opus 5.5, `medium` | GPT-6.2 Astra, `medium` | Gemini 4 Argon, `medium` |
| Scénario par scène | Opus 5.5, `xhigh` | GPT-6.2 Astra, `xhigh` | Gemini 4 Argon, `high` |
| Analyse | Sonnet 5.5, `medium` | GPT-6.2 Sol, `medium` | Gemini 3.8 Flash |
| **Traducteur voyant** | **Opus 5.5, `high`** | **GPT-6.2 Astra, `high`** | **Gemini 4 Argon, `high`** |
| Voix | Haiku 5.5, `low` | GPT-6 Luna, `low` | Gemini 3.5 Flash-Lite |
| QA | Opus 5.5, `high` | GPT-6.2 Astra, `high` | Gemini 4 Argon, `high` |

- **L'effort se règle explicitement.** Les valeurs par défaut ne conviennent pas toujours : Opus 5.5 est par défaut à `medium`.
- **Ne jamais descendre sous `low`.** Côté OpenAI, ne pas utiliser `none` ni `minimal`.
- **Le traducteur doit avoir la vision et un modèle fort.** Un modèle intermédiaire passe le vérificateur mais écrit trop littéralement (mesuré, RETEX §8).
- **Seul Claude a été mesuré sur ce pipeline.** Les équivalences OpenAI et Google sont établies par gamme.

## Ce qui diffère hors de Claude Code
- **Sous-agents :** si l'outil n'en a pas, faire les rôles à la suite, dans l'ordre du SKILL. Chaque rôle a un contrat d'entrée et de sortie et un contrôle automatique (ENVIRONNEMENT §6).
- **ElevenLabs sans MCP :** `outils/doublage/generer_voix_api.py` avec `ELEVENLABS_API_KEY`.
  - Tester sur une réplique d'abord.
  - Ne jamais relancer une génération pour « réessayer » : chaque appel consomme des crédits.
  - Ne jamais contourner un blocage (offre gratuite, voix désactivée) : prévenir l'utilisateur.
- **Mémoire de travail :** journaliser les temps de chaque phase (`date +%s`) et compléter `docs/RETEX.md` à la fin, en indiquant le **modèle et l'effort** utilisés pour chaque rôle.
- **Ne pas committer :** `travail/`, `*.mkv`, `session.txt`, `fresh_user.txt`, `ids.json`, `debug/`.
