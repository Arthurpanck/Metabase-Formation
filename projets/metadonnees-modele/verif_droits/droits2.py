import json, time
from mb import *
exec(open('droits.py').read().split('# collections')[0].split('res = {}')[1])
MID=40; COLL=5
def coll(niv):
    cg=req('GET','/collection/graph'); cg['groups'][str(gid)][str(COLL)]=niv
    req('PUT','/collection/graph',{'revision':cg['revision'],'groups':cg['groups']})
def donnees(cq):
    g=req('GET','/permissions/graph'); g['groups'][str(gid)]={'1':{'view-data':'unrestricted','create-queries':cq}}
    req('PUT','/permissions/graph',{'revision':g['revision'],'groups':g['groups']})
coll('read'); donnees('query-builder-and-native'); time.sleep(1)
s=req('POST','/session',{'username':email,'password':pw})['id']
c=req('GET','/card/%d'%MID, sid=s); rm=c['result_metadata']; rm[2]['description']='essai voir'
r=req('PUT','/card/%d'%MID,{'result_metadata':rm}, sid=s); print('Voir + Créer des requêtes -> métadonnées :', 'ok' if 'id' in r else r)
coll('write'); donnees('no'); print('remis : Gérer, sans Créer des requêtes')
