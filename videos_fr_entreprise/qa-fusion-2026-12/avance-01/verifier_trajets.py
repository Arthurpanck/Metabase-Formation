#!/usr/bin/env python3
"""Contrôle des trajets recalés : le gabarit du curseur (vitesse_curseur.py) doit retrouver le curseur en a sur l'image t0
et en b sur l'image t1 de la vidéo remontée. Usage : python3 verifier_trajets.py video.mp4 spec_recalee.json"""
import json, subprocess, sys
import numpy as np
sys.path.insert(0, '/home/user/Metabase-Formation/outils/analyse'); import vitesse_curseur as vc
E, sp = sys.argv[1:3]
G = vc.gabarits(list(np.geomspace(0.6, 3.4, 20)))
def gris(t):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, t - 1):.4f}', '-i', E, '-ss', f'{min(1, t):.4f}', '-frames:v', '1',
                        '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1080, 1920)
def score(t, p):
    v, r = vc.chercher(gris(t + 0.001), G, [(max(0, p[0] - 60), max(0, p[1] - 60), min(1920, p[0] + 100), min(1080, p[1] + 110))])
    return round(float(v), 2), (int(r[0] - p[0]), int(r[1] - p[1])) if r else None
for k, T in enumerate(json.load(open(sp))['trajets']):
    out = [k, T['t0'], T['t1'], T['a'], T['b']]
    for dt in (-1 / 30, 0, 1 / 30):
        out.append(('a', round(dt * 30), score(T['t0'] + dt, T['a'])))
    for dt in (-1 / 30, 0, 1 / 30):
        out.append(('b', round(dt * 30), score(T['t1'] + dt, T['b'])))
    print(*out)
