#!/usr/bin/env python3
"""Re-mesure, sur la vidéo de SORTIE de monter.py, chaque trajet ralenti d'une spec (audit A2).
Instants de sortie = instant d'entrée + images ajoutées par les ralentis et gels qui précèdent (même calcul que monter.py).
Usage : python3 remesurer.py spec.json sortie.mp4 [--decalage s]   (--decalage : à ajouter, p. ex. passe 1 -> passe 2)
Imprime, pour chaque ralenti : avant (corde, durée, vitesse d'après le commentaire de la spec) et après (trajet le plus
rapide mesuré par outils/analyse/vitesse_curseur.py dans la fenêtre de sortie)."""
import json, os, subprocess, sys, tempfile
FPS = 30
sp = json.load(open(sys.argv[1])); vid = sys.argv[2]
ICI = os.path.dirname(os.path.abspath(__file__))
VC = os.path.join(ICI, '../../../outils/analyse/vitesse_curseur.py')
ops = []
for r in sp.get('ralentis', []):
    a, b = int(round(r['debut'] * FPS)), int(round(r['fin'] * FPS)); nb = b - a + 1
    ops.append((a, b, int(round(nb * r['facteur'])) - nb, r))
for g in sp.get('gels', []):
    n = int(round(g['t'] * FPS)); ops.append((n, n, int(round(g['duree'] * FPS)), None))
for tj in sp.get('trajets', []):   # A2b : trajets recomposés de monter.py
    a, b = int(round(tj['de'] * FPS)), int(round(tj['a'] * FPS))
    ops.append((a, a, int(round((tj['duree'] + tj['tenue']) * FPS)) - (b - a), None))
def sortie(n):   # image d'entrée n -> image de sortie (début)
    return n + sum(d for a, b, d, _ in ops if b < n)
res = []
for a, b, d, r in sorted(ops, key=lambda o: o[0]):
    if r is None: continue
    t0, t1 = sortie(a) / FPS, (sortie(b) + d) / FPS
    js = tempfile.mktemp(suffix='.json')
    subprocess.run(['python3', VC, vid, '--fps', '30', '--debut', f'{t0 - 0.1:.2f}', '--fin', f'{t1 + 0.1:.2f}', '--json', js],
                   capture_output=True)
    try:
        tr = json.load(open(js)).get('trajets', [])
    except Exception:
        tr = []
    tr = [x for x in tr if x.get('distance', x.get('dist', 0)) >= 150]
    best = max(tr, key=lambda x: x.get('moy', 0), default=None)
    if best: best = {k: best[k] for k in ('debut', 'fin', 'duree', 'dist', 'moy', 'pointe')}
    res.append({'entree': [r['debut'], r['fin']], 'facteur': r['facteur'], 'avant': r.get('_', ''), 'sortie': [round(t0, 2), round(t1, 2)],
                'apres': best})
    print(f"{r['debut']:7.2f} ×{r['facteur']:<4} sortie {t0:7.2f}-{t1:7.2f}  avant : {r.get('_', '')}  après : {best}")
json.dump(res, open(os.path.splitext(vid)[0] + '_remesure.json', 'w'), ensure_ascii=False, indent=1)
