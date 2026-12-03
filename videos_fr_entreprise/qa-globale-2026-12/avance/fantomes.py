"""Fantômes de curseur et sauts d'image dans les trajets recomposés / ralentis (A5, A6), vidéo finale.
Pour chaque trajet (± 0,4 s), curseurs comptés à 15 i/s, sauts d'image mesurés à 30 i/s, sur la zone qui englobe a et b (+ 120 px) :
 - nombre de curseurs (flèche ou main, gabarits de vitesse_curseur.py, corrélation ≥ 0,82, maxima séparés de 25 px) :
   deux curseurs sur une même image = fantôme ;
 - saut d'image : écart moyen d'une image à la suivante sur toute l'image > 4 fois la médiane du passage et > 3 niveaux.
Usage : python3 fantomes.py passages.json NN [NN …]"""
import sys, json, glob, subprocess, numpy as np, cv2
sys.path.insert(0, '/home/user/Metabase-Formation/outils/analyse')
from vitesse_curseur import gabarits
A = '/home/user/Metabase-Formation/videos_fr_entreprise/audits'
SP = {'01': ['3-avance/specs/01.json'], '02': ['3-avance/specs/02.json'], '03': ['3-avance/specs/03.json'],
      '04': ['3-avance/specs/04.json'], '05': ['3-avance/specs/05.json', '3-avance/specs/05_passe2.json'],
      '06': ['3-avance/specs/06.json'], '07': ['3-avance/specs/07.json', '3-avance/specs/07_passe2.json'],
      '08': ['3-avance/specs/08.json'], '09': ['A6/specs/09_lisibilite.json'], '10': ['A6/specs/10_lisibilite.json'],
      '11': ['A6/specs/11_lisibilite.json'], '12': ['A6/specs/12_lisibilite.json'], '13': ['A6/specs/13_lisibilite.json'],
      '14': ['A6/specs/14_lisibilite_1.json', 'A6/specs/14_lisibilite_2.json'], '15': ['A6/specs/15_lisibilite.json'],
      '16': ['A6/specs/16_lisibilite.json']}
P = json.load(open(sys.argv[1]))
G = gabarits(list(np.geomspace(0.8, 3.4, 16)))
W, H = 1920, 1080
def frames(f, t0, t1):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0,t0-1):.3f}', '-i', f, '-ss', f'{min(1,t0):.3f}', '-t', f'{t1-t0:.3f}',
                        '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(-1, H, W)
for n in sys.argv[2:]:
    f = glob.glob(f'/home/user/Metabase-Formation/videos_fr_entreprise/3-avance/{n} - *.mp4')[0]
    trs = [t for s in SP[n] for t in json.load(open(f'{A}/{s}')).get('trajets', [])]
    win = [x for x in P[n] if x[0] == 'trajet']
    # les trajets de la passe 1 puis de la passe 2 : on associe par ordre de spec, la zone vient de a/b
    zones = [(t['a'], t['b']) for t in trs]
    # on retrouve chaque fenêtre de sortie : passages.py les a triées ; on les reprend dans l'ordre des specs
    import importlib.util
    seq = []
    sys.path.insert(0, '/home/user/Metabase-Formation/outils/montage'); from figer_ralentir import Carte
    cs = [Carte(json.load(open(f'{A}/{s}')).get('gels', []), json.load(open(f'{A}/{s}')).get('ralentis', []), 10000,
                json.load(open(f'{A}/{s}')).get('trajets', [])) for s in SP[n]]
    for k, s in enumerate(SP[n]):
        for t in json.load(open(f'{A}/{s}')).get('trajets', []):
            b, e = cs[k].M(t['t0']), cs[k].M(t['t0']) + t['duree']
            for c in cs[k + 1:]: b, e = c.M(b), c.M(e)
            seq.append((b, e, t['a'], t['b']))
    for (b, e, pa, pb) in seq:
        fr = frames(f, b - 0.4, e + 0.4).astype(np.float32)
        x0 = max(0, min(pa[0], pb[0]) - 120); x1 = min(W, max(pa[0], pb[0]) + 140)
        y0 = max(0, min(pa[1], pb[1]) - 120); y1 = min(H, max(pa[1], pb[1]) + 150)
        dbl, dif = [], []
        # échelle du curseur : meilleure corrélation sur la 1re image (16 échelles), puis seulement les 2 voisines
        sub0 = fr[0][y0:y1, x0:x1].astype(np.uint8); best = (-2, 0)
        for k, (s, nom, t, m, pointe) in enumerate(G):
            if sub0.shape[0] <= t.shape[0] or sub0.shape[1] <= t.shape[1]: continue
            r = cv2.matchTemplate(sub0, t, cv2.TM_CCOEFF_NORMED, mask=m); r = np.where(np.isfinite(r), r, -1)
            if r.max() > best[0]: best = (r.max(), s)
        Gs = [g for g in G if abs(np.log(g[0] / best[1])) < 0.2]
        vus = 0
        for i, im in enumerate(fr):
            if i: dif.append(float(np.abs(im - fr[i - 1]).mean()))
            if i % 2: continue
            if i: dif.append(float(np.abs(im - fr[i - 1]).mean()))
            sub = im[y0:y1, x0:x1].astype(np.uint8); pics = []
            for (s, nom, t, m, pointe) in Gs:
                if sub.shape[0] <= t.shape[0] or sub.shape[1] <= t.shape[1]: continue
                r = cv2.matchTemplate(sub, t, cv2.TM_CCOEFF_NORMED, mask=m); r = np.where(np.isfinite(r), r, -1)
                ys, xs = np.where(r >= 0.82)
                for yy, xx in zip(ys, xs): pics.append((r[yy, xx], xx + pointe[0], yy + pointe[1]))
            pics.sort(reverse=True); keep = []
            for v, xx, yy in pics:
                if all(abs(xx - a) > 25 or abs(yy - c) > 25 for _, a, c in keep): keep.append((v, xx, yy))
            vus += len(keep) >= 1
            if len(keep) >= 2: dbl.append((round(b - 0.4 + i / 30, 2), [(int(x0 + a), int(y0 + c), round(float(v), 2)) for v, a, c in keep[:3]]))
        dif = np.array(dif); med = np.median(dif) if len(dif) else 0
        sauts = [round(b - 0.4 + (i + 1) / 30, 2) for i, d in enumerate(dif) if d > max(3, 4 * med)]
        flag = 'FANTÔME?' if dbl else ''
        print(f'{n} trajet {b:7.2f}-{e:7.2f} a={pa} b={pb} curseur vu {vus}/{(len(fr)+1)//2} doubles={len(dbl)} {dbl[:3]} sauts={sauts} {flag}', flush=True)
