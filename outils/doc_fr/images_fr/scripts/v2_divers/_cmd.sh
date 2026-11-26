#!/bin/sh
# usage : ./_cmd.sh 'code js'   (ou via stdin)
if [ -n "$1" ]; then printf '%s' "$1"; else cat; fi | curl -s -m 600 --data-binary @- http://localhost:9555; echo
