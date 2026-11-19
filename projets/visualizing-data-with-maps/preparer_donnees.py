#!/usr/bin/env python3
"""Données propres à « Visualizing data with maps » (025) : aucune question ni tableau de bord préexistant dans l'original,
la démo part de la table People de la base d'exemple et ne sauvegarde rien.
  python3 preparer_donnees.py            # contrôle : table People et champs Latitude / Longitude / State géographiques
  python3 preparer_donnees.py --reset    # avant chaque prise : supprime les questions éventuellement sauvegardées
Les tuiles OpenStreetMap (cartes à points / en grille) passent par le navigateur : config.json « proxy_navigateur »
(outils/enregistrement/moteur.js) et l'hôte tile.openstreetmap.org autorisé dans l'environnement.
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

PEOPLE = 1
if '--reset' in sys.argv:
    for c in api('GET', '/card'):
        if c.get('table_id') == PEOPLE and not c.get('archived'):
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

meta = api('GET', f'/table/{PEOPLE}/query_metadata')
champs = {f['name']: (f['id'], f['semantic_type']) for f in meta['fields']}
attendu = {'LATITUDE': 'type/Latitude', 'LONGITUDE': 'type/Longitude', 'STATE': 'type/State'}
for n, st in attendu.items():
    assert champs[n][1] == st, f'{n} : {champs[n][1]} au lieu de {st}'
json.dump({'people': PEOPLE, 'champs': {n: champs[n][0] for n in champs}}, open(os.path.join(HERE, 'ids.json'), 'w'), indent=1)
print('ok', {n: champs[n][0] for n in ('LATITUDE', 'LONGITUDE', 'STATE')})
