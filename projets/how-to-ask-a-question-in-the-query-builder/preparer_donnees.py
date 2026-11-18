#!/usr/bin/env python3
"""Données propres à « How to ask a question in the query builder » : l'original part d'un Metabase sans objet
préparé (accueil, puis questions construites à l'écran). On mémorise les questions et tableaux de bord présents
(contenu d'exemple de Metabase) pour que --reset supprime tout ce qu'une prise a créé.
  python3 preparer_donnees.py            # une fois, sur un Metabase neuf configuré -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    n = 0
    for c in api('GET', '/card'):
        if c['id'] not in ids['cards']:
            api('DELETE', f"/card/{c['id']}"); n += 1
    for d in api('GET', '/dashboard'):
        if d['id'] not in ids['dashboards']:
            api('DELETE', f"/dashboard/{d['id']}"); n += 1
    print(f'reset ok ({n} objets supprimés)'); sys.exit()

ids = {"cards": [c['id'] for c in api('GET', '/card')], "dashboards": [d['id'] for d in api('GET', '/dashboard')]}
json.dump(ids, open(ids_path, 'w'))
print('ok', len(ids['cards']), 'questions,', len(ids['dashboards']), 'tableaux de bord mémorisés')
