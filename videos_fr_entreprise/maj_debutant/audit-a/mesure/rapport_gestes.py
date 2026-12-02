import json, sys
G = sorted(json.load(open(sys.argv[1])), key=lambda g: g['tl'])
for g in G:
    if g.get('dist') in (None, 0) and g.get('mes') is None: continue
    d = g.get('dist'); dur = g['dur']
    if d is None: print(f"  ?   {g['tl']:7.2f} {g['g']:6s} dur {dur:.2f} {g.get('mes')} {g['cible'][:50]}"); continue
    v = d / dur
    flag = '!!' if (d >= 250 and dur < 0.6) or v > 1100 else ('! ' if (d >= 150 and dur < 0.6) or v > 800 else '  ')
    if flag.strip() or '-v' in sys.argv:
        print(f"{flag}  {g['tl']:7.2f} {g['g']:6s} dur {dur:.2f} mes {g.get('duree_mesuree')} {d:5d}px {v:5.0f}px/s score {g.get('score_min')} {g['cible'][:55]}")
