#!/usr/bin/env python3
"""Corrige le faux logo à points (motif inventé en damier) d'une vidéo DÉJÀ RENDUE, image par image, sans refaire la prise.

Le faux et le vrai logo ont la même grille (6 lignes × 5 colonnes, mêmes points vides) : seules les couleurs plein / pâle
diffèrent. Pour chaque point à changer, on recopie, dans la MÊME image, un point de référence du bon type (disque adouci).
Fondus, ombre, dégradé du fond et anticrénelage restent ceux de la vidéo.

usage : logo_points.py entree.mp4 sortie_frames.py   (module appelé par monter.py : fonction corriger(img, t))
Paramètres : liste de zones {"debut", "fin", "x", "y", "pas", "r"} (x, y = centre du point en haut à gauche de la grille).
"""
import numpy as np

FAUX = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
VRAI = ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]


def plein_faux(i, j):
    ch = FAUX[i][j]
    return ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)


def plein_vrai(i, j):
    return VRAI[i][j] == 'x'


def points():
    return [(i, j) for i in range(6) for j in range(5) if VRAI[i][j] != '.']


class Zone:
    """zone = dict x, y, pas, r ; ref = image (HxWx3) où le logo est entièrement opaque (carte pleine / fin du fondu)"""
    def __init__(self, zone, ref):
        self.x0, self.y0, self.pas, self.r = zone['x'], zone['y'], zone['pas'], zone['r']
        r = self.r; self.R = R = int(r + 3)
        yy, xx = np.mgrid[-R:R + 1, -R:R + 1]
        d = np.sqrt(xx ** 2 + yy ** 2)
        self.anneau = (d > r + 2) & (d <= R)
        self.coeur = d <= r - 2
        self.pts = points()
        self.stables = [(i, j) for (i, j) in self.pts if plein_faux(i, j) and plein_vrai(i, j)]
        ref = ref.astype(np.float32)
        def motif(i, j):   # point moins son fond local, dans l'image de référence
            p = self.patch(ref, i, j); return p - p[self.anneau].mean(0)
        self.k = np.array([self.contraste(ref, i, j) for (i, j) in self.stables])   # contraste à opacité 1
        pl = [motif(i, j) for (i, j) in self.stables]
        pa = [motif(i, j) for (i, j) in self.pts if not plein_faux(i, j)]
        self.M_plein, self.M_pale = np.median(pl, 0), np.median(pa, 0)
        self.delta = {}
        for (i, j) in self.pts:
            if plein_faux(i, j) != plein_vrai(i, j):
                cible = self.M_plein if plein_vrai(i, j) else self.M_pale
                self.delta[(i, j)] = cible - motif(i, j)
        m = np.clip((r + 2.5) - d, 0, 1)[..., None]
        self.m = m

    def centre(self, i, j):
        return int(round(self.x0 + j * self.pas)), int(round(self.y0 + i * self.pas))

    def patch(self, img, i, j):
        cx, cy = self.centre(i, j); R = self.R
        return img[cy - R:cy + R + 1, cx - R:cx + R + 1]

    def contraste(self, img, i, j):
        p = self.patch(img, i, j).astype(np.float32)
        return float((p[self.anneau].mean(0) - p[self.coeur].mean(0)).sum())   # point plein plus sombre que le fond

    def alpha(self, img):
        a = [self.contraste(img, i, j) / k for (i, j), k in zip(self.stables, self.k)]
        return float(np.clip(np.median(a), 0, 1))

    def corriger(self, img, alpha=None):
        a = self.alpha(img) if alpha is None else alpha
        if a <= 0.01:
            return img, a
        for (i, j), dl in self.delta.items():
            cx, cy = self.centre(i, j); R = self.R
            sl = img[cy - R:cy + R + 1, cx - R:cx + R + 1]
            sl[:] = np.clip(sl.astype(np.float32) + a * dl * self.m, 0, 255).astype(np.uint8)
        return img, a
