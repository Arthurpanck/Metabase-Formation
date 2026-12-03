"""Passages retouchés par A5 / A6 (figer_ralentir.py), ramenés à l'horloge de la vidéo finale.
Pour chaque spec de lisibilité, la correspondance des instants (classe Carte de figer_ralentir.py) donne la place de
chaque trajet recomposé, ralenti, gel et voix déplacée dans la sortie ; les passes enchaînées (05, 07, 14) sont
composées. Les coupes faites après la passe (fin, « Merci ») ne touchent que la fin. Sortie JSON {NN: [[type, début, fin], …]}."""
import json, sys, os
sys.path.insert(0, '/home/user/Metabase-Formation/outils/montage')
from figer_ralentir import Carte
A = '/home/user/Metabase-Formation/videos_fr_entreprise/audits'
SP = {'01': ['3-avance/specs/01.json'], '02': ['3-avance/specs/02.json'], '03': ['3-avance/specs/03.json'],
      '04': ['3-avance/specs/04.json'], '05': ['3-avance/specs/05.json', '3-avance/specs/05_passe2.json'],
      '06': ['3-avance/specs/06.json'], '07': ['3-avance/specs/07.json', '3-avance/specs/07_passe2.json'],
      '08': ['3-avance/specs/08.json'], '09': ['A6/specs/09_lisibilite.json'], '10': ['A6/specs/10_lisibilite.json'],
      '11': ['A6/specs/11_lisibilite.json'], '12': ['A6/specs/12_lisibilite.json'], '13': ['A6/specs/13_lisibilite.json'],
      '14': ['A6/specs/14_lisibilite_1.json', 'A6/specs/14_lisibilite_2.json'], '15': ['A6/specs/15_lisibilite.json'],
      '16': ['A6/specs/16_lisibilite.json'], '17': ['2-intermediaire/01/lisibilite.json']}
def main():
  out = {}
  for n, specs in SP.items():
      cartes = []; ev = []
      for k, s in enumerate(specs):
          d = json.load(open(os.path.join(A, s)))
          c = Carte(d.get('gels', []), d.get('ralentis', []), 10000, d.get('trajets', []))
          loc = []
          for t in d.get('trajets', []): loc.append(('trajet', c.M(t['t0']), c.M(t['t0']) + t['duree']))
          for r in d.get('ralentis', []): loc.append(('ralenti', c.M(r['debut']), c.M(r['fin'])))
          for g in d.get('gels', []): loc.append(('gel', c.M(g['t']), c.M(g['t']) + g['duree']))
          for v in d.get('deplacer_voix', []): loc.append(('voix', c.M(v['vers']), c.M(v['vers']) + v['fin'] - v['debut']))
          for r in d.get('repliques', []): loc.append(('replique', c.M(r['t']) + r.get('decalage', 0), c.M(r['t']) + r.get('decalage', 0) + 4))
          # les passages des passes précédentes passent par la correspondance de cette passe
          ev = [(a, c.M(b), c.M(e)) for (a, b, e) in ev] + loc
          cartes.append(c)
      out[n] = sorted([[a, round(b, 2), round(e, 2)] for (a, b, e) in ev], key=lambda x: x[1])
      print(n, len(out[n]), 'trajets', sum(1 for x in out[n] if x[0] == 'trajet'))
  json.dump(out, open(sys.argv[1], 'w'), indent=0)

if __name__ == '__main__':
    main()
