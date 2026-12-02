#!/usr/bin/env python3
"""Audit de lisibilité des gestes (règle 7) d'une vidéo DÉJÀ RENDUE : suit le faux curseur (flèche noire ou main blanche
de outils/enregistrement/cursor.js) image par image, découpe les trajets et signale ceux qui sont trop rapides.

Usage : python3 vitesse_curseur.py video.mp4 [--fps 10] [--debut s] [--fin s] [--json sortie.json] [--clics t1,t2,...]

Sortie : la liste des trajets (début, fin, durée, distance en px de sortie 1920×1080, vitesse moyenne et de pointe) et,
avec --clics (instants des clics, p. ex. relevés dans scenes.js), l'arrêt du curseur avant chaque clic et l'écart entre
deux clics. Marques : TRAVERSÉE (≥ 300 px en < 0,5 s), RAPIDE (vitesse moyenne > 1 000 px/s sur ≥ 150 px),
ARRÊT (< 0,4 s immobile avant un clic), ENCHAÎNÉ (deux clics à < 0,8 s).

Méthode : recherche du gabarit de la flèche et de la main (dessinés d'après cursor.js), à plusieurs échelles (le zoom de
composer.py agrandit le curseur), sur l'image réduite de moitié ; recherche locale autour de la position précédente,
puis globale si le score est mauvais. Un curseur non trouvé (carte de titre, fondu) coupe le trajet.
"""
import argparse, json, subprocess
import numpy as np
import cv2

FLECHE = [(2, 1), (2, 23), (7.5, 18), (11.5, 27.5), (15, 26), (11, 16.8), (18.5, 16.8)]


def gabarits(echelles):
    """gabarits (image, masque, pointe) de la flèche (dessinée d'après cursor.js) et de la main (relevée sur une vidéo
    rendue : curseur_main.png, échelle 1,55), à chaque échelle (px de sortie par px CSS)"""
    import os
    out = []
    main0 = cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'curseur_main.png'), 0)
    for s in echelles:
        k = 4 * s
        w, h = int(22 * k), int(31 * k)
        fill = np.zeros((h, w), np.uint8)
        pts = (np.array(FLECHE) * k).astype(np.int32)
        cv2.fillPoly(fill, [pts], 255)
        bord = cv2.dilate(fill, np.ones((int(2.2 * k) | 1, int(2.2 * k) | 1), np.uint8))
        im = np.where(fill > 0, 0, 255).astype(np.uint8)
        im = cv2.resize(im, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        m = (cv2.resize(bord, (w // 4, h // 4), interpolation=cv2.INTER_AREA) > 128).astype(np.uint8) * 255
        out.append((s, 'fleche', im, m, (2 * s, 1 * s)))
        f = s / 1.55
        hm = cv2.resize(main0, (max(6, int(main0.shape[1] * f)), max(6, int(main0.shape[0] * f))), interpolation=cv2.INTER_AREA)
        dk = (hm < 110).astype(np.uint8) * 255
        ff = dk.copy(); mm = np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8)
        cv2.floodFill(ff, mm, (0, 0), 128)
        msk = ((ff != 128)).astype(np.uint8) * 255          # contour + intérieur
        out.append((s, 'main', hm, msk, (9 * s, 2 * s)))
    return out


def chercher(img, G, zones):
    best = (-1, None)
    for (x0, y0, x1, y1) in zones:
        sub = img[y0:y1, x0:x1]
        for (s, nom, t, m, pointe) in G:
            if sub.shape[0] <= t.shape[0] or sub.shape[1] <= t.shape[1]:
                continue
            r = cv2.matchTemplate(sub, t, cv2.TM_CCORR_NORMED if False else cv2.TM_CCOEFF_NORMED, mask=m)
            r = np.where(np.isfinite(r), r, -1)
            _, v, _, p = cv2.minMaxLoc(r)
            if v > best[0]:
                best = (v, (x0 + p[0] + pointe[0], y0 + p[1] + pointe[1], s, nom))
    return best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video'); ap.add_argument('--fps', type=float, default=10)
    ap.add_argument('--debut', type=float, default=0); ap.add_argument('--fin', type=float)
    ap.add_argument('--json'); ap.add_argument('--clics', default='')
    ap.add_argument('--seuil', type=float, default=0.8, help='corrélation minimale pour accepter le gabarit')
    ap.add_argument('--echelles', default='0.8,3.4', help='échelles min,max du curseur (px de sortie par px CSS)')
    a = ap.parse_args()
    R = 1
    W, H = 1920, 1080
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(a.debut), '-i', a.video]
    if a.fin:
        cmd += ['-t', str(a.fin - a.debut)]
    cmd += ['-vf', f'fps={a.fps},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    e0, e1 = (float(x) for x in a.echelles.split(','))
    G = gabarits(list(np.geomspace(e0, e1, 16)))
    pos, prec, i, avant, perdu = [], None, 0, None, 0
    while True:
        buf = p.stdout.read(W * H)
        if len(buf) < W * H:
            break
        img = np.frombuffer(buf, np.uint8).reshape(H, W)
        t = a.debut + i / a.fps; i += 1
        res = None
        dif = cv2.absdiff(img, avant) if avant is not None else None
        if prec and dif is not None:
            x, y = int(prec[0]), int(prec[1])
            if dif[max(0, y - 50):y + 70, max(0, x - 40):x + 60].max() < 20:      # rien n'a bougé sous le curseur
                res = (1.0, prec)
        if res is None and prec:
            x, y, s_, _ = prec
            Gs = [g for g in G if abs(np.log(g[0] / s_)) < 0.12]
            zone = (max(0, int(x) - 200), max(0, int(y) - 160), min(W, int(x) + 200), min(H, int(y) + 160))
            v, r = chercher(img, Gs, [zone])
            if v >= a.seuil:
                res = (v, r)
        if res is None and dif is not None:
            # recherche limitée aux petites zones qui ont changé (le curseur est apparu ou a sauté)
            zones = []
            d8 = cv2.dilate((dif > 25).astype(np.uint8), np.ones((15, 15), np.uint8))
            n, lab, st, _ = cv2.connectedComponentsWithStats(d8)
            for q in range(1, n):
                x0, y0, w0, h0, ar = st[q]
                if 80 < ar and w0 < 300 and h0 < 300:
                    zones.append((max(0, x0 - 40), max(0, y0 - 40), min(W, x0 + w0 + 40), min(H, y0 + h0 + 40)))
            if len(zones) <= 16:
                v, r = chercher(img, G, zones)
                res = (v, r) if v >= a.seuil else None
        if res is None and (perdu % 5 == 0):
            # recherche globale rapide (sans masque, donc par FFT), candidat vérifié avec masque autour du maximum
            best = (-1, None)
            for g in G:
                t_ = np.where(g[3] > 0, g[2], 128).astype(np.uint8)
                r = cv2.matchTemplate(img, t_, cv2.TM_CCOEFF_NORMED)
                _, v0, _, p0 = cv2.minMaxLoc(r)
                if v0 > 0.5:
                    z = (max(0, p0[0] - 30), max(0, p0[1] - 30), min(W, p0[0] + g[2].shape[1] + 30), min(H, p0[1] + g[2].shape[0] + 30))
                    v, rr = chercher(img, [g], [z])
                    if v > best[0]:
                        best = (v, rr)
            res = best if best[0] >= a.seuil else None
        perdu = 0 if res else perdu + 1
        avant = img
        if res:
            x, y, s, nom = res[1]
            pos.append((round(t, 3), round(x), round(y), round(s, 2), nom, round(res[0], 3)))
            prec = res[1]
        else:
            pos.append((round(t, 3), None, None, None, None, None)); prec = None
    # trajets : suites d'images où le curseur bouge de plus de 6 px (sortie)
    traj, cur = [], None
    for k in range(1, len(pos)):
        t0, x0, y0 = pos[k - 1][:3]; t1, x1, y1 = pos[k][:3]
        if x0 is None or x1 is None:
            if cur: traj.append(cur); cur = None
            continue
        d = float(np.hypot(x1 - x0, y1 - y0))
        if d > 6:
            if cur is None:
                cur = dict(debut=t0, fin=t1, dist=0.0, pointe=0.0, x0=x0, y0=y0)
            cur['fin'] = t1; cur['dist'] += d; cur['pointe'] = max(cur['pointe'], d * a.fps); cur['x1'] = x1; cur['y1'] = y1
        elif cur:
            traj.append(cur); cur = None
    if cur: traj.append(cur)
    print(f"{len(pos)} images, curseur trouvé sur {sum(1 for q in pos if q[1] is not None)}")
    print("  début    fin   durée  dist(px) moy(px/s) pointe  marques")
    for tr in traj:
        dur = tr['fin'] - tr['debut']
        tr['duree'] = round(dur, 2); tr['moy'] = round(tr['dist'] / max(dur, 1e-3)); tr['dist'] = round(tr['dist'])
        tr['corde'] = round(float(np.hypot(tr['x1'] - tr['x0'], tr['y1'] - tr['y0'])))
        m = []
        if tr['corde'] >= 300 and dur < 0.5 + 1e-6: m.append('TRAVERSÉE')
        if tr['moy'] > 1000 and tr['dist'] >= 150: m.append('RAPIDE')
        tr['marques'] = m
        print(f"{tr['debut']:7.2f} {tr['fin']:7.2f} {dur:6.2f} {tr['dist']:8d} {tr['moy']:8d} {tr['pointe']:7.0f}  {' '.join(m)}")
    clics = [float(c) for c in a.clics.split(',') if c.strip()]
    rap = []
    for j, c in enumerate(clics):
        # immobilité avant le clic : depuis la fin du dernier trajet qui se termine avant c
        avant = [tr for tr in traj if tr['debut'] < c]
        arret = c - avant[-1]['fin'] if avant else None
        if avant and avant[-1]['fin'] > c:
            arret = 0.0
        ecart = c - clics[j - 1] if j else None
        m = []
        if arret is not None and arret < 0.4 - 1e-6: m.append('ARRÊT')
        if ecart is not None and ecart < 0.8: m.append('ENCHAÎNÉ')
        rap.append(dict(t=c, arret=None if arret is None else round(arret, 2), ecart=None if ecart is None else round(ecart, 2), marques=m))
    if clics:
        print("  clic   arrêt avant  écart  marques")
        for r in rap:
            print(f"{r['t']:7.2f} {r['arret'] if r['arret'] is not None else '-':>8} {r['ecart'] if r['ecart'] is not None else '-':>8}  {' '.join(r['marques'])}")
    if a.json:
        json.dump(dict(positions=pos, trajets=traj, clics=rap), open(a.json, 'w'), ensure_ascii=False, indent=0)


if __name__ == '__main__':
    main()
