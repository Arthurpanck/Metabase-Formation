#!/usr/bin/env python3
"""Données de « Metabase en 3 minutes » (vidéo d'ouverture de la playlist Débutant, Metabase 0.65 en français).

Tout ce qu'on voit est créé pendant la prise (questions, tableau de bord, filtre, lien public) sur la base d'exemple.
État de départ recréé à chaque appel (`--reset` compris) :
  - nombres au format français (espace des milliers, virgule décimale) ;
  - collection « Examples » renommée « Exemples » ;
  - collection VIDE « Boutique Acme » (le fil rouge : la boutique en ligne de la base d'exemple) ; tout ce qu'une prise
    précédente y a mis (questions, tableaux de bord) part à la corbeille puis est supprimé ;
  - site-url neutre (lien public affiché à l'écran), partage public actif, abonnements archivés.

  python3 preparer_donnees.py --reset    # avant CHAQUE prise (puis outils/metabase/nouvel_utilisateur.py)
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
COLL = 'Boutique Acme'


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


def main():
    api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
    api('PUT', '/setting/site-url', {"value": "https://metabase.boutique-acme.fr"})
    api('PUT', '/setting/enable-public-sharing', {"value": True})
    for c in api('GET', '/collection'):
        if c.get('name') == 'Examples':
            api('PUT', f"/collection/{c['id']}", {"name": "Exemples"})
    # nettoyage : collections « Boutique Acme » précédentes et leur contenu
    n = 0
    for c in api('GET', '/collection?archived=false') + api('GET', '/collection?archived=true'):
        if c.get('name') == COLL and isinstance(c.get('id'), int):
            for it in api('GET', f"/collection/{c['id']}/items?archived=true")['data'] + api('GET', f"/collection/{c['id']}/items")['data']:
                if it['model'] in ('card', 'dataset', 'metric'):
                    try: api('DELETE', f"/card/{it['id']}"); n += 1
                    except Exception: pass
                elif it['model'] == 'dashboard':
                    for dc in api('GET', f"/dashboard/{it['id']}").get('dashcards', []):
                        if dc.get('card_id'):
                            try: api('DELETE', f"/card/{dc['card_id']}"); n += 1
                            except Exception: pass
                    try: api('DELETE', f"/dashboard/{it['id']}"); n += 1
                    except Exception: pass
            try:
                api('PUT', f"/collection/{c['id']}", {"archived": True})
                api('DELETE', f"/collection/{c['id']}")
            except Exception:
                api('PUT', f"/collection/{c['id']}", {"name": f"ancienne {c['id']}", "archived": True})
    for s in api('GET', '/pulse'):
        api('PUT', f"/pulse/{s['id']}", {"archived": True})
    c = api('POST', '/collection', {"name": COLL, "parent_id": None, "color": "#509EE3"})
    json.dump({"collection": c['id']}, open(os.path.join(HERE, 'ids.json'), 'w'))
    print(f'reset ok : {n} objets supprimés, collection « {COLL} » = {c["id"]}')


if __name__ == '__main__':
    main()
