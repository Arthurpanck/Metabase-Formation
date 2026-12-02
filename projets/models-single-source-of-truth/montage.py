#!/usr/bin/env python3
"""Écrit dans config.json le montage qui dépend de la voix (temps.json, mots.json) et du motion design rendu :
  - montage.plans_originaux : les segments de motion design (travail/r6/anim/segments.json, anim/rendre.js --segments),
    posés plein cadre par-dessus la prise Metabase, fondus enchaînés de 0,4 s vers la démo ;
  - montage.zooms : zooms caméra calés sur les mots de la voix (points fixes en px CSS du viewport 1600×900).
Relu juste avant l'écriture ; aucune autre clé n'est modifiée.  Usage : python3 montage.py
"""
import json, os, re, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.join(ICI, '../..')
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
    # 22 : condition de jointure Feedback (Account ID = Account ID)
    zoom(W(22, r'identifiant', 4.0) - 0.8, T(23, -0.2), 860, 600, 1.5, zone='jointure', marge=200),
    # 23 : « Jointure interne » (menu des types de jointure)
    zoom(T(23, 0.0), fin(23) - 0.6, 300, 640, 1.5, zone=union('typejointure'), marge=120),
    # 26 : l'expression « Compte à forte valeur » (jusqu'au nom)
    zoom(T(26, 0.0), T(27, -0.4), 380, 380, 1.5, zone='expr1'),
    # 27 : l'expression « Client satisfait »
    zoom(T(27, 0.7), fin(27) - 0.6, 560, 560, 1.5, zone='expr2'),
    # 42 : menu « … » > Transformer en modèle, puis 43 : la fenêtre
    zoom(W(42, r'modele', 2.4) + 0.2, W(42, r'transformer', 4.6) + 0.4, 1480, 140, 1.6, zone='menu', marge=60),
    zoom(T(43, 0.0), fin(43) - 0.5, 800, 450, 1.35, zone='dialogue'),
    # 51-54 : panneau des métadonnées
    zoom(T(51, 0.3), fin(54) - 0.7, 1600, 150, 1.35),
    # 58 : la liste des colonnes et la description au survol
    zoom(fin(58) - 3.6, fin(58) - 0.1, 260, 170, 1.4, zone=union('liste', 'colonnes'), marge=30),
    # 63 : le SQL de la question
    zoom(W(63, r'sql', 3.4) + 0.9, fin(63) - 0.5, 1450, 380, 1.55),
]

# zooms consécutifs : le précédent sort entièrement avant que le suivant n'entre (pas de chevauchement)
ZOOMS.sort(key=lambda z: z[0])
for z, n in zip(ZOOMS, ZOOMS[1:]):
    if n[0] < z[3]:
        z[3] = round(n[0], 2); z[2] = round(max(z[1] + 0.3, n[0] - 0.5), 2)
segs = J(os.path.join(RAC, 'travail/r6/anim/segments.json'))
PLANS = []
for s in segs:
    PLANS.append({'debut': s['debut'], 'fin': s['fin'], 'source': s['fichier'], 'decalage': round(-s['debut'], 3),
                  'fondu_entree': 0 if s['debut'] <= 0.01 else 0.4, 'fondu': 0.4})
cfg_p = os.path.join(ICI, 'config.json')
cfg = J(cfg_p)
cfg['montage']['plans_originaux'] = PLANS
cfg['montage']['zooms'] = ZOOMS
cfg['montage']['_plans'] = 'motion design (anim/anim.html rendu par anim/rendre.js --segments), montage.py'
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
print(len(PLANS), 'plans de motion design,', len(ZOOMS), 'zooms ; durée', cfg['montage']['duree'])
for z in ZOOMS: print('  zoom', z)
