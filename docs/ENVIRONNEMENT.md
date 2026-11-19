# Environnement d'exécution (reproductible, quel que soit l'agent)

> Ce pipeline a tourné dans un conteneur cloud Claude Code (Ubuntu, 4 cœurs, 15 Go de RAM). Rien ici n'est propre à Claude :
> un agent OpenAI (Codex, Agents SDK), Gemini ou autre peut le refaire, à condition d'avoir **un shell, des fichiers et la vision**
> (voir [MODELES.md](MODELES.md) pour le choix du modèle et de l'effort).

## 1. Machine

| Ressource | Minimum | Utilisé et mesuré | Effet si moins |
|---|---|---|---|
| Processeur | 4 cœurs | 4 | prise plus en retard (rattrapé par les anchors), rendu plus lent |
| Mémoire | 8 Go | 15 Go | Metabase (~2 Go), Chromium, Whisper `medium` et le rendu en parallèle tournent en même temps |
| Disque libre | 10 Go | ~6 Go consommés | image Metabase ~1 Go, modèles Whisper ~2 Go, `raw.mkv` ~1 Go pour 2 min |
| GPU | aucun | aucun | Whisper tourne sur le processeur (`int8`) |
| Système | Linux x86_64 avec Docker | Ubuntu 24.04 | macOS ou Windows : passer par une machine virtuelle Linux ou le Dockerfile ci-dessous |

## 2. Logiciels

| Composant | Version testée | Remarque |
|---|---|---|
| Docker | 29.9 | doit pouvoir lancer un conteneur (`dockerd` démarré par `installer.sh` si besoin) |
| Image Metabase | `mirror.gcr.io/metabase/metabase:latest` (v0.65.5 au moment du test) | **pas** Docker Hub, qui répond 429 depuis le cloud |
| Xvfb | paquet `xvfb` | écran virtuel `:99`, 2400×1488×24 |
| ffmpeg | 6.1 | doit avoir **x11grab** (capture) et **libass** (sous-titres) : `ffmpeg -devices`, `ffmpeg -filters \| grep ass` |
| Node.js | 22 | `npm install`, puis le paquet `playwright` (^1.55) |
| Chromium | celui de Playwright | `npx playwright install chromium`, ou `executablePath` vers un Chromium existant |
| Python | 3.13 (≥ 3.10) | `pip install -r requirements.txt` : numpy, opencv-python-headless, faster-whisper, fonttools, brotli, aiosmtpd |
| Modèles Whisper | `small.en`, `small`, `medium` | téléchargés au premier appel depuis Hugging Face |
| Polices | `outils/montage/polices/` | incluses dans le dépôt |

Tout cela s'installe avec **`bash outils/installer.sh`** (idempotent, ~35 s quand c'est déjà en cache, 2–3 min la première fois).
Le script convient aussi comme *setup script* d'un environnement cloud.

## 3. Réseau sortant

| Hôte | Pour quoi |
|---|---|
| `mirror.gcr.io` (+ `storage.googleapis.com`) | image Docker Metabase |
| `pypi.org`, `files.pythonhosted.org` | paquets Python |
| `registry.npmjs.org` | Playwright |
| `playwright.azureedge.net`, `cdn.playwright.dev` | Chromium de Playwright |
| `huggingface.co`, `cdn-lfs.huggingface.co`, `cdn-lfs.hf.co`, `cas-bridge.xethub.hf.co`, `cas-server.xethub.hf.co`, `transfer.xethub.hf.co`, `us.aws.cdn.hf.co` | modèles Whisper (Hugging Face redirige vers ses CDN) |
| `api.elevenlabs.io` | doublage via l'API REST (sans MCP) |
| serveur MCP ElevenLabs et `elevenlabsusercontent.com` (fichiers générés) | doublage via MCP : les URL de téléchargement sont signées et expirent, à télécharger tout de suite |
| `github.com` | dépôt |
| `tile.openstreetmap.org` | tuiles des cartes à points / en grille (vidéos de cartes, 025) ; avec `"proxy_navigateur": true` dans `config.json` (moteur.js) |

Aucun autre hôte n'est nécessaire. La démo Metabase tourne entièrement en local, avec la base d'exemple intégrée.

## 4. Secrets

| Secret | Quand | Où le mettre |
|---|---|---|
| `ELEVENLABS_API_KEY` | uniquement sans connecteur MCP ElevenLabs | variable d'environnement ou coffre de secrets de l'outil d'agent ; **jamais** dans le dépôt |
| Mot de passe administrateur Metabase | créé par `configurer_metabase.py` | local, jetable ; `session.txt` et `fresh_user.txt` ne sont pas versionnés |

**Offre ElevenLabs :** l'offre gratuite a été bloquée depuis un conteneur cloud (« unusual activity »). Il faut une offre payante (Starter ou plus). Ne pas contourner : prévenir l'utilisateur.

## 5. Doublage sans MCP

Le dépôt a été produit avec le connecteur MCP ElevenLabs (`creative_generate_speech`). Un agent qui n'a pas de client MCP utilise l'API REST :

```bash
ELEVENLABS_API_KEY=... python3 outils/doublage/generer_voix_api.py \
  projets/<slug>/script_fr.json travail/<slug>/clips/ --voice <voice_id> --modele <modele>
python3 outils/doublage/assembler_voix.py ...   # puis la même suite que pour le MCP
```

- Le script saute les clips déjà présents : relancer après une coupure ne refacture pas les répliques déjà faites.
- Il retire les « » du texte avant la synthèse.
- **Testé de bout en bout** sur la vidéo 002 (64 répliques, `--modele eleven_v4`, offre Creator) : une prise par réplique, aucune erreur. Toujours tester d'abord sur une réplique (copier une seule réplique dans un JSON temporaire).
- La clé se range de préférence comme **secret réseau** de l'environnement (hôte `api.elevenlabs.io`, en-tête `xi-api-key`), jamais dans le dépôt ni dans une variable d'environnement en clair.

## 6. Sous-agents, quel que soit l'outil

Le pipeline suppose des sous-agents (voir `.claude/skills/traduire-video/SKILL.md`). Leur contrat est indépendant de l'outil d'agent :

| Rôle | Entrées | Sortie attendue (dans son propre dossier) | Contrôle automatique |
|---|---|---|---|
| Analyse | vidéo EN | `storyboard.json`, `transcription.json`, zooms détectés | `storyboard.json` valide, instants relevés à 4 images/s |
| Traducteur voyant | `travail/<slug>/contexte/contexte.md` + planches | `script_fr.json`, `sous_titres_fr.json` | `glossaire.py verifier … --ecran` à 0 bloquant |
| Voix | `script_fr.json`, voix choisie | `travail/<slug>/clips/NN.mp3`, `voix_fr.wav` | transcription Whisper de la voix ; décalages ≤ 0,5 s |
| QA | vidéos EN et FR | liste d'écarts classés par gravité | planches `comparer.py` |

- **Claude Code** : outil `Agent` (`subagent_type: general-purpose`, `model`, `effort`).
- **OpenAI Agents SDK / Codex** : un `Agent` par rôle (handoff ou outil « agent-as-tool »), avec `model` et `reasoning.effort` selon MODELES.md.
- **Agent sans sous-agents** : faire les rôles à la suite, dans l'ordre du SKILL. Seul le parallélisme est perdu : comptez environ 35–40 min au lieu de 20 pour la vidéo de référence (estimation).

## 7. Conteneur prêt à l'emploi

Le `Dockerfile` à la racine reproduit l'environnement : Ubuntu, Python, Node, Playwright Chromium, ffmpeg, Xvfb, client Docker. Metabase tourne dans un conteneur **frère**, via le socket Docker de l'hôte :

```bash
docker build -t metabase-formation .
docker run --rm -it -v /var/run/docker.sock:/var/run/docker.sock -v "$PWD":/work -w /work \
  --network host --shm-size 2g metabase-formation bash
# puis, dans le conteneur : bash outils/installer.sh ; Xvfb :99 -screen 0 2400x1488x24 & ...
```

`--network host` permet à Chromium de joindre Metabase sur `localhost:3000`. `--shm-size` évite les plantages de Chromium.
**Non testé tel quel :** l'environnement d'origine était déjà une machine Linux complète. Les étapes reprennent `installer.sh`, qui, lui, est testé.

## 8. Contrôle de l'environnement (à lancer avant toute prise)

```bash
docker info >/dev/null && echo docker-ok
ffmpeg -hide_banner -devices | grep -q x11grab && echo x11grab-ok
ffmpeg -hide_banner -filters | grep -q " ass " && echo libass-ok
node -e "require('playwright')" && echo playwright-ok
python3 -c "import cv2, faster_whisper" && echo python-ok
(Xvfb :99 -screen 0 2400x1488x24 &) ; sleep 1; pgrep -f "Xvfb :99" >/dev/null && echo xvfb-ok
curl -sf localhost:3000/api/health && echo metabase-ok   # une fois Metabase démarré
```
