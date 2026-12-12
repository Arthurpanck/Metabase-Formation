import json, urllib.request, sys, os
B = os.environ.get('MB','http://localhost:3000')
SID = open('/home/user/Metabase-Formation/outils/metabase/session.txt').read().strip()
def req(m, p, d=None, sid=None):
    r = urllib.request.Request(B + '/api' + p, method=m, data=json.dumps(d).encode() if d is not None else None,
        headers={'Content-Type': 'application/json', 'X-Metabase-Session': sid or SID})
    try:
        with urllib.request.urlopen(r) as f:
            t = f.read(); return json.loads(t) if t else None
    except urllib.error.HTTPError as e:
        return {'_err': e.code, '_body': e.read().decode()[:600]}
