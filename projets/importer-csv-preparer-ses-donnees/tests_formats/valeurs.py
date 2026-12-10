"""Batterie de formats de VALEURS : une colonne par cas, 4 lignes. Lancé sous plusieurs réglages de séparateurs."""
import csv, json, sys, io
ICI = __import__('os').path.dirname(__import__('os').path.abspath(__file__))
sys.path.insert(0, ICI)
import mb
NB=' '; NNB=' '
CAS = {
 # ---- dates
 'd_iso': ['2024-01-31','2024-02-15','2024-03-05','2023-12-28'],
 'd_fr_slash': ['31/01/2024','15/02/2024','05/03/2024','28/12/2023'],
 'd_fr_ambigu': ['05/03/2024','01/02/2024','12/11/2023','03/04/2024'],
 'd_us_slash': ['01/31/2024','02/15/2024','03/05/2024','12/28/2023'],
 'd_fr_tiret': ['31-01-2024','15-02-2024','05-03-2024','28-12-2023'],
 'd_fr_point': ['31.01.2024','15.02.2024','05.03.2024','28.12.2023'],
 'd_annee_courte': ['31/01/24','15/02/24','05/03/24','28/12/23'],
 'd_iso_slash': ['2024/01/31','2024/02/15','2024/03/05','2023/12/28'],
 'd_fr_texte': ['31 janvier 2024','15 février 2024','5 mars 2024','28 décembre 2023'],
 'd_fr_abrege': ['31-janv-24','15-févr-24','05-mars-24','28-déc-23'],
 'd_en_texte': ['Jan 31, 2024','Feb 15, 2024','Mar 5, 2024','Dec 28, 2023'],
 'd_en_long': ['January 31, 2024','February 15, 2024','March 5, 2024','December 28, 2023'],
 'd_serie_excel': ['45322','45337','45356','45288'],
 'd_aaaammjj': ['20240131','20240215','20240305','20231228'],
 'd_mois': ['2024-01','2024-02','2024-03','2023-12'],
 'd_mois_fr': ['01/2024','02/2024','03/2024','12/2023'],
 # ---- date + heure
 'dh_iso_espace': ['2024-01-31 14:30:00','2024-02-15 09:05:00','2024-03-05 18:00:00','2023-12-28 00:00:00'],
 'dh_iso_T': ['2024-01-31T14:30:00','2024-02-15T09:05:00','2024-03-05T18:00:00','2023-12-28T00:00:00'],
 'dh_iso_sans_sec': ['2024-01-31 14:30','2024-02-15 09:05','2024-03-05 18:00','2023-12-28 00:00'],
 'dh_iso_Z': ['2024-01-31T14:30:00Z','2024-02-15T09:05:00Z','2024-03-05T18:00:00Z','2023-12-28T00:00:00Z'],
 'dh_iso_offset': ['2024-01-31T14:30:00+01:00','2024-02-15T09:05:00+01:00','2024-03-05T18:00:00+01:00','2023-12-28T00:00:00+01:00'],
 'dh_iso_ms': ['2024-01-31 14:30:00.123','2024-02-15 09:05:00.000','2024-03-05 18:00:00.5','2023-12-28 00:00:00.0'],
 'dh_fr': ['31/01/2024 14:30','15/02/2024 09:05','05/03/2024 18:00','28/12/2023 00:00'],
 'heure_seule': ['14:30','09:05','18:00','00:00'],
 'heure_sec': ['14:30:00','09:05:00','18:00:00','00:00:00'],
 # ---- nombres
 'n_entier': ['1234','56','7','-89'],
 'n_entier_espace': ['1 234','56','12 345 678','-89'],
 'n_entier_insec': ['1'+NB+'234','56','12'+NB+'345'+NB+'678','-89'],
 'n_entier_insec_fine': ['1'+NNB+'234','56','12'+NNB+'345'+NNB+'678','-89'],
 'n_dec_point': ['1234.56','0.5','7.25','-89.1'],
 'n_dec_virgule': ['1234,56','0,5','7,25','-89,1'],
 'n_fr_complet': ['1 234,56','0,5','12 345 678,90','-89,1'],
 'n_fr_insec': ['1'+NB+'234,56','0,5','12'+NB+'345'+NB+'678,90','-89,1'],
 'n_us_complet': ['1,234.56','0.5','12,345,678.90','-89.1'],
 'n_de_complet': ['1.234,56','0,5','12.345.678,90','-89,1'],
 'n_entier_virgule_milliers': ['1,234','56','12,345,678','-89'],
 'm_euro_fr': ['1 234,56 €','0,50 €','12 345 678,90 €','-89,10 €'],
 'm_euro_fr_insec': ['1'+NB+'234,56'+NB+'€','0,50'+NB+'€','12'+NB+'345'+NB+'678,90'+NB+'€','-89,10'+NB+'€'],
 'm_euro_avant': ['€1,234.56','€0.50','€12,345,678.90','-€89.10'],
 'm_dollar': ['$1,234.56','$0.50','$12,345,678.90','-$89.10'],
 'm_dollar_simple': ['$1234.56','$0.50','$12345678.90','$89.10'],
 'm_code_eur': ['1234.56 EUR','0.50 EUR','12345678.90 EUR','-89.10 EUR'],
 'n_negatif_compta': ['(1234.56)','0.5','(7.25)','89.1'],
 'p_pourcent': ['12%','5%','100%','-3%'],
 'p_pourcent_fr': ['12,5 %','5 %','100 %','-3,2 %'],
 'p_pourcent_us': ['12.5%','5%','100%','-3.2%'],
 'p_fraction': ['0.125','0.05','1','-0.032'],
 'n_scientifique_fr': ['1,23457E+13','3,14E+00','1E+15','-2,5E-03'],
 'n_scientifique_us': ['1.23457E+13','3.14E+00','1E+15','-2.5E-03'],
 'n_grand_entier': ['12345678901234','98765432109876','10000000000000','12345678901234'],
 'n_tres_grand': ['123456789012345678901234','1','2','3'],
 'n_ean13': ['3017620422003','3274080005003','5449000000996','3017620425035'],
 # ---- codes / texte
 'code_postal': ['01000','06100','75001','13008'],
 'code_postal_sans0': ['1000','6100','75001','13008'],
 'telephone': ['06 12 34 56 78','01 23 45 67 89','07 00 00 00 00','09 99 99 99 99'],
 'telephone_compact': ['0612345678','0123456789','0700000000','0999999999'],
 'telephone_intl': ['+33612345678','+33123456789','+33700000000','+33999999999'],
 'siret': ['73282932000074','55210055400013','44306184100047','38012986645126'],
 'id_alphanum': ['A001','A002','B010','C100'],
 # ---- booléens
 'b_true_false': ['true','false','true','false'],
 'b_TRUE_FALSE': ['TRUE','FALSE','TRUE','FALSE'],
 'b_vrai_faux': ['VRAI','FAUX','VRAI','FAUX'],
 'b_oui_non': ['oui','non','oui','non'],
 'b_yes_no': ['yes','no','yes','no'],
 'b_1_0': ['1','0','1','0'],
 'b_y_n': ['y','n','Y','N'],
 'b_t_f': ['t','f','T','F'],
 'b_x_vide': ['x','','x',''],
 # ---- vides et valeurs spéciales
 'vide_partiel_nombre': ['12','','7','3'],
 'na_texte_nombre': ['12','N/A','7','3'],
 'tiret_nombre': ['12','-','7','3'],
 'null_nombre': ['12','NULL','7','3'],
 'erreur_excel': ['12','#N/A','7','#DIV/0!'],
 'vide_partiel_date': ['2024-01-31','','2024-03-05','2023-12-28'],
 'texte_virgule': ['Paris, France','Lyon','Nice, Côte d\'Azur','"Le" Mans'],
 'texte_retour_ligne': ['ligne 1\nligne 2','simple','a','b'],
 'espaces_autour': [' 1234 ','  56','7  ','-89'],
 'nombre_espace_texte': ['12 kg','5 kg','100 kg','3 kg'],
}
def ecrire(chemin, delim=',', enc='utf-8'):
    with open(chemin,'w',newline='',encoding=enc) as f:
        w=csv.writer(f,delimiter=delim); w.writerow(list(CAS)); 
        for i in range(4): w.writerow([CAS[k][i] for k in CAS])
if __name__=='__main__':
    reglage = None if sys.argv[1]=='defaut' else sys.argv[1]
    mb.setsep(reglage)
    p=ICI + '/valeurs.csv'; ecrire(p)
    r=mb.importer(p)
    json.dump(r,open(fICI + '/res_valeurs_{sys.argv[2]}.json','w'),ensure_ascii=False,indent=1,default=str)
    if '_erreur' in r: print(r); sys.exit()
    for k in CAS:
        c=r.get(k) or next((v for kk,v in r.items() if kk.lower()==k.lower()),None)
        if not c: print(f'{k:28s} ABSENT'); continue
        print(f"{k:28s} {str(c['type']):22s} {str(c['semantique'] or ''):18s} {c['valeurs'][:4]}")
