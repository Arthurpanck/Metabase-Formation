import json, sys, time
from mb import *
MID = 40; COLL = 5
res = {}
# groupe et compte de test
gid = next((g['id'] for g in req('GET','/permissions/group') if g['name']=='Test métadonnées'), None) or req('POST','/permissions/group',{'name':'Test métadonnées'})['id']
email='test.meta@example.com'; pw='Test-Meta-2026!'
u = next((x for x in req('GET','/user')['data'] if x['email']==email), None)
if not u: u = req('POST','/user',{'first_name':'Test','last_name':'Meta','email':email,'password':pw})
req('PUT','/user/%d/password'%u['id'],{'password':pw})
req('POST','/permissions/membership',{'group_id':gid,'user_id':u['id']})
# collections : Tous les utilisateurs = aucun accès à Ventes ; groupe = Gérer
cg=req('GET','/collection/graph'); cg['groups'].setdefault(str(gid),{})
cg['groups']['1'][str(COLL)]='none'; cg['groups'][str(gid)][str(COLL)]='write'; cg['groups'][str(gid)]['root']='none'
print('coll', req('PUT','/collection/graph',{'revision':cg['revision'],'groups':cg['groups']}).get('_err'))
def donnees(cq):
    g=req('GET','/permissions/graph')
    g['groups']['1']['1']['create-queries']='no'
    g['groups'][str(gid)]={'1':{'view-data':'unrestricted','create-queries':cq}}
    r=req('PUT','/permissions/graph',{'revision':g['revision'],'groups':g['groups']}); print('data',cq, r.get('_err'), r.get('_body','')[:200] if r.get('_err') else '')
def session():
    return req('POST','/session',{'username':email,'password':pw})['id']
def essai(cas):
    s=session(); out={}
    c=req('GET','/card/%d'%MID, sid=s); out['voir']= 'ok' if 'id' in c else c
    rm=c['result_metadata']; rm2=json.loads(json.dumps(rm))
    for x in rm2:
        if x['name']=='eml': x['description']='Adresse de contact du compte (%s)'%cas
    r=req('PUT','/card/%d'%MID,{'result_metadata':rm2}, sid=s); out['metadonnees_api']= 'ok' if 'id' in r else r
    q=json.loads(json.dumps(c['dataset_query'])); 
    if 'native' in q: q['native']['query']=q['native']['query']+'\n'
    else: q['stages'][0]['native']=q['stages'][0]['native']+'\n'
    r=req('PUT','/card/%d'%MID,{'dataset_query':q}, sid=s); out['requete_api']= 'ok' if 'id' in r else r
    r=req('PUT','/field/62',{'description':'essai %s'%cas}, sid=s); out['metadonnees_table_api']= 'ok' if 'id' in r else r
    r=req('POST','/card/%d/query'%MID,{}, sid=s); out['executer_modele']= 'ok (%s lignes)'%r.get('row_count') if r.get('row_count') else r
    return out
for cas,cq in [('sans_creer_requetes','no'),('avec_creer_requetes','query-builder-and-native')]:
    donnees(cq); time.sleep(1); res[cas]=essai(cas)
print(json.dumps(res,ensure_ascii=False,indent=1))
json.dump(res,open('droits_resultat.json','w'),ensure_ascii=False,indent=1)
