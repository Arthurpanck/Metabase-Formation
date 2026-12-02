#!/usr/bin/env python3
"""Crée un utilisateur NEUF (administrateur par défaut ; ordinaire avec "admin": false) pour chaque prise d'enregistrement.
Pourquoi : Metabase adapte l'interface à l'historique (page d'accueil, « éléments récents »,
emplacement proposé à l'enregistrement…). Un compte neuf = une interface identique à chaque prise.
Usage : python3 nouvel_utilisateur.py <dossier_projet>   (écrit <projet>/fresh_user.txt)
"""
import json, sys, time, urllib.request, os
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', 'session.txt')).read().strip()
projet = sys.argv[1]
cfg = json.load(open(os.path.join(projet, 'config.json')))
def req(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
nom = cfg.get('utilisateur', {})   # optionnel : {"prenom": "Alex", "nom": "Y.", "email_prefixe": "admin.demo"}
# adresse affichée dans le menu du compte : préfixe neutre possible (QA share-a-public-link : « metabot… » prêtait à confusion)
email = f"{nom.get('email_prefixe', 'metabot')}{int(time.time())}@example.com"
u = req('POST', '/user', {"first_name": nom.get('prenom', 'Metabot'), "last_name": nom.get('nom', 'Demo'), "email": email, "password": cfg['password']})
# optionnel : "admin": false (compte NON administrateur : barre latérale, menus et pages d'un utilisateur ordinaire) et
# "groupes": ["Nom du groupe", …] (groupes existants, créés par preparer_donnees.py) dans config.json > utilisateur
if nom.get('admin', True):
    req('PUT', f"/user/{u['id']}", {"is_superuser": True})
for g in nom.get('groupes', []):
    gid = next(x['id'] for x in req('GET', '/permissions/group') if x['name'] == g)
    req('POST', '/permissions/membership', {"group_id": gid, "user_id": u['id']})
req('PUT', f"/user/{u['id']}", {"locale": cfg.get('locale', 'fr-FR')[:2]})
# fenêtre « Vous pouvez tester des questions enregistrées… » montrée à un compte neuf : marquée vue (sinon elle couvre l'écran)
# idem pour « Vous pouvez filtrer et résumer n'importe quel modèle… » (fenêtre « datasetnewb » de la page d'un modèle, vidéo 056)
for modal in ('qbnewb', 'datasetnewb'):
    try: req('PUT', f"/user/{u['id']}/modal/{modal}")
    except Exception as e: print('modal', modal, ':', e)
# optionnel : "theme": "dark" | "light" dans config.json -> préférence « color-scheme » (propre à chaque utilisateur,
# donc posée avec une session du compte neuf). Défaut Metabase : "auto" (suit le navigateur, donc clair sous Xvfb).
if cfg.get('theme'):
    r = urllib.request.Request(base + '/api/session', method='POST', headers={'Content-Type': 'application/json'},
                               data=json.dumps({"username": email, "password": cfg['password']}).encode())
    with urllib.request.urlopen(r) as x: usid = json.loads(x.read())['id']
    r = urllib.request.Request(base + '/api/setting/color-scheme', method='PUT', data=json.dumps({"value": cfg['theme']}).encode(),
                               headers={'X-Metabase-Session': usid, 'Content-Type': 'application/json'})
    urllib.request.urlopen(r).read()
    print('thème', cfg['theme'])
open(os.path.join(projet, 'fresh_user.txt'), 'w').write(email)
print(email)
