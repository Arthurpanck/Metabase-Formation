#!/usr/bin/env python3
"""Instants des clics du scénario de projets/sql-ordre-cte-decoupage (scenes.js n'a aucun instant en dur : W(id, motif,
k, off), T(id, off), F(id, off) sont évalués sur temps.json, comme le fait scenes.js), décalés de la miniature (+2,5 s).

Usage : python3 clics.py [--decalage 2.5]   -> une ligne par clic (instant vidéo, appel, durée du trajet) puis la liste
        à passer à vitesse_curseur.py --clics
"""
import json, re, sys, unicodedata
from pathlib import Path

P = Path(__file__).resolve().parents[3] / 'projets' / 'sql-ordre-cte-decoupage'
dec = float(sys.argv[sys.argv.index('--decalage') + 1]) if '--decalage' in sys.argv else 2.5
TEMPS = json.load(open(P / 'temps.json'))['phrases']
src = (P / 'scenes.js').read_text()


def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower()


def T(i, off=0): return TEMPS[str(i)]['t'] + off
def F(i, off=0): return TEMPS[str(i)]['fin'] + off


def W(i, motif, k=0, off=0):
    m = [w for w in TEMPS[str(i)]['mots'] if re.search(norm(motif), norm(w['m']), re.I)]
    return (m[k]['d'] if len(m) > k else T(i)) + off


out = []
for n, ligne in enumerate(src.splitlines(), 1):
    for mt in re.finditer(r'(clickAt|finLigne|selectionLigne)\((\w\([^()]*\))(.*)', ligne):
        expr = mt.group(2).replace("'", '"')
        try:
            t = eval(expr, {'W': W, 'T': T, 'F': F})
        except Exception:
            continue
        dur = re.search(r'dur:?\s*([\d.]+)', mt.group(3))
        if mt.group(1) != 'clickAt':
            a = [x.strip() for x in mt.group(3).split(')')[0].split(',') if x.strip()]
            dur = a[1] if len(a) > 1 else '0.5'
        else:
            dur = dur.group(1) if dur else '?'
        out.append((t + dec, n, mt.group(1), expr, dur))
out.sort()
for t, n, f, e, d in out:
    print(f'{t:8.2f}  l.{n:<4d} {f:15s} {e:32s} trajet {d}')
print(','.join(f'{t:.2f}' for t, *_ in out))
