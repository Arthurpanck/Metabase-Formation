#!/usr/bin/env python3
"""Cartes animées FR de 033 (montage.cartes), calques 1920×1080 dans cartes/ :

  Intro (0 → 10,5 s) : la face cam plein cadre de l'original est remplacée par une carte titre sur le fond bleu de la vidéo
  (#4F9CE2) : titre, sous-titre, puis un schéma qui se construit pendant que la voix parle des « filtres texte pour des
  booléens » : un filtre « Texte ou catégorie » où l'on tape « true » (barré), une flèche, puis le filtre « Booléen »
  avec ses choix « Vrai / Faux » (mêmes formes que le widget de Metabase 0.65). La fenêtre apparaît ensuite en fondu.
  Volet (46,6 → 47,55 s) : réplique du volet bleu de l'original (#479BE7), rectangle né en haut au centre qui s'ouvre
  jusqu'au plein cadre (ease-out) : 14 images.
  Fin (47,6 → 52,48 s) : carte de fin de l'original (fond #479BE7, deux vignettes arrondies translucides #7FB7EF, disque)
  qui grandit en apparaissant ; « Subscribe » et sa flèche ne sont pas repris (aucune invitation à s'abonner) : à leur place,
  un texte manuscrit écrit de gauche à droite (cartes_fr.json > fin). Les vignettes montrent le tableau de bord FR filtré
  (« Faux » puis « Vrai », captures du test à vide) et le disque porte le logo de points.

Textes : cartes_fr.json (traducteur voyant). Usage : python3 cartes.py [dossier_captures]
"""
import glob, json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
os.makedirs(OUT, exist_ok=True)
TX = json.load(open(os.path.join(HERE, 'cartes_fr.json')))
ECRAN = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../../travail', os.path.basename(HERE), 'ecran')
W, H = 1920, 1080
FOND = (79, 156, 226)         # fond de la vidéo (#4F9CE2)
FOND_FIN = (71, 155, 231)     # volet et carte de fin (#479BE7)
TRANSL = (127, 183, 239)      # vignettes et disque translucides (#7FB7EF)
BLEU = (80, 158, 227)         # bleu Metabase (#509EE3)
MARINE = (46, 53, 59)
GRIS = (105, 110, 123)
GRIS_CLAIR = (220, 225, 232)
ROUGE = (237, 110, 110)
BLANC = (255, 255, 255)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom)); print('->', nom)


def ombre(im, boite, rayon, flou=18, alpha=60, dy=10):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    c = Image.new('RGBA', (W, H), (15, 45, 95, 255)); c.putalpha(o)
    return Image.alpha_composite(im, c)


def logo(d, cx, cy, pas=24, r=8, plein=BLANC, pale=(200, 225, 248)):
    """logo de points Metabase"""
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                p = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if p else pale)


def centre(d, y, txt, font, fill):
    d.text((W / 2 - d.textlength(txt, font=font) / 2, y), txt, font=font, fill=fill)


def icone_bool(d, x, y, s=26, coul=BLEU):
    """icône « interrupteurs » du type Booléen (deux pilules)"""
    h = s * 0.38
    d.rounded_rectangle((x, y, x + s, y + h), h / 2, fill=coul)
    d.rounded_rectangle((x, y + s - h, x + s, y + s), h / 2, fill=coul)
    d.ellipse((x + s - h + 3, y + 3, x + s - 3, y + h - 3), fill=BLANC)
    d.ellipse((x + 3, y + s - h + 3, x + h - 3, y + s - 3), fill=BLANC)


# ---------------------------------------------------------------- intro
fond = Image.new('RGBA', (W, H), FOND + (255,))
sauver(fond, 'intro_fond.png')

im = calque(); d = ImageDraw.Draw(im)
logo(d, W / 2, 150, pas=17, r=6)
centre(d, 215, TX['titre'], F('Lato-Black.ttf', 112), BLANC)
centre(d, 360, TX['sous_titre'], F('Lato-Regular.ttf', 44), (232, 242, 252))
sauver(im, 'intro_titre.png')

# schéma : deux « widgets » blancs posés sur le fond, centrés en y ≈ 700
Y0, Y1 = 520, 860
AV = (250, Y0 + 60, 800, Y1 - 60)        # filtre texte
AP = (1120, Y0, 1670, Y1)                # filtre booléen

im = calque(); im = ombre(im, AV, 22); d = ImageDraw.Draw(im)
d.rounded_rectangle(AV, 22, fill=BLANC)
fT = F('Lato-Black.ttf', 40)
d.text((AV[0] + 40, AV[1] + 38), 'T', font=fT, fill=GRIS)
d.text((AV[0] + 92, AV[1] + 40), TX['avant_label'], font=F('Lato-Bold.ttf', 36), fill=MARINE)
champ = (AV[0] + 40, AV[1] + 120, AV[2] - 40, AV[1] + 196)
d.rounded_rectangle(champ, 10, outline=(200, 207, 216), width=3, fill=(250, 251, 252))
fv = F('Lato-Regular.ttf', 40)
d.text((champ[0] + 26, champ[1] + 16), TX['avant_valeur'], font=fv, fill=MARINE)
tx_fin = champ[0] + 26 + d.textlength(TX['avant_valeur'], font=fv)
d.line((tx_fin + 4, champ[1] + 18, tx_fin + 6, champ[3] - 18), fill=BLEU, width=3)   # curseur de saisie
sauver(im, 'intro_avant.png')

im = calque(); d = ImageDraw.Draw(im)   # « true » barré : le filtre texte n'est pas fait pour ça
xa, xb = champ[0] + 14, tx_fin + 14
ym = (champ[1] + champ[3]) / 2 + 2
d.line((xa, ym, xb, ym), fill=ROUGE, width=6)
cx, cy = AV[2] - 20, AV[1] + 20
d.ellipse((cx - 30, cy - 30, cx + 30, cy + 30), fill=ROUGE)
d.line((cx - 12, cy - 12, cx + 12, cy + 12), fill=BLANC, width=7)
d.line((cx - 12, cy + 12, cx + 12, cy - 12), fill=BLANC, width=7)
sauver(im, 'intro_barre.png')

im = calque(); d = ImageDraw.Draw(im)   # flèche
ya = (Y0 + Y1) / 2
d.line((AV[2] + 70, ya, AP[0] - 90, ya), fill=BLANC, width=10)
d.polygon([(AP[0] - 50, ya), (AP[0] - 100, ya - 34), (AP[0] - 100, ya + 34)], fill=BLANC)
sauver(im, 'intro_fleche.png')

im = calque(); im = ombre(im, AP, 22); d = ImageDraw.Draw(im)
d.rounded_rectangle(AP, 22, fill=BLANC)
icone_bool(d, AP[0] + 40, AP[1] + 42, s=34)
d.text((AP[0] + 92, AP[1] + 38), TX['apres_label'], font=F('Lato-Bold.ttf', 36), fill=BLEU)
fo = F('Lato-Regular.ttf', 38)
for i, opt in enumerate(TX['apres_options']):
    y = AP[1] + 120 + i * 70
    c = (AP[0] + 60, y + 24)
    if i == 0:
        d.ellipse((c[0] - 17, c[1] - 17, c[0] + 17, c[1] + 17), fill=BLEU)
        d.ellipse((c[0] - 7, c[1] - 7, c[0] + 7, c[1] + 7), fill=BLANC)
    else:
        d.ellipse((c[0] - 17, c[1] - 17, c[0] + 17, c[1] + 17), outline=(190, 197, 207), width=3, fill=BLANC)
    d.text((AP[0] + 98, y), opt, font=fo, fill=MARINE)
bt = (AP[2] - 300, AP[3] - 86, AP[2] - 40, AP[3] - 30)
d.rounded_rectangle(bt, 10, fill=BLEU)
fb = F('Lato-Bold.ttf', 28)
lab = TX.get('apres_bouton', 'Ajouter un filtre')
d.text(((bt[0] + bt[2]) / 2 - d.textlength(lab, font=fb) / 2, bt[1] + 12), lab, font=fb, fill=BLANC)
sauver(im, 'intro_apres.png')

im = calque(); d = ImageDraw.Draw(im)
centre(d, Y1 + 50, TX['legende'], F('Lato-Bold.ttf', 40), BLANC)
sauver(im, 'intro_legende.png')

# ---------------------------------------------------------------- volet bleu (réplique de l'original)
ease = lambda u: 1 - (1 - u) ** 3
N = 14
for i in range(N):
    u = ease((i + 1) / N)
    w = 200 + u * (W + 40 - 200)
    h = 110 + u * (H + 20 - 110)
    cxv = 1010 + u * (W / 2 - 1010)
    im = calque(); ImageDraw.Draw(im).rectangle((cxv - w / 2, 0, cxv + w / 2, h), fill=FOND_FIN + (255,))
    sauver(im, f'volet_{i:02d}.png')

# ---------------------------------------------------------------- carte de fin
sauver(Image.new('RGBA', (W, H), FOND_FIN + (255,)), 'fin_fond.png')
VIGN = [(97, 108, 738, 467), (1182, 108, 1822, 467)]
DISQUE = (960, 810, 153)
caps = sorted(glob.glob(os.path.join(ECRAN, '*_faux.png'))) + sorted(glob.glob(os.path.join(ECRAN, '*_vrai.png')))


def vignette(chemin, boite):
    """capture du tableau de bord FR, recadrée au format de la vignette, coins arrondis, voilée de bleu clair"""
    bw, bh = boite[2] - boite[0], boite[3] - boite[1]
    c = Image.open(chemin).convert('RGB')
    r = bw / bh
    cw, ch = c.size
    if cw / ch > r:
        nw = int(ch * r); c = c.crop(((cw - nw) // 2, 0, (cw - nw) // 2 + nw, ch))
    else:
        nh = int(cw / r); c = c.crop((0, 0, cw, nh))
    c = c.resize((bw - 16, bh - 16), Image.LANCZOS)
    return c


def elements(k):
    """vignettes + disque à l'échelle k (0..1) autour de leur centre, alpha k"""
    im = calque()
    for n, b in enumerate(VIGN):
        cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
        s = 0.62 + 0.38 * k
        bb = (cx - (b[2] - b[0]) / 2 * s, cy - (b[3] - b[1]) / 2 * s, cx + (b[2] - b[0]) / 2 * s, cy + (b[3] - b[1]) / 2 * s)
        lay = calque(); dl = ImageDraw.Draw(lay)
        dl.rounded_rectangle(bb, 18 * s, fill=TRANSL + (255,))
        if n < len(caps):
            v = vignette(caps[n], b).resize((int((b[2] - b[0] - 16) * s), int((b[3] - b[1] - 16) * s)), Image.LANCZOS)
            m = Image.new('L', v.size, 0)
            ImageDraw.Draw(m).rounded_rectangle((0, 0, v.size[0] - 1, v.size[1] - 1), 12 * s, fill=255)
            lay.paste(v, (int(bb[0] + 8 * s), int(bb[1] + 8 * s)), m)
        im = Image.alpha_composite(im, lay)
    cx, cy, r = DISQUE
    r *= 0.62 + 0.38 * k
    lay = calque(); dl = ImageDraw.Draw(lay)
    dl.ellipse((cx - r, cy - r, cx + r, cy + r), fill=TRANSL + (255,))
    logo(dl, cx, cy, pas=int(26 * (0.62 + 0.38 * k)), r=max(3, int(9 * (0.62 + 0.38 * k))))
    im = Image.alpha_composite(im, lay)
    a = im.getchannel('A').point(lambda p: int(p * min(1.0, k * 1.4)))
    im.putalpha(a)
    return im


NE = 8
for i in range(NE):
    sauver(elements(ease((i + 1) / NE)), f'fin_elem_{i:02d}.png')

im = calque(); d = ImageDraw.Draw(im)
centre(d, 540, TX['fin'], F('Caveat-SemiBold.ttf', 76), BLANC)
sauver(im, 'fin_texte.png')
