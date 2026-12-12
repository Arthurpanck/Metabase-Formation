#!/usr/bin/env python3
"""Données de la refonte « Métriques Metabase » (Intermédiaire 08, création longue, Metabase 0.65.9.3).

État de départ voulu :
  - nombres au format français, dates en toutes lettres ;
  - noms de la base d'exemple traduits (tables Commandes / Produits / Clients ; colonnes Total, Sous-total, Remise,
    Date de commande, Catégorie, État…) ;
  - contenu d'exemple traduit : collection « Examples » -> « Exemples », métrique « Number of Orders » -> « Nombre de
    commandes » ; « Revenue » mise à la corbeille (doublon de « Chiffre d'affaires », que la vidéo crée) ;
  - aucune des métriques / questions créées par la vidéo.

  python3 preparer_donnees.py            # une fois -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise
"""
import json, os, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../../outils/metabase/session.txt'))).read().strip()


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


TABLES = {2: "Commandes", 3: "Produits", 1: "Clients"}
CHAMPS = {  # ORDERS
    9: "ID", 11: "Client", 14: "Produit", 10: "Sous-total", 6: "Taxe", 5: "Total", 3: "Remise",
    13: "Date de commande", 2: "Quantité",
    # PRODUCTS
    17: "Titre", 18: "Catégorie", 34: "Fournisseur", 44: "Prix", 16: "Note", 63: "Date de création", 15: "EAN",
    # PEOPLE
    51: "Adresse", 48: "Nom", 53: "Ville", 1: "État", 30: "Source", 12: "Date de naissance", 61: "Code postal",
    50: "Date d'inscription", 7: "E-mail", 52: "Latitude", 58: "Longitude", 54: "Mot de passe",
}
CREES = ("Chiffre d'affaires", "Taux de ", "Commandes", "Panier moyen", "Ventes par catégorie", "CA par catégorie")   # créés pendant la prise (ou les sondes)
FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "},
                       "type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"}}}
ids_path = os.path.join(HERE, 'ids.json')


def nettoyer():
    n = 0
    cartes = api('GET', '/card?f=all')
    try: cartes += api('GET', '/card?f=archived')
    except Exception: pass
    for c in cartes:
        if c['name'].startswith(CREES) and c['name'] != 'Nombre de commandes':
            api('DELETE', f"/card/{c['id']}"); n += 1
    for d in api('GET', '/dashboard'):
        if d['name'].startswith('Suivi des ventes'):
            api('DELETE', f"/dashboard/{d['id']}"); n += 1
    # PIÈGES v60 : un DELETE ne retire pas l'entrée de l'index de recherche, que la page « Métriques » lit
    api('POST', '/search/re-init')
    for _ in range(40):
        if not any(x['name'].startswith(CREES) and x['name'] != 'Nombre de commandes'
                   for x in api('GET', '/search?models=metric')['data']): break
        time.sleep(1)
    else:
        raise SystemExit('index de recherche : une métrique de la prise précédente subsiste')
    return n


def remettre():
    api('PUT', '/setting/custom-formatting', FORMAT_FR)
    for t, nom in TABLES.items():
        api('PUT', f'/table/{t}', {"display_name": nom})
    for f, nom in CHAMPS.items():
        api('PUT', f'/field/{f}', {"display_name": nom})
    ex = [c for c in api('GET', '/collection') if c.get('name') in ('Examples', 'Exemples')]
    if ex: api('PUT', f"/collection/{ex[0]['id']}", {"name": "Exemples"})
    nb = None
    for c in api('GET', '/card?f=all'):
        if c['type'] != 'metric': continue
        if c['name'] in ('Number of Orders', 'Nombre de commandes'):
            api('PUT', f"/card/{c['id']}", {"name": "Nombre de commandes",
                                             "description": "Métrique de référence : nombre de commandes passées"})
            nb = c['id']
        elif c['name'] == 'Revenue':
            api('PUT', f"/card/{c['id']}", {"archived": True})
    return nb


nb = remettre()
print('supprimés :', nettoyer())
if '--reset' not in sys.argv:
    json.dump({"nombre_de_commandes": nb}, open(ids_path, 'w'))
print('ok')
