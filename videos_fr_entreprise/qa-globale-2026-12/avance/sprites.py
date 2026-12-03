"""Ce qui voyage avec le curseur dans les trajets recomposés (A5, A6), vidéo finale.
Un trajet recomposé fige un fond et y fait glisser un « sprite » découpé autour du curseur : si le découpage a emporté
autre chose que la flèche / la main (bout d'icône, d'infobulle, de menu), le sprite est plus grand qu'un curseur.
Pour chaque image intérieure au trajet : différence avec l'image précédente (> 24 niveaux), composantes connexes
(dilatées de 3 px), on garde la plus grande hors des 40 px autour de a et b ; sa boîte (l × h, px 1080p) est relevée.
On imprime, par trajet, la boîte médiane et la plus grande ; « GROS » si la médiane dépasse 44 × 52 px (une flèche ou
une main de vitesse_curseur.py, échelle ≤ 2, tient dans ≈ 36 × 44 px, traînée de mouvement comprise).
Usage : python3 sprites.py NN [NN …]  (fenêtres calculées comme passages.py)"""
import sys, json, glob, subprocess, numpy as np, cv2
sys.path.insert(0, '/home/user/Metabase-Formation/outils/montage'); from figer_ralentir import Carte
sys.path.insert(0, '/home/user/Metabase-Formation/videos_fr_entreprise/qa-globale-2026-12/avance'); from passages import SP, A
W, H = 1920, 1080
def frames(f, t0, t1):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0,t0-1):.3f}', '-i', f, '-ss', f'{min(1,t0):.3f}', '-t', f'{t1-t0:.3f}',
                        '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(-1, H, W)
for n in sys.argv[1:]:
    f = glob.glob(f'/home/user/Metabase-Formation/videos_fr_entreprise/3-avance/{n} - *.mp4')[0]
    js = [json.load(open(f'{A}/{s}')) for s in SP[n]]
    cs = [Carte(j.get('gels', []), j.get('ralentis', []), 10000, j.get('trajets', [])) for j in js]
    for k, j in enumerate(js):
        for t in j.get('trajets', []):
            b, e = cs[k].M(t['t0']), cs[k].M(t['t0']) + t['duree']
            for c in cs[k + 1:]: b, e = c.M(b), c.M(e)
            fr = frames(f, b, e).astype(np.int16)
            pa, pb = t['a'], t['b']; boxes = []
            for i in range(2, len(fr) - 1):
                d = (np.abs(fr[i] - fr[i - 1]) > 24).astype(np.uint8)
                if d.sum() > 0.2 * W * H: continue          # changement d'écran : pas un trajet
                d = cv2.dilate(d, np.ones((7, 7), np.uint8))
                nb, lab, st, cen = cv2.connectedComponentsWithStats(d)
                best = None
                for q in range(1, nb):
                    x, y, w, h, ar = st[q]; cx, cy = x + w / 2, y + h / 2
                    if (abs(cx - pa[0]) < 40 and abs(cy - pa[1]) < 40) or (abs(cx - pb[0]) < 40 and abs(cy - pb[1]) < 40): continue
                    if best is None or w * h > best[0] * best[1]: best = (w, h, x, y)
                if best: boxes.append(best)
            if not boxes: print(f'{n} {b:7.2f}-{e:7.2f} a={pa} b={pb} rien ne bouge'); continue
            ar = sorted(boxes, key=lambda z: z[0] * z[1]); med = ar[len(ar) // 2]; mx = ar[-1]
            # la traînée d'une image à l'autre ajoute le déplacement : on retranche la vitesse moyenne par image
            v = np.hypot(pb[0] - pa[0], pb[1] - pa[1]) / max(1, len(fr) - 1)
            gros = 'GROS' if (med[0] > 44 + v * 0.7 or med[1] > 52 + v * 0.7) else ''
            print(f'{n} {b:7.2f}-{e:7.2f} a={pa} b={pb} pas={v:4.0f}px boîte médiane {med[0]}×{med[1]} max {mx[0]}×{mx[1]} @({mx[2]},{mx[3]}) {gros}', flush=True)
