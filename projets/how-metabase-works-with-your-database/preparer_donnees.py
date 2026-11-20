#!/usr/bin/env python3
"""Données propres à « How Metabase works with your database » (062).

L'original n'utilise que la base d'exemple et le contenu d'exemple (collection « Examples » : modèle « Orders + People »,
tableau de bord d'exemple). Rien à créer : on note les identifiants utiles et on remet à zéro entre deux prises.
  python3 preparer_donnees.py            # relève les identifiants -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par une prise précédente
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


ids_path = os.path.join(HERE, 'ids.json')
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] not in ids['cartes_initiales'] and not c.get('archived'):
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

ids = {'cartes_initiales': [c['id'] for c in api('GET', '/card')]}
for d in api('GET', '/database')['data']:
    if d['name'] == 'Sample Database': ids['base'] = d['id']
for x in api('GET', '/search?q=Orders%20%2B%20People')['data']:
    if x['model'] == 'dataset' and x['name'] == 'Orders + People': ids['orders_people'] = x['id']
for x in api('GET', '/search?models=dashboard')['data']:
    ids.setdefault('dashboards', []).append([x['id'], x['name']])
json.dump(ids, open(ids_path, 'w'), indent=1, ensure_ascii=False)
print(json.dumps(ids, ensure_ascii=False))
