#!/usr/bin/env python3
"""Zooms et carte du montage -> config.json > montage.zooms / montage.cartes, calculés sur les créneaux des répliques
(temps.json si une voix existe, sinon storyboard.json) ; mots estimés comme W() de scenes.js.

Fenêtre 1600×900 posée à (160, 95) dans le cadre 1920×1080 (1 px CSS = 1,1111 px), zooms à POINT FIXE (x, y en px CSS).
Sans bande de fond (PIÈGES v59) : f = 1,4 -> x ∈ [360, 1080], y ∈ [214, 619] ; f = 1,6 -> x ∈ [240, 1200], y ∈ [142, 682] ;
f = 1,8 -> x ∈ [180, 1260], y ∈ [107, 714].
- FILTRE (1200, 330, ×1,6) : CSS visibles x 360-1440, y 70-678 (fenêtre « Filtre » sous le bouton, à droite) ;
- RESUME (1080, 560, ×1,4) : x 205-1440, y 99-793 (barre latérale « Résumer », listes « Somme de » et granularités) ;
- ENTETES (600, 180, ×1,8) : x 187-1146, y 32-572 (en-têtes Product ID → Created At et leurs fiches au survol) ;
- CHAMP (1200, 682, ×1,6) : x 360-1440, y 202-810 (liste déroulante « Type sémantique » comprise) (liste des champs et « Paramètres du champ » de Total).
"""
import json, os, re, sys, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(ICI)
tp = os.path.join(P, 'temps.json')
TP = json.load(open(tp))['phrases'] if os.path.exists(tp) else None
SB = {p['id']: p for p in json.load(open(os.path.join(P, 'storyboard.json')))['phrases']}
SC = {r['id']: r for r in json.load(open(os.path.join(P, 'script_fr.json')))['repliques']}
norm = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
ph = lambda i: TP[str(i)] if TP else SB[i]
T = lambda i, o=0: round(ph(i)['t'] + o, 3)
F = lambda i, o=0: round(ph(i)['fin'] + o, 3)
def W(i, motif, k=0, o=0):
    p = ph(i)
    if 'mots' in p:
        m = [w for w in p['mots'] if re.search(norm(motif), norm(w['m']), re.I)]
        return round(m[k]['d'] + o, 3) if len(m) > k else T(i, o)
    txt = norm(SC[i]['texte'].replace('«', '').replace('»', ''))
    pos = [mm.start() for mm in re.finditer(norm(motif), txt)]
    if len(pos) <= k: print('MOT INTROUVABLE', i, motif); return T(i, o)
    return round(p['t'] + (p['fin'] - p['t']) * pos[k] / len(txt) + o, 3)
FILTRE, RESUME, ENTETES, CHAMP = (1200, 330, 1.6), (1080, 560, 1.4), (600, 180, 1.8), (1200, 682, 1.6)
def zoom(a, b, c, e=0.7, s=0.7): return [a, a + e, b, b + s, *c]
Z = [
    zoom(W(3, 'donnees', 0, 0.6), F(6, -0.7), FILTRE),                 # liste des colonnes, Entre, raccourcis de date
    zoom(W(7, 'texte', 0, 0.4), F(8, 0.1), FILTRE),                # opérateurs de texte, Vrai / Faux (Accounts)
    zoom(W(9, 'calculs', 0, 0.4), W(11, 'mois', 0, 0.2), RESUME),  # Somme de…, granularités, clic « Mois » ; dézoom sur la courbe
    zoom(W(12, 'montant', 0, -0.4), W(14, 'Ici', 0, -0.8), ENTETES),   # en-têtes, Discount ($), Product ID ; sortie avant le menu
    zoom(T(17, 0.3), F(17, -0.7), ENTETES),                         # Total sans dollar
    zoom(W(18, 'Orders', 0, 0.6), F(20, -0.7), CHAMP),             # type de données, type sémantique, Convertir
    zoom(T(21, 0.2), F(21, 0.3), ENTETES),                         # Total ($)
]
c = json.load(open(os.path.join(P, 'config.json')))
c['montage']['zooms'] = Z
c['montage']['cartes'] = [{"image": "cartes/recap.png", "debut": T(22, -0.5), "fin": c['montage']['duree'] + 1, "fondu": 0.5}]
c['montage']['_zooms'] = __doc__.strip()
json.dump(c, open(os.path.join(P, 'config.json'), 'w'), indent=1, ensure_ascii=False)
for z in Z: print(z)
