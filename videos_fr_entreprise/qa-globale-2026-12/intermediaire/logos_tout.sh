#!/usr/bin/env bash
# Détecteur de grilles de points (logo) à 2 i/s sur les 20 vidéos (logos.py de maj_debutant/qa-globale).
cd "$(dirname "$0")/../../2-intermediaire"; for f in *.mp4; do n=${f:0:2}; [ $# -gt 0 ] && [[ ! " $* " =~ " $n " ]] && continue
echo "== $n"; python3 ../qa-globale-2026-12/intermediaire/logos.py "$f" 2; done; echo terminé
