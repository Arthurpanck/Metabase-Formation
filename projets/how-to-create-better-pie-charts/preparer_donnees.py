#!/usr/bin/env python3
"""Données propres à CETTE vidéo (011, camemberts) : la table « Taco Shop Orders » de l'original.

L'original travaille sur une table importée « Taco Shop Orders » (colonnes Menu Items, Orders), pas sur la base d'exemple.
On la recrée dans une base PostgreSQL locale (conteneur `tacopg`, port 5433), ajoutée à Metabase sous le nom « Taco Shop »,
puis on traduit les noms affichés (table et colonnes) ; les valeurs (noms des plats) restent celles de l'original.

  python3 preparer_donnees.py            # conteneur Postgres + table + base Metabase -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par la prise précédente
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, subprocess, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG = 'tacopg'
PORT = 5433

def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t

# Plats et commandes : valeurs de l'original (légende et infobulle de l'original, total 20 600)
LIGNES = DONNEES_A_COMPLETER = None

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c.get('database_id') == ids['db']:
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()
