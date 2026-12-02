#!/usr/bin/env python3
"""Régénère sous_titres_fr.json depuis script_fr.json (texte écrit) et les créneaux de storyboard.json :
blocs de 2 lignes de 42 caractères au plus, durée au prorata des caractères, sans couper un libellé « … »."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
sb = json.load(open(os.path.join(HERE, 'storyboard.json')))['phrases']
sc = json.load(open(os.path.join(HERE, 'script_fr.json')))['repliques']
L = 42


def jetons(t):   # mots, un libellé « … » restant d'un seul tenant
    return re.findall(r'«[^»]*»[^\s]*|\S+', t)


def lignes(js):
    out, cur = [], ''
    for j in js:
        e = (cur + ' ' + j).strip()
        if len(e) <= L or not cur: cur = e
        else: out.append(cur); cur = j
    return out + ([cur] if cur else [])


blocs = []
for p, r in zip(sb, sc):
    ls = lignes(jetons(r['texte']))
    groupes = [ls[i:i + 2] for i in range(0, len(ls), 2)]
    tot = sum(len(' '.join(g)) for g in groupes); t = p['t']; d = p['fin'] - p['t']
    for g in groupes:
        dd = d * len(' '.join(g)) / tot
        blocs.append([round(t, 2), round(t + dd, 2), '\\N '.join(g)]); t += dd
json.dump({'_doc': "[debut, fin, texte] en secondes, \\N = saut de ligne, ≤ 2 lignes de 42 caractères ; générés par "
           "sous_titres.py depuis script_fr.json et storyboard.json ; non incrustés à l'image.", 'sous_titres': blocs},
          open(os.path.join(HERE, 'sous_titres_fr.json'), 'w'), ensure_ascii=False, indent=1)
print(len(blocs), 'sous-titres')
