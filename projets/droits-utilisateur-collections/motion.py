#!/usr/bin/env python3
"""Motion design de « Ranger et partager son travail dans Metabase » : 2 séquences animées (30 i/s, 1920×1080),
calées sur la voix (temps.json, écrit par plan.py), insérées par montage.plans_originaux.

  A  règle      titre ; pas de droits par élément ; tout est rangé dans une collection qui décide qui voit ;
                trois accès (Gérer / Voir / Aucun accès) ; trois étages (perso, équipe, commun) ; préparer puis déplacer
  I  à retenir  quatre réflexes, modèles et métriques, l'administrateur ; carte de fin

  python3 motion.py               # rend travail/droits-utilisateur/motion/{A,I}.mp4 ; met à jour config.json (plans, zooms, badge)
  python3 motion.py --apercu      # quelques PNG (travail/droits-utilisateur/motion/apercu_*.png)
Style de la série : fond clair uni (#EBF4FB), Lato, bleu Metabase #509EE3, texte marine. Bas de l'image (y > 880)
laissé libre pour les sous-titres incrustés.
"""
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
POL = os.path.join(RACINE, 'outils/montage/polices')
SORTIE = os.path.join(RACINE, 'travail/droits-utilisateur/motion')
os.makedirs(SORTIE, exist_ok=True)
W, H, FPS = 1920, 1080, 30
FOND_C = (235, 244, 251)
BLEU, BLEU_F, MARINE, TEXTE, GRIS = (80, 158, 227), (35, 112, 196), (16, 58, 104), (46, 53, 59), (120, 132, 150)
PALE, BLANC, VERT, ROUGE, ORANGE = (214, 232, 248), (255, 255, 255), (113, 178, 62), (225, 92, 72), (241, 168, 40)
GRIS_C, VERT_C, ROUGE_C, JAUNE_C = (226, 231, 237), (228, 243, 214), (251, 226, 221), (255, 246, 214)
_F = {}


def F(nom, s):
    k = (nom, int(s))
    if k not in _F: _F[k] = ImageFont.truetype(os.path.join(POL, nom), int(s))
    return _F[k]


NOIR, GRAS, REG, MAIN = 'Lato-Black.ttf', 'Lato-Bold.ttf', 'Lato-Regular.ttf', 'Caveat-SemiBold.ttf'
TEMPS = json.load(open(os.path.join(HERE, 'temps.json')))
L = TEMPS['lignes']
DUREE = TEMPS['duree']
def T(k, i=0): return L[k][i]
def TM(k, f): return L[k][0] + f * (L[k][1] - L[k][0])   # instant à la fraction f de la réplique k
# repères internes de la version resserrée (répliques fusionnées) : a4 = « c'est elle qui décide » (milieu de a3),
# a9 = passage à « Où ranger ? » (début de a10), i7 = « pour un autre accès » (milieu de i6)
L['a4'] = [round(TM('a3', 0.48), 2)] * 2 + ['M']; L['a9'] = L['a10']; L['i7'] = [round(TM('i6', 0.5), 2)] * 2 + ['M']


# ------------------------------------------------------------------ animation
def cl(x): return max(0.0, min(1.0, x))
def ease(p):
    p = cl(p); return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2
def pop(p):
    p = cl(p); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2
def ap(t, t0, d=0.45): return ease((t - t0) / d)
def dis(t, t1, d=0.35): return 1 - ease((t - t1) / d)   # disparition à partir de t1
def lerp(a, b, k): return a + (b - a) * k
def mix(c1, c2, k): return tuple(int(lerp(a, b, k)) for a, b in zip(c1, c2))


def couche(im, box, dessin, alpha=1.0, echelle=1.0):
    """dessine dessin(d, x, y, w, h) dans une couche de la taille de box, mise à l'échelle autour de son centre"""
    if alpha <= 0.003: return
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    w, h = max(1, x1 - x0), max(1, y1 - y0)
    m = 40
    Lc = Image.new('RGBA', (w + 2 * m, h + 2 * m), (0, 0, 0, 0))
    dessin(ImageDraw.Draw(Lc), m, m, w, h)
    if abs(echelle - 1) > 0.002:
        Lc = Lc.resize((max(1, int((w + 2 * m) * echelle)), max(1, int((h + 2 * m) * echelle))), Image.BICUBIC)
    if alpha < 0.999:
        a = Lc.getchannel('A').point(lambda v: int(v * alpha)); Lc.putalpha(a)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    im.alpha_composite(Lc, (int(cx - Lc.width / 2), int(cy - Lc.height / 2)))


def ombre(d, box, r, a=40):
    x0, y0, x1, y1 = box
    for i, k in enumerate((0.25, 0.5, 1.0)):
        e = 6 - 2 * i
        d.rounded_rectangle((x0 - e, y0 - e + 6, x1 + e, y1 + e + 6), r + e, fill=(16, 58, 104, int(a * k * 0.35)))


def texte(im, x, y, txt, f, coul, alpha=1.0, ancre='la', dy=0.0):
    if alpha <= 0.003: return
    w = f.getlength(txt); h = f.size * 1.35
    x0 = x - w / 2 if ancre[0] == 'm' else (x - w if ancre[0] == 'r' else x)
    couche(im, (x0, y + dy, x0 + w, y + dy + h), lambda d, xx, yy, ww, hh: d.text((xx, yy), txt, font=f, fill=coul), alpha)


# ------------------------------------------------------------------ icônes (dessinées dans une boîte s × s centrée)
def ic_question(d, cx, cy, s, c):
    b = s * 0.16
    for i, hh in enumerate((0.45, 0.8, 0.6)):
        x = cx - s * 0.36 + i * s * 0.28
        d.rounded_rectangle((x, cy + s * 0.4 - s * hh, x + b * 1.3, cy + s * 0.4), b * 0.35, fill=c)


def ic_tdb(d, cx, cy, s, c):
    e = max(2, int(s * 0.08)); x0, y0, x1, y1 = cx - s * .42, cy - s * .38, cx + s * .42, cy + s * .38
    d.rounded_rectangle((x0, y0, x1, y1), s * .08, outline=c, width=e)
    d.line((x0, cy - s * .08, x1, cy - s * .08), fill=c, width=e)
    d.line((cx, cy - s * .08, cx, y1), fill=c, width=e)


def ic_modele(d, cx, cy, s, c):
    e = max(2, int(s * 0.08)); r = s * 0.42
    pts = [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in (-90, -30, 30, 90, 150, 210)]
    d.polygon(pts, outline=c, width=e)
    d.line((pts[5], (cx, cy), pts[1]), fill=c, width=e); d.line(((cx, cy), pts[3]), fill=c, width=e)


def ic_metrique(d, cx, cy, s, c):
    e = max(2, int(s * 0.08))
    d.polygon([(cx - s * .4, cy + s * .38), (cx + s * .4, cy + s * .38), (cx + s * .4, cy - s * .38)], outline=c, width=e)
    d.line((cx + s * .1, cy + s * .38, cx + s * .1, cy + s * .2), fill=c, width=e)


def ic_dossier(d, cx, cy, s, c, plein=False):
    e = max(2, int(s * 0.07)); x0, y0, x1, y1 = cx - s * .46, cy - s * .32, cx + s * .46, cy + s * .36
    d.rounded_rectangle((x0, y0 - s * .1, x0 + s * .38, y0 + s * .1), s * .05, fill=c)
    d.rounded_rectangle((x0, y0, x1, y1), s * .08, outline=c, width=e, fill=c if plein else None)


def ic_personne(d, cx, cy, s, c):
    d.ellipse((cx - s * .17, cy - s * .42, cx + s * .17, cy - s * .08), fill=c)
    d.pieslice((cx - s * .36, cy - s * .02, cx + s * .36, cy + s * .7), 180, 360, fill=c)


def ic_groupe(d, cx, cy, s, c):
    ic_personne(d, cx - s * .26, cy + s * .04, s * .72, mix(c, BLANC, .35))
    ic_personne(d, cx + s * .26, cy + s * .04, s * .72, mix(c, BLANC, .35))
    ic_personne(d, cx, cy - s * .02, s * .86, c)


def ic_cadenas(d, cx, cy, s, c, ouvert=False):
    e = max(3, int(s * 0.1))
    d.arc((cx - s * .24, cy - s * .48, cx + s * .24, cy + s * .02), 180, 360 if not ouvert else 330, fill=c, width=e)
    if not ouvert: d.line((cx + s * .24 - e / 2, cy - s * .23, cx + s * .24 - e / 2, cy - s * .02), fill=c, width=e)
    d.line((cx - s * .24 + e / 2, cy - s * .23, cx - s * .24 + e / 2, cy - s * .02), fill=c, width=e)
    d.rounded_rectangle((cx - s * .36, cy - s * .06, cx + s * .36, cy + s * .44), s * .08, fill=c)


def ic_crayon(d, cx, cy, s, c):
    e = s * .13
    a = (cx - s * .34, cy + s * .34); b = (cx + s * .28, cy - s * .28)
    d.line((a, b), fill=c, width=int(e * 2))
    d.polygon([(a[0] - e * .2, a[1] + e * .2), (a[0] + e * 1.3, a[1] - e * .1), (a[0] + e * .1, a[1] - e * 1.3)], fill=c)


def ic_oeil(d, cx, cy, s, c, barre=False):
    e = max(3, int(s * 0.08))
    d.chord((cx - s * .46, cy - s * .5, cx + s * .46, cy + s * .3), 20, 160, outline=c, width=e)
    d.chord((cx - s * .46, cy - s * .3, cx + s * .46, cy + s * .5), 200, 340, outline=c, width=e)
    d.ellipse((cx - s * .14, cy - s * .14, cx + s * .14, cy + s * .14), fill=c)
    if barre: d.line((cx - s * .42, cy + s * .38, cx + s * .42, cy - s * .38), fill=c, width=e + 2)


def ic_coche(d, cx, cy, s, c):
    d.line(((cx - s * .32, cy), (cx - s * .08, cy + s * .26), (cx + s * .36, cy - s * .28)), fill=c, width=max(3, int(s * .14)), joint='curve')


def ic_croix(d, cx, cy, s, c):
    e = max(3, int(s * .14))
    d.line((cx - s * .28, cy - s * .28, cx + s * .28, cy + s * .28), fill=c, width=e)
    d.line((cx - s * .28, cy + s * .28, cx + s * .28, cy - s * .28), fill=c, width=e)


def ic_mail(d, cx, cy, s, c):
    e = max(3, int(s * .08))
    d.rounded_rectangle((cx - s * .44, cy - s * .3, cx + s * .44, cy + s * .3), s * .06, outline=c, width=e)
    d.line(((cx - s * .4, cy - s * .24), (cx, cy + s * .06), (cx + s * .4, cy - s * .24)), fill=c, width=e, joint='curve')


def ic_copie(d, cx, cy, s, c):
    e = max(3, int(s * .08))
    d.rounded_rectangle((cx - s * .4, cy - s * .4, cx + s * .14, cy + s * .14), s * .06, outline=c, width=e)
    d.rounded_rectangle((cx - s * .14, cy - s * .14, cx + s * .4, cy + s * .4), s * .06, outline=c, width=e, fill=BLANC)


def ic_fleche(d, cx, cy, s, c):
    e = max(3, int(s * .12))
    d.line((cx - s * .4, cy, cx + s * .2, cy), fill=c, width=e)
    d.polygon([(cx + s * .42, cy), (cx + s * .1, cy - s * .26), (cx + s * .1, cy + s * .26)], fill=c)


ICONES = {'question': ic_question, 'tdb': ic_tdb, 'modele': ic_modele, 'metrique': ic_metrique, 'dossier': ic_dossier,
          'personne': ic_personne, 'groupe': ic_groupe, 'cadenas': ic_cadenas, 'crayon': ic_crayon, 'oeil': ic_oeil,
          'oeil_barre': lambda d, cx, cy, s, c: ic_oeil(d, cx, cy, s, c, True), 'coche': ic_coche, 'croix': ic_croix,
          'mail': ic_mail, 'copie': ic_copie, 'fleche': ic_fleche}


def icone(im, nom, cx, cy, s, c, alpha=1.0, echelle=1.0):
    couche(im, (cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2), lambda d, x, y, w, h: ICONES[nom](d, x + w / 2, y + h / 2, s, c), alpha, echelle)


def pastille(im, cx, cy, r, fond, nom, coul, alpha=1.0, echelle=1.0):
    def dz(d, x, y, w, h):
        d.ellipse((x, y, x + w, y + h), fill=fond)
        ICONES[nom](d, x + w / 2, y + h / 2, r * 1.1, coul)
    couche(im, (cx - r, cy - r, cx + r, cy + r), dz, alpha, echelle)


def carte_el(im, cx, cy, w, h, nom_ic, titre, sous=None, alpha=1.0, echelle=1.0, fond=BLANC, bord=None, coul_ic=BLEU,
             taille=30):
    """carte blanche à ombre : icône à gauche, titre (et sous-titre) à droite"""
    def dz(d, x, y, ww, hh):
        ombre(d, (x, y, x + ww, y + hh), 18, 45)
        d.rounded_rectangle((x, y, x + ww, y + hh), 18, fill=fond, outline=bord or (215, 225, 236), width=3 if bord else 2)
        s = min(hh * 0.5, 60)
        ICONES[nom_ic](d, x + 24 + s / 2, y + hh / 2, s, coul_ic)
        tx = x + 44 + s
        if sous:
            d.text((tx, y + hh / 2 - 4), titre, font=F(GRAS, taille), fill=MARINE, anchor='ls')
            d.text((tx, y + hh / 2 + 6), sous, font=F(REG, taille * 0.78), fill=GRIS, anchor='lt')
        else:
            d.text((tx, y + hh / 2), titre, font=F(GRAS, taille), fill=MARINE, anchor='lm')
    couche(im, (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), dz, alpha, echelle)


def puce(im, cx, cy, txt, fond, coul, alpha=1.0, taille=26, nom_ic=None, echelle=1.0):
    f = F(GRAS, taille)
    w = f.getlength(txt) + taille * (2.6 if nom_ic else 1.4); h = taille * 1.9
    def dz(d, x, y, ww, hh):
        d.rounded_rectangle((x, y, x + ww, y + hh), hh / 2, fill=fond)
        tx = x + taille * 0.7
        if nom_ic:
            ICONES[nom_ic](d, x + taille * 1.05, y + hh / 2, taille * 0.95, coul); tx = x + taille * 1.85
        d.text((tx, y + hh / 2), txt, font=f, fill=coul, anchor='lm')
    couche(im, (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), dz, alpha, echelle)
    return w


def fleche(im, a, b, k, coul, ep=7, pointille=False, alpha=1.0):
    """flèche de a vers b dessinée jusqu'à la fraction k"""
    if k <= 0.01 or alpha <= 0: return
    bx, by = lerp(a[0], b[0], k), lerp(a[1], b[1], k)
    x0, y0, x1, y1 = min(a[0], bx) - 40, min(a[1], by) - 40, max(a[0], bx) + 40, max(a[1], by) + 40
    def dz(d, x, y, w, h):
        ax_, ay_, bx_, by_ = a[0] - x0 + x - 40 + 40, a[1] - y0 + y - 40 + 40, bx - x0 + x - 40 + 40, by - y0 + y - 40 + 40
        ax_, ay_, bx_, by_ = a[0] - x0 + x, a[1] - y0 + y, bx - x0 + x, by - y0 + y
        ang = math.atan2(by_ - ay_, bx_ - ax_)
        fin = (bx_ - math.cos(ang) * ep * 1.6, by_ - math.sin(ang) * ep * 1.6)
        if pointille:
            n = int(math.hypot(fin[0] - ax_, fin[1] - ay_) / 22)
            for i in range(n):
                p0 = (lerp(ax_, fin[0], i / max(n, 1)), lerp(ay_, fin[1], i / max(n, 1)))
                p1 = (lerp(ax_, fin[0], (i + .55) / max(n, 1)), lerp(ay_, fin[1], (i + .55) / max(n, 1)))
                d.line((p0, p1), fill=coul, width=ep)
        else:
            d.line(((ax_, ay_), fin), fill=coul, width=ep)
        L_ = ep * 3.2
        d.polygon([(bx_, by_), (bx_ - L_ * math.cos(ang - .45), by_ - L_ * math.sin(ang - .45)),
                   (bx_ - L_ * math.cos(ang + .45), by_ - L_ * math.sin(ang + .45))], fill=coul)
    couche(im, (x0, y0, x1, y1), dz, alpha)


def titre_scene(im, t, txt, t0, t1=None, y=88):
    a = ap(t, t0, 0.5) * (dis(t, t1) if t1 else 1)
    texte(im, W / 2, y, txt, F(NOIR, 54), MARINE, a, 'ma', dy=(1 - a) * 16)


# ------------------------------------------------------------------ séquence A
ITEMS = [('question', 'Question'), ('tdb', 'Tableau de bord'), ('modele', 'Modèle'), ('metrique', 'Métrique')]


def seq_A(t):
    im = Image.new('RGBA', (W, H), FOND_C + (255,))
    # titre
    t_a2 = T('a2')
    if t < t_a2 + 0.6:
        k = dis(t, t_a2 - 0.35, 0.5)
        a1, a2_, a3 = ap(t, 0.5, .6), ap(t, 1.0, .6), ap(t, 1.6, .5)
        texte(im, W / 2, 300, 'Perso, équipe ou tout le monde ?', F(NOIR, 84), MARINE, a1 * k, 'ma', dy=(1 - a1) * 30)
        texte(im, W / 2, 430, 'Ranger et partager son travail dans Metabase', F(GRAS, 50), BLEU_F, a2_ * k, 'ma', dy=(1 - a2_) * 20)
        for i, (nom, c) in enumerate((('personne', BLEU), ('groupe', BLEU), ('dossier', BLEU))):
            pastille(im, W / 2 - 160 + i * 160, 610, 52, BLANC, nom, c, cl(a3 * k - i * 0.15) if a3 * k > 0 else 0, pop((t - 1.6 - i * .15) / .5) if k > .99 else 1)
    # éléments sans droits propres -> rangés dans une collection
    t_a3, t_a4, t_a5 = T('a3'), T('a4'), T('a5')
    if t_a2 - 0.3 <= t < t_a5 + 0.5:
        sortie = dis(t, t_a5 - 0.3, 0.5)
        titre_scene(im, t, 'Les droits ne se règlent pas élément par élément', t_a2, t_a3 - 0.2)
        titre_scene(im, t, 'Tout est rangé dans une collection', t_a3, None)
        dossier = (960, 640)
        # le dossier (collection), dessiné AVANT les éléments qui y entrent
        ad = ap(t, t_a3 + 0.2, .5) * sortie
        def dz(d, x, y, w, h):
            ombre(d, (x, y + 30, x + w, y + h), 26, 55)
            d.rounded_rectangle((x, y, x + 200, y + 50), 14, fill=BLEU)
            d.rounded_rectangle((x, y + 30, x + w, y + h), 26, fill=BLEU)
            d.rounded_rectangle((x + 10, y + 40, x + w - 10, y + h - 10), 20, fill=mix(BLEU, BLANC, .12))
            d.text((x + w / 2, y + h - 48), 'Collection « Équipe Ventes »', font=F(NOIR, 36), fill=BLANC, anchor='mm')
        couche(im, (dossier[0] - 340, dossier[1] - 160, dossier[0] + 340, dossier[1] + 160), dz, ad, 0.9 + 0.1 * ad)
        for i, (nom, lab) in enumerate(ITEMS):
            x0, y0 = 285 + i * 450, 360
            a = ap(t, t_a2 + 0.15 * i, .45)
            k = ap(t, t_a3 + 0.5 + 0.18 * i, .9)                       # vol vers le dossier
            x = lerp(x0, dossier[0] - 225 + (i % 2) * 300, k)
            y = lerp(y0, dossier[1] - 75 + (i // 2) * 80, k)
            e = lerp(1.0, 0.62, k)
            carte_el(im, x, y, 400, 130, nom, lab, alpha=a * sortie, echelle=e, taille=34)
            if k < 0.05:   # aucun cadenas propre à l'élément
                kb = ap(t, t_a2 + 0.9 + 0.12 * i, .35) * dis(t, t_a3 + 0.3)
                icone(im, 'cadenas', x + 130, y - 62, 36, GRIS, kb)
                pastille(im, x + 172, y - 62, 24, ROUGE_C, 'croix', ROUGE, kb)
        texte(im, 960, 470, 'pas de réglage de droits sur un élément', F(MAIN, 54), BLEU_F,
              ap(t, t_a2 + 1.3, .5) * dis(t, t_a3 + 0.2), 'ma')
        # la collection décide : Ventes voit, Finance non
        ka = ap(t, t_a4 + 0.3, .5) * sortie; kb = ap(t, t_a4 + 1.1, .5) * sortie
        fleche(im, (1310, 600), (1460, 560), ap(t, t_a4 + 0.2, .5), VERT, alpha=sortie)
        puce(im, 1600, 545, 'Ventes : voit', VERT_C, (60, 120, 30), ka, 30, 'groupe')
        fleche(im, (1310, 690), (1460, 730), ap(t, t_a4 + 1.0, .5), GRIS, pointille=True, alpha=sortie)
        puce(im, 1620, 745, 'Finance : ne voit pas', GRIS_C, GRIS, kb, 30, 'groupe')
        texte(im, 960, 820, 'la collection décide qui voit son contenu', F(MAIN, 54), BLEU_F, ap(t, t_a4 + 1.6, .5) * sortie, 'ma')
    # trois accès
    t_a6, t_a7, t_a8, t_a9 = T('a6'), T('a7'), T('a8'), T('a9')
    if t_a5 - 0.3 <= t < t_a9 + 0.5:
        sortie = dis(t, t_a9 - 0.3, 0.5)
        titre_scene(im, t, 'Trois accès possibles à une collection', t_a5, t_a9 - 0.3)
        ACC = [('crayon', 'Gérer', BLEU, PALE, ['créer, modifier', 'déplacer, ranger', 'mettre à la corbeille'], t_a6),
               ('oeil', 'Voir', VERT, VERT_C, ['consulter', 'dupliquer', 'rien modifier'], t_a7),
               ('oeil_barre', 'Aucun accès', GRIS, GRIS_C, ['collection invisible', 'contenu inaccessible', ''], t_a8)]
        for i, (ic, nom, c, cf, lignes, tf) in enumerate(ACC):
            cx = 480 + i * 480
            a = ap(t, t_a5 + 0.4 + 0.2 * i, .45) * sortie
            foc = ap(t, tf, .35)
            actif = t >= tf - 0.05
            prochain = [x[5] for x in ACC if x[5] > tf]
            fin_foc = 1 - ap(t, prochain[0], .35) if prochain else 1
            hl = foc * fin_foc
            alpha = a * (0.5 + 0.5 * (hl if t >= t_a6 - .05 else 1))
            def dz(d, x, y, w, h, ic=ic, nom=nom, c=c, cf=cf, lignes=lignes, hl=hl):
                ombre(d, (x, y, x + w, y + h), 24, 50)
                d.rounded_rectangle((x, y, x + w, y + h), 24, fill=BLANC, outline=mix((215, 225, 236), c, hl), width=4)
                d.ellipse((x + w / 2 - 62, y + 40, x + w / 2 + 62, y + 164), fill=cf)
                ICONES[ic](d, x + w / 2, y + 102, 72, c)
                d.text((x + w / 2, y + 218), nom, font=F(NOIR, 46), fill=MARINE, anchor='mm')
                for j, li in enumerate(lignes):
                    d.text((x + w / 2, y + 290 + j * 46), li, font=F(REG, 32), fill=TEXTE, anchor='mm')
            couche(im, (cx - 200, 220, cx + 200, 700), dz, alpha, 1 + 0.06 * hl)
        texte(im, 960, 760, "réglés par l'administrateur, pour chaque groupe", F(MAIN, 52), BLEU_F, ap(t, t_a5 + 1.2, .5) * sortie, 'ma')
    # trois étages
    t_a10, t_a11, t_a12, t_a13 = T('a10'), T('a11'), T('a12'), T('a13')
    if t >= t_a9 - 0.3:
        titre_scene(im, t, 'Où ranger votre travail ?', t_a9)
        ETG = [('personne', 'Votre collection personnelle', 'vous seul (et les administrateurs)', t_a10, 690),
               ('groupe', "Collection de l'équipe", 'votre service', t_a11, 500),
               ('dossier', 'Collections communes', "toute l'entreprise, souvent en accès Voir", t_a12, 310)]
        for i, (ic, nom, sous, tf, y) in enumerate(ETG):
            a = ap(t, tf, .5)
            hl = ap(t, tf, .3) * (1 - ap(t, ETG[i + 1][3], .3) if i < 2 else 1 - ap(t, t_a13, .3))
            def dz(d, x, yy, w, h, ic=ic, nom=nom, sous=sous, i=i, hl=hl):
                ombre(d, (x, yy, x + w, yy + h), 22, 45)
                d.rounded_rectangle((x, yy, x + w, yy + h), 22, fill=mix(BLANC, PALE, hl * .6), outline=mix((215, 225, 236), BLEU, hl), width=4)
                d.ellipse((x + 30, yy + h / 2 - 50, x + 130, yy + h / 2 + 50), fill=PALE)
                ICONES[ic](d, x + 80, yy + h / 2, 56, BLEU)
                d.text((x + 160, yy + h / 2 - 6), nom, font=F(NOIR, 40), fill=MARINE, anchor='ls')
                d.text((x + 160, yy + h / 2 + 8), sous, font=F(REG, 32), fill=GRIS, anchor='lt')
            couche(im, (360, y - 75, 1560, y + 75), dz, a, 1 + 0.03 * hl, )
            texte(im, 300, y - 24, f'{i + 1}', F(NOIR, 60), mix(GRIS, BLEU, hl), a, 'ra')
        # préparer en privé, puis déplacer vers l'équipe
        k0 = ap(t, t_a13, .45)
        if k0 > 0:
            km = ap(t, t_a13 + 1.6, 1.1)
            x, y = 1330, lerp(690, 500, km)
            carte_el(im, x, y, 340, 110, 'question', 'Ventes 2026', 'brouillon' if km < .5 else 'prête !', k0, pop((t - t_a13) / .5),
                     taille=30, bord=BLEU if km > .5 else None)
            fleche(im, (1620, 690), (1620, 510), ap(t, t_a13 + 1.4, .7), BLEU_F, 8)
            texte(im, 1650, 565, 'Déplacer', F(MAIN, 54), BLEU_F, ap(t, t_a13 + 1.6, .4))
    return im


# ------------------------------------------------------------------ séquence I
def seq_I(t):
    im = Image.new('RGBA', (W, H), FOND_C + (255,))
    t_fin = T('fin')
    sortie = dis(t, t_fin - 0.3, 0.5)
    titre_scene(im, t, 'À retenir', T('i1'), t_fin - 0.3)
    REG_ = [('personne', 'Brouillons et essais', 'votre collection personnelle', 'i2'),
            ('copie', "Modifier une question partagée", '« Enregistrer en tant que nouvelle question »', 'i3'),
            ('fleche', 'Partager avec le service', "déplacer dans la collection ou le tableau de bord de l'équipe", 'i4'),
            ('mail', 'Lien, abonnement', 'vérifiez qui le reçoit', 'i5')]
    for i, (ic, a1, a2, k) in enumerate(REG_):
        tk = T(k); y = 220 + i * 128
        a = ap(t, tk, .45) * sortie
        hl = ap(t, tk, .3) * (1 - ap(t, T(REG_[i + 1][3]) if i < 3 else T('i6'), .3))
        def dz(d, x, yy, w, h, ic=ic, a1=a1, a2=a2, i=i, hl=hl):
            ombre(d, (x, yy, x + w, yy + h), 20, 40)
            d.rounded_rectangle((x, yy, x + w, yy + h), 20, fill=BLANC, outline=mix((215, 225, 236), BLEU, hl), width=4)
            d.ellipse((x + 26, yy + h / 2 - 38, x + 102, yy + h / 2 + 38), fill=BLEU)
            d.text((x + 64, yy + h / 2), str(i + 1), font=F(NOIR, 40), fill=BLANC, anchor='mm')
            ICONES[ic](d, x + 160, yy + h / 2, 52, BLEU)
            d.text((x + 216, yy + h / 2 - 4), a1, font=F(NOIR, 36), fill=MARINE, anchor='ls')
            d.text((x + 216, yy + h / 2 + 8), a2, font=F(REG, 30), fill=GRIS, anchor='lt')
        couche(im, (260, y - 54, 1660, y + 54), dz, a, 1 + 0.025 * hl)
    a6 = ap(t, T('i6'), .45) * sortie
    x = 960
    puce(im, 760, 760, 'Modèles', PALE, BLEU_F, a6, 30, 'modele')
    puce(im, 990, 760, 'Métriques', PALE, BLEU_F, a6, 30, 'metrique')
    texte(im, 1110, 738, ': mêmes règles', F(GRAS, 34), MARINE, a6)
    puce(im, 960, 840, 'Un autre accès ? Demandez à votre administrateur', JAUNE_C, (150, 100, 10), ap(t, T('i7'), .45) * sortie, 30, 'groupe')
    # carte de fin
    af = ap(t, t_fin, .6)
    if af > 0:
        texte(im, W / 2, 360, 'Perso, équipe ou tout le monde ?', F(NOIR, 70), MARINE, af, 'ma', dy=(1 - af) * 20)
        texte(im, W / 2, 470, 'Rangez au bon endroit, partagez en connaissance de cause.', F(GRAS, 40), BLEU_F, ap(t, t_fin + .4, .6), 'ma')
        for i, nom in enumerate(('personne', 'groupe', 'dossier')):
            pastille(im, W / 2 - 140 + i * 140, 640, 46, BLANC, nom, BLEU, ap(t, t_fin + .7 + i * .12, .4))
    return im


# ------------------------------------------------------------------ rendu
def bornes():
    """(nom, début, fin) des séquences M, d'après temps.json"""
    noms = iter('AI')
    return [(next(noms), a, b) for a, b, p in TEMPS['plans'] if p == 'M']


FONCS = {'A': seq_A, 'I': seq_I}


def rendre(nom, deb, fin):
    c0 = max(0.0, deb - 0.6); c1 = min(DUREE, fin + 0.8)
    out = os.path.join(SORTIE, f'{nom}.mp4')
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    n = int(round((c1 - c0) * FPS))
    for i in range(n):
        p.stdin.write(FONCS[nom](c0 + i / FPS).convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    print(nom, f'{c0:.2f}-{c1:.2f}', n, 'images ->', out)
    return c0


def Wm(k, motif, d=0.0, n=1):
    """début du n-ième mot de la réplique k qui correspond à motif (mots.json) ; à défaut T(k) + d (même règle que scenes.js)"""
    import re, unicodedata
    p = os.path.join(HERE, 'mots.json')
    if os.path.exists(p):
        ordre = [x for x in TEMPS['lignes']]
        i = ordre.index(k); fin = TEMPS['lignes'][ordre[i + 1]][0] if i + 1 < len(ordre) else DUREE
        nm = lambda w: ''.join(c for c in unicodedata.normalize('NFD', w) if unicodedata.category(c) != 'Mn').lower()
        ms = [m for m in json.load(open(p)) if T(k) - 0.3 <= m[1] <= fin + 0.1 and re.search(motif, nm(m[0]))]
        if len(ms) >= n: return ms[n - 1][1]
        print('mot absent', k, motif)
    return T(k) + d


def montage_live():
    """zooms à point fixe (px CSS de la page) et badge de session, calés sur les mots de la voix (mêmes mots que scenes.js)"""
    def z(e, s, cx, cy, f, d=0.5): return [round(e, 2), round(e + d, 2), round(s - d, 2), round(s, 2), cx, cy, f]
    zooms = [
        z(Wm('b4', r'^menu', 4.6) + 0.35, T('b6') - 0.15, 1430, 330, 1.5),          # menu réduit (accès Voir)
        z(Wm('b6', r'^peut', 3.0) + 0.35, T('c1') - 0.15, 1400, 470, 1.5),          # menu complet (accès Gérer)
        z(Wm('c3', r'^sauvegarde', 0.5) + 0.45, Wm('c6', r'^renomme', 3.4) - 0.1, 800, 440, 1.7),   # « Remplacer la question d'origine »
        z(Wm('h1', r'^savoir', 0.5) + 0.35, T('h4') - 0.55, 1290, 185, 1.7),          # menu « Part »
        z(Wm('h4', r'^abonnement', 0.7) + 1.0, T('i1') - 0.3, 1408, 250, 1.8),      # avertissement de l'abonnement
    ]
    cartes = [{"image": "cartes/badge.png", "debut": round(T('b1') + 0.15, 2), "fin": round(T('b2', 1) + 0.6, 2), "fondu": 0.3, "fondu_entree": 0.3}]
    return zooms, cartes


if __name__ == '__main__' and '--cartes' not in sys.argv:
    B = bornes()
    if '--apercu' in sys.argv:
        for nom, deb, fin in B:
            for k in [k for k, v in L.items() if v[2] == 'M' and deb <= v[0] <= fin]:
                tt = (L[k][0] + L[k][1]) / 2 + 0.6
                FONCS[nom](tt).convert('RGB').save(os.path.join(SORTIE, f'apercu_{nom}_{k}.png'))
        print('aperçus dans', SORTIE); sys.exit()
    seules = [a for a in sys.argv[1:] if a in FONCS]
    plans = []
    for nom, deb, fin in B:
        c0 = rendre(nom, deb, fin) if (not seules or nom in seules) else max(0.0, deb - 0.6)
        plans.append({"debut": round(deb - 0.1, 2) if deb > 1 else 0.0, "fin": round(fin + 0.1, 2),
                      "fondu_entree": 0.4 if deb > 1 else 0, "fondu": 0.4 if fin < DUREE - 1 else 0,
                      "decalage": round(-c0, 3), "source": f"travail/droits-utilisateur/motion/{nom}.mp4"})
    cp = os.path.join(HERE, 'config.json'); cfg = json.load(open(cp))
    cfg['montage']['plans_originaux'] = plans; cfg['montage']['duree'] = DUREE
    cfg['montage']['zooms'], cfg['montage']['cartes'] = montage_live()
    cfg['montage']['_zooms'] = ("×1,5-1,8 à point fixe (px CSS de la page), calés sur les mots (motion.py montage_live) : menu Voir (b4), "
                                "menu Gérer (b6), fenêtre « Enregistrer la question » (c3-c6), menu « Part » (h1), avertissement de l'abonnement (h4)")
    json.dump(cfg, open(cp, 'w'), ensure_ascii=False, indent=1)
    print('config.json : plans_originaux', len(plans), 'durée', DUREE)


def cartes():
    """badge de session posé sur la fenêtre filmée (PNG transparent 1920×1080), dans la barre du haut, entre logo et recherche"""
    os.makedirs(os.path.join(HERE, 'cartes'), exist_ok=True)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    puce(im, 760, 54, "Session de Camille · service Ventes · pas administratrice", JAUNE_C, (130, 85, 5), 1.0, 24, 'personne')
    im.save(os.path.join(HERE, 'cartes/badge.png'))
    print('cartes/badge.png')


if __name__ == '__main__' and '--cartes' in sys.argv:
    cartes()
