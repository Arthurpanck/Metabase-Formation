#!/usr/bin/env python3
"""Écrit dans config.json le montage qui dépend de la voix et du motion design rendu (repris de what-is-a-metric/refonte) :
  - montage.plans_originaux : segments de motion design (travail/sql-briques/anim/segments.json, anim/rendre.js --segments),
    posés plein cadre par-dessus la prise Metabase, fondus de 0,4 s ;
  - montage.zooms : zooms caméra (points fixes en px CSS du viewport) calés sur les mots de la voix.
Usage : python3 montage.py"""
import json, os, re, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(ICI, '..'); RAC = os.path.join(P, '../..')
J = lambda f: json.load(open(f))
TEMPS = J(os.path.join(P, 'temps.json')); MOTS = J(os.path.join(P, 'mots.json'))
ORDRE = [p['id'] for p in J(os.path.join(P, 'storyboard.json'))['phrases']]
nrm = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
T = lambda n, d=0.0: TEMPS[str(n)] + d
def W(n, motif, d=0.0, k=0):
    i = ORDRE.index(n); a, b = T(n) - 0.3, (TEMPS[str(ORDRE[i + 1])] if i + 1 < len(ORDRE) else 1e9) + 0.3
    m = [s for w, s, e in MOTS if a <= s <= b and re.search(motif, nrm(w))]
    if len(m) > k: return m[k] + d
    print(f'mot {motif} absent de {n} : défaut'); return T(n, d)
def zoom(a, c, cx, cy, f, entree=0.6):
    return [round(a, 2), round(a + entree, 2), round(c, 2), round(c + entree, 2), cx, cy, f]
segs = J(os.path.join(RAC, 'travail/sql-briques/anim/segments.json'))
# prise filmée en 1024×576 CSS (code ≈ 24 px à la sortie) ; pendant les démos de l'éditeur SQL (les 4 premiers intervalles
# entre deux plans animés ; pas le pont), zoom ×1,13 de point fixe (80, 576) : code ≈ 28 px ; le compteur de lignes du
# pied (x 700-895) reste dans le cadre (visible x 9 à 915) et le titre « Nouvelle question » (y 76-96) n'est pas coupé
# (visible à partir de y 66). Entrée et sortie du zoom
# sous les plans animés (invisibles).
ZOOMS = [zoom(segs[i]['fin'] - 1.0, segs[i + 1]['debut'] + 0.45, 80, 576, 1.13) for i in range(4)]
PLANS = [{'debut': s['debut'], 'fin': s['fin'], 'source': s['fichier'], 'decalage': round(-s['debut'], 3),
          'fondu_entree': 0 if s['debut'] <= 0.01 else 0.4, 'fondu': 0.4} for s in segs]
cfg_p = os.path.join(P, 'config.json'); cfg = J(cfg_p)
cfg['montage']['plans_originaux'] = PLANS; cfg['montage']['zooms'] = ZOOMS
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
print(len(PLANS), 'plans de motion design,', len(ZOOMS), 'zooms ; durée', cfg['montage']['duree'])
