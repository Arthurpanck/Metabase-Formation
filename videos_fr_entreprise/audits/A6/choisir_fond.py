#!/usr/bin/env python3
"""Pour chaque trajet recomposé d'une spec figer_ralentir : si l'écran change entre t0 et t1 ailleurs que sous le curseur
(menu qui s'ouvre, survol), on choisit "fond": "t0" (l'écran ne change qu'à l'arrivée). Usage : choisir_fond.py spec.json"""
import json, sys, subprocess, numpy as np
s = json.load(open(sys.argv[1])); V = s['entree']
def g(t):
    t0 = max(0.0, t - 1.0); t = round(t * 30) / 30 - 0.002
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0,t-1):.3f}', '-i', V, '-ss', f'{t - max(0,t-1):.3f}', '-frames:v', '1',
                          '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(1080, 1920).astype(int)
for T in s.get('trajets', []):
    A, B = g(T['t0']), g(T['t1']); d = np.abs(A - B) > 12
    for x, y in (T['a'], T['b']):
        d[max(0, int(y) - 20):int(y) + 80, max(0, int(x) - 20):int(x) + 70] = False
    part = d.mean() * 100
    if part > 0.05:
        T['fond'] = 't0'
    print(f"trajet {T['t0']:.2f}-{T['t1']:.2f} : {part:.2f} % de l'écran change -> fond {T.get('fond', 't1')}")
json.dump(s, open(sys.argv[1], 'w'), indent=1)
