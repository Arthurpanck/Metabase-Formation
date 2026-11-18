#!/usr/bin/env python3
"""Données propres à « How to filter data » : la démo filtre la table brute Accounts de la base d'exemple.
Rien n'est créé ; on traduit les MÉTADONNÉES affichées (noms de la base, de la table et des colonnes) et on remet
les colonnes dans l'ordre de l'original. Les valeurs (Basic, Invite, Facebook…) sont des données : non traduites.
  python3 preparer_donnees.py            # applique les noms et l'ordre (idempotent)
  python3 preparer_donnees.py --reset    # idem + supprime les questions enregistrées par une prise précédente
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

TABLE, TABLE_FR = 'ACCOUNTS', 'Comptes'
# ordre de l'original (en-têtes visibles à 0:40 et 1:40), puis le reste ; nom affiché français
COLONNES = [
    ('ID', 'ID'), ('FIRST_NAME', 'Prénom'), ('LAST_NAME', 'Nom'), ('ACTIVE_SUBSCRIPTION', 'Abonnement actif'),
    ('PLAN', 'Formule'), ('SOURCE', 'Source'), ('SEATS', 'Licences'), ('CREATED_AT', 'Créé le'),
    ('TRIAL_ENDS_AT', "Fin de l'essai"), ('CANCELED_AT', 'Résilié le'), ('TRIAL_CONVERTED', 'Essai converti'),
    ('LEGACY_PLAN', 'Ancienne formule'), ('EMAIL', 'E-mail'), ('COUNTRY', 'Pays'),
    ('LATITUDE', 'Latitude'), ('LONGITUDE', 'Longitude'),
]

# formats à la française (instance) : « 15 septembre, 2020, 16:11 », « 2 000 lignes »
api('PUT', '/setting/custom-formatting', {'value': {
    'type/Temporal': {'date_style': 'D MMMM, YYYY', 'time_style': 'HH:mm', 'date_abbreviate': False},
    'type/Number': {'number_separators': ', '}}})
db = next(d for d in api('GET', '/database')['data'] if d['is_sample'] or d['id'] == 1)
# la base d'exemple ne se renomme pas (HTTP 400) : elle reste « Sample Database »
t = next(x for x in api('GET', '/table') if x['name'] == TABLE and x['db_id'] == db['id'])
api('PUT', f"/table/{t['id']}", {'display_name': TABLE_FR, 'field_order': 'custom'})
champs = {f['name']: f for f in api('GET', f"/table/{t['id']}/query_metadata")['fields']}
for nom, fr in COLONNES:
    if champs[nom]['display_name'] != fr:
        api('PUT', f"/field/{champs[nom]['id']}", {'display_name': fr})
api('PUT', f"/table/{t['id']}/fields/order", [champs[n]['id'] for n, _ in COLONNES])
json.dump({'db': db['id'], 'table': t['id'], 'champs': {n: champs[n]['id'] for n, _ in COLONNES}},
          open(os.path.join(HERE, 'ids.json'), 'w'), indent=1)

if '--reset' in sys.argv:
    for c in api('GET', '/card'):
        if c.get('table_id') == t['id']:
            api('DELETE', f"/card/{c['id']}")
    print('reset ok')
print('ok', open(os.path.join(HERE, 'ids.json')).read().replace('\n', ' '))
