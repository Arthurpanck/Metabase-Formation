#!/usr/bin/env python3
"""sous_titres_fr.json recalé sur la voix réelle (temps.json) : chaque réplique (texte) coupée aux pauses en blocs de
≤ 2 lignes de 42 caractères, durée répartie au prorata des caractères entre le début et la fin de la voix.
DECALAGE : miniature d'ouverture ajoutée par habiller.py (2,5 s mesurées sur la vidéo finale, image et son)."""
DECALAGE = 2.5
import json, os, re, textwrap
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TP = json.load(open(os.path.join(P, 'temps.json')))['phrases']
S = json.load(open(os.path.join(P, 'script_fr.json')))['repliques']
out = []
for r in S:
    p = TP[str(r['id'])]; t0, t1 = p['t'] + DECALAGE, p['fin_voix'] + DECALAGE
    morceaux, cur = [], ''
    for m in re.split(r'(?<=[.:?!,;…])\s+', r['texte']):
        if cur and len(cur) + 1 + len(m) > 84: morceaux.append(cur); cur = m
        else: cur = (cur + ' ' + m).strip()
    if cur: morceaux.append(cur)
    tot = sum(len(m) for m in morceaux); t = t0
    for m in morceaux:
        d = (t1 - t0) * len(m) / tot
        out.append([round(t, 2), round(t + d, 2), '\\N'.join(textwrap.wrap(m, 42))])
        t += d
json.dump({"_doc": "[debut, fin, texte] en secondes sur la vidéo finale habillée (miniature d'ouverture de 2,5 s comprise) ; recalé sur la voix réelle par outils_projet/sous_titres.py ; mêmes mots que script_fr.json (libellés FR entre « »). Fourni, non incrusté.",
           "sous_titres": out}, open(os.path.join(P, 'sous_titres_fr.json'), 'w'), ensure_ascii=False, indent=1)
print(len(out), 'sous-titres', max(len(l) for s in out for l in s[2].split('\\N')), 'car. max par ligne')
