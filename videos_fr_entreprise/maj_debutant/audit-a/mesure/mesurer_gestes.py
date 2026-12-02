"""mesure chaque geste du scénario dans la vidéo livrée (pleine résolution, suivi local).
usage: mesurer_gestes.py gNN.json video.mp4 decalages(json: [[t_script, delta], ...]) sortie.json"""
import sys, json, math, subprocess, numpy as np
sys.path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..'))
import monter as M
G = [g for g in json.load(open(sys.argv[1])) if g['g'] in ('survol', 'clic', 'glisser')]
vid = sys.argv[2]; dec = json.loads(sys.argv[3])
def livre(t):
    d = 0
    for t0, dd in dec:
        if t >= t0: d = dd
    return t + d
PT = {'fleche': (8, 4), 'main': (32, 8)}
out = []
for g in G:
    dur = g.get('dur') or 0.8
    if dur < 0.2 and g['g'] == 'clic':     # clic sur place (le survol précédent a fait le trajet)
        out.append(dict(g, tl=round(livre(g['t']), 2), dist=0, mes=None)); continue
    tl = livre(g['t']); a, b = tl - dur - 0.2, tl + 0.15
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, a):.3f}', '-to', f'{b:.3f}', '-i', vid, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, 1080, 1920, 3)
    P, prev = [], None
    for f in F:
        d = M.trouver_curseur(f, prev)
        P.append((d[1] + PT[d[3]][0] * d[4], d[2] + PT[d[3]][1] * d[4], d[0])); prev = (d[1], d[2]) if d[0] > 0.75 else None
    P = np.array(P)
    bons = P[:, 2] > 0.75
    if bons.sum() < 4:
        out.append(dict(g, tl=round(tl, 2), dist=None, mes='curseur non trouvé')); continue
    Q = P[bons]; idx = np.where(bons)[0]
    p0 = np.median(Q[:3, :2], 0); p1 = np.median(Q[-3:, :2], 0)
    D = float(np.hypot(*(p1 - p0)))
    v = np.hypot(np.diff(Q[:, 0]), np.diff(Q[:, 1]))
    mvt = np.where(v > 3)[0]
    dm = (idx[mvt[-1] + 1] - idx[mvt[0]]) / 30 if len(mvt) else 0
    out.append(dict(g, tl=round(tl, 2), dist=round(D), duree_mesuree=round(float(dm), 2), vmax=round(float(v.max()) * 30) if len(v) else 0,
                    score_min=round(float(Q[:, 2].min()), 2), de=[round(x) for x in p0], a=[round(x) for x in p1]))
json.dump(out, open(sys.argv[4], 'w'), ensure_ascii=False)
print(len(out), 'gestes mesurés')
