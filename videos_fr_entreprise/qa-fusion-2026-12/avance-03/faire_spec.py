#!/usr/bin/env python3
"""Spec figer_ralentir.py de Avancé 03 à partir de la proposition de proposer_ralentis.py (travail/qa03/prop2.json) :
- trajet 358,98 retiré (coupe de scène : question enregistrée -> nouvelle requête, le curseur change de page) ;
- ralentis ×3 de 196,67 et 359,47 remplacés par des trajets recomposés (relevés à 30 i/s) : un ralenti à images
  répétées d'un saut de 1 300-1 600 px en 3-5 images serait saccadé ; ce sont des « parkings » du curseur à droite après
  l'exécution ou le clic dans l'éditeur. (Essai 1 : les deux gestes de 141,92-142,48, juste après le zoom, recomposés de
  même, donnaient un curseur figé 1 s puis un saut — curseur non retrouvé en a, instants à la demi-image près ; gardés en
  ralenti ×3 comme le proposait l'outil.)
- chaque trajet recomposé en "sprite": "curseur" (piège des trajets qui emportent un bout d'écran, QA Avancé §2) ;
  "fond": "t0" quand l'écran change hors du curseur entre t0 et t1 (sinon l'effet apparaîtrait avant le geste).
Usage : python3 faire_spec.py prop.json entree.mp4 sortie.mp4 spec.json"""
import json, subprocess, sys
import numpy as np
prop, entree, sortie, out = sys.argv[1:5]
p = json.load(open(prop))
def gris(t):
    t = round(t * 30) / 30 + 0.001
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', entree, '-frames:v', '1', '-f', 'rawvideo',
                        '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1080, 1920).astype(int)
EXCLUS = [358.98]
RAL_EXCLUS = [196.67, 359.47]
AJOUTS = [  # t0 = dernière image en a, t1 = première image en b (vitesse_curseur.py --fps 30)
    {'t0': 196.800, 't1': 196.900, 'duree': 1.2, 'a': [425, 373], 'b': [1780, 465]},
    {'t0': 359.767, 't1': 360.000, 'duree': 1.2, 'a': [167, 206], 'b': [1781, 465]}]
traj = []
for t in p['trajets'] + AJOUTS:
    if any(abs(t['t0'] - x) < 0.05 for x in EXCLUS):
        continue
    a, b = gris(t['t0']), gris(t['t1'])
    m = np.abs(a - b) > 30
    for (x, y) in (t['a'], t['b']):
        m[max(0, y - 20):y + 80, max(0, x - 20):x + 60] = False
    n = int(m.sum())
    t = dict(t, sprite='curseur')
    if n > 400:
        t['fond'] = 't0'
    print(f"trajet {t['t0']:.2f}-{t['t1']:.2f} : {n} px changent hors curseur -> fond {t.get('fond', 'défaut')}")
    traj.append(t)
traj.sort(key=lambda t: t['t0'])
ral = [r for r in p['ralentis'] if not any(abs(r['debut'] - x) < 0.05 for x in RAL_EXCLUS)]
spec = {'entree': entree, 'sortie': sortie, 'gels': p['gels'], 'ralentis': ral, 'trajets': traj}
json.dump(spec, open(out, 'w'), indent=1, ensure_ascii=False)
