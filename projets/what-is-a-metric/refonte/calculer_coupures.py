#!/usr/bin/env python3
"""Retards des gestes (retards(.debug).json, scenes.js) -> silences à insérer dans les répliques (coupures.json).
Pour chaque geste en retard de plus de 0,8 s sur l'instant voulu : le mot déclencheur = dernier mot de la réplique qui
commence avant l'instant voulu (mots.json) ; un silence (retard - 0,35 s, moins ce qui a déjà été inséré plus tôt dans la
même réplique) est inséré avant ce mot. Les pauses en plus de la réplique sont diminuées d'autant (la voix est plus longue).
  python3 calculer_coupures.py retards.debug.json"""
import json, os, sys, subprocess
ICI = os.path.dirname(os.path.abspath(__file__))
J = lambda f: json.load(open(os.path.join(ICI, f)))
R = J(sys.argv[1]); T = {int(k): v for k, v in J('temps.json').items()}; MOTS = J('mots.json')
SB = {p['id']: p for p in J('storyboard.json')['phrases']}
SV = {p['id']: p for p in J('storyboard_voix.json')['phrases']}
ids = sorted((v, k) for k, v in T.items())
CP = {int(k): v for k, v in (J('coupures.json').items() if os.path.exists(os.path.join(ICI, 'coupures.json')) else [])}
PLUS = {int(k): v for k, v in J('pauses_en_plus.json').items()}
# clips déjà coupés : instant dans la voix -> instant dans le clip propre (sans les silences déjà insérés)
def clip_t(n, t_abs):
    t = t_abs - (T[n] - 0.06)
    for tc, sil in sorted(CP.get(n, [])):
        if t > tc + sil: t -= sil
        elif t > tc: t = tc
    return t
ajout = {}
for r in sorted(R, key=lambda r: r['voulu']):
    if r['retard'] < 0.8: continue
    n = [k for t, k in ids if t <= r['voulu'] + 0.01][-1]
    if r['voulu'] > SV[n]['fin']: continue   # geste après la voix : affaire de pause (ajuster_temps.py)
    fin_n = min([t for t, k in ids if t > T[n]] + [1e9])
    mots = [w for w in MOTS if T[n] - 0.2 <= w[1] <= r['voulu'] + 0.05 and w[1] < min(fin_n, SV[n]['fin']) - 0.15]
    if len(mots) < 2: continue
    # coupe à la dernière ponctuation (pause naturelle) avant le mot déclencheur : jamais au milieu d'un groupe de mots
    tous = [x for x in MOTS if T[n] - 0.2 <= x[1] < min(fin_n, SV[n]['fin']) - 0.05]
    k = len(mots) - 1
    while k > 0 and not tous[k - 1][0].rstrip().endswith((',', '.', ':', ';', '!', '?', '…')): k -= 1
    if k == 0: continue
    w = tous[k]
    deja = sum(s for _, s in ajout.get(n, []))
    sil = round(r['retard'] - 0.35 - deja, 2)
    if sil < 0.4: continue
    tc = round(clip_t(n, (tous[k - 1][2] + w[1]) / 2), 3)
    l = ajout.setdefault(n, [])
    if l and abs(l[-1][0] - tc) < 0.05: l[-1][1] = round(l[-1][1] + sil, 2)
    else: l.append([tc, sil])
    print(f'réplique {n:2d} : « {w[0]} » ({w[1]:.2f} s) geste {r["quoi"]} en retard de {r["retard"]:.2f} -> silence {sil:.2f} s à {tc:.2f} s du clip')
for n, l in ajout.items():
    CP.setdefault(n, []).extend(l)
    tot = sum(s for _, s in l)
    base = SB[n]['pause'] - PLUS.get(n, 0)
    PLUS[n] = round(max(PLUS.get(n, 0) - tot, -(base - 0.6)), 2)
json.dump({str(k): v for k, v in sorted(CP.items())}, open(os.path.join(ICI, 'coupures.json'), 'w'), indent=1)
json.dump({str(k): v for k, v in sorted(PLUS.items())}, open(os.path.join(ICI, 'pauses_en_plus.json'), 'w'), indent=1)
