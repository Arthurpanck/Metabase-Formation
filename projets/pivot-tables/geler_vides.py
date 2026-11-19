"""Recalage des ancres autour des images où la grille du tableau croisé est vide (rendu virtualisé en retard
pendant la prise) : on fige la dernière image pleine pendant chaque trou, puis on saute à la première image pleine.
Usage : python3 geler_vides.py anchors_in.json ink.json anchors_out.json"""
import json, sys, bisect
a = sorted(json.load(open(sys.argv[1])), key=lambda x: (x[0], x[1]))
ink = json.load(open(sys.argv[2])); P, I = ink['pts'], ink['ink']
iv = []
for t, x in zip(P, I):
    if x < 0.004:
        if iv and t - iv[-1][1] < 0.1: iv[-1][1] = t
        else: iv.append([t, t])
def inv(r):  # instant visé correspondant au temps réel r (interpolation linéaire, ancres croissantes en réel)
    for i in range(1, len(a)):
        if a[i-1][1] <= r <= a[i][1]:
            r0, r1 = a[i-1][1], a[i][1]
            return a[i-1][0] if r1 == r0 else a[i-1][0] + (a[i][0] - a[i-1][0]) * (r - r0) / (r1 - r0)
    return None
dt = 1 / 30
for b0, b1 in iv:
    ta, tb = inv(b0 - dt * 1.5), inv(b1 + dt * 2)
    if ta is None or tb is None or tb - ta < 0.01: continue
    x, y = a[0][2], a[0][3]
    a = [q for q in a if not (b0 - dt * 2 <= q[1] <= b1 + dt * 2)]
    a += [[round(ta, 3), b0 - dt * 2, x, y], [round(tb - 0.025, 3), b0 - dt * 2, x, y], [round(tb, 3), b1 + dt * 2, x, y]]
    a.sort(key=lambda q: (q[0], q[1]))
    print(f'trou réel {b0:.2f}-{b1:.2f} -> figé de {ta:.2f} à {tb:.2f}')
bad = [(a[i-1], a[i]) for i in range(1, len(a)) if a[i][1] < a[i-1][1] - 1e-6]
print('ancres non croissantes en réel :', len(bad))
json.dump(a, open(sys.argv[3], 'w'))
