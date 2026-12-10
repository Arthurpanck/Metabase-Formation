"""Tests d'ajout (append) et de remplacement sur un modèle importé."""
import json, sys, os, subprocess
ICI = __import__('os').path.dirname(__import__('os').path.abspath(__file__))
sys.path.insert(0, ICI)
import mb
mb.setsep(', ')
D=ICI + '/ajout'; os.makedirs(D,exist_ok=True)
def f(nom,c): p=f'{D}/{nom}'; open(p,'w',encoding='utf-8').write(c); return p
base=f('base.csv','Région;Date commande;Montant TTC;Quantité\nBretagne;2024-01-31;1234,56;3\nNormandie;2024-02-15;89,90;1\n')
r=mb.importer(base); tid=None
card=mb.api('GET',f"/card/{r['_carte']}"); tid=card['table_id']
def ajout(nom,c,mode='append'):
    p=f(nom,c); code,corps=mb.curl_upload(p,ep=f'/table/{tid}/{mode}-csv')
    q=mb.api('POST','/dataset',{'database':2,'type':'native','native':{'query':f'select * from "public"."{r["_table"]}" order by 1'}})
    print(f'{nom:28s} HTTP {code} {corps[:160]!r}\n      -> {len(q["data"]["rows"])} lignes ; dernière {q["data"]["rows"][-1]}')
ajout('meme_colonnes.csv','Région;Date commande;Montant TTC;Quantité\nAlsace;2024-03-05;12,50;12\n')
ajout('ordre_different.csv','Quantité;Région;Montant TTC;Date commande\n7;Corse;45,00;2024-04-01\n')
ajout('colonne_en_plus.csv','Région;Date commande;Montant TTC;Quantité;Vendeur\nAuvergne;2024-04-02;10,00;1;Léa\n')
ajout('colonne_manquante.csv','Région;Date commande;Montant TTC\nOccitanie;2024-04-03;20,00\n')
ajout('entete_renomme.csv','Région;Date;Montant TTC;Quantité\nGrand Est;2024-04-04;30,00;2\n')
ajout('type_texte_dans_nombre.csv','Région;Date commande;Montant TTC;Quantité\nCentre;2024-04-05;N/A;2\n')
ajout('date_fr_dans_date.csv','Région;Date commande;Montant TTC;Quantité\nCentre;05/04/2024;30,00;2\n')
ajout('decimal_dans_entier.csv','Région;Date commande;Montant TTC;Quantité\nCentre;2024-04-06;30,00;2,5\n')
ajout('remplacer.csv','Région;Date commande;Montant TTC;Quantité\nBretagne;2025-01-01;1,00;1\n',mode='replace')
