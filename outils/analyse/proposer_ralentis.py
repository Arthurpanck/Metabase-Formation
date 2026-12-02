#!/usr/bin/env python3
"""Propose les retouches de lisibilité (règle 7) d'une vidéo rendue, à partir du suivi du curseur (vitesse_curseur.py
--json) et des clics du scénario (scenes.js), et écrit une spec partielle pour outils/montage/figer_ralentir.py.

Usage : python3 proposer_ralentis.py suivi.json scenes.js[,autre.js] [--decalage a:b:d,...] [--zooms a-b,...]
                                     [--max t] [--sortie prop.json]
  --decalage a:b:d : les instants du scénario entre a et b sont décalés de d dans la vidéo (coupe faite avant)
  --zooms          : transitions de zoom (instants vidéo) : pas de gel dedans (l'image bougerait par à-coups)
  --recomposer video.mp4 : les trajets très rapides (pointe > 2 500 px/s, ≥ 250 px) et les sauts sont relevés à 30 i/s
                     et proposés en « trajets » recomposés (ralentir.py) : un ralenti à images répétées y serait saccadé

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


def gris(video, t):
    import subprocess
    import numpy as np
    t = max(0.0, round(t * 30) / 30 - 0.002)
    t0 = max(0.0, t - 1.0)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-i', video, '-ss', f'{t - t0:.3f}', '-frames:v', '1', '-f', 'rawvideo',
                          '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(1080, 1920).astype(int)


def boite(F, x, y):
    return F[max(0, int(y) - 6):int(y) + 50, max(0, int(x) - 6):int(x) + 40]


def recaler(video, a, b):
    """le suivi peut dater une image à ±1/30 s près : t0 = dernière image où le curseur est encore immobile en a,
    t1 = première image où il est arrivé et immobile en b"""
    import numpy as np
    ims = {k: gris(video, a[0] + k / 30) for k in range(-2, 3)}
    t0 = a[0]
    for k in (1, 0, -1):
        if boite(ims[k], a[1], a[2]).min() < 70 and np.abs(boite(ims[k], a[1], a[2]) - boite(ims[k - 1], a[1], a[2])).max() < 30:
            t0 = a[0] + k / 30; break
    ims = {k: gris(video, b[0] + k / 30) for k in range(-1, 4)}
    t1 = b[0]
    for k in (-1, 0, 1, 2):
        if boite(ims[k], b[1], b[2]).min() < 70 and np.abs(boite(ims[k], b[1], b[2]) - boite(ims[k + 1], b[1], b[2])).max() < 30:
            t1 = b[0] + k / 30; break
    return [round(t0, 3)] + list(a[1:]), [round(t1, 3)] + list(b[1:])


def curseur_net(video, a, b):
    """le curseur est bien en a sur l'image a et n'y est plus sur l'image b (sinon le découpage serait vide ou faux)"""
    F0, F1 = gris(video, a[0]), gris(video, b[0])
    x, y = int(a[1]), int(a[2])
    z0, z1 = F0[max(0, y - 6):y + 50, max(0, x - 6):x + 40], F1[max(0, y - 6):y + 50, max(0, x - 6):x + 40]
    return z0.min() < 70 and int((abs(z0 - z1) > 30).sum()) > 60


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
        if manque >= 0.2 and not (calme and isole) and not dans_zoom(arr + 0.03) and not dans_zoom(t + 0.03):
            # arrivée relevée juste avant le clic : gel à l'arrivée ; sinon (curseur perdu, ou déjà immobile) : à l'instant
            # du clic, pour que deux clics proches ne partagent pas le même gel
            tg = arr + 0.03 if t - arr < 0.15 else t + 0.03
            gels.append(dict(t=round(tg, 3), duree=round(manque, 2)))
        prec = clic
    # un gel ne doit pas tomber dans un ralenti : on le place juste après
    for g in gels:
        for r in ral:
            if r['debut'] < g['t'] < r['fin']:
                g['t'] = round(r['fin'] + 0.005, 3)
    trajets = []
    if '--recomposer' in opt:
        import os, subprocess, tempfile
        outil = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vitesse_curseur.py')
        cand = [t for t in traj if not dans_zoom((t['debut'] + t['fin']) / 2) and t['corde'] >= 250
                and (t['pointe'] > 2500 or t['duree'] <= 0.1 + 1e-6)]
        for t in cand:
            tmp = tempfile.mktemp(suffix='.json')
            subprocess.run(['python3', outil, opt['--recomposer'], '--fps', '30', '--debut', f"{max(0, t['debut'] - 0.25):.3f}",
                            '--fin', f"{t['fin'] + 0.35:.3f}", '--echelles', '0.5,3.4', '--json', tmp], capture_output=True)
            P = json.load(open(tmp))['positions']; os.remove(tmp)
            q = [p for p in P if p[1] is not None]
            if len(q) < 4:
                continue
            # départ : dernière image immobile avant le premier déplacement de plus de 6 px ; arrivée : première image
            # immobile (même position ±3 px à l'image suivante) après le dernier déplacement
            mv = [i for i in range(1, len(q)) if math.hypot(q[i][1] - q[i - 1][1], q[i][2] - q[i - 1][2]) > 6]
            runs = []                                    # mouvements continus (un trou d'une image toléré)
            for i in mv:
                if runs and i - runs[-1][1] <= 2:
                    runs[-1][1] = i
                else:
                    runs.append([i, i])
            runs = [r for r in runs if q[r[1]][0] >= t['debut'] - 0.05 and q[r[0] - 1][0] <= t['fin'] + 0.05]
            if not runs:
                continue
            i0, i1 = runs[0][0] - 1, runs[-1][1]
            if math.hypot(q[i1][1] - q[i0][1], q[i1][2] - q[i0][2]) < 200:
                continue
            a, b = q[i0], q[i1]
            # trous du suivi pendant le geste : on refuse (le curseur a pu changer d'aspect ou être masqué)
            if b[0] - a[0] > 0.8 or (b[0] - a[0]) * 30 > (i1 - i0) * 2 + 3:
                continue
            # jamais de clic dans le glissement (il disparaîtrait)
            if any(a[0] + 0.03 < c_ + 0.1 < b[0] - 0.03 for c_ in clics):
                print(f"  (trajet {a[0]:.2f}-{b[0]:.2f} refusé : un clic dedans)"); continue
            if trajets and a[0] < trajets[-1]['t1'] + 0.05:
                continue
            if any(a[0] - 0.05 < y and b[0] + 0.05 > x for x, y in zooms):
                print(f"  (trajet {a[0]:.2f}-{b[0]:.2f} refusé : pendant un zoom)"); continue
            a, b = recaler(opt['--recomposer'], a, b)
            if not curseur_net(opt['--recomposer'], a, b):
                print(f"  (trajet {a[0]:.2f}-{b[0]:.2f} refusé : curseur mal repéré)"); continue
            c = math.hypot(b[1] - a[1], b[2] - a[2])
            trajets.append(dict(t0=a[0], t1=b[0], duree=round(max(0.6, c / 1100) + 0.2, 2), a=[a[1], a[2]], b=[b[1], b[2]]))
        # pas de ralenti ni de gel dans un trajet recomposé
        ral = [r for r in ral if not any(r['debut'] < T['t1'] + 0.05 and r['fin'] > T['t0'] - 0.05 for T in trajets)]
        for g in gels:
            for T in trajets:
                if T['t0'] - 0.05 <= g['t'] <= T['t1'] + 0.05:
                    g['t'] = round(T['t1'] + 0.04, 3)
        print(f"{len(trajets)} trajets recomposés")
        for T in trajets:
            print(f"  trajet  {T['t0']:7.2f}-{T['t1']:7.2f} {T['a']} -> {T['b']} en {T['duree']} s")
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
                       trajets=trajets, sauts=sauts), open(opt['--sortie'], 'w'), indent=1)


if __name__ == '__main__':
    main()
