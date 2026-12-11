#!/usr/bin/env python3
"""Cale la voix sur les gestes annoncés (retards(.debug).json : entrées « mot » = [réplique, motif], t_mot, reel).
écart = instant du geste - début du mot qui l'annonce ; cible 0,45 s. Au-delà de 1,0 s : silence (écart - 0,45) inséré
avant la proposition du mot (après . : ; ! ? …, jamais après une virgule ; un seul silence par endroit, ≤ 1,5 s par réplique) ; si le groupe commence la réplique,
la pause de la réplique précédente est allongée. Écrit coupures.json et pauses_en_plus.json ; affiche les écarts.
  python3 synchroniser.py retards.debug.json"""
import json, os, sys
ICI = os.path.dirname(os.path.abspath(__file__))
J = lambda f: json.load(open(os.path.join(ICI, f)))
R = J(sys.argv[1]); T = {int(k): v for k, v in J('temps.json').items()}; MOTS = J('mots.json')
SB = {p['id']: p for p in J('storyboard.json')['phrases']}; SV = {p['id']: p for p in J('storyboard_voix.json')['phrases']}
ordre = [k for t, k in sorted((v, k) for k, v in T.items())]
CP = {int(k): v for k, v in (J('coupures.json').items() if os.path.exists(os.path.join(ICI, 'coupures.json')) else [])}
PLUS = {int(k): v for k, v in J('pauses_en_plus.json').items()} if os.path.exists(os.path.join(ICI, 'pauses_en_plus.json')) else {}
def clip_t(n, t_abs):          # instant dans la voix -> instant dans le clip propre (sans les silences déjà insérés)
    t = t_abs - (T[n] - 0.06)
    for tc, sil in sorted(CP.get(n, [])):
        if t > tc + sil: t -= sil
        elif t > tc: t = tc
    return t
PONCT_FORTE = ('.', ':', ';', '!', '?', '…')
pire, ajout = 0, {}
for r in sorted([r for r in R if r.get('mot')], key=lambda r: r['reel']):
    n = r['mot'][0]; ecart = r['reel'] - r['t_mot']; pire = max(pire, ecart)
    print(f"{n:2d} /{r['mot'][1]}/ mot {r['t_mot']:7.2f} geste {r['reel']:7.2f} écart {ecart:+.2f}" + ('  <-' if ecart > 1.0 else ''))
    if ecart <= 1.0: continue
    mots = [w for w in MOTS if T[n] - 0.2 <= w[1] <= SV[n]['fin'] + 0.1]
    idx = min(range(len(mots)), key=lambda i: abs(mots[i][1] - r['t_mot']))
    # ponctuation prise dans le TEXTE de la réplique (Whisper en perd souvent : « produit ? » -> « produit »)
    toks = []
    for w in (SB[n].get('texte_oral') or SB[n]['texte']).split():
        if any(ch.isalnum() for ch in w): toks.append(w)
        elif toks: toks[-1] += w
    ponct = [t.rstrip('»" ') for t in toks] if len(toks) == len(mots) else [m[0].rstrip() for m in mots]
    k = idx
    while k > 0:
        p = ponct[k - 1]
        if p.endswith(PONCT_FORTE): break   # jamais après une virgule : pas de voix hachée au milieu d'un groupe
        k -= 1
    if k == 0 and any(e.get('mot', [0])[0] == n and e['t_mot'] < r['t_mot'] - 0.05 for e in R):
        print('     -> NON CONVERGENT (geste plus tôt dans la même phrase) : avancer la chaîne de gestes dans scenes.js'); continue
    deja = sum(s for (kk, s) in ajout.get(n, []) if kk <= k)
    sil = round(ecart - 0.45 - deja, 2)
    if sil < 0.3: continue
    ajout.setdefault(n, []).append((k, sil))
    if k == 0:
        prev = ordre[ordre.index(n) - 1]
        if PLUS.get(prev, 0) + sil > 3.0:   # au-delà, la chaîne de gestes part sans doute du début de la réplique : rallonger ne sert à rien
            print(f'     -> NON CONVERGENT (pause après {prev} déjà de {PLUS.get(prev, 0):.2f} s) : avancer la chaîne de gestes'); continue
        PLUS[prev] = round(PLUS.get(prev, 0) + sil, 2); print(f'     -> pause après {prev} + {sil:.2f}')
    else:
        tc = round(clip_t(n, (mots[k - 1][2] + mots[k][1]) / 2), 3)
        if any(abs(c[0] - tc) < 0.1 for c in CP.get(n, [])):   # un silence déjà inséré ici n'a pas suffi : il ne suffira pas
            print(f'     -> NON CONVERGENT (silence déjà inséré avant « {mots[k][0]} ») : avancer la chaîne de gestes'); continue
        sil = min(sil, round(1.5 - sum(c[1] for c in CP.get(n, [])), 2))   # au plus 1,5 s de silences par réplique
        if sil < 0.3: print('     -> plafond de 1,5 s de silence atteint pour la réplique'); continue
        CP.setdefault(n, []).append([tc, sil]); print(f'     -> silence {sil:.2f} s avant « {mots[k][0]} » ({tc:.2f} s du clip)')
json.dump({str(k): v for k, v in sorted(CP.items())}, open(os.path.join(ICI, 'coupures.json'), 'w'), indent=1)
json.dump({str(k): v for k, v in sorted(PLUS.items())}, open(os.path.join(ICI, 'pauses_en_plus.json'), 'w'), indent=1)
print(f'écart max {pire:.2f} s')
