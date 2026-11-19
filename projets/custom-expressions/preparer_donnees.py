#!/usr/bin/env python3
"""Données propres à CETTE vidéo (« Custom expressions | Metabase tutorial », 016).
L'original ne part d'aucun objet enregistré : tout est construit à l'écran sur la base d'exemple (Orders, Products).
  python3 preparer_donnees.py            # relève les questions / tableaux de bord déjà présents (contenu d'exemple) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime ce qu'une prise précédente aurait enregistré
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
    n = 0
    for c in api('GET', '/card'):
        if c['id'] not in ids['cartes']:
            api('DELETE', f"/card/{c['id']}"); n += 1
    for d in api('GET', '/dashboard'):
        if d['id'] not in ids['tableaux']:
            api('DELETE', f"/dashboard/{d['id']}"); n += 1
    print(f'reset ok ({n} objet(s) supprimé(s))'); sys.exit()

json.dump({"cartes": [c['id'] for c in api('GET', '/card')], "tableaux": [d['id'] for d in api('GET', '/dashboard')]},
          open(ids_path, 'w'))
print('ok', open(ids_path).read())
