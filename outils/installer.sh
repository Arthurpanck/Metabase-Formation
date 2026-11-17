#!/usr/bin/env bash
# Installe tout ce qu'il faut pour traduire une vidéo (idempotent, ~2-3 min la première fois).
# Utilisable tel quel comme « setup script » d'un environnement cloud Claude Code.
set -uo pipefail
cd "$(dirname "$0")/.."
echo "== Python"; pip install -q -r requirements.txt 2>&1 | grep -v -i "warning" || true
echo "== Node / Playwright"
if ! node -e "require('playwright')" 2>/dev/null; then npm install --silent && npx playwright install chromium; fi
echo "== Outils système"
for b in ffmpeg Xvfb docker; do command -v $b >/dev/null || { echo "manque: $b"; (apt-get update -qq && apt-get install -y -qq ffmpeg xvfb >/dev/null) || true; }; done
ffmpeg -hide_banner -devices 2>/dev/null | grep -q x11grab || echo "ATTENTION: ffmpeg sans x11grab"
echo "== Modèles Whisper (téléchargés une fois)"
python3 -c "from faster_whisper import WhisperModel; WhisperModel('small.en', device='cpu', compute_type='int8'); WhisperModel('small', device='cpu', compute_type='int8')" 2>/dev/null && echo ok
echo "== Image Metabase"
if docker info >/dev/null 2>&1 || (nohup dockerd >/tmp/dockerd.log 2>&1 & sleep 5; docker info >/dev/null 2>&1); then
  docker image inspect mirror.gcr.io/metabase/metabase:latest >/dev/null 2>&1 || docker pull -q mirror.gcr.io/metabase/metabase:latest
fi
echo "Installation terminée."
