#!/usr/bin/env bash
# Lance Metabase (dernière version) dans Docker sur http://localhost:3000
# - démarre le démon Docker s'il ne tourne pas (conteneurs cloud sans systemd)
# - Docker Hub limite souvent les pulls anonymes (429) : on passe par le miroir Google mirror.gcr.io
set -euo pipefail
IMAGE="${METABASE_IMAGE:-mirror.gcr.io/metabase/metabase:latest}"
if ! docker info >/dev/null 2>&1; then
  echo "Démarrage de dockerd…"; (nohup dockerd > /tmp/dockerd.log 2>&1 &)
  for i in $(seq 1 30); do docker info >/dev/null 2>&1 && break; sleep 1; done
fi
docker image inspect "$IMAGE" >/dev/null 2>&1 || docker pull "$IMAGE" || docker pull metabase/metabase:latest
docker rm -f metabase >/dev/null 2>&1 || true
docker run -d --name metabase --network host -e MB_JETTY_PORT=3000 "$IMAGE"
echo "Attente de Metabase…"
for i in $(seq 1 120); do curl -s localhost:3000/api/health | grep -q ok && break; sleep 3; done
curl -s localhost:3000/api/health; echo
curl -s localhost:3000/api/session/properties | python3 -c "import sys,json;d=json.load(sys.stdin);print('version', d['version']['tag'])"
