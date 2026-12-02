#!/usr/bin/env python3
"""Écrit config.json > montage (durée, diapositives, zooms) à partir de storyboard.json (instants) et de zones.json
(cadre de l'éditeur d'expressions mesuré pendant la prise par scenes.js). À relancer après plan.py ou une prise.
  python3 projets/expressions-personnalisees/montage.py
La vidéo commence sur la première diapositive et se termine 0,5 s après la dernière réplique (pas de carte de fin :
la passe finale commune l'ajoutera).
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
SB = json.load(open(os.path.join(HERE, 'storyboard.json'), encoding='utf-8'))
PH = {p['id']: p for p in SB['phrases']}
cfg = json.load(open(os.path.join(HERE, 'config.json'), encoding='utf-8'))
ZP = os.path.join(HERE, 'zones.json')
Z = json.load(open(ZP)) if os.path.exists(ZP) else {}
t = lambda i, d=0: round(PH[i]['t'] + d, 2)
fin = lambda i, d=0: round(PH[i]['t'] + PH[i]['voix'] + d, 2)      # fin de la voix de la phrase i
DUREE = round(t('r4') + 1.3, 2)   # dernière réplique « À vous de jouer ! » : 0,86 s de voix (silence final retiré) + 0,5 s

cartes = []


def groupe(prefixe, etapes, debut, fin_, entree=0.0, sortie=0.0):
    """etapes = [(n, instant d'apparition)] ; chaque étape reste jusqu'à la fin du groupe (la suivante la recouvre)"""
    for k, (n, ta) in enumerate(etapes):
        cartes.append({"image": f"cartes/{prefixe}_{n}.png", "debut": round(max(debut, ta), 2), "fin": fin_,
                       "fondu": sortie if k == len(etapes) - 1 or sortie else 0,
                       "fondu_entree": entree if k == 0 else (0.3 if ta > debut else 0)})


# introduction : trois diapositives enchaînées
g1, g2, g3 = 0.0, t('i3', -0.25), t('i7', -0.25)
groupe('intro_formule', [(1, 0.0), (2, t('i2', -0.1))], g1, round(g2 + 0.3, 2))
groupe('intro_usages', [(0, g2)] + [(n, t(f'i{n + 2}', -0.1)) for n in range(1, 5)], g2, round(g3 + 0.3, 2), entree=0.3)
groupe('intro_lieux', [(0, g3), (1, t('i8', -0.1)), (2, t('i9', -0.1)), (3, t('i10', -0.1)), (4, t('i11', -0.1))],
       g3, round(t('s1', -0.2) + 0.3, 2), entree=0.3)
# cartes de section : fondu vers Metabase juste avant la première phrase de la partie
for k, (s, suiv) in enumerate([('s1', 'c1'), ('s2', 'e1'), ('s3', 'f1'), ('s4', 'a1')], 1):
    cartes.append({"image": f"cartes/section_{k}.png", "debut": t(s, -0.2), "fin": t(suiv, -0.45),
                   "fondu": 0.4, "fondu_entree": 0.3 if k > 1 else 0.3})
# bonnes pratiques, puis à retenir (jusqu'à la fin)
gb, gr = t('b1', -0.3), t('r1', -0.25)
groupe('pratiques', [(0, gb)] + [(n, t(f'b{n + 1}', -0.1)) for n in range(1, 7)], gb, round(gr + 0.3, 2), entree=0.4)
groupe('retenir', [(1, gr), (2, t('r2', -0.1)), (3, t('r3', -0.1))], gr, DUREE + 0.1, entree=0.3)

# zooms sur l'éditeur d'expressions (point fixe = centre du cadre mesuré), facteur borné pour que le cadre tienne
K0 = cfg['montage']['fenetre_largeur'] / cfg['viewport']['w']


def zoom(nom, a, b, fac=1.7, c=None):
    z = Z.get(nom)
    if not z:
        print('zone manquante :', nom); return None
    cx, cy = (z['x'] + z['w'] / 2, z['y'] + z['h'] / 2) if c is None else c
    f = min(fac, 1700 / (z['w'] * K0), 1000 / (z['h'] * K0))
    return [round(a, 2), round(a + 0.5, 2), round(b - 0.5, 2), round(b, 2), round(cx), round(cy), round(f, 2)]


zooms = [zoom('c2', t('c2', 2.0), fin('c5', -0.6)),
         zoom('c9', t('c8', 4.1), t('c10', 0.2)),
         zoom('e1', t('e1', 0.1), fin('e11', 0.2)),   # jusqu'à l'infobulle « Navigateur de fonctions » (e11)
         zoom('f6', t('f5', 5.6), t('f7', 0.0)),
         zoom('a2', t('a1', 5.4), t('a2', 7.6)),
         zoom('Clients', t('a3', 1.2), t('a3', 6.0)),
         zoom('Taux de remise global', t('a4', 1.2), t('a4', 8.4)),
         zoom('a9', t('a9', 1.4), t('a9', 7.6))]
zooms = [z for z in zooms if z]
mt = cfg['montage']
mt.update(duree=DUREE, cartes=cartes, zooms=zooms, fondu_fin=[DUREE + 5, DUREE + 6])
mt['_montage'] = "écrit par montage.py (storyboard.json + zones.json) : ne pas éditer à la main"
json.dump(cfg, open(os.path.join(HERE, 'config.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'durée {DUREE} s, {len(cartes)} cartes, {len(zooms)} zooms')
