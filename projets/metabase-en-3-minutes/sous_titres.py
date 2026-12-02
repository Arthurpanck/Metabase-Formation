#!/usr/bin/env python3
"""sous_titres_fr.json depuis script_fr.json (texte) et les fins de parole de chaque réplique.
Cartons de 2 lignes ≤ 42 caractères ; une réplique longue est découpée en cartons, au prorata du nombre de caractères.
  python3 sous_titres.py ../../travail/metabase-en-3-minutes/mots_voix_clips.json
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(HERE, 'script_fr.json')))['repliques']
W = json.load(open(sys.argv[1]))
L = 42


def lignes(txt):
    # ponctuation haute et guillemets français : jamais en début ou fin de ligne ; « … » cité jamais coupé
    import re
    txt = re.sub(r' ([:;!?»])', '\u00a0\\1', txt).replace('« ', '«\u00a0')
    txt = re.sub(r'«[^»]*»', lambda m: m.group(0).replace(' ', '\u00a0'), txt)
    out, cur = [], ''
    for m in txt.split(' '):
        if cur and len(cur) + 1 + len(m) > L: out.append(cur); cur = m
        else: cur = (cur + ' ' + m).strip()
    return out + [cur] if cur else out


ST = []
for i, r in enumerate(R):
    deb = r['t']; nxt = R[i + 1]['t'] if i + 1 < len(R) else 1e9
    fin = max([w[1] for w in W if deb - 0.3 <= w[0] < nxt - 0.2] + [deb + 0.8])
    ls = lignes(r['texte']); cartons = [ls[k:k + 2] for k in range(0, len(ls), 2)]
    n = sum(len(' '.join(c)) for c in cartons); t = deb
    for c in cartons:
        d = (fin - deb) * len(' '.join(c)) / n
        ST.append([round(t, 2), round(min(t + d, nxt - 0.05), 2), '\\N'.join(c).replace('\u00a0', ' ')]); t += d
doc = "[debut, fin, texte] en secondes (timeline finale = voix assemblée), \\N = saut de ligne, ≤ 42 caractères par ligne ; non rendus à l'image. Texte = script_fr.json (texte, pas texte_oral). Généré par sous_titres.py."
json.dump({'_doc': doc, 'sous_titres': ST}, open(os.path.join(HERE, 'sous_titres_fr.json'), 'w'), ensure_ascii=False, indent=1)
print(len(ST), 'cartons')
