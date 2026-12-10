#!/usr/bin/env python3
"""sous_titres_fr.json depuis script_fr.json : chaque réplique coupée aux pauses en blocs de ≤ 2 lignes de 42 caractères,
durée répartie au prorata des caractères dans le créneau de la réplique. Créneaux : temps.json (voix réelle, si un doublage
est fait) sinon storyboard.json (14 car./s). Les « » sont gardés (libellés de l'écran)."""
import json, os, re, textwrap
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.load(open(os.path.join(P, 'script_fr.json')))['repliques']
tp = os.path.join(P, 'temps.json')
if os.path.exists(tp):
    TP = json.load(open(tp))['phrases']; cren = lambda i: (TP[str(i)]['t'], TP[str(i)]['fin_voix'])
else:
    SB = {p['id']: p for p in json.load(open(os.path.join(P, 'storyboard.json')))['phrases']}; cren = lambda i: (SB[i]['t'], SB[i]['fin'] + 0.45)
NB = '\u00a0'
def typo(x):   # espaces insécables : jamais de « ou de : seuls en bout de ligne
    x = re.sub(r'«\s*', '«' + NB, x); x = re.sub(r'\s*»', NB + '»', x)
    x = re.sub(r'«[^»]*»', lambda m: m.group(0).replace(' ', NB), x)   # un libellé cité n'est jamais coupé
    return re.sub(r'\s+([:;?!])', NB + r'\1', x)
out = []
for r in S:
    t0, t1 = cren(r['id'])
    morceaux, cur = [], ''
    for m in re.split(r'(?<=[.:?!;…])\s+', r['texte']):
        if cur and len(cur) + 1 + len(m) > 72: morceaux.append(cur); cur = m
        else: cur = (cur + ' ' + m).strip()
    if cur: morceaux.append(cur)
    # bloc encore trop long : coupe à la virgule la plus proche du milieu
    fin = []
    for m in morceaux:
        while len(m) > 76:
            v = [k for k, c in enumerate(m) if c in ',:;' and 20 < k < 76]
            k = min(v, key=lambda k: abs(k - len(m) / 2)) if v else m.rfind(' ', 0, 76)
            fin.append(m[:k + 1].strip()); m = m[k + 1:].strip()
        fin.append(m)
    tot = sum(len(m) for m in fin); t = t0
    for m in fin:
        d = (t1 - t0) * len(m) / tot
        out.append([round(t, 2), round(t + d - 0.04, 2), '\\N'.join(textwrap.wrap(typo(m), 42, break_long_words=False, break_on_hyphens=False))])
        t += d
json.dump({"_doc": "[debut, fin, texte] en secondes sur la vidéo finale ; outils_projet/sous_titres.py ; mêmes mots que script_fr.json.",
           "sous_titres": out}, open(os.path.join(P, 'sous_titres_fr.json'), 'w'), ensure_ascii=False, indent=1)
print(len(out), 'sous-titres', max(len(l) for s in out for l in s[2].split('\\N')), 'car. max par ligne',
      max(s[2].count('\\N') + 1 for s in out), 'lignes max')
