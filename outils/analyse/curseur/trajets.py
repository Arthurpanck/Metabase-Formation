#!/usr/bin/env python3
"""Trajets du curseur à partir d'un relevé de suivre_curseur.py : audit de lisibilité (règle 7 de la playlist Débutant).

Usage : python3 trajets.py releve.json [scenes*.js]            -> liste des trajets (≥ 40 px), RAPIDE si < 0,6 s et > 150 px,
                                                                  et actions du scénario espacées de moins de 0,8 s
        python3 trajets.py releve.json --spec entree.mp4 sortie.mp4 [--exclure a-b,c-d] [--voix transcription.json]
                                                               -> spec de outils/montage/ralentir.py sur stdout
Trajet = suite d'images (10 i/s) où la pointe bouge de 5 à 900 px, trous ≤ 0,2 s tolérés.
Spec automatique : chaque trajet rapide est ralenti pour durer ≈ 0,7 s (facteur 1,4 à 2,2 : au-delà, 30 i/s dupliquées
deviennent saccadées) ; arrêt sur image de 0,3 s à l'arrivée des trajets de plus de 300 px (pause avant le clic).
Trajets où la taille du curseur varie de plus de 20 % (zoom caméra) exclus. Relire chaque proposition sur images.
"""
import json, math, re, sys

SCORE = 0.86


def trajets(pos):
    P = [(t, x, y, h) if s >= SCORE else (t, None, None, None) for t, x, y, s, k, h in pos]
    mv, cur = [], None
    for a, b in zip(P, P[1:]):
        d = math.hypot(b[1] - a[1], b[2] - a[2]) if a[1] is not None and b[1] is not None else 0
        if 5 < d < 900:
            if cur and b[0] - cur['t1'] <= 0.21:
                cur['t1'] = b[0]; cur['pts'].append(b); cur['vmax'] = max(cur['vmax'], d / 0.1)
            else:
                if cur: mv.append(cur)
                cur = {'t0': a[0], 't1': b[0], 'pts': [a, b], 'vmax': d / 0.1}
    if cur: mv.append(cur)
    out = []
    for m in mv:
        p0, p1 = m['pts'][0], m['pts'][-1]
        dist = math.hypot(p1[1] - p0[1], p1[2] - p0[2])
        if dist < 40: continue
        hs = [p[3] for p in m['pts'] if p[3]]
        out.append(dict(t0=m['t0'], t1=m['t1'], dur=m['t1'] - m['t0'], dist=dist, vmax=m['vmax'],
                        zoom=bool(hs) and max(hs) / min(hs) > 1.2))
    return out


def rapide(m):
    return m['dur'] < 0.6 and m['dist'] > 150


def main():
    pos = json.load(open(sys.argv[1]))
    T = trajets(pos)
    vus = sum(1 for p in pos if p[3] >= SCORE)
    print(f"# curseur trouvé sur {vus}/{len(pos)} images ({100 * vus / max(1, len(pos)):.0f} %)", file=sys.stderr)
    if '--spec' in sys.argv:
        i = sys.argv.index('--spec'); entree, sortie = sys.argv[i + 1], sys.argv[i + 2]
        excl = []
        if '--exclure' in sys.argv:
            excl = [tuple(map(float, x.split('-'))) for x in sys.argv[sys.argv.index('--exclure') + 1].split(',')]
        segs, arrets = [], []
        for m in T:
            if not rapide(m): continue
            if m['zoom'] or any(a <= m['t0'] <= b for a, b in excl):
                print(f"# {m['t0']:.1f} exclu ({'zoom' if m['zoom'] else 'manuel'})", file=sys.stderr); continue
            k = min(2.2, max(1.4, 0.7 / max(m['dur'], 0.1)))
            segs.append([round(m['t0'] - 0.1, 2), round(m['t1'] + 0.1, 2), round(k, 2)])
            if m['dist'] > 300: arrets.append(round(m['t1'] + 0.05, 2))
        fus = []
        for s in sorted(segs):
            if fus and s[0] <= fus[-1][1] + 0.05:
                fus[-1][1] = max(fus[-1][1], s[1]); fus[-1][2] = max(fus[-1][2], s[2])
            else:
                fus.append(s)
        json.dump({'entree': entree, 'sortie': sortie,
                   'ralentis': [{'debut': a, 'fin': b, 'facteur': k} for a, b, k in fus],
                   'arrets': [{'t': t, 'duree': 0.3} for t in arrets]}, sys.stdout, indent=1)
        print()
        return
    for m in T:
        f = (' RAPIDE' if rapide(m) else '') + ('!!' if m['dur'] < 0.45 and m['dist'] > 300 else '') + (' (zoom)' if m['zoom'] else '')
        print(f"{m['t0']:7.1f}-{m['t1']:7.1f}  {m['dur']:.1f} s  {m['dist']:5.0f} px  vmax {m['vmax']:5.0f} px/s{f}")
    act = []
    for f in sys.argv[2:]:
        for m in re.finditer(r"(clickAt|hoverAt|dragAt|typeLines|typeAt|pressAt)\(\s*([0-9.]+)", open(f).read()):
            act.append((float(m.group(2)), m.group(1)))
    act.sort()
    if act:
        print('--- actions du scénario espacées de moins de 0,8 s (instants du projet)')
        for a, b in zip(act, act[1:]):
            if b[0] - a[0] < 0.8: print(f"  {a[0]:.2f} {a[1]} -> {b[0]:.2f} {b[1]}")


if __name__ == '__main__':
    main()
