"""Trajets encore signalés après correction, hors transitions de zoom / coupes de diapositives (instants de sortie)."""
import json, sys
sys.path.insert(0, '/home/user/Metabase-Formation/outils/montage')
import figer_ralentir as fr
spec, suivi, zooms, dur_in = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
pre = [tuple(map(float, x.split(':'))) for x in (sys.argv[5].split(',') if len(sys.argv) > 5 and sys.argv[5] else [])]  # coupe faite avant : a:b:d
s = json.load(open(spec))
c = fr.Carte(s['gels'], s['ralentis'], dur_in, s.get('trajets', []))
def avant(t):  # instant d'entrée de la spec <- instant de la vidéo livrée
    for a, b, d in pre:
        if t >= a: t = t + d
    return t
Z = []
for z in zooms.split(','):
    a, b = map(float, z.split('-'))
    Z.append((c.M(avant(a)) - 0.15, c.M(avant(b)) + 0.15))
T = json.load(open(suivi))['trajets']
for t in T:
    c0, d = t['corde'], t['duree']
    bad = (c0 >= 200 and d + 1e-6 < max(0.6, c0 / 900)) or (c0 >= 150 and t['pointe'] > 1600)
    m = (t['debut'] + t['fin']) / 2
    if bad and not any(a <= m <= b for a, b in Z):
        print(f"{t['debut']:7.2f}-{t['fin']:7.2f} {c0:5.0f} px en {d:.2f} s, pointe {t['pointe']:.0f}")
