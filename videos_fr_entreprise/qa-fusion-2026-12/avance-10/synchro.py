"""Avance de la voix sur l'image après les deux passes de figer_ralentir.py (spec_v1 puis spec_v2).
Pour chaque morceau de voix de la vidéo d'avant (journal de la passe 1) : instant de sortie du début et de la fin de la
voix (la voix n'est jamais ralentie : début recalé, durée gardée) comparé à l'instant de sortie de l'IMAGE qui
accompagnait la fin de la phrase. avance > 0 : la phrase finit avant son image.
Usage : python3 synchro.py log_v1 spec_v1 log_v2 spec_v2 [seuil]"""
import sys, re, json

def M(spec):
    ev = []
    for g in spec.get('gels', []): ev.append(('g', g['t'], g['t'], g['duree']))
    for r in spec.get('ralentis', []): ev.append(('r', r['debut'], r['fin'], r['facteur']))
    for t in spec.get('trajets', []): ev.append(('t', t['t0'], t['t1'], t['duree']))
    ev.sort(key=lambda e: e[1])
    def f(x):
        add = 0.0
        for k, a, b, p in ev:
            if k == 'g':
                if x > a: add += p
            elif x >= b: add += (b - a) * (p - 1) if k == 'r' else p - (b - a)
            elif x > a: add += (x - a) * (p - 1) if k == 'r' else (x - a) * (p / (b - a) - 1)
        return x + add
    return f

def voix(log):
    return [tuple(map(float, m)) for m in re.findall(r'voix\s+([\d.]+)-\s*([\d.]+) -> \s*([\d.]+)-\s*([\d.]+)', open(log).read())]

l1, s1, l2, s2 = sys.argv[1:5]; seuil = float(sys.argv[5]) if len(sys.argv) > 5 else 0.8
M1, M2 = M(json.load(open(s1))), M(json.load(open(s2)))
v2 = voix(l2)
def sortie_voix(t1):   # début de voix en v1 -> début de sortie de la passe 2 (morceau qui contient t1)
    for a, b, sa, sb in v2:
        if a - 0.05 <= t1 <= b + 0.05: return sa + (t1 - a)
    return M2(t1)
for a, b, sa, sb in voix(l1):
    deb = sortie_voix(sa); fin_voix = deb + (b - a)
    fin_image = M2(M1(b)); av = fin_image - fin_voix
    if abs(av) >= seuil:
        print(f'avant {a:7.2f}-{b:7.2f}  sortie voix {deb:7.2f}-{fin_voix:7.2f}  image de fin {fin_image:7.2f}  avance {av:+.2f} s')
