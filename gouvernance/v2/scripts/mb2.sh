#!/bin/bash
# Client Metabase des agents du test v2 : mb2.sh <uid> <commande> [args]  (journal dans agents/<uid>/journal.jsonl)
U=$1; shift
D=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$D/agents/$U" /tmp/claude-0/s/773165298516/scratchpad/sessions_v2
MB_URL=http://localhost:3001 MB_STATE=/tmp/claude-0/s/773165298516/scratchpad/sessions_v2 \
  python3 "$D/../scripts/mb.py" --as "$U" --journal "$D/agents/$U" "$@"
