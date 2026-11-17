#!/usr/bin/env bash
# Extrait les traductions officielles de Metabase DEPUIS L'IMAGE DOCKER utilisée pour filmer
# (donc exactement la version affichée à l'écran) -> i18n/metabase-<version>/<langue>.json
# Usage : extraire_i18n.sh [langue=fr] [image=mirror.gcr.io/metabase/metabase:latest]
set -euo pipefail
LANGUE="${1:-fr}"; IMAGE="${2:-mirror.gcr.io/metabase/metabase:latest}"
RACINE="$(cd "$(dirname "$0")/../.." && pwd)"
TMP="$(mktemp -d)"
docker run --rm --entrypoint sh "$IMAGE" -c "cd /tmp && unzip -o -q /app/metabase.jar frontend_client/app/locales/$LANGUE.json i18n/$LANGUE.edn version.properties 2>/dev/null; tar c frontend_client i18n version.properties 2>/dev/null" | tar x -C "$TMP"
VERSION="$(grep -E '^tag=' "$TMP/version.properties" 2>/dev/null | cut -d= -f2 || echo inconnue)"
OUT="$RACINE/i18n/metabase-$VERSION"; mkdir -p "$OUT"
python3 "$(dirname "$0")/glossaire.py" construire "$TMP/frontend_client/app/locales/$LANGUE.json" "$TMP/i18n/$LANGUE.edn" "$OUT/$LANGUE.json" --version "$VERSION"
ln -sfn "metabase-$VERSION" "$RACINE/i18n/actuel"
echo "glossaire : $OUT/$LANGUE.json (lien i18n/actuel)"
