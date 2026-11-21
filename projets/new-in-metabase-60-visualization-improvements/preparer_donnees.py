#!/usr/bin/env python3
"""Données propres à « New in Metabase 60: Visualization improvements » (077).

L'original ne filme que deux questions AD HOC de la base d'exemple (pas d'objet enregistré) :
  1. table Invoices + jointure Products (Invoices.ID = Products.ID) : réglages « Affichage » du tableau ;
  2. courbe « Somme de Price » par Created At: Trimestre et Category (Products) : « Empiler les séries »
     (ex-« Split series into panels ») et type d'affichage par série.
Elles sont ouvertes par URL (`/question#…`) dans scenes.js. Ici : seulement le format des dates (français, 24 h).

  python3 preparer_donnees.py            # réglages (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions enregistrées par erreur
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). MB_BASE / MB_IDS pour une instance de travail.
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


def verifier_champs():
    """Identifiants des champs de la base d'exemple utilisés par scenes.js (à revérifier si la version change)."""
    meta = api('GET', '/database/1/metadata')
    t = {x['name']: x for x in meta['tables']}
    f = lambda tab, col: next(c['id'] for c in t[tab]['fields'] if c['name'] == col)
    ids = {'INVOICES': t['INVOICES']['id'], 'PRODUCTS': t['PRODUCTS']['id'],
           'INVOICES.ID': f('INVOICES', 'ID'), 'PRODUCTS.ID': f('PRODUCTS', 'ID'),
           'PRODUCTS.PRICE': f('PRODUCTS', 'PRICE'), 'PRODUCTS.CREATED_AT': f('PRODUCTS', 'CREATED_AT'),
           'PRODUCTS.CATEGORY': f('PRODUCTS', 'CATEGORY')}
    return ids


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] not in ids.get('cartes_gardees', []):
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# Dates à la française (« 30 septembre 2020, 00:00 » au lieu de « septembre 30, 2020, 12:00 AM »)
api('PUT', '/setting/custom-formatting', {"value": {"type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False,
                                                                      "time_style": "HH:mm"}}})
ids = verifier_champs()
ids['cartes_gardees'] = [c['id'] for c in api('GET', '/card')]
json.dump(ids, open(ids_path, 'w'), indent=1)
print('ok', json.dumps(ids))
