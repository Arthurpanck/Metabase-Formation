"""Tests de structure : séparateur, encodage, en-têtes, lignes parasites, extensions."""
import json, sys, os
ICI = __import__('os').path.dirname(__import__('os').path.abspath(__file__))
sys.path.insert(0, ICI)
import mb
mb.setsep(', ')
D=ICI + '/struct'; os.makedirs(D,exist_ok=True)
H='Région;Date commande;Montant TTC;Quantité\n'
L=['Île-de-France;2024-01-31;1234,56;3\n','Provence-Alpes-Côte d\'Azur;2024-02-15;89,90;1\n','Hauts-de-France;2024-03-05;12,50;12\n']
def fichier(nom, contenu, enc='utf-8', bom=False):
    p=f'{D}/{nom}'
    b=contenu.encode(enc)
    if bom: b=b'\xef\xbb\xbf'+b
    open(p,'wb').write(b); return p
cas={
 'pv_utf8.csv': (H+''.join(L),'utf-8',False),
 'pv_utf8_bom.csv': (H+''.join(L),'utf-8',True),
 'pv_cp1252.csv': ((H+''.join(L)).replace('\n','\r\n'),'cp1252',False),
 'tab_utf16.txt': ((H+''.join(L)).replace(';','\t').replace('\n','\r\n'),'utf-16',False),
 'virgule_dec_virgule_non_quote.csv': (H.replace(';',',')+''.join(x.replace(';',',') for x in L),'utf-8',False),
 'pipe.csv': (H.replace(';','|')+''.join(x.replace(';','|') for x in L),'utf-8',False),
 'titre_au_dessus.csv': ('Rapport des ventes 2024;;;\n;;;\n'+H+''.join(L),'utf-8',False),
 'ligne_total.csv': (H+''.join(L)+'Total;;1337,96;16\n','utf-8',False),
 'ligne_vide_milieu.csv': (H+L[0]+';;;\n'+L[1]+L[2],'utf-8',False),
 'colonnes_vides_fin.csv': (H.replace('\n',';;\n')+''.join(x.replace('\n',';;\n') for x in L),'utf-8',False),
 'entete_vide_doublon.csv': ('Région;;Montant;Montant\n'+''.join(L),'utf-8',False),
 'sans_entete.csv': (''.join(L),'utf-8',False),
 'entete_id.csv': ('id;Date commande;Montant TTC;Quantité\n'+''.join(L),'utf-8',False),
 'entete_long.csv': ('Région commerciale du client au moment de la commande (selon le CRM, mise à jour mensuelle);Date commande;Montant (€) TTC;Qté %\n'+''.join(L),'utf-8',False),
 'nombre_lignes_inegal.csv': (H+L[0]+'Bretagne;2024-04-01\n'+L[2],'utf-8',False),
}
res={}
for nom,(c,enc,bom) in cas.items():
    p=fichier(nom,c,enc,bom); r=mb.importer(p)
    if '_erreur' in r:
        res[nom]={'erreur':r['_corps'][:200]}; print(f'{nom:36s} ERREUR {r["_corps"][:150]}'); continue
    cols={k:(v['nom_affiche'],v['type'].replace('type/',''),v['valeurs'][:4]) for k,v in r.items() if not k.startswith('_') or k=='_mb_row_id'}
    res[nom]=cols; print(f'{nom:36s}'); [print('    ',k,v) for k,v in cols.items()]
json.dump(res,open(ICI + '/res_structure.json','w'),ensure_ascii=False,indent=1,default=str)
