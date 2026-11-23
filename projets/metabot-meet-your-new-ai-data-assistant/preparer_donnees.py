#!/usr/bin/env python3
"""Mise en place de la vidéo 081 « Metabot - Meet your new AI data assistant ».
L'original part de l'accueil, sans objet préexistant : rien à créer, il faut seulement que Metabot soit relié à un modèle.

  ANTHROPIC_KEY=… python3 preparer_donnees.py            # connecte le fournisseur Anthropic (Haiku 5.5) à Metabot
  python3 preparer_donnees.py --reset                     # avant CHAQUE prise : supprime les comptes des prises précédentes
                                                          # (leurs conversations Metabot partent avec eux)

La clé n'est JAMAIS écrite dans le dépôt : elle est lue dans la variable d'environnement ANTHROPIC_KEY (fichier hors dépôt,
sourcé dans le shell) et n'est jamais affichée. Sans la variable, le script vérifie seulement que Metabot est configuré.
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
MODELE = 'anthropic/claude-haiku-5-5'

def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t

def reglage(cle):
    return next((s.get('value') for s in api('GET', '/setting') if s['key'] == cle), None)

if '--reset' in sys.argv:
    cfg = json.load(open(os.path.join(HERE, 'config.json')))
    prefixe = cfg.get('utilisateur', {}).get('email_prefixe', 'metabot')
    n = 0
    for u in api('GET', '/user?status=all&limit=500').get('data', []):
        if u['email'].startswith(prefixe) and u['email'].endswith('@example.com') and u['id'] != 1:
            try: api('DELETE', f"/user/{u['id']}"); n += 1
            except Exception as e: print('compte', u['email'], ':', e)
    print('reset ok,', n, 'compte(s) supprimé(s) ; Metabot configuré :', reglage('llm-metabot-configured?'))
    sys.exit()

# page de départ : un modèle (l'original part du modèle « Fintech Dataset ») -> modèle « Commandes » sur ORDERS de Sample Database
ids_path = os.path.join(HERE, 'ids.json')
ids = json.load(open(ids_path)) if os.path.exists(ids_path) else {}
if not ids.get('modele'):
    m = api('POST', '/card', {"name": "Commandes", "type": "model", "display": "table", "visualization_settings": {},
        "description": "Toutes les commandes de la boutique d'exemple.",
        "dataset_query": {"database": 1, "type": "query", "query": {"source-table": 2}}, "collection_id": None})
    ids['modele'] = m['id']; json.dump(ids, open(ids_path, 'w'))
    try: api('POST', '/search/force-reindex')
    except Exception as e: print('réindexation :', e)
print('modèle Commandes :', ids['modele'])

cle = os.environ.get('ANTHROPIC_KEY')
if cle:
    api('PUT', '/setting/llm-anthropic-api-key', {"value": cle})
    print('clé Anthropic transmise (non affichée)')
for k in ('llm-metabot-provider', 'llm-mini-model'):   # mini-modèle : titres des conversations (défaut : un autre modèle)
    api('PUT', f'/setting/{k}', {"value": MODELE})
print('Metabot :', reglage('llm-metabot-provider'), '| configuré :', reglage('llm-metabot-configured?'))
