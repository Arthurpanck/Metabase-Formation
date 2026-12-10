#!/usr/bin/env python3
"""Données de la section « types de jointure » (ajout de décembre 2026 à la vidéo Intermédiaire n° 05).

Même base « test » que le projet parent (../preparer_donnees.py : commandes 1-10, produits 1-10), plus UNE commande
introduite à la voix et à l'image par la section : la commande 11, produit 11 (absent de « Produits »), quantité 4.
Produits jamais commandés : 1, 3 et 10 (déjà le cas dans le parent).
Résultats : externe gauche 11 lignes, interne 10, externe droite 13, externe complète 14.
La commande 11 n'est ajoutée QUE par ce script : une nouvelle prise du parent (10 commandes, comme dans les parties déjà
montrées) reste juste si l'on repasse `../preparer_donnees.py` (qui recrée les tables).

  python3 preparer_donnees.py            # parent (conteneur, base, tables, question SQL) + commande 11
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : reset du parent + commande 11 (idempotent)
"""
import os, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__))
PARENT = os.path.join(ICI, '..', 'preparer_donnees.py')
PG, PORT = 'joinpg', 5434
COMMANDE_11 = (11, 11, 4)

subprocess.run([sys.executable, PARENT] + (['--reset'] if '--reset' in sys.argv else []), check=True)
a, b, c = COMMANDE_11
subprocess.run(['docker', 'exec', PG, 'psql', '-q', '-U', 'postgres', '-p', str(PORT), '-d', 'test', '-c',
                f'DELETE FROM commandes WHERE id_commande = {a}; INSERT INTO commandes VALUES ({a}, {b}, {c});'], check=True)
n = subprocess.run(['docker', 'exec', PG, 'psql', '-tA', '-U', 'postgres', '-p', str(PORT), '-d', 'test', '-c',
                    'SELECT count(*) FROM commandes'], capture_output=True, text=True, check=True).stdout.strip()
print('commandes :', n, '(attendu 11)')
if n != '11': sys.exit('commande 11 absente')
