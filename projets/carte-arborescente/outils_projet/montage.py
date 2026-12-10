#!/usr/bin/env python3
"""Zooms du prototype (config.json > montage.zooms), calculés sur les créneaux de storyboard.json (mêmes estimations que
scenes.js : T(n, d) et W(n, mot)). Format composer.py : [entrée début, entrée fin, sortie début, sortie fin, cx, cy, facteur],
centres en px CSS (1600×900), amenés au centre de l'écran (fenêtre bloquée aux bords)."""
import json, os, re, unicodedata
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SB = json.load(open(os.path.join(P, 'storyboard.json'))); PH = {p['id']: p for p in SB['phrases']}
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
TP = json.load(open(os.path.join(P, 'temps.json'))) if os.path.exists(os.path.join(P, 'temps.json')) else None
MOTS = json.load(open(os.path.join(P, 'mots.json'))) if TP and os.path.exists(os.path.join(P, 'mots.json')) else None
ORDRE = [p['id'] for p in SB['phrases']]
def debut(n): return TP[str(n)] if TP else PH[n]['t']
def finP(n):
    k = ORDRE.index(n)
    return debut(ORDRE[k + 1]) if k + 1 < len(ORDRE) else (TP['_duree'] if TP else SB['duree'])
def T(n, d=0): return round(debut(n) + d, 2)
def W(n, motif, d=0):
    """même calcul que W() de scenes.js : mot Whisper (voix réelle) ou estimation au prorata des caractères"""
    if MOTS:
        a, b = debut(n) - 0.3, finP(n) + 0.3
        ms = [m for m in MOTS if a <= m[1] <= b]; txt, pos = '', []
        for w, s0, _ in ms:
            x = re.sub(r'[.,!?;:…«»]', '', norm(w))
            if txt and not re.match(r"[-']", x): txt += ' '
            pos.append((len(txt), s0)); txt += x
        m = re.search(motif, txt)
        if m: return round(max(s0 for i, s0 in pos if i <= m.start()) + d, 2)
    p = PH[n]; txt = norm(p['texte'].replace('«', '').replace('»', '')); m = re.search(motif, txt)
    fin = finP(n) - 0.4 if MOTS else p['fin_parole']
    return round(debut(n) + (fin - debut(n)) * m.start() / len(txt) + d, 2)
Z = [
    # éditeur : Résumer et ses fenêtres (somme, Payment, Plan, Account › Country), jusqu'à « Visualiser »
    [T(4, -0.9), T(4, -0.1), W(8, "visualiser", -0.9), W(8, "visualiser", -0.1), 640, 380, 1.25],
    # onglet « Données » : Regroupement, Sous-regroupement, Valeur, pastille ; sortie juste après « Account → Country »
    [T(24, -0.8), T(24, 0.0), W(25, 'premier', 0.5), W(25, 'premier', 1.2), 420, 380, 1.6],
    # onglet « Affichage » : les quatre interrupteurs et le clic ; sortie pour voir la carte sans valeurs de feuilles
    [T(27, -0.2), T(27, 0.6), W(28, 'nom des pays', -0.6), W(28, 'nom des pays', 0.1), 420, 330, 1.6],
]
c = json.load(open(os.path.join(P, 'config.json')))
c['montage']['zooms'] = Z
c['montage']['duree'] = TP['_duree'] if TP else SB['duree']                                   # durée = fin estimée de la dernière phrase + 1,5 s
c['montage']['fondu_fin'] = [c['montage']['duree'] + 1, c['montage']['duree'] + 2]       # pas de fondu au bleu : on reste sur la carte
json.dump(c, open(os.path.join(P, 'config.json'), 'w'), indent=1, ensure_ascii=False)
for z in Z: print(z)
