#!/usr/bin/env python3
"""Données de « New in Metabase 59: AI SQL Generation in OSS » (079) → « Générer du SQL avec l'IA ».

L'original part d'une instance open source neuve (accueil, Sample Database, collection « Examples » visible dans le panneau
de référence des données) : rien à créer. Il faut seulement :
  - les nombres et les dates au format français ;
  - un modèle d'IA connecté AVANT la prise. La clé Anthropic n'est JAMAIS dans ce dépôt : elle est posée à la main
    (PUT /api/setting/llm-anthropic-api-key, variable de shell) avant l'instantané ; ce script vérifie seulement qu'un
    fournisseur est connecté et remet le modèle par défaut (claude-haiku-5-5) avant chaque prise.

  python3 preparer_donnees.py            # réglages (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime questions et comptes des prises, remet le modèle
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). MB_BASE / MB_IDS pour une instance de travail.
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))
MODELE = 'anthropic/claude-haiku-5-5'


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


def modele():
    api('PUT', '/setting/llm-metabot-provider', {"value": MODELE})
    api('PUT', '/setting/llm-mini-model', {"value": MODELE})   # tâches de fond (sinon claude-sonnet-4-6 par défaut)
    props = api('GET', '/session/properties')
    if not props.get('llm-metabot-configured?'):
        raise SystemExit('Aucun fournisseur d\'IA connecté : poser la clé Anthropic (variable de shell) avant la prise.')
    print('modèle', props.get('llm-metabot-provider'))


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] not in ids['cartes_gardees']:
            api('DELETE', f"/card/{c['id']}")
    for u in api('GET', '/user?status=all')['data']:
        if u['email'].endswith('@example.com') and u['email'].split('@')[0].rstrip('0123456789') in ('metabot', 'mathieu'):
            api('DELETE', f"/user/{u['id']}")
    modele()
    print('reset ok'); sys.exit()

api('PUT', '/setting/custom-formatting', {"value": {
    "type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"},
    "type/Number": {"number_separators": ", "}}})
modele()
ids = {'cartes_gardees': [c['id'] for c in api('GET', '/card')]}
json.dump(ids, open(ids_path, 'w'), indent=1)
print('ok', json.dumps(ids))
