#!/usr/bin/env python3
"""Écrit config.json > montage.cartes et montage.zooms à partir de storyboard.json (créneaux des répliques) et, s'il existe,
de travail/customize-your-charts/mots.json (instant réel de chaque mot), comme W() dans scenes.js.

Cartes (calques de cartes.py) : fond clair opaque + éléments révélés sur les mots ; fondu de 0,35 s vers la vidéo.
Zooms : liste ZOOMS ci-dessous, bornes données par (réplique, mot), centre en px CSS de la page (1520×786).
Usage : python3 montage.py
"""
import json, os, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
sb = json.load(open(os.path.join(HERE, 'storyboard.json')))
PH = {p['id']: p for p in sb['phrases']}
sp = os.path.join(HERE, 'script_fr.json')
TXT = {p['id']: p['texte'] for p in sb['phrases']}
if os.path.exists(sp):
    for r, p in zip(json.load(open(sp))['repliques'], sb['phrases']): TXT[p['id']] = r.get('texte_oral') or r['texte']
mp = os.path.join(HERE, '../../travail/customize-your-charts/mots.json')
MOTS = json.load(open(mp)) if os.path.exists(mp) else None


def norm(s): return ''.join(unicodedata.normalize('NFD', c)[0].lower() for c in s)
def nmot(s): return ''.join(c for c in norm(s) if c.isalnum())


def W(i, mot, dt=0.0, occ=0):
    p = PH[i]
    if MOTS and i in MOTS:
        c = nmot(mot.replace('’', ' ').replace("'", ' ').split()[0]); k = 0
        for w in MOTS[i]:
            if c and nmot(w['w']).startswith(c):
                if k == occ: return round(w['s'] + dt, 2)
                k += 1
        print(f'mot introuvable dans la voix : {i} « {mot} »')
    t = norm(TXT[i]); j, frm = -1, 0
    for _ in range(occ + 1):
        j = t.find(norm(mot), frm)
        if j < 0: break
        frm = j + 1
    if j < 0: print(f'mot introuvable : {i} « {mot} »'); j = 0
    return round(p['t'] + j / len(t) * max(0.5, p['fin'] - p['t'] - 0.3) + dt, 2)


T = lambda i: PH[i]['t']
FIN = lambda i: PH[i]['fin']
FONDU = 0.35
cartes = []


def carte(img, debut, fin, fondu=FONDU, entree=0.3, **kw):
    cartes.append({'image': 'cartes/' + img, 'debut': round(debut, 2), 'fin': round(fin, 2), 'fondu': fondu,
                   'fondu_entree': entree, **kw})


# --- introduction : avant / après, plan, exemple (fond opaque de 0 à la fin de « exemple ») ---
premier = sb['phrases'][0]['id']
fin_intro = FIN('exemple') + 0.4
carte('fond.png', 0, fin_intro, entree=0)
carte('aa_titre.png', 0, T('plan') - 0.1, fondu=0.3, entree=0)
carte('aa_avant.png', 0, T('plan') - 0.1, fondu=0.3, entree=0)
carte('aa_fleche.png', W('promesse', 'Quelques', -0.2), T('plan') - 0.1, fondu=0.3)
carte('aa_apres.png', W('promesse', 'Quelques'), T('plan') - 0.1, fondu=0.3, entree=0.5)
carte('plan_titre.png', T('plan') - 0.1, T('exemple') - 0.1, fondu=0.3)
for k, mot in enumerate(['où trouver', 'format', 'séries', 'axes', 'mise en forme', 'camembert'], 1):
    carte(f'plan_{k}.png', W('plan', mot, -0.15), T('exemple') - 0.1, fondu=0.3, entree=0.3)
carte('ex.png', T('exemple') - 0.1, fin_intro, entree=0.3)
# --- cartes de section ---
for k in range(1, 7):
    i = f's{k}'
    a, b = T(i) - 0.35, FIN(i) + 0.35
    carte('fond.png', a, b, entree=0.35)
    carte(f's{k}.png', a + 0.1, b, entree=0.4)
# --- récapitulatif ---
a, b = T('recap1') - 0.4, sb['duree']
carte('fond.png', a, b, entree=0.4, fondu=0)
carte('recap_titre.png', a + 0.1, b, entree=0.4, fondu=0)
REC = [('recap1', 'roue'), ('recap1', 'onglets'), ('recap2', 'menu'), ('recap2', 'Affichage'), ('recap3', 'tableau'),
       ('recap3', 'administrateur')]
n_rec = len([f for f in os.listdir(os.path.join(HERE, 'cartes')) if f.startswith('recap_') and f[6:-4].isdigit()])
for k in range(1, n_rec + 1):
    i, mot = REC[k - 1] if k - 1 < len(REC) else ('recap3', 'administrateur')
    carte(f'recap_{k}.png', W(i, mot, -0.2), b, entree=0.35, fondu=0)

# --- zooms : [(réplique, mot) d'entrée, (réplique, mot) de sortie, cx, cy, facteur] en px CSS de la page ---
ZOOMS = [
    # menu de la série + mise en forme des nombres
    (('serie_menu', 'menu', -0.2), ('axe_euros', 'Fermons', -0.3), 330, 300, 1.45),
    # pourcentage
    (('pourcentage', 'menu', -0.2), ('pct_axe', 'multiplie', -0.3), 330, 300, 1.45),
    # menu de la série « Commandes » / « Chiffre d'affaires »
    (('renommer', 'menu', -0.1), ('legende', 'légende', -0.6), 330, 330, 1.4),
    # règle de mise en forme conditionnelle
    (('regle', 'Ajouter', -0.2), ('mal_notes', 'produits', -0.6), 300, 420, 1.35),
    # couleurs conditionnelles du nombre
    (('plage', 'Ajoutez', -0.3), ('plage', 'passe', -0.4), 330, 250, 1.4),
]
zooms = []
for (i1, m1, d1), (i2, m2, d2), cx, cy, f in ZOOMS:
    a, c = W(i1, m1, d1), W(i2, m2, d2)
    zooms.append([a, round(a + 0.6, 2), c, round(c + 0.6, 2), cx, cy, f])

cfg_p = os.path.join(HERE, 'config.json'); cfg = json.load(open(cfg_p))
cfg['montage']['cartes'] = cartes
cfg['montage']['zooms'] = zooms
cfg['montage']['fondu_fin'] = [sb['duree'] + 5, sb['duree'] + 6]   # pas de fondu : la vidéo finit sur la carte récapitulative
cfg['montage'].pop('fond', None)                                     # fond clair par défaut, comme les cartes
cfg['montage']['zoom_point_fixe'] = False                            # centre amené au milieu, fenêtre bloquée aux bords
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
print(len(cartes), 'cartes,', len(zooms), 'zooms, durée', sb['duree'])
