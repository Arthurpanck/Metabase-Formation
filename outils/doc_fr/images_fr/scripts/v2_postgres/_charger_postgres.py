# Copie la base d’exemple (instance 3000) dans le Postgres « pg » (base echantillon) : requêtes natives -> CSV -> COPY.
import json, urllib.request, urllib.parse, subprocess, csv, io
B='http://localhost:3000'; S=open('/home/user/mb_sessions/3000.txt').read().strip()
def get(p): return json.loads(urllib.request.urlopen(urllib.request.Request(B+'/api'+p, headers={'X-Metabase-Session':S})).read())
md = get('/database/1/metadata')
T = {'type/BigInteger':'bigint','type/Integer':'integer','type/Float':'double precision','type/Decimal':'numeric','type/Text':'text',
     'type/DateTime':'timestamp','type/DateTimeWithLocalTZ':'timestamptz','type/Date':'date','type/Boolean':'boolean','type/Time':'time'}
for t in md['tables']:
    fields = sorted(t['fields'], key=lambda f: f['position'])
    q = {'database':1,'type':'native','native':{'query':'SELECT ' + ', '.join('"'+f['name']+'"' for f in fields) + ' FROM ' + t['name']}}
    body = urllib.parse.urlencode({'query': json.dumps(q), 'format_rows': 'false'}).encode()
    r = urllib.request.Request(B+'/api/dataset/csv', data=body, headers={'X-Metabase-Session':S,'Content-Type':'application/x-www-form-urlencoded'})
    data = urllib.request.urlopen(r).read().decode()
    cols = ', '.join(f'{f["name"].lower()} {T.get(f["base_type"],"text")}' + (' primary key' if f['name']=='ID' else '') for f in fields)
    name = t['name'].lower()
    sql = f'DROP TABLE IF EXISTS {name} CASCADE; CREATE TABLE {name} ({cols});'
    subprocess.run(['docker','exec','-i','pg','psql','-q','-U','demo','-d','echantillon','-c',sql], check=True)
    p = subprocess.run(['docker','exec','-i','pg','psql','-q','-U','demo','-d','echantillon','-c',f"COPY {name} FROM STDIN WITH (FORMAT csv, HEADER true, NULL '')"], input=data.encode(), capture_output=True)
    print(name, len(data.splitlines())-1, p.stderr.decode()[:200])
