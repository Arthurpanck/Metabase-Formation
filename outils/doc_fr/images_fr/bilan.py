#!/usr/bin/env python3
"""Bilan des images refaites en français : lit rapports/*.jsonl (dernier statut par image), vérifie que chaque image
« remplacee » diffère bien de l'original anglais, et écrit doc_fr/_images_fr.json (lu par doc_fr.py construire pour ne
pas écraser ces images lors d'une reconstruction).
  python3 outils/doc_fr/images_fr/bilan.py            (bilan + manifeste)
  python3 outils/doc_fr/images_fr/bilan.py --court    (décomptes seulement)
"""
import glob, hashlib, json, os, sys, collections
ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '../../..'))
ASSETS = os.path.join(RACINE, 'doc_fr/assets')
ORIG = os.environ.get('ORIGINAUX', '/home/user/originaux_en')

def h(p):
    return hashlib.sha1(open(p, 'rb').read()).hexdigest() if os.path.exists(p) else None

statut = {}
for f in sorted(glob.glob(os.path.join(ICI, 'rapports/*.jsonl'))):
    for ligne in open(f, encoding='utf-8'):
        ligne = ligne.strip()
        if not ligne: continue
        try: r = json.loads(ligne)
        except json.JSONDecodeError: continue
        # la ligne la plus récente l'emporte (horodatage t), quel que soit le fichier
        prec = statut.get(r['loc'])
        if prec and prec['t'] > r.get('t', ''): continue
        statut[r['loc']] = {'statut': r['statut'], 'note': r.get('note', ''), 'lot': os.path.basename(f)[:-6], 't': r.get('t', '')}

anomalies = []
for loc, r in statut.items():
    if r['statut'] == 'remplacee':
        o = os.path.join(ORIG, loc)
        if os.path.exists(o) and h(o) == h(os.path.join(ASSETS, loc)):
            anomalies.append(loc); r['statut'] = 'remplacee_mais_identique'

c = collections.Counter(r['statut'] for r in statut.values())
print('images traitées :', len(statut))
for k, v in c.most_common(): print(f'  {k:28s} {v}')
if anomalies: print('ANOMALIES (marquées remplacées mais identiques à l’original) :', *anomalies, sep='\n  ')
if '--court' in sys.argv: sys.exit()

man = {'remplacees': sorted(l for l, r in statut.items() if r['statut'] == 'remplacee'),
       'statuts': {l: {'statut': r['statut'], 'note': r['note']} for l, r in sorted(statut.items())}}
json.dump(man, open(os.path.join(RACINE, 'doc_fr/_images_fr.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('manifeste : doc_fr/_images_fr.json')
