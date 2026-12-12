#!/usr/bin/env python3
"""Écrit dans config.json le montage qui dépend de la voix (temps.json, mots.json) et du motion design rendu :
  - montage.plans_originaux : les segments de motion design (travail/r6/anim/segments.json, anim/rendre.js --segments),
    posés plein cadre par-dessus la prise Metabase, fondus enchaînés de 0,4 s vers la démo ;
  - montage.zooms : zooms caméra calés sur les mots de la voix (points fixes en px CSS du viewport 1600×900).
Relu juste avant l'écriture ; aucune autre clé n'est modifiée.  Usage : python3 montage.py
"""
import json, os, re, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(ICI, '../../..')
J = lambda f: json.load(open(f))
SB = J(os.path.join(ICI, 'storyboard.json'))
TEMPS = J(os.path.join(ICI, 'temps.json'))
MOTS = J(os.path.join(ICI, 'mots.json')) if os.path.exists(os.path.join(ICI, 'mots.json')) else []
ORDRE = [p['id'] for p in SB['phrases']]
nrm = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()


def T(n, d=0.0):
    return TEMPS[str(n)] + d


def fin(n):
    k = ORDRE.index(n)
    return TEMPS[str(ORDRE[k + 1])] if k + 1 < len(ORDRE) else None


def W(n, motif, d=0.0):
    a, b = T(n) - 0.3, (fin(n) or 1e9) + 0.3
    for w, s, e in MOTS:
        if a <= s <= b and re.search(motif, nrm(w)):
            return s
    print(f'mot {motif} absent de {n} : défaut')
    return T(n, d)


ZP = os.path.join(ICI, 'zones.json')
ZONES = J(ZP) if os.path.exists(ZP) else {}


def union(*noms):
    zs = [ZONES[n] for n in noms if n in ZONES]
    if not zs: return None
    x0, y0 = min(z['x'] for z in zs), min(z['y'] for z in zs)
    x1, y1 = max(z['x'] + z['w'] for z in zs), max(z['y'] + z['h'] for z in zs)
    return {'x': x0, 'y': y0, 'w': x1 - x0, 'h': y1 - y0}


def zoom(a, c, cx, cy, f=1.5, entree=0.6, zone=None, marge=40, haut=None):
    """zoom à point fixe P (un point x va en P + (x - P)·f) ; zone = cadre relevé pendant la prise (zones.json),
    haut = ne garder que le haut du cadre (px). On garde le facteur voulu et on choisit P, le plus près possible du centre
    du cadre, pour que tout le cadre (plus la marge) reste à l'écran ; facteur réduit seulement si c'est impossible."""
    z = (zone if isinstance(zone, dict) else ZONES.get(zone)) if zone else None
    if z:
        h = min(z['h'], haut) if haut else z['h']
        x0, y0, x1, y1 = z['x'] - marge, z['y'] - marge, z['x'] + z['w'] + marge, z['y'] + h + marge
        while True:
            P = []
            for u0, u1, L in ((x0, x1, 1600), (y0, y1, 900)):
                lo, hi = (u1 * f - L) / (f - 1), u0 * f / (f - 1)
                P.append(None if lo > hi else min(max((u0 + u1) / 2, lo), hi))
            if None not in P or f <= 1.16: break
            f = round(f - 0.05, 2)
        # point fixe gardé DANS la page : au-delà, une bande de fond apparaît au bord (QA v4 : menu « … » à x 1717)
        cx = round(min(max(P[0] if P[0] is not None else 800, 0), 1600))
        cy = round(min(max(P[1] if P[1] is not None else 450, 0), 900))
    return [round(a, 2), round(a + entree, 2), round(c, 2), round(c + entree, 2), cx, cy, f]


ZOOMS = [
    # 11 : la formule « Somme de… » > Total (liste des colonnes)
    zoom(W(11, r'formule', 0.8) - 0.4, T(12, 0.6), 600, 500, 1.45, zone=union('formule', 'colonnes'), marge=40),
    # 13-14 : la fenêtre d'enregistrement (nom, description, collection)
    zoom(T(13, 1.5), T(14, 6.4), 800, 450, 1.4, zone='fenetre_dialog', marge=30),   # après le trajet vers « Nom »
    # 17-19 : l'expression personnalisée Share([Remise] > 0) et son nom
    zoom(W(17, r'expression', 3.3) + 0.4, T(19, 3.2), 600, 600, 1.45, zone=union('expression', 'formule'), marge=30),
    # 23-24 : « Résumer » > « Métriques » dans l'éditeur de requête
    zoom(W(23, r'resum', 0.4) + 0.3, max(T(24, 3.0), W(24, r'calcul', 1.6)),   # clic « Chiffre d'affaires » avant le dézoom (QA3 A8)
         500, 600, 1.45, zone='picker2', marge=40),
    # 32 : Dimensions disponibles (Catégorie, État)
    zoom(W(32, r'choisissez', 1.2) + 0.4, T(32, 6.2), 1300, 500, 1.3, zone='dimensions', marge=20),
    # 38 : la définition : Somme de Total -> Somme de Sous-total
    zoom(W(38, r'definition', 0.4) + 0.9, T(38, 4.6), 300, 500, 1.45, zone=union('definition'), marge=60),
]
ZOOMS = [z for z in ZOOMS if z]
ZOOMS.sort(key=lambda z: z[0])
for z, n in zip(ZOOMS, ZOOMS[1:]):
    if n[0] < z[3]:
        z[3] = round(n[0], 2); z[2] = round(max(z[1] + 0.3, n[0] - 0.5), 2)
segs = J(os.path.join(RAC, 'travail/metriques/anim/segments.json'))
PLANS = []
for s in segs:
    PLANS.append({'debut': s['debut'], 'fin': s['fin'], 'source': s['fichier'], 'decalage': round(-s['debut'], 3),
                  'fondu_entree': 0 if s['debut'] <= 0.01 else 0.4, 'fondu': 0.4})
cfg_p = os.path.join(ICI, 'config.json')
cfg = J(cfg_p)
cfg['montage']['plans_originaux'] = PLANS
cfg['montage']['zooms'] = ZOOMS
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
print(len(PLANS), 'plans de motion design,', len(ZOOMS), 'zooms ; durée', cfg['montage']['duree'])
for z in ZOOMS: print('  zoom', z)
