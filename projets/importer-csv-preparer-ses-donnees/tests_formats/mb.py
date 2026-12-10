"""Petit client : importe un fichier dans Metabase et rend {colonne: (type, [valeurs])} ou l'erreur."""
import json, os, subprocess, urllib.request
ICI = __import__('os').path.dirname(__import__('os').path.abspath(__file__))
BASE='http://localhost:3000'
SID=open('/home/user/Metabase-Formation/outils/metabase/session.txt').read().strip()
COL=5
def api(m,p,b=None):
    r=urllib.request.Request(BASE+'/api'+p,method=m,data=json.dumps(b).encode() if b is not None else None,
        headers={'X-Metabase-Session':SID,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t=x.read().decode(); return json.loads(t) if t and t[0] in '{["' else t
    except urllib.error.HTTPError as e:
        return {'_erreur':e.code,'_corps':e.read().decode()[:600]}
def curl_upload(path, ep='/upload/csv', extra=()):
    out=subprocess.run(['curl','-s','-w','\n%{http_code}','-H','X-Metabase-Session: '+SID,'-F',f'collection_id={COL}',*extra,'-F',f'file=@{path}',BASE+'/api'+ep],capture_output=True,text=True).stdout
    corps,code=out.rsplit('\n',1); return int(code),corps
def setsep(s):
    v=api('GET','/setting/custom-formatting') or {}
    if not isinstance(v,dict): v={}
    v.setdefault('type/Number',{})
    if s is None: v['type/Number'].pop('number_separators',None)
    else: v['type/Number']['number_separators']=s
    api('PUT','/setting/custom-formatting',{'value':v})
def importer(path):
    code,corps=curl_upload(path)
    if code!=200: return {'_erreur':code,'_corps':corps[:500]}
    cid=int(corps); card=api('GET',f'/card/{cid}')
    tid=card['table_id']
    md=api('GET',f'/table/{tid}/query_metadata')
    q=api('POST','/dataset',{'database':md['db_id'],'type':'native','native':{'query':f'select * from "{md["schema"]}"."{md["name"]}" order by 1'}})
    cols=[c['name'] for c in q['data']['cols']]
    rows=q['data']['rows']
    res={'_carte':cid,'_table':md['name']}
    fields={f['name']:f for f in md['fields']}
    for i,c in enumerate(cols):
        f=fields.get(c,{})
        res[c]={'type':f.get('base_type'),'effectif':f.get('effective_type'),'semantique':f.get('semantic_type'),'nom_affiche':f.get('display_name'),'valeurs':[r[i] for r in rows][:8]}
    return res
