import json, sys
sys.path.insert(0, '/home/user/Metabase-Formation/outils/montage')
import figer_ralentir as fr
spec, s0, s1, dur = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
sp = json.load(open(spec)); c = fr.Carte(sp['gels'], sp['ralentis'], dur, sp.get('trajets', []))
T0, T1 = json.load(open(s0))['trajets'], json.load(open(s1))['trajets']
def pick(T, a, b):
    L = [t for t in T if t['fin'] > a - 0.05 and t['debut'] < b + 0.05 and t['corde'] >= 100]
    return max(L, key=lambda t: t['corde']) if L else None
def f(t): return f"{t['corde']:.0f} px en {t['duree']:.1f} s ({t['corde']/max(t['duree'],0.1):.0f} px/s, pointe {t['pointe']:.0f})" if t else "—"
ev = [('ralenti', r['debut'], r['fin'], f"×{r['facteur']}") for r in sp['ralentis']] + \
     [('trajet', t['t0'], t['t1'], f"recomposé {t['duree']} s") for t in sp.get('trajets', [])]
for k, a, b, d in sorted(ev, key=lambda e: e[1]):
    print(f"| {a:.2f}-{b:.2f} | {c.M(a):.2f} | {k} {d} | {f(pick(T0, a, b))} | {f(pick(T1, c.M(a), c.M(b) + (b - a) * 2))} |")
print('gels :', ', '.join(f"{g['t']:.2f} (+{g['duree']})" for g in sp['gels']))
