#!/usr/bin/env python3
"""Données de la section « retirer les colonnes inutiles » (ajout du 14 décembre 2026 à la vidéo Intermédiaire n° 05).

La section suit directement la démonstration des types de jointure : même base « test », même commande 11.
On réutilise donc tel quel `../types-jointures/preparer_donnees.py` (parent + commande 11).

  python3 preparer_donnees.py            # une fois
  python3 preparer_donnees.py --reset    # avant CHAQUE prise
"""
import os, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable, os.path.join(ICI, '..', 'types-jointures', 'preparer_donnees.py')] + sys.argv[1:], check=True)
