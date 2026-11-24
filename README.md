# Metabase Formation — traduire les vidéos Metabase en français

Ce dépôt sert à **refaire en français des vidéos de démonstration Metabase** (anglais → français), et pas seulement à les sous-titrer :

1. l'interface est **rejouée pour de vrai dans un Metabase en français** (Docker), avec un curseur animé et au même tempo que l'original ;
2. la vidéo est **montée** comme l'original : fenêtre sur fond clair, zooms caméra, fondu ;
3. la voix est **doublée en français** par ElevenLabs, chaque réplique calée sur le minutage d'origine ; des sous-titres FR sont disponibles en option.

> Premier projet livré : *See what Metabase can do in 2 mins* → [`videos_fr/`](videos_fr/)
>
> Documentation Metabase traduite en français (traduction non officielle, consultable hors ligne) → [`doc_fr/`](doc_fr/index.html) — voir [`doc_fr/README.md`](doc_fr/README.md)

## Structure

```
videos_en/            ← déposez ici les vidéos anglaises à traduire
videos_fr/            ← vidéos françaises livrées
videos_fr_entreprise/ ← mêmes vidéos, sans versions, appels YouTube ni offre Cloud (formation en entreprise), rangées en 3 playlists (PLAYLISTS.md)
outils/               ← outils génériques, réutilisables pour toute vidéo
  analyse/            planches d'images horodatées, transcription Whisper, comparaison original/traduit
  metabase/           démarrage Docker, configuration (langue, SMTP factice, partage), utilisateur neuf par prise
  enregistrement/     moteur Playwright minuté + curseur factice + anti-traduction Chrome
  montage/            composer.py (recalage du tempo, fenêtre, zooms, sous-titres, audio), police
  doublage/           assemblage de la piste voix calée sur le minutage, génération TTS via API (option)
projets/<slug>/       ← un dossier par vidéo : config.json, scenes.js, script_fr.json, sous_titres_fr.json, preparer_donnees.py
docs/
  PROCEDURE.md        la marche à suivre pas à pas (à lire en premier)
  RETEX.md            retour d'expérience du premier projet : ce qui a marché, chiffres, décisions
  PIEGES.md           tous les pièges rencontrés et leur solution
  AMELIORATIONS.md    pistes d'amélioration, choix du modèle, sous-agents
  MODELES.md          modèle + niveau d'effort par rôle, équivalences Claude / OpenAI / Gemini
  ENVIRONNEMENT.md    machine, logiciels, réseau, secrets, doublage sans MCP
CLAUDE.md             consignes pour un agent IA qui reprend le travail
AGENTS.md             les mêmes consignes pour un agent non Claude (Codex, Gemini…)
Dockerfile            environnement de travail reproductible
```

## Démarrage rapide (nouvelle vidéo)

```bash
# 0. dépendances (une fois) : voir docs/PROCEDURE.md §0
npm install && pip install -r requirements.txt

# 1. analyser l'original
outils/analyse/planches.sh videos_en/ma_video.mp4 travail/planches
python3 outils/analyse/transcrire.py videos_en/ma_video.mp4 travail/transcription.json

# 2. Metabase en français
outils/metabase/demarrer_metabase.sh
(cd outils/metabase && python3 configurer_metabase.py --langue fr)

# 3. écrire projets/<slug>/{config.json,scenes.js,preparer_donnees.py} (copier projets/metabase-en-2-min)
python3 projets/<slug>/preparer_donnees.py
node outils/enregistrement/moteur.js projets/<slug> --debug          # itérer jusqu'à « TERMINÉ »

# 4. enregistrer (écran virtuel)
Xvfb :99 -screen 0 2400x1488x24 &
python3 projets/<slug>/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/<slug>)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/<slug> --record travail/raw.mkv

# 5. voix FR (ElevenLabs) puis montage
python3 outils/doublage/assembler_voix.py projets/<slug>/script_fr.json travail/clips travail/voix_fr.wav
python3 outils/montage/composer.py --projet projets/<slug> --raw travail/raw.mkv --audio travail/voix_fr.wav --sortie videos_fr/<titre>.mp4
```

Détails, explications et contrôles qualité : **[docs/PROCEDURE.md](docs/PROCEDURE.md)**.
