# Modèles, niveaux d'effort et équivalences entre fournisseurs

> Mis à jour le 17 novembre 2026. Les gammes changent vite : vérifiez les identifiants et les prix sur la page officielle du fournisseur avant de lancer un projet.
> **Mesuré dans ce dépôt :** Claude uniquement (Opus 5.5 pour l'orchestrateur et la plupart des sous-agents ; Opus 5.5 et Sonnet 5.5 comparés sur la traduction).
> Les équivalences OpenAI et Google sont établies **par gamme et par prix**, pas mesurées sur ce pipeline.

## 1. Les capacités obligatoires, quel que soit le modèle

| Capacité | Pourquoi |
|---|---|
| **Vision** (lire des PNG) | lire les planches de l'original, les captures de l'écran français, les comparaisons QA |
| **Agent avec shell et fichiers** | lancer les outils (`moteur.js`, `composer.py`, ffmpeg, docker…) et éditer `scenes.js` |
| Contexte long (≥ 200 k) | journaux, arbres d'accessibilité, scénario de ~250 lignes |
| *Optionnel* : sous-agents | parallélisme (gain de temps ×2 à ×3). Sans sous-agents, faire les rôles **à la suite, dans le même ordre**. |
| *Optionnel* : client MCP | ElevenLabs via MCP. Sinon, `outils/doublage/generer_voix_api.py` avec une clé API. |

## 2. Rôles, modèle et effort (référence Claude)

| Rôle | Modèle Claude | Effort | Justification |
|---|---|---|---|
| **Chef d'orchestre**, nouvelle vidéo | Claude Opus 5.5 (`claude-opus-5-5`) | **`high`** (`xhigh` pendant la mise au point du scénario) | écrire et déboguer les sélecteurs, adapter à la version actuelle, trancher : c'est là que se jouent la qualité et le temps |
| **Chef d'orchestre**, refaire un projet existant | Claude Opus 5.5 | **`medium`** | il lance surtout des outils et lit des rapports |
| **Scénario par scène** (sous-agents, vidéo longue) | Claude Opus 5.5 | **`xhigh`** | la partie la plus difficile : sélecteurs, animations, diagnostics |
| **Analyse** (transcription, zooms, storyboard) | Claude Sonnet 5.5 (`claude-sonnet-5-5`) | **`medium`** | outils déterministes et un peu de vision |
| **Traducteur voyant** | Claude Opus 5.5 | **`high`** | écriture orale, vision, arbitrage entre écran, glossaire et créneau (**mesuré** : Sonnet passe le vérificateur mais écrit trop littéralement, voir RETEX §8) |
| **Voix** (MCP ElevenLabs, téléchargement, assemblage) | Claude Haiku 5.5 (`claude-haiku-5-5`) | **`low`** | purement mécanique ; garde le JSON volumineux hors du contexte principal |
| **QA** | Claude Opus 5.5 | **`high`** | regard neuf, vision, jugement de gravité |

Remarques :
- **Opus 5.5 est par défaut à `medium`**, pas à `high` : il faut **régler l'effort explicitement**. Sonnet 5.5 est par défaut à `high`, Haiku 5.5 à `medium`.
- Le test de traduction comparatif a tourné **sans effort imposé**, donc au défaut de chaque modèle (Opus 5.5 `medium`, Sonnet 5.5 `high`). Opus à `medium` a déjà fait mieux que Sonnet à `high`. `high` est conseillé pour une marge de sécurité sur les vidéos plus techniques.
- Un modèle encore au-dessus (Claude Fable 5.2, `claude-fable-5-2`) n'est **pas nécessaire** : les difficultés de ce pipeline viennent de l'environnement, pas du raisonnement. Il peut servir pour l'orchestrateur sur une vidéo très longue ou très technique.
- Règle générale : **un modèle fort partout où il faut juger** (écrire, arbitrer, contrôler), **un modèle léger partout où il faut exécuter**. La sortie d'un modèle léger passe toujours un contrôle automatique (vérificateur, ffprobe, transcription).

## 3. Équivalences de gamme entre fournisseurs

| Gamme | Anthropic (Claude) | OpenAI | Google (Gemini) | Prix indicatif entrée / sortie par M de tokens |
|---|---|---|---|---|
| Frontière (au-delà du besoin ici) | Claude Fable 5.2 | **GPT-6.2 Astra** | Gemini 4 Argon | 8 $ / 40 $ (Fable, Astra) |
| **Fort, rôles « juger »** | **Claude Opus 5.5** | GPT-6.2 Astra à effort `medium`, ou GPT-6.2 Sol à `xhigh` | **Gemini 4 Argon** | 4 $ / 20 $ (Opus, Argon) |
| **Intermédiaire, rôle Analyse** | **Claude Sonnet 5.5** | **GPT-6.2 Sol** | Gemini 3.8 Flash | 2 $ / 10 $ (Sonnet, Sol) |
| **Léger, rôle Voix** | **Claude Haiku 5.5** | GPT-6 Luna | Gemini 3.5 Flash-Lite | 0,10 $ / 0,50 $ (Haiku, Luna) |

Points d'attention :
- **OpenAI n'a pas d'équivalent exact d'Opus 5.5 en prix.** Pour les rôles « juger », prenez **Astra** (même niveau de capacité que la gamme frontière, et un effort moindre suffit) plutôt que Sol. Sol est le pendant de Sonnet.
- **Google :** Gemini 4 Argon est le plus capable en disponibilité générale à cette date. D'autres variantes (Hydrogen, Carbon) sont annoncées ou en accès limité.
- Les identifiants d'API exacts sont à confirmer sur la documentation de chaque fournisseur. Les noms ci-dessus sont les noms commerciaux.

## 4. Correspondance des niveaux d'effort

| Ce dépôt (Claude `output_config.effort`) | OpenAI (`reasoning.effort` / `reasoning_effort`) | Gemini (`thinking_level`) |
|---|---|---|
| `low` | `low` | `low` |
| `medium` | `medium` | `medium` (défaut d'Argon) |
| `high` | `high` | `high` |
| `xhigh` | `xhigh` | `high` (il n'y a pas de niveau au-dessus) |
| `max` | `max` (GPT-6 et suivants, API Responses) | `high` |

- **OpenAI** accepte `none`, `minimal`, `low`, `medium`, `high`, `xhigh` et `max` selon le modèle. Le guide GPT-6.2 recommande de partir de `medium` et de passer de `none` ou `minimal` à `low`. Ne pas utiliser `none` ni `minimal` pour ce pipeline.
- **Gemini 4 Argon** n'accepte que `low`, `medium` et `high`. `thinking_budget` et `MINIMAL` renvoient une erreur 400.
- **Claude Opus 5.5** : la réflexion ne peut pas être désactivée, et l'effort est le seul réglage. Valeurs : `low`, `medium`, `high`, `xhigh`, `max`.

## 5. Mise en œuvre selon l'outil d'agent

| Outil | Modèle et effort de l'orchestrateur | Sous-agents |
|---|---|---|
| **Claude Code** | modèle de la session ; effort via `/effort` ou les réglages | outil `Agent` avec `subagent_type: general-purpose` et `model: opus | sonnet | haiku` (pas `fork`, qui impose le modèle du parent) ; l'effort d'un sous-agent se fixe par son paramètre `effort` lorsque la consigne le demande |
| **API Claude / Agent SDK** | `model="claude-opus-5-5"`, `output_config={"effort": "high"}` | une requête ou un agent par rôle, avec le modèle et l'effort du tableau §2 |
| **OpenAI (Codex, Agents SDK, API Responses)** | GPT-6.2 Astra, `reasoning={"effort": "high"}` | un agent par rôle (Sol pour l'analyse, Luna pour la voix) avec `reasoning.effort` selon §4 |
| **Gemini (API ou agent)** | Gemini 4 Argon, `thinking_level="high"` | un agent par rôle (3.8 Flash pour l'analyse, 3.5 Flash-Lite pour la voix) |
| Agent sans sous-agents | modèle fort à l'effort `high` pour tout | exécuter les rôles à la suite ; garder les contrôles automatiques |

## Sources
- Gamme Claude : documentation interne de l'API Anthropic (identifiants et prix, 2026-11-03).
- OpenAI GPT-6.2 Astra et Sol (sortis le 17/11/2026, 8 $/40 $ et 2 $/10 $) : [The Decoder](https://the-decoder.com/openai-launches-gpt-6-2-astra-and-sol-with-lower-api-prices-and-some-benchmark-gains/), [9to5Mac](https://9to5mac.com/2026/11/17/openai-upgrades-chatgpt-and-codex-with-new-gpt-6-2-astra-and-sol-models/), [Decrypt](https://decrypt.co/383488/openai-gpt-6-2-astra-challenges-anthropic-price-but-not-every-benchmark).
- OpenAI GPT-6 Luna (0,10 $/0,50 $) : [The New Stack](https://thenewstack.io/?p=22837555). Gamme GPT-6 : [Second Talent](https://www.secondtalent.com/resources/every-openai-model-explained-compared/) (agrégateur, à vérifier).
- Niveaux d'effort OpenAI : [guide Reasoning](https://developers.openai.com/api/docs/guides/reasoning), [Using GPT-6.2](https://developers.openai.com/api/docs/guides/latest-model), [Azure / Microsoft Foundry](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/reasoning).
- Gemini 4 Argon et ses niveaux de réflexion : [Google Cloud – guide Gemini 4 Argon](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-argon), [Gemini API – What's new](https://ai.google.dev/gemini-api/docs/latest-model). Gamme Gemini : [Second Talent](https://www.secondtalent.com/resources/every-gemini-ai-model-explained-compared/) (agrégateur, à vérifier).
