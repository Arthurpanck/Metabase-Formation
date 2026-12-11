#!/usr/bin/env python3
"""Passe de lisibilité qui ne casse pas la synchro voix -> geste.

`figer_ralentir.py` découpe la voix aux silences et cale chaque morceau sur le nouvel instant de son début : un gel ou un
ralenti posé ENTRE le début du morceau qui annonce un geste et la réaction visible de ce geste repousse l'image derrière
la voix (QA 4 : jusqu'à 5 s dans la ventilation). Ce script garde les propositions de `proposer_ralentis.py` sauf celles
qui tombent dans une de ces fenêtres, et prédit l'écart final de chaque geste annoncé avec la même carte des instants.

  python3 lisibilite_sync.py RENDU.mp4 PROPOSITION.json SORTIE.mp4   (écrit lisibilite.json)
RENDU = rendu au temps du script (avant lisibilité) ; retards.json = gestes de la prise.
"""
import json, os, subprocess, sys
import numpy as np
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '../../../outils/montage'))
import figer_ralentir as FR  # noqa: E402

rendu, prop_f, sortie = sys.argv[1:4]
R = json.load(open(os.path.join(ICI, 'retards.json')))
prop = json.load(open(prop_f))

# réaction visible de chaque clic (1re image qui change), sinon instant du geste
w, h, fps = 192, 108, 20
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', rendu, '-vf', f'fps={fps},scale={w}:{h},format=gray', '-f', 'rawvideo', '-'],
                     capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16)
def visible(r):
    t = r['reel']
    if r['quoi'] != 'clic': return t
    i0 = int(t * fps); ref = F[i0 - 1]
    for k in range(0, 50):            # au-delà de 2,5 s : clic dans un champ (seul le curseur de texte change)
        if np.abs(F[i0 + k] - ref).mean() > 1.5: return t + k / fps
    return t

# morceaux de voix (même découpe que figer_ralentir)
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', rendu, '-ac', '1', '-ar', str(FR.SR), '-f', 's16le', '-'], capture_output=True).stdout
a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
MX = FR.morceaux_voix(a, -45, 0.12)
def debut_morceau(t):
    for s0, s1 in MX:
        if s0 - 0.05 <= t <= s1 + 0.05: return s0
    return t

G = [(r, debut_morceau(r['t_mot']), visible(r)) for r in R if r.get('mot')]
fen = [(ps - 0.05, v + 0.25) for r, ps, v in G]
clics = [r['reel'] for r in R if r['quoi'] == 'clic']
coupe = lambda a0, a1: any(a0 < f1 and a1 > f0 for f0, f1 in fen)

gels = [g for g in prop['gels'] if not coupe(g['t'], g['t'] + 0.01)]
ral = [x for x in prop['ralentis'] if not coupe(x['debut'], x['fin'])]
tr = [dict(t, sprite='curseur') for t in prop['trajets']
      if not coupe(t['t0'], t['t1']) and not any(0 <= t['t0'] - c < 1.0 for c in clics)]
print(f"gels {len(gels)}/{len(prop['gels'])}, ralentis {len(ral)}/{len(prop['ralentis'])}, trajets {len(tr)}/{len(prop['trajets'])}")

dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', rendu],
                           capture_output=True, text=True).stdout)
C = FR.Carte(gels, ral, dur, tr)
pire = 0
for r, ps, v in G:
    mot_f = r['t_mot'] + C.M(ps) - ps
    e0, e1 = v - r['t_mot'], C.M(v) - mot_f
    pire = max(pire, e1)
    if e1 > 1.3 or e1 - e0 > 0.3:
        print(f"  {r['mot'][0]:2d} /{r['mot'][1]}/ écart {e0:+.2f} -> {e1:+.2f}")
print(f'durée {dur:.1f} -> {C.duree:.1f} s ; écart final max {pire:.2f} s')
json.dump({'entree': rendu, 'sortie': sortie, 'gels': gels, 'ralentis': ral, 'trajets': tr},
          open(os.path.join(ICI, 'lisibilite.json'), 'w'), indent=1)
