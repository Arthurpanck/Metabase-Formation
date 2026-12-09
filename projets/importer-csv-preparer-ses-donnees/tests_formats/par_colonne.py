"""Chaque cas de valeurs.py importé SEUL (un fichier par colonne) : une erreur n'arrête plus les autres."""
import csv, json, sys, os
ICI = __import__('os').path.dirname(__import__('os').path.abspath(__file__))
sys.path.insert(0, ICI)
import mb
from valeurs import CAS
reglage = None if sys.argv[1]=='defaut' else sys.argv[1]
mb.setsep(reglage)
D=ICI + '/col'; os.makedirs(D,exist_ok=True)
seuls = sys.argv[3:] or list(CAS)
res={}
for k in seuls:
    p=f'{D}/{k}.csv'
    with open(p,'w',newline='',encoding='utf-8') as f:
        w=csv.writer(f); w.writerow(['ligne',k]); [w.writerow([f'L{i+1}',CAS[k][i]]) for i in range(4)]
    r=mb.importer(p)
    if '_erreur' in r:
        res[k]={'erreur':json.loads(r['_corps']).get('message',r['_corps']) if r['_corps'].startswith('{') else r['_corps']}
        print(f"{k:28s} ERREUR {res[k]['erreur'][:90]}"); continue
    c=next(v for kk,v in r.items() if not kk.startswith('_') and kk.lower() not in ('ligne','_mb_row_id'))
    res[k]={'type':c['type'],'semantique':c['semantique'],'valeurs':c['valeurs'][:4],'nom_affiche':c['nom_affiche']}
    print(f"{k:28s} {str(c['type']):22s} {str(c['semantique'] or ''):18s} {c['valeurs'][:4]}")
json.dump(res,open(ICI + f'/res_col_{sys.argv[2]}.json','w'),ensure_ascii=False,indent=1,default=str)
