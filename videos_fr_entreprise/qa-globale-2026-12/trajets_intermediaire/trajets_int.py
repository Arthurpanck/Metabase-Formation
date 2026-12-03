"""Trajets recomposés de l'audit A4 (`"masque": "curseur"`) dans la playlist Intermédiaire : retrouver, contrôler, refaire.
Les specs A4 (audits/2-intermediaire/<ancien n°>/lisibilite.json) donnent t0, t1, durée, a, b dans l'horloge de leur
vidéo d'entrée ; la vidéo actuelle a pu bouger depuis (miniature, coupes de la QA, fin tenue). Pour chaque trajet :
  1. instant prévu = Carte(gels, ralentis, trajets).M(t0) de figer_ralentir.py (sortie A4) ;
  2. localisation dans la vidéo actuelle : recherche, à ±6 s autour de l'instant prévu, du décalage δ (à l'image près)
     où le curseur (gabarits flèche / main de vitesse_curseur.py) est en a sur la 1re image du trajet ET en b sur la
     1re image après lui ; δ le plus proche de 0 parmi les meilleurs scores (≥ 0,70) ;
  3. vignettes (`vignettes`) : une ligne de 8 vignettes de 120 px pleine résolution par trajet, pour voir ce qui glisse ;
  4. `refaire` : les trajets choisis sont refaits sur les mêmes images avec "sprite": "curseur" (figer_ralentir.py,
     même "fond"), a et b recalés sur le curseur détecté, puis le son de la vidéo actuelle est recopié tel quel.
Usage : python3 trajets_int.py localiser NN sortie.json
        python3 trajets_int.py vignettes NN loc.json prefixe.png [video.mp4]
        python3 trajets_int.py refaire NN loc.json entree.mp4 sortie.mp4 i,j,…   (rangs à refaire ; « tous »)
NN = numéro ACTUEL dans 2-intermediaire/ (09, 11, 12, 13, 14, 15, 17)."""
import sys, json, glob, os, subprocess, math
import numpy as np, cv2
R = '/home/user/Metabase-Formation'
sys.path.insert(0, R + '/outils/montage'); from figer_ralentir import Carte
sys.path.insert(0, R + '/outils/analyse'); import vitesse_curseur as vc
ANCIEN = {'09': '12', '14': '13', '11': '14', '12': '15', '13': '17', '15': '18', '17': '01'}
SPEC = lambda n: f'{R}/videos_fr_entreprise/audits/2-intermediaire/{ANCIEN[n]}/lisibilite.json'
VID = lambda n: glob.glob(f'{R}/videos_fr_entreprise/2-intermediaire/{n} - *.mp4')[0]
G = vc.gabarits(list(np.geomspace(0.6, 3.4, 22)))
W, H, FPS = 1920, 1080, 30

def zone(f, t0, t1, p, w=220, h=240):
    x0, y0 = max(0, min(W - w, int(p[0]) - 80)), max(0, min(H - h, int(p[1]) - 80))
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', f'{max(0, t0):.4f}', '-i', f, '-t', f'{t1 - max(0, t0):.4f}',
                        '-vf', f'crop={w}:{h}:{x0}:{y0}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(-1, h, w), x0, y0

def score(img, x0, y0, p):
    v, r = vc.chercher(img, G, [(0, 0, img.shape[1], img.shape[0])])
    if not r: return 0.0, None
    q = (r[0] + x0, r[1] + y0)
    return (v if abs(q[0] - p[0]) <= 25 and abs(q[1] - p[1]) <= 25 else 0.0), q

def localiser(n, out):
    d = json.load(open(SPEC(n))); f = VID(n)
    c = Carte(d.get('gels', []), d.get('ralentis', []), 10000, d.get('trajets', []))
    res = []
    for i, t in enumerate(d['trajets']):
        L = round(t['duree'] * FPS); p0 = c.M(t['t0'])
        for W6 in (1.5, 6.0):          # fenêtre étroite d'abord (décalage de rendu), large ensuite (coupe faite depuis A4)
            r_ = chercher_trajet(f, t, L, p0, W6)
            if r_: break
        if r_ is None:
            print(f'{n} #{i} prévu {p0:.2f} : NON TROUVÉ'); res.append({'rang': i, 'prevu': round(p0, 3), 'trouve': False}); continue
        n0, qa, qb, sc = r_
        e = {'rang': i, 'prevu': round(p0, 3), 'trouve': True, 'n0': n0, 'n1': n0 + L, 't0': round(n0 / FPS, 4),
             't1': round((n0 + L) / FPS, 4), 'duree': round(L / FPS, 4), 'a': [int(round(v)) for v in qa],
             'b': [int(round(v)) for v in qb], 'score': round(float(sc), 2), 'fond': t.get('fond')}
        print(f"{n} #{i} prévu {p0:.2f} → {e['t0']:.3f}-{e['t1']:.3f} (δ {e['t0'] - p0:+.2f}) a {t['a']}→{e['a']} b {t['b']}→{e['b']} score {e['score']}", flush=True)
        res.append(e)
    json.dump(res, open(out, 'w'), indent=1)

def chercher_trajet(f, t, L, p0, W6):
    if True:
        za, xa, ya = zone(f, p0 - W6, p0 + W6, t['a']); zb, xb, yb = zone(f, p0 + L / FPS - W6, p0 + L / FPS + W6, t['b'])
        sa = [score(z, xa, ya, t['a']) for z in za]; sb = [score(z, xb, yb, t['b']) for z in zb]
        k0 = int(round(max(0, p0 - W6) * FPS)); kb0 = int(round(max(0, p0 + L / FPS - W6) * FPS))
        best = None
        for ia in range(len(sa)):
            ib = k0 + ia + L - kb0
            if not (0 <= ib < len(sb)): continue
            s = min(sa[ia][0], sb[ib][0])
            if s < 0.70: continue
            # la 1re image du trajet est la DERNIÈRE où le curseur est encore en a avant de partir : on garde l'ia tel que
            # l'image suivante n'a plus le curseur en a (sinon le trajet commencerait trop tôt)
            nxt = sa[ia + 1][0] if ia + 1 < len(sa) else 0
            key = (nxt < 0.70, s, -abs(k0 + ia - p0 * FPS))
            if best is None or key > best[0]: best = (key, ia, ib)
        if best is None: return None
        _, ia, ib = best
        return k0 + ia, sa[ia][1], sb[ib][1], best[0][1]

def img(f, t):
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', f'{max(0, t - 1):.4f}', '-i', f, '-ss', f'{min(1, t):.4f}',
                        '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(H, W, 3)

def vignettes(n, loc, pref, f=None):
    """8 vignettes par trajet : départ, 6 vignettes centrées sur ce qui bouge (différence avec l'image précédente, composante
    la plus proche de la position attendue), arrivée"""
    f = f or VID(n); S = 120; rows = []
    def crop(im, cx, cy, lab):
        x0 = int(min(max(0, cx - S // 2), W - S)); y0 = int(min(max(0, cy - S // 2), H - S)); c = im[y0:y0 + S, x0:x0 + S].copy()
        cv2.rectangle(c, (0, 0), (S, 12), (0, 0, 0), -1); cv2.putText(c, lab, (1, 10), cv2.FONT_HERSHEY_SIMPLEX, 0.33, (0, 255, 255), 1); return c
    for e in json.load(open(loc)):
        if not e['trouve']: continue
        b, d, pa, pb = e['t0'], e['t1'], e['a'], e['b']
        cells = [crop(img(f, (b + d) / 2), pa[0], pa[1] + 20, f"{n}#{e['rang']} a")]
        L = e['n1'] - e['n0']; b = (e['n0'] - round(0.12 * L)) / FPS; d = b + L / FPS
        for q in range(6):
            tt = b + (d - b) * (q + 0.5) / 6; u = (q + 0.5) / 6; u = min(1, max(0, (u - 0.12) / 0.76)); s = u * u * (3 - 2 * u)
            ex, ey = pa[0] + (pb[0] - pa[0]) * s, pa[1] + (pb[1] - pa[1]) * s
            im = img(f, tt); im2 = img(f, tt - 1 / FPS)
            dd = cv2.dilate((np.abs(im.astype(np.int16).sum(2) - im2.astype(np.int16).sum(2)) > 60).astype(np.uint8), np.ones((5, 5), np.uint8))
            nb, lab, st, cen = cv2.connectedComponentsWithStats(dd)
            cand = [(np.hypot(cen[k][0] - ex, cen[k][1] - ey), cen[k]) for k in range(1, nb) if st[k][4] > 20]
            cx, cy = (min(cand, key=lambda z: z[0])[1] if cand else (ex, ey))
            cells.append(crop(im, cx, cy + 10, f'{tt:.2f}'))
        cells.append(crop(img(f, b + 0.85 * (d - b)), pb[0], pb[1] + 20, 'b'))
        rows.append(np.hstack(cells))
    pairs = [np.hstack([rows[i], rows[i + 1] if i + 1 < len(rows) else np.zeros_like(rows[i])]) for i in range(0, len(rows), 2)]
    for p in range(0, len(pairs), 8):
        cv2.imwrite(f'{pref}_{p // 8 + 1:02d}.png', np.vstack([np.vstack([x, np.full((4, x.shape[1], 3), 255, np.uint8)]) for x in pairs[p:p + 8]]))

def refaire(n, loc, E, S, rangs):
    tr = []
    for e in json.load(open(loc)):
        if not e['trouve'] or (rangs != 'tous' and e['rang'] not in rangs): continue
        # n0 = dernière image où le curseur est encore (à 25 px près) en a : le trajet A4 a commencé ≈ 0,12·L plus tôt
        # (départ tenu 12 % du trajet, puis accélération) : on reprend exactement ses images, durée identique
        L = e['n1'] - e['n0']; d0 = e['n0'] - round(0.12 * L)
        T = {'t0': round(d0 / FPS, 4), 't1': round((d0 + L) / FPS, 4), 'duree': e['duree'], 'a': e['a'], 'b': e['b'],
             'sprite': 'curseur', '_rang': e['rang']}
        if e.get('fond'): T['fond'] = e['fond']
        tr.append(T)
    tmp = S + '.tmp.mp4'; p = S.rsplit('.', 1)[0] + '_trajets.json'
    json.dump({'entree': E, 'sortie': tmp, 'trajets': tr}, open(p, 'w'), indent=1, ensure_ascii=False)
    print(f'{n} : {len(tr)} trajets refaits -> {p}', flush=True)
    subprocess.run(['python3', R + '/outils/montage/figer_ralentir.py', p], check=True)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-i', E, '-map', '0:v', '-map', '1:a', '-c', 'copy',
                    '-movflags', '+faststart', S], check=True)
    os.remove(tmp)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'localiser': localiser(a[1], a[2])
    elif a[0] == 'vignettes': vignettes(a[1], a[2], a[3], a[4] if len(a) > 4 else None)
    elif a[0] == 'refaire': refaire(a[1], a[2], a[3], a[4], 'tous' if a[5] == 'tous' else {int(x) for x in a[5].split(',')})
