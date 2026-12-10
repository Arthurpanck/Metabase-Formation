#!/usr/bin/env python3
"""Données de « La carte arborescente dans Metabase » (création, Metabase 0.65.9.2 FR).

Aucun objet à créer : la question est construite pendant la vidéo, sur la base d'exemple (table Invoices).
- Format des nombres de l'instance en français (« 6 704 097,2 ») : réglage `custom-formatting`.
- --reset : supprime les questions qu'une prise aurait enregistrées (aucune n'est prévue) et remet le réglage.

  python3 preparer_donnees.py --reset     # avant CHAQUE prise (puis nouvel_utilisateur.py : compte neuf)
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:800]}')


api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
if '--reset' in sys.argv:
    # questions enregistrées par un compte de prise (les comptes neufs sont nommés claire.moreau<horodatage>)
    for c in api('GET', '/card'):
        if (c.get('creator') or {}).get('email', '').startswith('claire.moreau'):
            api('DELETE', f"/card/{c['id']}")
            print('supprimée :', c['name'])
print('prêt')
