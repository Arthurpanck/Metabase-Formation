#!/usr/bin/env python3
"""Données de la création originale « Créer une alerte sur une question » (create-an-alert).

État de départ de chaque prise :
  - une question enregistrée « Commandes par semaine » (Orders, nombre de lignes par semaine de Created At, 12 dernières
    semaines), en courbe, avec une ligne d'objectif « Objectif » à 100 et des titres d'axes en français ;
  - aucune alerte (celles des prises précédentes sont supprimées) ;
  - une collègue « Léa Martin » (lea.martin@exemple.fr), destinataire ajoutée pendant la démo ;
  - SMTP : smtp_capture.py doit tourner (port 1025) pour garder les e-mails ; site-url = l'instance (liens de l'e-mail) ;
  - formats français (nombres, dates) pour l'e-mail rendu par le serveur.

  python3 preparer_donnees.py            # création (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise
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


NOM = "Commandes par semaine"
OBJECTIF = 100
COLLEGUE = {"first_name": "Léa", "last_name": "Martin", "email": "lea.martin@exemple.fr", "password": "Lea-Martin-2026!"}
FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "},
                       "type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"}}}


def ids_table():
    t = {x['name']: x['id'] for x in api('GET', '/table')}
    champs = {f['name']: f['id'] for f in api('GET', f"/table/{t['ORDERS']}/query_metadata")['fields']}
    return t['ORDERS'], champs['CREATED_AT']


def question():
    orders, created = ids_table()
    carte = {
        "name": NOM, "display": "line", "collection_id": None, "type": "question",
        "description": "Nombre de commandes par semaine sur les 12 dernières semaines",
        "dataset_query": {"database": 1, "type": "query", "query": {
            "source-table": orders, "aggregation": [["count"]],
            "breakout": [["field", created, {"temporal-unit": "week"}]],
            "filter": ["time-interval", ["field", created, None], -12, "week"]}},
        "visualization_settings": {
            "graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"],
            "graph.show_goal": True, "graph.goal_value": OBJECTIF, "graph.goal_label": "Objectif",
            "graph.x_axis.title_text": "Semaine", "graph.y_axis.title_text": "Commandes",
            "graph.show_values": True,
            "series_settings": {"count": {"title": "Commandes"}},
        },
    }
    for c in api('GET', '/card?f=all'):
        if c['name'] == NOM and not c.get('archived'):
            if '--maj' in sys.argv:   # sinon la carte n'est pas réécrite (en-tête « Modifié il y a quelques secondes »)
                api('PUT', f"/card/{c['id']}", {k: carte[k] for k in ('display', 'description', 'dataset_query', 'visualization_settings')})
            return c['id']
    return api('POST', '/card', carte)['id']


def collegue():
    for u in api('GET', '/user?include_deactivated=true')['data']:
        if u['email'] == COLLEGUE['email']:
            if not u.get('is_active'): api('PUT', f"/user/{u['id']}/reactivate")
            return u['id']
    return api('POST', '/user', COLLEGUE)['id']


def sans_anciens_comptes():
    """désactive les comptes de prise précédents (camille.durand…) : un seul « Camille Durand » dans la liste des
    destinataires (QA) ; nouvel_utilisateur.py crée le compte de la prise suivante"""
    for u in api('GET', '/user')['data']:
        if u['email'].startswith('camille.durand'):
            api('DELETE', f"/user/{u['id']}")


def sans_alertes():
    """supprime toutes les alertes (notifications de carte) des prises précédentes"""
    n = 0
    for no in api('GET', '/notification?include_inactive=true') or []:
        if no.get('payload_type') == 'notification/card':
            try:
                api('PUT', f"/notification/{no['id']}", dict(no, active=False))
            except SystemExit as e:
                print('désactivation ignorée', no['id'], e)
            n += 1
    # 0.65 : pas de DELETE public sur /api/notification ; une alerte inactive n'apparaît plus nulle part
    print('alertes retirées :', n)


def reglages():
    api('PUT', '/setting/custom-formatting', FORMAT_FR)
    # adresse neutre dans le pied de l'e-mail (« Envoyé depuis … », QA) ; aucun lien absolu n'est cliqué dans la démo
    api('PUT', '/setting/site-url', {"value": "https://metabase.exemple.fr"})
    api('PUT', '/setting/site-name', {"value": "Metabase"})
    # administrateur d'installation « Metabot Demo » -> nom neutre (« Modifié … par … » sous le titre de la question)
    for u in api('GET', '/user')['data']:
        if u['first_name'] == 'Metabot' and u['last_name'] == 'Demo':
            api('PUT', f"/user/{u['id']}", {"first_name": "Équipe", "last_name": "Data"})
    api('PUT', '/setting/report-timezone', {"value": None})   # sinon icône ⚠ (fuseau différent de la base) sur le graphique


if __name__ == '__main__':
    reglages()
    ids = {'question': question(), 'collegue': collegue()}
    sans_alertes()
    sans_anciens_comptes()
    json.dump(ids, open(ids_path, 'w'), indent=1)
    print('ok', ids)
