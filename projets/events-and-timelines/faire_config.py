#!/usr/bin/env python3
"""Écrit montage.cartes et montage.zooms de config.json à partir des répliques (script_fr.json, t/fin posés par caler.py)
et de l'horodatage des mots (mots/NN.json) : chaque calque apparaît sur le mot qui le nomme. Relancer après caler.py."""
import json, os, re, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(HERE, 'script_fr.json')))['repliques']
norm = lambda s: re.sub(r'[^a-z0-9]+', '', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower())


def T(n, mot=None, dt=0.0):          # n 1-based
    r = R[n - 1]
    if not mot: return round(r['t'] + dt, 2)
    W = json.load(open(os.path.join(HERE, 'mots', f'{n:02d}.json')))
    pre = norm(mot)[:4]
    w = next(x for x in W if norm(x['mot']).startswith(pre))
    return round(r['t'] + w['debut'] + dt, 2)


FIN = lambda n: R[n - 1]['fin']
DUREE = round(FIN(len(R)) + 0.5, 2)
C = []
def carte(img, debut, fin, fe=0.3, fs=0.0):
    C.append({"image": f"cartes/{img}.png", "debut": round(debut, 2), "fin": round(fin, 2), "fondu": fs, "fondu_entree": fe})

# A : la question sur le bond de janvier (calques transparents sur la fenêtre)
carte('question_anneau', T(3, 'Que', 0.3), R[4]['t'] - 0.4, 0.3, 0.3)
carte('question_bulle', T(3, 'Que', 0.6), R[4]['t'] - 0.4, 0.3, 0.3)
# B : plan
fin_plan = FIN(5) + 0.15
carte('plan_fond', R[4]['t'] - 0.1, fin_plan, 0.4)
for k, mot in enumerate(['qu', 'créer', 'gérer', 'afficher', 'idées'], 1):
    carte(f'plan_{k}', T(5, mot, -0.1) if k > 1 else R[4]['t'] + 0.5, fin_plan, 0.25)
# C : section 1, événement, chronologie
carte('section_1', fin_plan, R[5]['t'] - 0.05, 0.3)
carte('evt_fond', R[5]['t'] - 0.05, R[7]['t'] - 0.05, 0.3)
carte('evt_carte', R[5]['t'] + 0.1, R[7]['t'] - 0.05, 0.3)
carte('evt_etiquettes', T(6, 'date', -0.1), R[7]['t'] - 0.05, 0.3)
carte('evt_graphique', R[6]['t'] + 0.1, R[7]['t'] - 0.05, 0.3)
fin_chr = FIN(10) + 0.15
carte('chr_fond', R[7]['t'] - 0.05, fin_chr, 0.3)
carte('chr_collection', T(9, 'collection', -0.1), fin_chr, 0.3)
carte('chr_chronologie', R[7]['t'] + 0.3, fin_chr, 0.3)
carte('chr_autre', T(8, 'exemple', -0.1), fin_chr, 0.3)
carte('chr_droits', R[9]['t'] + 0.1, fin_chr, 0.3)
# sections 2, 3, 4 (la fenêtre change d'écran dessous)
carte('section_2', fin_chr, R[11]['t'] - 0.1, 0.3)
carte('section_3', max(FIN(22) + 0.15, T(22, 'Remplacer', 2.3)), R[23]['t'] - 0.1, 0.3)   # après l'enregistrement (QA C9)
carte('section_4', FIN(29) + 0.15, R[30]['t'] - 0.1, 0.3)
# J : section 5 puis idées
fin_idees = FIN(37) + 0.15
carte('section_5', FIN(35) + 0.15, R[35]['t'] - 0.05, 0.3)
carte('idees_fond', R[35]['t'] - 0.05, fin_idees, 0.3)
for k, mot in enumerate(['lancement', 'promotion', 'incident', 'changement'], 1):
    carte(f'idee_{k}', T(36, mot, -0.15), fin_idees, 0.25)
carte('idees_conseils', R[36]['t'] + 0.1, fin_idees, 0.3)
# K : récapitulatif jusqu'à la fin
carte('recap_fond', fin_idees, DUREE, 0.3)
for k, (n, mot) in enumerate([(38, 'événement'), (38, 'chronologie'), (39, 'crée'), (39, 'modifie'), (39, 'tableau')], 1):
    carte(f'recap_{k}', T(n, mot, -0.15), DUREE, 0.25)

# zooms à point fixe (px CSS de la fenêtre 1600×900) : [début entrée, fin entrée, début sortie, fin sortie, x, y, facteur]
Z = []
def zoom(a, b, x, y, f, d=0.45):
    Z.append([round(a, 2), round(a + d, 2), round(b, 2), round(b + d, 2), x, y, f])
zoom(T(2, 'janvier', -0.2), T(2, 'panier', -1.2), 400, 300, 1.4)                 # bond de janvier
zoom(T(13, 'calendrier', -1.3), T(13, 'calendrier', 0.7), 1560, 870, 1.6)       # icône calendrier de la question (QA C3)
zoom(T(15, 'Créer', 0.5), T(19, 'Créer', 0.7), 800, 450, 1.3)                    # fenêtre « Nouvel événement »
zoom(T(21, 'survol', -0.6), FIN(21) - 0.1, 540, 704, 1.6)                        # marqueur de janvier
zoom(R[21]['t'] + 0.1, T(22, 'garder', -0.2), 60, 80, 1.5)                    # titre « Somme de Total par… » : question modifiée (QA C8)
zoom(T(22, 'Sauvegarder', 0.45), T(22, 'Remplacer', 1.8), 800, 450, 1.3)         # « Enregistrer la question »
zoom(T(24, 'calendrier', -1.4), T(24, 'calendrier', 0.3), 1400, 100, 1.6)      # icône calendrier de la collection (QA C4)
zoom(T(24, 'calendrier', 0.9), FIN(29) - 0.2, 800, 450, 1.3)                     # fenêtre de la chronologie
zoom(T(31, 'janvier', -0.4), FIN(31) - 0.2, 600, 447, 1.4)                       # marqueurs du chiffre d'affaires
zoom(T(32, 'Menu', -1.0), T(32, 'Événements', 0.6), 1500, 150, 1.6)             # menu « … » du tableau de bord (QA C5)
zoom(T(33, 'tiret', -0.5), T(33, 'coche', 0.8), 1400, 260, 1.3)                  # panneau des événements
zoom(T(34, 'menu', -0.3), FIN(34) + 0.6, 1100, 450, 1.4)                         # menu d'une carte
cp = os.path.join(HERE, 'config.json'); c = json.load(open(cp))
c['montage'].update({"duree": DUREE, "cartes": C, "zooms": Z,
                     "_cartes": "faire_config.py (calques de cartes.py, textes cartes_fr.json) : chaque calque sur le mot qui le nomme (mots/NN.json)",
                     "_zooms": "faire_config.py : ×1,3-1,6 à point fixe (px CSS), calés sur les mots"})
c['montage'].pop('fondu_fin', None)
json.dump(c, open(cp, 'w'), ensure_ascii=False, indent=1)
print('durée', DUREE, '|', len(C), 'cartes,', len(Z), 'zooms'); print(Z)
