#!/usr/bin/env bash
# Tics isolés (clics.py) sur les 20 vidéos.
cd "$(dirname "$0")/../../2-intermediaire"; for f in *.mp4; do python3 ../qa-globale-2026-12/intermediaire/clics.py "$f"; done
