#!/usr/bin/env python3
"""Propose les retouches de lisibilité (règle 7) d'une vidéo rendue, à partir du suivi du curseur (vitesse_curseur.py
--json) et des clics du scénario (scenes.js), et écrit une spec partielle pour outils/montage/ralentir.py.

Usage : python3 proposer_ralentis.py suivi.json scenes.js[,autre.js] [--decalage a:b:d,...] [--zooms a-b,...]
                                     [--max t] [--sortie prop.json]
  --decalage a:b:d : les instants du scénario entre a et b sont décalés de d dans la vidéo (coupe faite avant)
  --zooms          : transitions de zoom (instants vidéo) : pas de gel dedans (l'image bougerait par à-coups)

Règles (maj_debutant/CONSIGNE.md, règle 7) :
  - trajet du curseur (mesuré sur la vidéo) de corde ≥ 200 px : durée ≥ max(0,6 s, corde / 900 px/s), et vitesse de
    pointe (sur 1/10 s) ≤ 1 600 px/s dès 150 px, sinon ralenti (facteur ≤ 3) ; corde 100-200 px : ≥ 0,35 s ; un trajet presque instantané (≤ 0,1 s, ≥ 250 px) est un SAUT : à
    recomposer (ralentir.py, « trajets »), signalé seulement ;
  - clic (scénario : clickAt / clic, l'arrivée réelle est relevée sur la vidéo) : arrêt ≥ 0,4 s avant le clic et
    ≥ 0,8 s depuis le clic précédent, sinon image figée juste avant le clic (voir plus bas) ;
  - un clic qui suit un trajet calme (≥ 0,5 s, < 700 px/s) et isolé (≥ 0,8 s du précédent) n'est pas retouché ;
  - ralentis de facteur < 1,25 et gels de moins de 0,2 s ignorés (imperceptibles).
"""
import json, math, re, sys


def main():
    a = sys.argv[1:]
    suivi, fichiers = json.load(open(a[0])), a[1].split(',')
    opt = dict(zip(a[2::2], a[3::2]))
    dec = [tuple(map(float, x.split(':'))) for x in opt.get('--decalage', '').split(',') if x]
    zooms = [tuple(map(float, x.split('-'))) for x in opt.get('--zooms', '').split(',') if x]
    tmax = float(opt.get('--max', 1e9))
    vid = lambda t: next((t + d for x, y, d in dec if x <= t <= y), t)
    dans_zoom = lambda t: any(x - 0.05 <= t <= y + 0.05 for x, y in zooms)
    traj = [t for t in suivi['trajets'] if t['fin'] <= tmax]
    ral, sauts = [], []
    for t in traj:
        c, d = t['corde'], t['duree']
        if dans_zoom((t['debut'] + t['fin']) / 2):
            continue
        if d <= 0.1 + 1e-6 and c >= 250:
            sauts.append(t); continue
        besoin = max(0.6, c / 900) if c >= 200 else (0.35 if c >= 100 else 0)
        f = max(besoin / (d + 0.06) if besoin else 0, t['pointe'] / 1600 if c >= 150 else 0)
        if f >= 1.25:
            ral.append(dict(debut=round(t['debut'] - 0.03, 3), fin=round(t['fin'] + 0.03, 3),
                            facteur=round(min(3.0, f), 2), _corde=c, _duree=d))
    ral.sort(key=lambda r: r['debut']); fus = []
    for r in ral:                    # ralentis qui se touchent : fusionnés (facteur le plus fort)
        if fus and r['debut'] <= fus[-1]['fin'] + 0.01:
            fus[-1]['fin'] = max(fus[-1]['fin'], r['fin']); fus[-1]['facteur'] = max(fus[-1]['facteur'], r['facteur'])
            fus[-1]['_corde'] = max(fus[-1]['_corde'], r['_corde']); fus[-1]['_duree'] += r['_duree']
        else:
            fus.append(dict(r))
    ral = fus
    clics = []
    for f in fichiers:
        for l in open(f):
            if l.strip().startswith('//') or 'function' in l:
                continue
            for m in re.finditer(r'\b(clickAt|clic)\(\s*([\d.]+)\s*,', l):
                t = vid(float(m.group(2)))
                if t <= tmax and all(abs(t - x) > 0.02 for x in clics):
                    clics.append(t)
    clics.sort()
    gels, prec = [], None
    for t in clics:
        # arrivée réelle : fin du dernier trajet du curseur qui se termine avant t + 0,4 (déjà immobile : pas de gel)
        av = [x for x in traj if x['fin'] <= t + 0.4]
        arr = av[-1]['fin'] if av else t
        calme = av and av[-1]['duree'] >= 0.5 and av[-1]['moy'] < 700
        clic = max(t, arr) + 0.1
        manque = 0.4 - (clic - arr)
        if prec is not None and clic - prec + max(0, manque) < 0.8:
            manque = max(manque, 0.8 - (clic - prec))
        isole = prec is None or clic - prec >= 0.8
        if manque >= 0.2 and not (calme and isole) and not dans_zoom(arr + 0.03):
            gels.append(dict(t=round(arr + 0.03, 3), duree=round(manque, 2)))
        prec = clic
    # un gel ne doit pas tomber dans un ralenti : on le place juste après
    for g in gels:
        for r in ral:
            if r['debut'] < g['t'] < r['fin']:
                g['t'] = round(r['fin'] + 0.005, 3)
    gels.sort(key=lambda g: g['t']); gg = []
    for g in gels:
        if gg and g['t'] - gg[-1]['t'] < 0.05:
            gg[-1]['duree'] = max(gg[-1]['duree'], g['duree'])
        else:
            gg.append(g)
    gels = gg
    print(f"{len(ral)} ralentis (+{sum((r['fin'] - r['debut']) * (r['facteur'] - 1) for r in ral):.1f} s), "
          f"{len(gels)} gels (+{sum(g['duree'] for g in gels):.1f} s), {len(sauts)} sauts")
    for r in ral:
        print(f"  ralenti {r['debut']:7.2f}-{r['fin']:7.2f} ×{r['facteur']}  (corde {r['_corde']} px en {r['_duree']} s)")
    for g in gels:
        print(f"  gel     {g['t']:7.2f} +{g['duree']}")
    for s in sauts:
        print(f"  SAUT    {s['debut']:7.2f}-{s['fin']:7.2f}  corde {s['corde']} px  ({s['x0']},{s['y0']}) -> ({s['x1']},{s['y1']})")
    if '--sortie' in opt:
        json.dump(dict(gels=gels, ralentis=[{k: v for k, v in r.items() if not k.startswith('_')} for r in ral],
                       sauts=sauts), open(opt['--sortie'], 'w'), indent=1)


if __name__ == '__main__':
    main()
