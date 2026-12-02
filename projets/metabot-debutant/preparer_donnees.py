#!/usr/bin/env python3
"""Mise en place de « Metabot, votre assistant pour prendre en main Metabase » (création originale, Débutant).

  python3 preparer_donnees.py            # noms français des tables utiles, formats, Metabot relié à Haiku 5.5
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les comptes des prises précédentes
                                         # (leurs conversations Metabot et questions partent avec eux)

La clé Anthropic n'est JAMAIS écrite dans le dépôt ni dans un fichier : elle est passée une fois à
PUT /api/setting/llm-anthropic-api-key (variable de shell ANTHROPIC_KEY, jamais affichée) et reste dans la base de Metabase.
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

# formats français (séparateurs), collection d'exemples en français
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
# collection d'exemples (questions et métriques en anglais) à la corbeille : Metabot cherche d'abord dans le contenu existant
# et proposait la métrique « Revenue » (filtrée sur le trimestre en cours) au lieu de construire la question
for c in api('GET', '/collection'):
    if c.get('name') in ('Examples', 'Exemples') and not c.get('archived'):
        api('PUT', f"/collection/{c['id']}", {"archived": True}); print('collection', c['name'], 'à la corbeille')

# noms français des tables et colonnes utilisées (même liste que la vidéo « Mode Recherche »)
TABLES = {
    'ORDERS': ("Commandes", {'CREATED_AT': "Date de commande", 'PRODUCT_ID': "Produit", 'USER_ID': "Client",
                             'SUBTOTAL': "Sous-total", 'TOTAL': "Total", 'TAX': "Taxe", 'DISCOUNT': "Remise",
                             'QUANTITY': "Quantité", 'ID': "Identifiant"}),
    'PRODUCTS': ("Produits", {'CATEGORY': "Catégorie", 'VENDOR': "Fournisseur", 'TITLE': "Nom du produit",
                              'PRICE': "Prix", 'RATING': "Note", 'CREATED_AT': "Date de création", 'EAN': "EAN",
                              'ID': "Identifiant"}),
    'PEOPLE': ("Clients", {'SOURCE': "Source", 'STATE': "État", 'CITY': "Ville", 'NAME': "Nom", 'EMAIL': "E-mail",
                           'CREATED_AT': "Date d'inscription", 'BIRTH_DATE': "Date de naissance", 'ZIP': "Code postal",
                           'ADDRESS': "Adresse", 'LATITUDE': "Latitude", 'LONGITUDE': "Longitude",
                           'PASSWORD': "Mot de passe", 'ID': "Identifiant"}),
    # tables restantes en français (QA : « Un aperçu de Invoices » sur l'accueil, noms anglais dans les réponses)
    'ACCOUNTS': ("Comptes", {}), 'ANALYTIC_EVENTS': ("Événements analytiques", {}), 'FEEDBACK': ("Retours", {}),
    'INVOICES': ("Factures", {}),
    'REVIEWS': ("Avis", {'BODY': "Texte", 'RATING': "Note", 'REVIEWER': "Auteur", 'CREATED_AT': "Date de l'avis",
                         'PRODUCT_ID': "Produit", 'ID': "Identifiant"}),
}
T = {}
for t in api('GET', '/table'):
    if t['db_id'] == 1 and t['name'] in TABLES:
        nom, champs = TABLES[t['name']]
        T[t['name']] = t['id']
        if t['display_name'] != nom:
            api('PUT', f"/table/{t['id']}", {"display_name": nom})
        for f in api('GET', f"/table/{t['id']}/query_metadata")['fields']:
            if f['name'] in champs and f['display_name'] != champs[f['name']]:
                api('PUT', f"/field/{f['id']}", {"display_name": champs[f['name']]})
F = {f['name']: f['id'] for f in api('GET', f"/table/{T['ORDERS']}/query_metadata")['fields']}
for k in ('TOTAL', 'SUBTOTAL', 'DISCOUNT', 'TAX'):
    api('PUT', f"/field/{F[k]}", {"semantic_type": "type/Currency", "settings": {"currency": "USD"}})
print('tables :', T)

try: api('POST', '/search/force-reindex')
except Exception as e: print('réindexation :', e)

cle = os.environ.get('ANTHROPIC_KEY')
if cle:
    api('PUT', '/setting/llm-anthropic-api-key', {"value": cle})
    print('clé Anthropic transmise (non affichée)')
for k in ('llm-metabot-provider', 'llm-mini-model'):
    api('PUT', f'/setting/{k}', {"value": MODELE})
print('Metabot :', reglage('llm-metabot-provider'), '| configuré :', reglage('llm-metabot-configured?'))
