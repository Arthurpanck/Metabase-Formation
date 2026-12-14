#!/usr/bin/env python3
"""Données de la refonte « Jointures dans Metabase » (Intermédiaire 05), démonstration « colonnes de plusieurs tables ».
Metabase 0.65.6.1 en français (même version que la démonstration des 4 types reprise de la vidéo livrée).

État de départ :
  - nombres au format français ;
  - base d'exemple traduite : tables Commandes / Produits ; « Product ID » de Commandes et « ID » de Produits affichés
    tous deux « ID produit » (la clé commune expliquée dans le motion design), Catégorie, Titre, Prix… ;
  - aucune question enregistrée par la vidéo (on n'enregistre rien).

  python3 preparer_donnees.py            # une fois
  python3 preparer_donnees.py --reset    # avant CHAQUE prise (remet les noms, retire ce qu'une prise aurait créé)
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../../outils/metabase/session.txt'))).read().strip()


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


def ids():
    meta = api('GET', '/database/1/metadata')
    T = {t['name']: t for t in meta['tables']}
    F = lambda t, n: next(f['id'] for f in T[t]['fields'] if f['name'] == n)
    return T, F


def remettre():
    T, F = ids()
    api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "},
        "type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"}}})
    api('PUT', f"/table/{T['ORDERS']['id']}", {"display_name": "Commandes"})
    api('PUT', f"/table/{T['PRODUCTS']['id']}", {"display_name": "Produits"})
    api('PUT', f"/table/{T['PEOPLE']['id']}", {"display_name": "Clients"})
    noms = {('ORDERS', 'ID'): 'ID commande', ('ORDERS', 'USER_ID'): 'ID client', ('ORDERS', 'PRODUCT_ID'): 'ID produit',
            ('ORDERS', 'SUBTOTAL'): 'Sous-total', ('ORDERS', 'TAX'): 'Taxe', ('ORDERS', 'TOTAL'): 'Total',
            ('ORDERS', 'DISCOUNT'): 'Remise', ('ORDERS', 'CREATED_AT'): 'Date de commande', ('ORDERS', 'QUANTITY'): 'Quantité',
            ('PRODUCTS', 'ID'): 'ID produit', ('PRODUCTS', 'EAN'): 'EAN', ('PRODUCTS', 'TITLE'): 'Titre',
            ('PRODUCTS', 'CATEGORY'): 'Catégorie', ('PRODUCTS', 'VENDOR'): 'Fournisseur', ('PRODUCTS', 'PRICE'): 'Prix',
            ('PRODUCTS', 'RATING'): 'Note', ('PRODUCTS', 'CREATED_AT'): 'Date de création'}
    for (t, n), nom in noms.items():
        # description anglaise de la base d'exemple retirée : sinon infobulle en anglais au survol des en-têtes
        api('PUT', f'/field/{F(t, n)}', {"display_name": nom, "description": None})
    # « ID produit » de Commandes affiché par défaut avec le titre du produit (remappage de la base d'exemple) : on montre
    # la vraie clé, un numéro, comme dans le motion design
    try: api('DELETE', f"/field/{F('ORDERS', 'PRODUCT_ID')}/dimension")
    except Exception: pass
    # pas de clé étrangère déclarée : la condition de jointure est choisie à la main (la clé commune, montrée), et les
    # colonnes jointes s'appellent « Produits → Catégorie » (avec la clé étrangère : « Produits - ID produit → Catégorie »)
    api('PUT', f"/field/{F('ORDERS', 'PRODUCT_ID')}", {"semantic_type": None, "fk_target_field_id": None})
    # colonnes secondaires hors des tableaux (le résultat de la jointure tient en largeur ; elles restent dans la base)
    for t, n in [('ORDERS', 'USER_ID'), ('ORDERS', 'TAX'), ('ORDERS', 'DISCOUNT'), ('ORDERS', 'SUBTOTAL'),
                 ('PRODUCTS', 'EAN'), ('PRODUCTS', 'RATING'), ('PRODUCTS', 'CREATED_AT'), ('PRODUCTS', 'VENDOR')]:
        api('PUT', f'/field/{F(t, n)}', {"visibility_type": "details-only"})
    json.dump({'commandes': T['ORDERS']['id'], 'produits': T['PRODUCTS']['id'],
               'champs': {f"{t}.{n}": F(t, n) for (t, n) in noms}}, open(os.path.join(HERE, 'ids.json'), 'w'), indent=1)


def nettoyer():
    n = 0
    for c in api('GET', '/card?f=all'):
        if c['name'].startswith(('Chiffre d', 'Commandes')):
            api('DELETE', f"/card/{c['id']}"); n += 1
    return n


if __name__ == '__main__':
    remettre()
    if '--reset' in sys.argv: print('supprimé', nettoyer())
    print('ok')
