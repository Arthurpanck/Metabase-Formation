# Environnement de travail reproductible pour traduire une vidéo Metabase (voir docs/ENVIRONNEMENT.md).
# Metabase ne tourne PAS dans ce conteneur : il est lancé à côté, via le socket Docker de l'hôte.
#   docker build -t metabase-formation .
#   docker run --rm -it -v /var/run/docker.sock:/var/run/docker.sock -v "$PWD":/work -w /work \
#     --network host --shm-size 2g metabase-formation bash
# Non testé tel quel (la session d'origine tournait sur une machine Linux déjà équipée) ; les étapes reprennent outils/installer.sh.
FROM mirror.gcr.io/library/ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive PIP_BREAK_SYSTEM_PACKAGES=1
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl git python3 python3-pip ffmpeg xvfb docker.io fonts-dejavu-core \
    && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/metabase-formation
COPY requirements.txt package.json ./
RUN pip3 install --no-cache-dir -r requirements.txt \
    && npm install --silent \
    && npx playwright install --with-deps chromium
# Modèles Whisper mis en cache dans l'image (≈ 2 Go) : retirer cette ligne pour une image plus légère.
RUN python3 -c "from faster_whisper import WhisperModel as W; [W(m, device='cpu', compute_type='int8') for m in ('small.en','small','medium')]"
ENV NODE_PATH=/opt/metabase-formation/node_modules
WORKDIR /work
