#!/usr/bin/env python3
"""Instants de sortie des retouches d'une spec figer_ralentir.py (classe Carte de l'outil) : pour vérifier chaque
trajet / ralenti / gel image par image sur la vidéo produite, et reporter des instants de l'ancienne vidéo dans la nouvelle.
Usage : python3 carte_instants.py spec.json [t1 t2 ...]   (t = instants d'entrée à convertir)"""
import json, sys, subprocess
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'outils' / 'montage'))
from figer_ralentir import Carte, duree
spec = json.load(open(sys.argv[1]))
C = Carte(spec.get('gels', []), spec.get('ralentis', []), duree(spec['entree']), spec.get('trajets', []))
for T in spec.get('trajets', []):
    print(f"trajet {T['t0']:7.2f}-{T['t1']:7.2f} -> sortie {C.M(T['t0']):7.2f}-{C.M(T['t0']) + T['duree']:7.2f}")
for t in sys.argv[2:]:
    print(f'{float(t):7.2f} -> {C.M(float(t)):7.2f}')
print(f'durée {C.duree:.3f}')
