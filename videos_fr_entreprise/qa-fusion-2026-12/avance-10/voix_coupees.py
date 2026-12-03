"""Liste les répliques (morceaux de voix de figer_ralentir.py) dans lesquelles tombe un gel, un ralenti ou un trajet :
la réplique garde l'instant de son premier mot, l'image qui suit est allongée -> la fin de la phrase arrive en avance
sur le geste. Usage : python3 voix_coupees.py journal_figer.log spec.json"""
import sys, re, json
log = open(sys.argv[1]).read(); spec = json.load(open(sys.argv[2]))
ch = [tuple(map(float, m)) for m in re.findall(r'voix\s+([\d.]+)-\s*([\d.]+) -> \s*([\d.]+)-\s*([\d.]+)', log)]
ev = [(g['t'], g['duree']) for g in spec.get('gels', [])] + \
     [(r['debut'], (r['fin'] - r['debut']) * (r['facteur'] - 1)) for r in spec.get('ralentis', [])] + \
     [(t['t0'], t['duree'] - (t['t1'] - t['t0'])) for t in spec.get('trajets', [])]
for a, b, sa, sb in ch:
    dedans = [(x, round(d, 2)) for x, d in ev if a + 0.05 < x < b - 0.05]
    if dedans:
        print(f'voix {a:.2f}-{b:.2f} (sortie {sa:.2f}-{sb:.2f}) : {sorted(dedans)} -> +{sum(d for _, d in dedans):.2f} s')
