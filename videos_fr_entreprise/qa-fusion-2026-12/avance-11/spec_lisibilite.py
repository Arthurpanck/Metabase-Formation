#!/usr/bin/env python3
"""QA fusion Avancé 11 : construit la spec figer_ralentir.py (règle 7) à partir de la proposition de
proposer_ralentis.py --recomposer, triée à la main (voir avance-11.md §Lisibilité).
Usage : python3 spec_lisibilite.py prop_r.json entree.mp4 sortie.mp4 spec.json"""
import json, re, sys
p = json.load(open(sys.argv[1]))
# trajets refusés : sauts du curseur à un changement de page (coupe du scénario, pas de geste à montrer)
SANS_TRAJET = (83.62, 120.62, 144.18)   # 144,18 : l'onglet change pendant le trajet (QA indépendante : image composite)
# gels retirés : 133.12 (+0,8 s figerait le curseur en route, n'importe où) ; 87.53 (remplacé par le trajet manuel)
SANS_GEL = (133.12, 87.53, 27.93)
traj = [dict(t, sprite='curseur', fond='t0') for t in p['trajets']
        if not any(abs(t['t0'] - x) < 0.05 for x in SANS_TRAJET)]
# 87 s : le curseur passe de « Commandes nettoyées » à « Ventes par jour » pendant le flou du zoom (clic invisible) :
# trajet recomposé sur l'image nette d'avant le flou
traj.append({'t0': 86.7, 't1': 87.133, 'duree': 0.75, 'a': [637, 403], 'b': [614, 358],
             'sprite': 'curseur', 'fond': 't0'})
# QA indépendante : clics faits en 2-3 images pendant une transition (fondu de page ou dézoom) : trajet recomposé sur
# l'image nette d'avant, jusqu'au bouton (coordonnées de cette image), ralenti en fin de course
traj += [
    {'t0': 27.867, 't1': 27.933, 'duree': 0.6, 'a': [1659, 251], 'b': [1589, 352]},   # « Requête SQL » (b corrigé du décalage de pointe relevé en a : -8, +16)
    {'t0': 54.233, 't1': 54.5, 'duree': 1.0, 'a': [808, 544], 'b': [1274, 918]},               # « Sauvegarder »
    {'t0': 133.633, 't1': 133.7, 'duree': 0.9, 'a': [927, 713], 'b': [1266, 914], 'ref': 133.667},  # « Créer un index »
]
for t in traj:
    if t['t0'] in (27.867, 54.233, 133.633):
        t.update(sprite='curseur', fond='t0')
traj.sort(key=lambda t: t['t0'])
# vérification des vignettes (passe 1) : sur fond t0, l'infobulle « Exécuter la requête » (45,48), le menu de l'en-tête
# Category (72,58) et la liste des colonnes (133,02) restaient ouverts pendant le glissement, et le gommage du curseur
# de départ par inpaint abîmait « Réussi » (144,18) : fond par défaut (image t1, déjà nette, curseur parti)
for t in traj:
    if any(abs(t['t0'] - x) < 0.02 for x in (45.483, 72.583, 133.017, 144.183)):
        t.pop('fond', None)
    if abs(t['t0'] - 22.017) < 0.01:
        t['duree'] = 0.8     # QA indépendante : Studio vide trop longtemps (contenu de « Guide » masqué)
    if t['t0'] == 86.7:
        t['ref'] = 83.8      # liste nette sans curseur sur « Commandes nettoyées » (t1 est flou : début du zoom)
# clics du scénario (+2,5 s de miniature) : un geste qui n'est suivi d'aucun clic dans la seconde est un « écart »
# (le curseur s'éloigne après un clic) : on le rend fluide sans l'étirer autant qu'un trajet vers un bouton
CLICS = [float(m.group(2)) + 2.5 for m in re.finditer(r'\b(clickAt|clic)\(\s*([\d.]+)\s*,',
         open(sys.argv[5] if len(sys.argv) > 5 else 'projets/transformations-avance/scenes.js').read())]
def ecart(fin):
    return not any(fin - 0.1 <= c <= fin + 1.0 for c in CLICS)
for t in traj:
    if ecart(t['t1']) and t['t0'] != 86.7:
        t['duree'] = round(min(t['duree'], max(0.6, (t['t1'] - t['t0']) * 2)), 2)
def dedans(t, marge=0.0):
    return any(x['t0'] - marge <= t <= x['t1'] + marge for x in traj)
# ralentis : seulement les nets (facteur ≥ 1,6), hors trajets recomposés
ral = [dict(r, facteur=min(r['facteur'], 1.8) if ecart(r['fin']) else r['facteur']) for r in p['ralentis']
       if r['facteur'] >= 1.6 and not any(not (r['fin'] <= x['t0'] or r['debut'] >= x['t1']) for x in traj)]
# « Réussi » → onglet « Paramètres » (478 px en 0,3 s) : ralenti à la place du trajet recomposé
ral.append({'debut': 144.07, 'fin': 144.43, 'facteur': 2.14}); ral.sort(key=lambda r: r['debut'])
gels = [g for g in p['gels'] if not any(abs(g['t'] - x) < 0.02 for x in SANS_GEL) and not dedans(g['t'])]
gels = [g for g in gels if abs(g['t'] - 133.63) > 0.02]          # remplacé par le trajet vers « Créer un index »
gels.append({'t': 27.94, 'duree': 0.4})        # arrêt sur « Requête SQL » avant le changement de page
gels.append({'t': 115.07, 'duree': 0.3})       # liste des heures : le temps de la voir ouverte
# fin : la parole finissait 0,2 s avant le fondu vers le clip commun (181,77 s) : carte « En résumé » tenue 0,35 s de plus
gels.append({'t': 181.70, 'duree': 0.35})
gels.sort(key=lambda g: g['t'])
# un gel ne doit pas tomber dans un ralenti
gels = [g for g in gels if not any(r['debut'] < g['t'] < r['fin'] for r in ral)]
spec = {'entree': sys.argv[2], 'sortie': sys.argv[3], 'gels': gels, 'ralentis': ral, 'trajets': traj}
json.dump(spec, open(sys.argv[4], 'w'), indent=1)
ajout = sum(g['duree'] for g in gels) + sum((r['fin'] - r['debut']) * (r['facteur'] - 1) for r in ral) \
    + sum(t['duree'] - (t['t1'] - t['t0']) for t in traj)
print(f"{len(gels)} gels, {len(ral)} ralentis, {len(traj)} trajets, +{ajout:.1f} s")
