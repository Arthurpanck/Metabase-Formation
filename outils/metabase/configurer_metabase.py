#!/usr/bin/env python3
"""Configuration initiale d'un Metabase neuf :
- compte admin + langue (ex. fr) via /api/setup
- analyse complète de la base d'exemple (sinon « Distribution » plante : empreintes min/max manquantes)
- partage public activé, site-url factice (pour un joli lien public à l'écran)
- serveur SMTP factice local (aiosmtpd) pour que les abonnements e-mail s'affichent
Usage : python3 configurer_metabase.py --langue fr --email demo@example.com --mdp 'Demo-Pass-2026!'
Écrit la session admin dans ./session.txt
"""
import argparse, json, subprocess, sys, time, urllib.request, urllib.error

ap = argparse.ArgumentParser()
ap.add_argument('--base', default='http://localhost:3000')
ap.add_argument('--langue', default='fr')
ap.add_argument('--email', default='demo@example.com')
ap.add_argument('--mdp', default='Demo-Pass-2026!')
ap.add_argument('--site-url', default='https://metabase-est-genial.metabaseapp.com')
ap.add_argument('--sans-smtp', action='store_true')
a = ap.parse_args()

def req(m, p, b=None, sid=None):
    h = {'Content-Type': 'application/json'}
    if sid: h['X-Metabase-Session'] = sid
    r = urllib.request.Request(a.base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None, headers=h)
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t

props = req('GET', '/session/properties')
tok = props.get('setup-token')
if tok:
    req('POST', '/setup', {"token": tok, "user": {"first_name": "Metabot", "last_name": "Demo", "email": a.email, "password": a.mdp, "site_name": "Demo"},
                           "prefs": {"site_name": "Demo", "site_locale": a.langue, "allow_tracking": False}})
    print('setup ok')
sid = req('POST', '/session', {"username": a.email, "password": a.mdp})['id']
open('session.txt', 'w').write(sid)
req('PUT', '/setting/site-locale', {"value": a.langue}, sid)
req('PUT', '/setting/enable-public-sharing', {"value": True}, sid)
req('PUT', '/setting/site-url', {"value": a.site_url}, sid)
# analyse (empreintes) de la base d'exemple
req('POST', '/database/1/sync_schema', None, sid)
for i in range(60):
    try:
        r = req('POST', '/dataset', {"database": 1, "type": "query", "query": {"source-table": 2, "aggregation": [["count"]], "breakout": [["field", 5, {"binning": {"strategy": "default"}}]]}}, sid)
    except urllib.error.HTTPError:
        r = {}  # 400 tant que l'analyse (empreintes) n'est pas finie
    if r.get('status') == 'completed': print('analyse ok'); break
    time.sleep(5)
if not a.sans_smtp:
    subprocess.Popen([sys.executable, '-m', 'aiosmtpd', '-n', '-l', '0.0.0.0:1025'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(2)
    req('PUT', '/email', {"email-smtp-host": "localhost", "email-smtp-port": 1025, "email-smtp-security": "none",
                          "email-smtp-username": None, "email-smtp-password": None, "email-from-address": a.email}, sid)
    print('smtp factice ok (pip install aiosmtpd si erreur)')
print('session admin ->', 'session.txt')
