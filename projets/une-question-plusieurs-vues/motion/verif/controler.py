#!/usr/bin/env python3
"""Relit l'API après verif.js : nombre de questions, question d'origine, cartes des tableaux de bord A et B.
Puis modifie la QUESTION (filtre Catégorie = Gizmo) et relance la requête de la carte « Visualiser autrement » de A :
si ses données changent, la carte suit bien la question (source unique). Remet la question comme avant à la fin."""
import json, os, sys, urllib.request
H = os.path.dirname(os.path.abspath(__file__))
sid = open(os.path.join(H, '../../../../outils/metabase/session.txt')).read().strip()
ids = json.load(open(os.path.join(H, 'ids.json')))
def api(m, p, b=None):
    r = urllib.request.Request('http://localhost:3000/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
avant = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else None
res = {}
cards = api('GET', '/card'); res['nb_questions'] = len(cards)
c = api('GET', f"/card/{ids['card']}")
res['question'] = {k: c[k] for k in ('display', 'visualization_settings')}
if avant:
    res['nb_questions_avant'] = avant['cards']
    res['question_inchangee'] = all(avant['card'][k] == c[k] for k in ('display', 'dataset_query', 'visualization_settings'))
for k in 'AB':
    d = api('GET', f'/dashboard/{ids[k]}')
    res[k] = [{'dashcard': dc['id'], 'card_id': dc['card_id'], 'display_carte': dc['card']['display'],
               'visualization': (dc['visualization_settings'] or {}).get('visualization')} for dc in d['dashcards']]
dA = res['A'][0]
def lignes():
    r = api('POST', f"/dashboard/{ids['A']}/dashcard/{dA['dashcard']}/card/{ids['card']}/query", {"parameters": []})
    rows = r['data']['rows']; cats = sorted({x[1] for x in rows}); return len(rows), cats
res['carte_A_avant_modif_question'] = lignes()
q = c['dataset_query']; st = q['stages'][0]
leg = lambda f: ['field', f[2], {k: v for k, v in f[1].items() if k in ('temporal-unit', 'source-field')} or None]
q2 = {'database': q['database'], 'type': 'query', 'query': {'source-table': st['source-table'], 'aggregation': [['count']],
      'breakout': [leg(f) for f in st['breakout']], 'filter': ['=', leg(st['breakout'][1]), 'Gizmo']}}
api('PUT', f"/card/{ids['card']}", {'dataset_query': q2})
res['carte_A_apres_filtre_sur_la_question'] = lignes()
api('PUT', f"/card/{ids['card']}", {'dataset_query': q})
res['carte_A_question_remise'] = lignes()
print(json.dumps(res, ensure_ascii=False, indent=1))
