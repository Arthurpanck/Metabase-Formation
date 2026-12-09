#!/usr/bin/env python3
"""Motion design de « Filtrer un tableau de bord, une section ou une question » : 4 séquences animées (30 i/s,
1920×1080), calées sur la voix (temps.json + mots.json), insérées par montage.plans_originaux.

  A  intro      répliques 1-5   maquette de tableau de bord ; filtre du haut -> toute la page ; une partie seulement ;
                                trois niveaux (tableau de bord, section, question), cadres et filtres à leur vraie place
  B  section    répliques 11-13 le filtre « Catégorie » : oui pour les ventes, non pour les clients -> posé sur le titre
  C  question   répliques 23-24 la même question deux fois, chacune son filtre
  D  résumé     répliques 32-36 trois lignes besoin -> niveau, puis « commencez en haut »

  python3 motion.py               # rend travail/fsq/motion/{A,B,C,D}.mp4 et écrit montage.plans_originaux de config.json
  python3 motion.py --apercu      # quelques images PNG seulement (travail/fsq/motion/apercu_*.png)
Style de la série : fond clair (fond.png de kpi-cards), Lato, bleu Metabase #509EE3, texte marine.
"""
import json, math, os, subprocess, sys, unicodedata
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
POL = os.path.join(RACINE, 'outils/montage/polices')
SORTIE = os.path.join(RACINE, 'travail/fsq/motion')
os.makedirs(SORTIE, exist_ok=True)
W, H, FPS = 1920, 1080, 30
BLEU, BLEU_F, MARINE, TEXTE, GRIS = (80, 158, 227), (35, 112, 196), (16, 58, 104), (46, 53, 59), (105, 120, 140)
PALE, BLANC, VERT, ROUGE, ORANGE = (205, 226, 246), (255, 255, 255), (136, 191, 77), (237, 109, 88), (241, 180, 52)
LIGNE = (225, 231, 238)
_F = {}
def F(nom, s):
    k = (nom, int(s))
    if k not in _F: _F[k] = ImageFont.truetype(os.path.join(POL, nom), int(s))
    return _F[k]
NOIR, GRAS, REG = 'Lato-Black.ttf', 'Lato-Bold.ttf', 'Lato-Regular.ttf'
src = os.path.join(RACINE, 'projets/kpi-cards/cartes/fin_fond.png')
FOND = (Image.open(src).convert('RGB').resize((W, H)) if os.path.exists(src) else Image.new('RGB', (W, H), (235, 244, 251))).convert('RGBA')

# ------------------------------------------------------------------ temps de la voix
TEMPS = {int(k): v for k, v in json.load(open(os.path.join(HERE, 'temps.json'))).items()}
MOTS = json.load(open(os.path.join(HERE, 'mots.json')))
CFG = json.load(open(os.path.join(HERE, 'config.json')))
DUREE = CFG['montage']['duree']
nz = lambda w: ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if unicodedata.category(c) != 'Mn')
def T(n, d=0.0): return TEMPS[n] + d
def Wd(n, motif, d=0.0):
    """début du premier mot de la réplique n qui contient motif"""
    a, b = TEMPS[n] - 0.3, TEMPS.get(n + 1, DUREE) + 0.3
    for w, s0, s1 in MOTS:
        if a <= s0 <= b and motif in nz(w): return s0
    print('mot absent', n, motif); return T(n, d)

# ------------------------------------------------------------------ outils d'animation
def cl(x): return max(0.0, min(1.0, x))
def ease(p):
    p = cl(p); return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2
def pop(p):   # petit rebond (apparition)
    p = cl(p); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2
def ap(t, t0, d=0.5): return ease((t - t0) / d)
def lerp(a, b, k): return a + (b - a) * k
def lrect(r1, r2, k): return tuple(lerp(a, b, k) for a, b in zip(r1, r2))
def mix(c1, c2, k): return tuple(int(lerp(a, b, k)) for a, b in zip(c1, c2))


def couche(im, box, dessin, alpha=1.0, echelle=1.0):
    """dessine dessin(d, w, h) dans une couche de la taille de box (x0, y0, x1, y1), mise à l'échelle autour de son centre"""
    if alpha <= 0.003: return
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    w, h = max(1, x1 - x0), max(1, y1 - y0)
    m = 40
    L = Image.new('RGBA', (w + 2 * m, h + 2 * m), (0, 0, 0, 0))
    dessin(ImageDraw.Draw(L), m, m, w, h, L)
    if abs(echelle - 1) > 0.002:
        L = L.resize((max(1, int((w + 2 * m) * echelle)), max(1, int((h + 2 * m) * echelle))), Image.BICUBIC)
    if alpha < 0.999:
        a = L.getchannel('A').point(lambda v: int(v * alpha)); L.putalpha(a)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    im.alpha_composite(L, (int(cx - L.width / 2), int(cy - L.height / 2)))


def ombre_rr(d, box, r, alpha=40):
    x0, y0, x1, y1 = box
    for i, a in enumerate((alpha * 0.25, alpha * 0.5, alpha)):
        e = 6 - 2 * i
        d.rounded_rectangle((x0 - e, y0 - e + 6, x1 + e, y1 + e + 6), r + e, fill=(16, 58, 104, int(a * 0.35)))


def entonnoir(d, cx, cy, s, coul):
    d.polygon([(cx - s, cy - s * 0.75), (cx + s, cy - s * 0.75), (cx + s * 0.22, cy + s * 0.1), (cx + s * 0.22, cy + s * 0.75),
               (cx - s * 0.22, cy + s * 0.95), (cx - s * 0.22, cy + s * 0.1)], fill=coul)


def pilule(im, cx, cy, texte, taille, alpha=1.0, echelle=1.0, plein=False, valeur=None):
    f = F(GRAS, taille); fv = F(NOIR, taille)
    tw = f.getlength(texte) + (fv.getlength(' ' + valeur) if valeur else 0)
    w, h = tw + taille * 2.6, taille * 2.0
    box = (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
    def dz(d, x, y, w, h, L):
        ombre_rr(d, (x, y, x + w, y + h), h / 2, 30)
        d.rounded_rectangle((x, y, x + w, y + h), h / 2, fill=BLEU if plein else BLANC, outline=BLEU, width=max(2, int(taille / 9)))
        entonnoir(d, x + taille * 1.15, y + h / 2, taille * 0.42, BLANC if plein else BLEU)
        tx = x + taille * 1.9
        d.text((tx, y + h / 2), texte, font=f, fill=BLANC if plein else MARINE, anchor='lm')
        if valeur: d.text((tx + f.getlength(texte + ' '), y + h / 2), valeur, font=fv, fill=BLANC if plein else BLEU, anchor='lm')
    couche(im, box, dz, alpha, echelle)
    return box


def cadre(im, box, alpha, coul=BLEU, ep=6, r=22, marge=12, pointille=False):
    if alpha <= 0: return
    x0, y0, x1, y1 = box[0] - marge, box[1] - marge, box[2] + marge, box[3] + marge
    def dz(d, x, y, w, h, L):
        d.rounded_rectangle((x, y, x + w, y + h), r, outline=coul + (255,), width=ep)
    couche(im, (x0, y0, x1, y1), dz, alpha)


def voile(im, garde, alpha):
    """voile blanc sur tout sauf les zones gardées (focus)"""
    if alpha <= 0: return
    V = Image.new('L', (W, H), int(150 * alpha))
    d = ImageDraw.Draw(V)
    for b in garde: d.rounded_rectangle([int(v) for v in b], 20, fill=0)
    im.alpha_composite(Image.merge('RGBA', (Image.new('L', (W, H), 244), Image.new('L', (W, H), 248), Image.new('L', (W, H), 252), V)))


def texte_c(im, cx, y, txt, f, coul, alpha=1.0, dy=0.0):
    if alpha <= 0: return
    w = f.getlength(txt); h = f.size * 1.4
    couche(im, (cx - w / 2, y + dy, cx + w / 2, y + h + dy), lambda d, x, yy, ww, hh, L: d.text((x, yy), txt, font=f, fill=coul), alpha)


def texte_g(im, x, y, txt, f, coul, alpha=1.0, dx=0.0):
    if alpha <= 0: return
    w = f.getlength(txt); h = f.size * 1.4
    couche(im, (x + dx, y, x + w + dx, y + h), lambda d, xx, yy, ww, hh, L: d.text((xx, yy), txt, font=f, fill=coul), alpha)


# ------------------------------------------------------------------ maquette de tableau de bord
SERIES = {   # mini-graphiques (valeurs 0-1) : état normal -> état filtré
    'ligne': ([.35, .45, .42, .55, .52, .62, .68, .7, .78, .85], [.18, .3, .22, .34, .26, .3, .4, .33, .45, .42]),
    'hbarres': ([.95, .8, .76, .72, .7], [.9, .62, .55, .5, .41]),
    'barres': ([.85, .78, .72, .7, .76, .73, .62, .58, .78, .7], [.4, .35, .36, .3, .38, .33, .28, .27, .36, .32]),
    'barres5': ([.95, .88, .84, .82, .8], [.5, .45, .44, .41, .4]),
    'ligneA': ([.35, .45, .42, .55, .52, .62, .68, .7, .78, .85], [.3, .5, .36, .55, .4, .6, .48, .7, .55, .75]),
    'ligneB': ([.35, .45, .42, .55, .52, .62, .68, .7, .78, .85], [.42, .46, .5, .52, .5, .6, .55, .62, .66, .7]),
}


def tuile(im, box, kind, k_filtre=0.0, alpha=1.0, echelle=1.0, titre_w=0.45, teinte=0.0, coul=None):
    a0, a1 = SERIES[kind]
    vals = [lerp(a, b, k_filtre) for a, b in zip(a0, a1)]
    c = coul or (VERT if kind in ('ligne', 'hbarres', 'ligneA', 'ligneB') else BLEU)
    def dz(d, x, y, w, h, L):
        ombre_rr(d, (x, y, x + w, y + h), 14, 26)
        d.rounded_rectangle((x, y, x + w, y + h), 14, fill=mix(BLANC, (226, 240, 252), teinte), outline=LIGNE, width=2)
        d.rounded_rectangle((x + w * 0.05, y + h * 0.09, x + w * (0.05 + titre_w), y + h * 0.17), 6, fill=(200, 208, 218))
        gx0, gx1, gy0, gy1 = x + w * 0.08, x + w * 0.94, y + h * 0.3, y + h * 0.86
        for i in range(3):
            yy = lerp(gy1, gy0, i / 2); d.line((gx0, yy, gx1, yy), fill=(236, 240, 245), width=2)
        if kind.startswith('ligne'):
            pts = [(lerp(gx0, gx1, i / (len(vals) - 1)), lerp(gy1, gy0, v)) for i, v in enumerate(vals)]
            d.line(pts, fill=c, width=max(3, int(w / 90)), joint='curve')
            for p in pts: d.ellipse((p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4), fill=BLANC, outline=c, width=2)
        elif kind == 'hbarres':
            n = len(vals); bh = (gy1 - gy0) / n
            for i, v in enumerate(vals):
                d.rectangle((gx0 + w * 0.18, gy0 + i * bh + bh * 0.15, gx0 + w * 0.18 + (gx1 - gx0 - w * 0.18) * v, gy0 + (i + 1) * bh - bh * 0.15), fill=c)
                d.rounded_rectangle((gx0, gy0 + i * bh + bh * 0.35, gx0 + w * 0.15, gy0 + i * bh + bh * 0.62), 3, fill=(215, 221, 229))
        else:
            n = len(vals); bw = (gx1 - gx0) / n
            for i, v in enumerate(vals):
                d.rectangle((gx0 + i * bw + bw * 0.14, lerp(gy1, gy0, v), gx0 + (i + 1) * bw - bw * 0.14, gy1), fill=c)
    couche(im, box, dz, alpha, echelle)


class Maquette:
    """tableau de bord schématique dans le rectangle r ; sections = [(titre, [kind, kind])]"""
    def __init__(self, sections): self.sections = sections

    def geo(self, r, n_vis):
        x0, y0, x1, y1 = r; w, h = x1 - x0, y1 - y0
        G = {'panneau': r, 'entete': (x0 + w * 0.04, y0 + h * 0.035, x0 + w * 0.36, y0 + h * 0.075),
             'filtre': (x0 + w * 0.04 + w * 0.13, y0 + h * 0.125), 'sections': []}
        hs = (h * 0.81) / max(n_vis, 1)
        for k in range(len(self.sections)):
            sy = y0 + h * 0.17 + k * hs
            titre = (x0 + w * 0.04, sy, x1 - w * 0.04, sy + hs * 0.17)
            t1 = (x0 + w * 0.04, sy + hs * 0.22, x0 + w * 0.49, sy + hs * 0.93)
            t2 = (x0 + w * 0.51, sy + hs * 0.22, x1 - w * 0.04, sy + hs * 0.93)
            G['sections'].append({'titre': titre, 'tuiles': [t1, t2], 'zone': (titre[0], titre[1], t2[2], t2[3])})
        G['fs'] = w / 1000
        return G

    def dessiner(self, im, r, t_app=1.0, n_vis=None, vis=None, filtres=None, teintes=None, alpha=1.0, pilule_haut=True,
                 tuile_app=None):
        n_vis = n_vis or len(self.sections)
        G = self.geo(r, n_vis)
        x0, y0, x1, y1 = r; fs = G['fs']
        k = ap(t_app, 0, 0.6)
        def dz(d, x, y, w, h, L):
            ombre_rr(d, (x, y, x + w, y + h), 26, 40)
            d.rounded_rectangle((x, y, x + w, y + h), 26, fill=(247, 249, 251), outline=LIGNE, width=2)
            d.rounded_rectangle((x, y, x + w, y + h * 0.09), 26, fill=BLANC)
            d.rectangle((x, y + h * 0.06, x + w, y + h * 0.09), fill=BLANC)
            d.line((x, y + h * 0.09, x + w, y + h * 0.09), fill=LIGNE, width=2)
        couche(im, r, dz, alpha * k, lerp(0.94, 1, pop(t_app / 0.6)))
        if k < 0.3: return G
        e = G['entete']
        couche(im, e, lambda d, x, y, w, h, L: d.rounded_rectangle((x, y, x + w * 0.75, y + h), 8, fill=(196, 205, 216)), alpha * k)
        if pilule_haut:
            fx, fy = G['filtre']
            pilule(im, fx, fy, 'Période', 26 * fs, alpha * k)
        for s, (titre, kinds) in enumerate(self.sections):
            sa = 1.0 if vis is None else vis[s]
            if sa <= 0: continue
            S = G['sections'][s]
            tb = S['titre']
            texte_g(im, tb[0] + 4 * fs, tb[1] - 2 * fs, titre, F(NOIR, 40 * fs), MARINE, alpha * k * sa)
            for j, kind in enumerate(kinds):
                ta = 1.0 if tuile_app is None else tuile_app(s, j)
                kf = 0 if filtres is None else filtres(s, j)
                te = 0 if teintes is None else teintes(s, j)
                tuile(im, S['tuiles'][j], kind, kf, alpha * k * sa * cl(ta), lerp(0.9, 1, pop(ta)), teinte=te)
        return G


def coche(d, cx, cy, s, coul, ep):
    d.line([(cx - s, cy), (cx - s * 0.3, cy + s * 0.7), (cx + s, cy - s * 0.7)], fill=coul, width=ep, joint='curve')


def croix(d, cx, cy, s, coul, ep):
    d.line((cx - s, cy - s, cx + s, cy + s), fill=coul, width=ep); d.line((cx - s, cy + s, cx + s, cy - s), fill=coul, width=ep)


def badge(im, cx, cy, ok, r, alpha, echelle=1.0):
    def dz(d, x, y, w, h, L):
        d.ellipse((x, y, x + w, y + h), fill=(VERT if ok else ROUGE))
        (coche if ok else croix)(d, x + w / 2, y + h / 2, r * 0.45, BLANC, max(3, int(r / 5)))
    couche(im, (cx - r, cy - r, cx + r, cy + r), dz, alpha, echelle)


def fil(im, actif, alpha=1.0, y=70):
    """fil d'étapes : Tableau de bord › Section › Question (étape active en bleu plein)"""
    noms = ['Tableau de bord', 'Section', 'Question']
    f = F(GRAS, 30); xs = []; tot = sum(f.getlength(n) + 70 for n in noms) + 2 * 60
    x = W / 2 - tot / 2
    for i, n in enumerate(noms):
        w = f.getlength(n) + 70
        act = i + 1 == actif
        def dz(d, xx, yy, ww, hh, L, act=act, n=n, i=i):
            d.rounded_rectangle((xx, yy, xx + ww, yy + hh), hh / 2, fill=BLEU if act else BLANC, outline=BLEU if act else PALE, width=3)
            d.text((xx + ww / 2, yy + hh / 2), n, font=f, fill=BLANC if act else (BLEU if i + 1 < actif else GRIS), anchor='mm')
        couche(im, (x, y, x + w, y + 58), dz, alpha)
        if i < 2:
            def fl(d, xx, yy, ww, hh, L):
                d.line((xx + 8, yy + hh / 2, xx + ww - 14, yy + hh / 2), fill=PALE, width=5)
                d.polygon([(xx + ww - 6, yy + hh / 2), (xx + ww - 20, yy + hh / 2 - 10), (xx + ww - 20, yy + hh / 2 + 10)], fill=PALE)
            couche(im, (x + w, y, x + w + 60, y + 58), fl, alpha)
        x += w + 60


# ------------------------------------------------------------------ séquences
def seq_A(t):
    """intro : répliques 1 à 5 ; t = temps absolu de la vidéo"""
    im = FOND.copy()
    M = Maquette([('Ventes', ['ligne', 'hbarres']), ('Clients', ['barres', 'barres5']), ('Comparaison', ['ligneA', 'ligneB'])])
    tg = Wd(2, 'grandit')
    k3 = ap(t, tg, 0.9)                                  # la 3e section arrive (le tableau de bord grandit)
    kL = ap(t, T(3, -0.1), 0.9)                          # la maquette glisse à gauche pour les trois niveaux
    r_big = lrect((560, 150, 1360, 860), (510, 70, 1410, 1010), k3)
    r = lrect(r_big, (120, 70, 1020, 1010), kL)
    n_vis = lerp(2, 3, k3)
    tA = T(1, -0.3)
    tf = Wd(1, 'agit')
    tp = Wd(2, 'partie')
    k_all = ap(t, tf, 0.9) * (1 - ap(t, tg - 0.2, 0.6))
    k_sec = ap(t, tp, 0.8) * (1 - kL)
    t1, t2, t3 = Wd(4, 'tableau'), Wd(4, 'section'), Wd(4, 'question')
    def filtres(s, j):
        f = k_all + (k_sec if s == 0 else 0)
        if t >= t1 and t < t2: f = ap(t, t1 + 0.2, 0.7)
        if t2 <= t < t3: f = ap(t, t2 + 0.2, 0.7) if s == 0 else 0
        if t >= t3: f = ap(t, t3 + 0.2, 0.7) if (s, j) == (0, 1) else 0
        return f
    def teintes(s, j):
        # balayage bleu du haut vers le bas quand le filtre du haut s'applique
        if tf - 0.1 < t < tf + 1.6:
            yb = lerp(r[1], r[3], (t - tf) / 1.0)
            G = M.geo(r, n_vis); ty = (G['sections'][s]['tuiles'][j][1] + G['sections'][s]['tuiles'][j][3]) / 2
            return max(0, 1 - abs(yb - ty) / 180) * 0.9
        return 0
    vis = [1, 1, k3]
    tuile_app = lambda s, j: (t - (tA + 0.45 + 0.18 * (2 * s + j))) / 0.45 if s < 2 else 1
    G = M.dessiner(im, r, t - tA, n_vis, vis, filtres, teintes, tuile_app=tuile_app)
    fs = G['fs']; fx, fy = G['filtre']
    # pulsation de la pilule du haut sur « un filtre placé en haut »
    th = Wd(1, 'filtre')
    if th <= t < th + 1.4:
        pu = math.sin((t - th) / 1.4 * math.pi)
        pilule(im, fx, fy, 'Période', 26 * fs, 1.0, 1 + 0.15 * pu, plein=True)
    # « une partie seulement » : focus sur la section Ventes
    S0 = G['sections'][0]['zone']
    if k_sec > 0:
        voile(im, [(S0[0] - 14, S0[1] - 14, S0[2] + 14, S0[3] + 14)], k_sec)
        cadre(im, S0, k_sec, BLEU, 5)
    # trois niveaux : liste à droite + cadres sur la maquette
    if kL > 0:
        texte_g(im, 1110, 95, 'Trois niveaux de filtre', F(NOIR, 60), MARINE, kL)
        # flèche « du plus large au plus fin »
        def fl(d, x, y, w, h, L):
            for i in range(int(h)):
                c = mix(PALE, BLEU, i / h); d.line((x + w / 2 - 5, y + i, x + w / 2 + 5, y + i), fill=c)
            d.polygon([(x + w / 2, y + h + 22), (x + w / 2 - 18, y + h - 4), (x + w / 2 + 18, y + h - 4)], fill=BLEU)
        ka = ap(t, Wd(3, 'large'), 1.2)
        if ka > 0:
            couche(im, (1110, 230, 1150, 230 + 640 * ka), fl, kL)
            texte_g(im, 1065, 190, 'plus large', F(REG, 28), GRIS, ka)
            texte_g(im, 1080, 920, 'plus fin', F(REG, 28), GRIS, ap(t, Wd(3, 'fin'), 0.5))
        lv = [(t1, '1', 'Tableau de bord', 'toute la page', 'en haut'), (t2, '2', 'Section', 'une partie', 'sur son titre'),
              (t3, '3', 'Question', 'un seul graphique', 'sur la question')]
        for i, (ti, n, nom, quoi, ou) in enumerate(lv):
            ka = ap(t, ti - 0.15, 0.5)
            if ka <= 0: continue
            y = 260 + i * 220
            act = (i == 0 and t < t2) or (i == 1 and t2 <= t < t3) or (i == 2 and t >= t3) or t >= T(5, 0.5)
            def dz(d, x, yy, w, h, L, n=n, nom=nom, quoi=quoi, ou=ou, act=act):
                ombre_rr(d, (x, yy, x + w, yy + h), 22, 35)
                d.rounded_rectangle((x, yy, x + w, yy + h), 22, fill=BLANC, outline=BLEU if act else LIGNE, width=4 if act else 2)
                d.ellipse((x + 30, yy + h / 2 - 38, x + 106, yy + h / 2 + 38), fill=BLEU if act else PALE)
                d.text((x + 68, yy + h / 2), n, font=F(NOIR, 44), fill=BLANC if act else BLEU, anchor='mm')
                d.text((x + 135, yy + 28), 'Filtre de ' + nom.lower() if nom != 'Tableau de bord' else 'Filtre de tableau de bord', font=F(NOIR, 38), fill=MARINE)
                d.text((x + 135, yy + 88), quoi.capitalize() + '  ·  ' + ou, font=F(REG, 31), fill=TEXTE)
            couche(im, (1190, y, 1840, y + 160), dz, ka * kL, lerp(0.92, 1, pop((t - ti + 0.15) / 0.5)))
        # cadres sur la maquette, et le filtre à sa vraie place
        P = G['panneau']
        if t >= t1 - 0.1:
            k = ap(t, t1 - 0.1, 0.4) * (1 - ap(t, t2 - 0.1, 0.3) if t < T(5, 0.5) else 1)
            cadre(im, P, k, BLEU, 6, 30, 10)
            pilule(im, fx, fy, 'Période', 26 * fs, k, 1.0, plein=True)
        if t >= t2 - 0.1:
            k = ap(t, t2 - 0.1, 0.4) * (1 - ap(t, t3 - 0.1, 0.3) if t < T(5, 0.5) else 1)
            cadre(im, S0, k, BLEU_F, 6)
            tb = G['sections'][0]['titre']
            pilule(im, tb[2] - 120 * fs, (tb[1] + tb[3]) / 2 + 2, 'Catégorie', 24 * fs, ap(t, t2, 0.5), lerp(0.6, 1, pop((t - t2) / 0.5)), plein=k > 0.5)
        if t >= t3 - 0.1:
            k = ap(t, t3 - 0.1, 0.4)
            tu = G['sections'][0]['tuiles'][1]
            cadre(im, tu, k, MARINE, 6, 18, 8)
            pilule(im, tu[2] - 140 * fs, tu[1] + 24 * fs, 'Catégorie 1', 20 * fs, ap(t, t3, 0.5), lerp(0.6, 1, pop((t - t3) / 0.5)), plein=True)
    # « sur un exemple concret » : la maquette s'efface vers la démonstration
    return im


def seq_B(t):
    im = FOND.copy()
    M = Maquette([('Ventes', ['ligne', 'hbarres']), ('Clients', ['barres', 'barres5'])])
    t0 = T(11, -0.4)
    fil(im, 2, ap(t, t0, 0.5))
    texte_c(im, W / 2, 150, 'Le filtre de section', F(NOIR, 76), MARINE, ap(t, t0 + 0.2, 0.6), dy=20 * (1 - ap(t, t0 + 0.2, 0.6)))
    r = (330, 300, 1590, 1040)
    tc, tv, tcl = Wd(12, 'categorie'), Wd(12, 'ventes'), Wd(12, 'client')
    ttit = Wd(13, 'titre')
    kmov = ap(t, ttit - 0.2, 1.1)
    kf = ap(t, Wd(13, 'filtre') + 0.2, 0.8)
    G = M.geo(r, 2)
    def filtres(s, j): return kf if s == 0 else 0
    M.dessiner(im, r, t - (t0 + 0.3), filtres=filtres, pilule_haut=True)
    S0, S1 = G['sections'][0], G['sections'][1]
    # la pilule « Catégorie » : apparaît au-dessus, puis glisse sur le titre « Ventes »
    tb = S0['titre']
    p0 = (1680, 470); p1 = (tb[2] - 125 * G['fs'], (tb[1] + tb[3]) / 2 + 2)
    ka = ap(t, tc - 0.1, 0.5)
    if ka > 0:
        x = lerp(p0[0], p1[0], kmov); y = lerp(p0[1], p1[1], kmov) - math.sin(kmov * math.pi) * 90
        # pointillés vers les deux sections (avant le déplacement)
        kd = 1 - kmov
        if kd > 0:
            for (tt, S, ok) in ((tv, S0, True), (tcl, S1, False)):
                kk = ap(t, tt, 0.5) * kd
                if kk <= 0: continue
                z = S['zone']; cx, cy = z[2] - 10, (z[1] + z[3]) / 2
                def ln(d, xx, yy, w, h, L, ok=ok):
                    n = 14
                    for i in range(n):
                        if i % 2: continue
                        a, b = i / n, (i + 1) / n
                        d.line((lerp(xx + w, xx, a), lerp(yy, yy + h, a), lerp(xx + w, xx, b), lerp(yy, yy + h, b)), fill=(VERT if ok else ROUGE) + (255,), width=5)
                if cy > p0[1]:
                    couche(im, (cx + 40, p0[1] + 30, p0[0] - 40, cy), ln, kk)
                cadre(im, z, kk * 0.9, VERT if ok else ROUGE, 5)
                badge(im, z[2] + 2, z[1] + 6, ok, 34, kk, lerp(0.5, 1, pop((t - tt) / 0.5)))
                if not ok:
                    texte_g(im, z[2] - 520, z[3] + 14, 'un client n\'a pas de catégorie', F(GRAS, 30), ROUGE, kk)
        pilule(im, x, y, 'Catégorie', 30 * (1 - kmov) + 24 * G['fs'] * kmov, ka, lerp(0.6, 1, pop((t - tc + 0.1) / 0.5)), plein=True)
    if kmov > 0:
        kz = ap(t, ttit + 0.6, 0.5)
        cadre(im, S0['zone'], kz, BLEU, 6)
        voile(im, [(S0['zone'][0] - 18, S0['zone'][1] - 18, S0['zone'][2] + 18, S0['zone'][3] + 18), (0, 0, W, 300)], kz * 0.8)
        texte_c(im, W / 2, 246, 'posé sur le titre, il ne filtre que sa section', F(GRAS, 34), BLEU_F, kz)
    return im


def seq_C(t):
    im = FOND.copy()
    t0 = T(23, -0.4)
    fil(im, 3, ap(t, t0, 0.5))
    texte_c(im, W / 2, 150, 'Le filtre de question', F(NOIR, 76), MARINE, ap(t, t0 + 0.2, 0.6), dy=20 * (1 - ap(t, t0 + 0.2, 0.6)))
    ts, tcmp = Wd(24, 'seule'), Wd(24, 'comparer')
    # section « Comparaison » : deux grandes tuiles
    titre_y = 330
    texte_g(im, 200, titre_y, 'Comparaison', F(NOIR, 48), MARINE, ap(t, t0 + 0.5, 0.5))
    A_ = (200, 410, 940, 900); B_ = (980, 410, 1720, 900)
    tuile(im, A_, 'ligneA', ap(t, ts + 0.6, 0.8), ap(t, t0 + 0.7, 0.5), lerp(0.9, 1, pop((t - t0 - 0.7) / 0.5)), titre_w=0.3)
    tuile(im, B_, 'ligneB', ap(t, tcmp + 0.6, 0.8), ap(t, t0 + 0.9, 0.5), lerp(0.9, 1, pop((t - t0 - 0.9) / 0.5)), titre_w=0.3)
    ka = ap(t, ts, 0.5); kb = ap(t, tcmp, 0.5)
    pilule(im, A_[2] - 200, A_[1] + 50, 'Catégorie 1 :', 28, ka, lerp(0.5, 1, pop((t - ts) / 0.5)), valeur='Gizmo')
    pilule(im, B_[2] - 205, B_[1] + 50, 'Catégorie 2 :', 28, kb, lerp(0.5, 1, pop((t - tcmp) / 0.5)), valeur='Widget')
    cadre(im, A_, ka * (1 - kb * 0.6), BLEU, 6, 18, 10)
    cadre(im, B_, kb, BLEU, 6, 18, 10)
    texte_c(im, W / 2, 935, 'la même question, chacune avec son propre filtre', F(GRAS, 34), BLEU_F, ap(t, tcmp + 0.8, 0.5))
    return im


def seq_D(t):
    im = FOND.copy()
    t0 = T(32, -0.4)
    texte_c(im, W / 2, 70, 'En résumé', F(NOIR, 80), MARINE, ap(t, t0, 0.5), dy=20 * (1 - ap(t, t0, 0.5)))
    lignes = [(T(33, 0.0), 'Un critère commun à toute la page', 'Filtre de tableau de bord', 'en haut', 0),
              (T(34, 0.0), 'Un critère propre à une partie', 'Filtre de section', 'sur son titre', 1),
              (T(35, 0.0), 'Un réglage pour un seul graphique', 'Filtre de question', 'sur la question', 2)]
    for i, (ti, besoin, quoi, ou, niv) in enumerate(lignes):
        k = ap(t, ti - 0.1, 0.5)
        if k <= 0: continue
        y = 220 + i * 215
        def dz(d, x, yy, w, h, L, besoin=besoin, quoi=quoi, ou=ou, niv=niv):
            ombre_rr(d, (x, yy, x + w, yy + h), 24, 35)
            d.rounded_rectangle((x, yy, x + w, yy + h), 24, fill=BLANC)
            # mini-maquette : la zone filtrée en bleu
            mx, my, mw, mh = x + 34, yy + 22, 190, h - 44
            d.rounded_rectangle((mx, my, mx + mw, my + mh), 10, fill=(240, 244, 248), outline=LIGNE, width=2)
            for s in range(2):
                sy = my + 30 + s * (mh - 34) / 2
                for j in range(2):
                    tx = mx + 10 + j * (mw - 20) / 2
                    on = niv == 0 or (niv == 1 and s == 0) or (niv == 2 and s == 0 and j == 1)
                    d.rounded_rectangle((tx + 3, sy + 12, tx + (mw - 20) / 2 - 3, sy + (mh - 34) / 2 - 4), 4, fill=BLEU if on else (214, 222, 232))
                d.rounded_rectangle((mx + 12, sy, mx + 60, sy + 7), 3, fill=MARINE if (niv == 1 and s == 0) else (190, 198, 208))
            d.rounded_rectangle((mx + 10, my + 8, mx + 52, my + 20), 6, fill=BLEU if niv == 0 else (190, 198, 208))
            d.text((x + 270, yy + h / 2), besoin, font=F(REG, 38), fill=TEXTE, anchor='lm')
            ya = yy + h / 2
            d.line((x + 905, ya, x + 965, ya), fill=BLEU, width=6)
            d.polygon([(x + 980, ya), (x + 960, ya - 14), (x + 960, ya + 14)], fill=BLEU)
            d.text((x + 1010, yy + h / 2 - 24), quoi, font=F(NOIR, 42), fill=MARINE, anchor='lm')
            d.text((x + 1010, yy + h / 2 + 28), ou, font=F(REG, 32), fill=BLEU_F, anchor='lm')
        couche(im, (170, y, 1750, y + 175), dz, k, lerp(0.94, 1, pop((t - ti + 0.1) / 0.5)))
    tb = Wd(36, 'commencez')
    k = ap(t, tb - 0.1, 0.5)
    if k > 0:
        def dz(d, x, y, w, h, L):
            d.rounded_rectangle((x, y, x + w, y + h), h / 2, fill=BLEU)
            d.text((x + w / 2, y + h / 2), 'Commencez en haut ; descendez d\'un niveau seulement si c\'est utile', font=F(GRAS, 36), fill=BLANC, anchor='mm')
        couche(im, (290, 900, 1630, 990), dz, k, lerp(0.9, 1, pop((t - tb + 0.1) / 0.5)))
    return im


# ------------------------------------------------------------------ rendu
FI = FO = 0.45
SEQ = {   # nom : (fonction, début du plan, fin du plan)
    'A': (seq_A, 0.0, T(6, -0.35)),
    'B': (seq_B, T(11, -0.5), T(14, -0.35)),
    'C': (seq_C, T(23, -0.5), T(25, -0.35)),
    'D': (seq_D, T(32, -0.5), DUREE),
}


def rendre(nom):
    f, a, b = SEQ[nom]
    c0, c1 = max(0.0, a - FI), b + FO + 0.1
    out = os.path.join(SORTIE, f'{nom}.mp4')
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    n = int(round((c1 - c0) * FPS))
    for i in range(n):
        p.stdin.write(f(c0 + i / FPS).convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    print(nom, out, f'{c0:.2f}-{c1:.2f}', n, 'images')
    return {"debut": round(a, 3), "fin": round(b, 3), "fondu_entree": FI if a > 0 else 0, "fondu": FO if b < DUREE else 0,
            "decalage": round(-c0, 3), "source": os.path.relpath(out, RACINE)}


if __name__ == '__main__' and '--annotations' not in sys.argv:
    if '--apercu' in sys.argv:
        for nom, ts in (('A', [1.0, 3.5, 6.0, 9.0, 13.0, Wd(4, 'section') + 0.8, Wd(4, 'question') + 0.8, 22.0]),
                        ('B', [T(12, 1.0), Wd(12, 'client') + 1.0, T(13, 3.5)]), ('C', [T(24, 1.5), T(24, 5.5)]),
                        ('D', [T(35, 2.0), DUREE - 1])):
            for x in ts:
                SEQ[nom][0](x).convert('RGB').save(os.path.join(SORTIE, f'apercu_{nom}_{x:06.2f}.png'))
        print('aperçus dans', SORTIE); sys.exit()
    noms = [a for a in sys.argv[1:] if a in SEQ] or list(SEQ)
    plans = [rendre(n) for n in noms]
    if set(noms) == set(SEQ):
        CFG['montage']['plans_originaux'] = plans
        json.dump(CFG, open(os.path.join(HERE, 'config.json'), 'w'), ensure_ascii=False, indent=1)
        print('montage.plans_originaux :', len(plans), 'plans')


def annotations():
    """cadres et étiquettes sur la démonstration (px CSS de la page, vue 1600×900) : relevés sur les captures --debug"""
    V1, V2 = (33, 258, 763, 249), (804, 258, 763, 249)          # questions de la section Ventes (défilement en haut)
    C1, C2 = (33, 578, 763, 249), (804, 578, 763, 249)          # questions de la section Clients
    Q1, Q2 = (33, 604, 763, 249), (804, 604, 763, 249)          # comparaison (défilement en bas)
    A = []
    def cadres(a, b, boites):
        for x, y, w, h in boites: A.append({"t": [round(a, 2), round(b, 2)], "type": "cadre", "x": x - 4, "y": y - 4, "w": w + 8, "h": h + 8})
    def etiq(a, b, x, y, txt): A.append({"t": [round(a, 2), round(b, 2)], "type": "etiquette", "x": x, "y": y, "texte": txt, "taille": 30})
    cadres(Wd(7, 'toutes'), T(8, -0.3), [V1, V2, C1, C2])
    cadres(Wd(9, 'toutes'), Wd(9, 'section') - 0.7, [V1, V2, C1, C2])
    cadres(Wd(21, 'seul'), Wd(22, 'periode') - 0.2, [V1, V2])
    etiq(Wd(21, 'seul'), Wd(22, 'periode') - 0.2, 130, 207, 'filtrées : Gizmo')
    cadres(Wd(22, 'section'), Wd(22, 'periode') - 0.2, [C1, C2])
    etiq(Wd(22, 'section'), Wd(22, 'periode') - 0.2, 130, 527, 'inchangées')
    cadres(Wd(31, 'deux'), T(32, -0.7), [Q1, Q2])
    return A


if '--annotations' in sys.argv:
    CFG = json.load(open(os.path.join(HERE, 'config.json')))
    CFG['montage']['annotations'] = annotations()
    # étiquettes : texte blanc sur bleu marine (jaune + bleu clair : contraste 2,1:1, QA M1), à droite du titre de section
    CFG['montage']['annotations_style'] = {"fondu": 0.25, "fond": "#163D6B", "texte": "#FFFFFF"}
    json.dump(CFG, open(os.path.join(HERE, 'config.json'), 'w'), ensure_ascii=False, indent=1)
    print(len(CFG['montage']['annotations']), 'annotations')
