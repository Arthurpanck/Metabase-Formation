#!/usr/bin/env python3
"""Données de « Les métriques dans Metabase » (création originale, pas de vidéo d'origine).

État de départ voulu :
  - nombres au format français (espace des milliers, virgule décimale) ;
  - contenu d'exemple traduit : collection « Examples » -> « Exemples », métrique « Number of Orders » -> « Nombre de
    commandes » (une métrique existe déjà dans la liste « Métriques ») ; la métrique d'exemple « Revenue » est mise à la
    corbeille (sinon elle ferait doublon avec « Chiffre d'affaires », que la vidéo crée) ;
  - aucune métrique ni question « Chiffre d'affaires » : la vidéo la crée.

  python3 preparer_donnees.py            # une fois -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime ce que la prise précédente a créé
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


ids_path = os.path.join(HERE, 'ids.json')
CREES = ("Chiffre d'affaires",)          # noms créés pendant la prise (métrique et question dérivée)


def nettoyer():
    """supprime (définitivement) les métriques / questions créées par une prise précédente"""
    n = 0
    for c in api('GET', '/card?f=all'):
        if c['name'].startswith(CREES) or c['name'].startswith('Orders'):
            api('DELETE', f"/card/{c['id']}"); n += 1
    try: arch = api('GET', '/card?f=archived')
    except Exception: arch = []
    for c in arch:
        if c['name'].startswith(CREES) or c['name'].startswith('Orders'):
            api('DELETE', f"/card/{c['id']}"); n += 1
    # un DELETE définitif ne retire pas l'entrée de l'index de recherche (0.65) : la page « Métriques » (qui lit cet index)
    # montrait encore la métrique de la prise précédente -> réindexation, puis vérification
    import time
    api('POST', '/search/re-init')
    for _ in range(30):
        if not any(x['name'].startswith(CREES) for x in api('GET', '/search?models=metric')['data']): break
        time.sleep(1)
    else:
        raise SystemExit('index de recherche : une métrique « Chiffre d\'affaires » subsiste')
    return n


if '--reset' in sys.argv:
    print('reset ok :', nettoyer(), 'élément(s) supprimé(s)'); sys.exit()

api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
ex = [c for c in api('GET', '/collection') if c.get('name') in ('Examples', 'Exemples')]
if ex:
    api('PUT', f"/collection/{ex[0]['id']}", {"name": "Exemples"})
for c in api('GET', '/card?f=all'):
    if c['type'] != 'metric': continue
    if c['name'] in ('Number of Orders', 'Nombre de commandes'):
        api('PUT', f"/card/{c['id']}", {"name": "Nombre de commandes",
                                         "description": "Métrique de référence : nombre de commandes passées"})
        nb = c['id']
    elif c['name'] == 'Revenue':
        api('PUT', f"/card/{c['id']}", {"archived": True})
print('supprimés :', nettoyer())
json.dump({"nombre_de_commandes": nb}, open(ids_path, 'w'))
print('ok', open(ids_path).read())
