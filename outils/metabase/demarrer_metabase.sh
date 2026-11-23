#!/usr/bin/env bash
# Lance Metabase (dernière version) dans Docker sur http://localhost:3000
# - démarre le démon Docker s'il ne tourne pas (conteneurs cloud sans systemd)
# - Docker Hub limite souvent les pulls anonymes (429) : on passe par le miroir Google mirror.gcr.io
set -euo pipefail
IMAGE="${METABASE_IMAGE:-mirror.gcr.io/metabase/metabase:latest}"
SNAP="metabase-fr-pret"   # instantané d'un Metabase déjà configuré (voir --instantane)
# Usage : demarrer_metabase.sh              -> démarre l'instantané s'il existe (≈20 s), sinon une image neuve
#         demarrer_metabase.sh --neuf       -> ignore l'instantané
#         demarrer_metabase.sh --instantane -> fige le Metabase actuel (configuré + données) dans l'instantané
if ! docker info >/dev/null 2>&1; then
  echo "Démarrage de dockerd…"; (nohup dockerd > /tmp/dockerd.log 2>&1 &)
  for i in $(seq 1 30); do docker info >/dev/null 2>&1 && break; sleep 1; done
fi
if [ "${1:-}" = "--instantane" ]; then
  docker stop -t 180 metabase >/dev/null && docker commit metabase "$SNAP" >/dev/null && docker start metabase >/dev/null
  echo "instantané $SNAP enregistré"
else
  if [ "${1:-}" != "--neuf" ] && docker image inspect "$SNAP" >/dev/null 2>&1; then IMAGE="$SNAP"; echo "démarrage depuis l'instantané";
  else docker image inspect "$IMAGE" >/dev/null 2>&1 || docker pull "$IMAGE" || docker pull metabase/metabase:latest; fi
  docker rm -f metabase >/dev/null 2>&1 || true
  # Environnement à proxy TLS (conteneur cloud) : la JVM de Metabase doit faire confiance à la même autorité que l'hôte,
  # sinon les appels sortants (fournisseur d'IA de Metabot, etc.) échouent (« unable to find valid certification path »).
  # On reprend le truststore désigné par JAVA_TOOL_OPTIONS de l'hôte, monté en lecture seule.
  TS_OPTS=()
  TS=$(printf '%s' "${JAVA_TOOL_OPTIONS:-}" | grep -o 'javax.net.ssl.trustStore=[^ ]*' | cut -d= -f2 || true)
  if [ -n "$TS" ] && [ -f "$TS" ]; then
    TST=$(printf '%s' "${JAVA_TOOL_OPTIONS:-}" | grep -o 'javax.net.ssl.trustStoreType=[^ ]*' | cut -d= -f2 || true)
    TS_OPTS=(-v "$TS:/opt/truststore:ro" -e "JAVA_OPTS=${MB_JAVA_OPTS:-} -Djavax.net.ssl.trustStore=/opt/truststore -Djavax.net.ssl.trustStorePassword=changeit${TST:+ -Djavax.net.ssl.trustStoreType=$TST}")
    echo "truststore de l'hôte monté ($TS)"
  fi
  docker run -d --name metabase --network host -e MB_JETTY_PORT=3000 "${TS_OPTS[@]}" "$IMAGE"
fi
echo "Attente de Metabase…"
for i in $(seq 1 120); do curl -s localhost:3000/api/health | grep -q ok && break; sleep 3; done
curl -s localhost:3000/api/health; echo
curl -s localhost:3000/api/session/properties | python3 -c "import sys,json;d=json.load(sys.stdin);print('version', d['version']['tag'])"
