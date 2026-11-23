#!/usr/bin/env python3
"""Cartes animées de « Groupes et autorisations dans Metabase » (montage.cartes), calques 1920×1080, style de la série
(fonds repris de 077 via what-is-a-metric, bords déjà corrigés) :

  intro_fond.png                 fond bleu + paysage au trait (fichier fixe)
  intro_titre.png                logo de points, titre, sous-titre
  sch_titre.png                  « Des droits par groupe »
  sch_p1..3.png                  trois personnes (pastille + prénom) dans des cartes blanches, à gauche
  sch_g1..2.png                  deux groupes (« Ventes », « Finance »), au centre
  sch_f1.png                     flèches personnes -> groupes (révélées de gauche à droite)
  sch_donnees.png, sch_coll.png  les deux familles de droits, à droite (base de données / dossier de collection)
  sch_f2.png                     flèches groupes -> familles
  sch_socle.png                  bandeau « Tous les utilisateurs » sous les groupes (le socle de tout le monde)
  sch_cumul.png, sch_c1..3.png, sch_regle.png
                                 carte « Les droits se cumulent » (remplace les familles) : une ligne par groupe avec
                                 l'icône réelle de Metabase (Gérer = coche verte, Voir = œil jaune, Aucun accès = croix
                                 rouge), résultat pour Camille, règle « le plus permissif l'emporte »
  badge.png                      « Session de Camille · groupe Ventes » au-dessus de la fenêtre
  fin_uni, fin_fond              voile clair et paysage de la carte de fin (fichiers fixes)
  fin_elements, fin_titre        disque au logo, vignette = capture réelle (menu « Nouveau » de Camille), titre
  fin_voir, fin_l1..2, fin_note  « Pour aller plus loin » + 2 étiquettes + « Offres Pro et Enterprise »

Textes : cartes_fr.json. Usage : python3 cartes.py [raw.mkv]  (avec la prise : vignette de fin extraite de la prise,
à l'instant T_CAPTURE recalé par anchors.json ; sans argument, réutilise fin_capture.png)
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
W, H = 1920, 1080
BLEU_MB = (80, 158, 227)
MARINE = (16, 58, 104)
BLANC = (255, 255, 255)
GRIS = (110, 128, 150)
VERT, JAUNE, ROUGE = (132, 187, 76), (241, 185, 46), (237, 98, 98)      # icônes d'autorisation de Metabase
COUL = [(169, 137, 197), (241, 177, 76), (80, 189, 186)]                 # pastilles des personnes
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
TX = json.load(open(os.path.join(HERE, 'cartes_fr.json')))
T_CAPTURE = 67.9   # menu « + Nouveau » de Camille ouvert (sans « Requête SQL »)


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom + '.png')); return nom


def ombre(im, boite, rayon, flou=18, alpha=60, dy=8):
    o = Image.new('L', (W, H), 0)
    ImageDraw.Draw(o).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=alpha)
    o = o.filter(ImageFilter.GaussianBlur(flou))
    noir = Image.new('RGBA', (W, H), (10, 40, 80, 255)); noir.putalpha(o)
    return Image.alpha_composite(im, noir)


def carte(im, boite, r=22, alpha=60):
    im = ombre(im, boite, r, alpha=alpha)
    ImageDraw.Draw(im).rounded_rectangle(boite, r, fill=BLANC)
    return im


def centre(d, x, y, txt, font, fill):
    d.text((x - d.textlength(txt, font=font) / 2, y), txt, font=font, fill=fill)


def logo(d, cx, cy, pas=26, r=9, plein=BLANC, pale=(170, 205, 238)):
    """logo de points Metabase (même motif que 077)"""
    motif = ["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                p = ch == 'x' or (ch == 'o' and (i + j) % 2 == 0)
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if p else pale)


def icone_droit(d, cx, cy, niveau, s=34):
    """case colorée de la grille d'autorisations : Gérer (coche), Voir (œil), Aucun accès / Non (croix)"""
    n = niveau.lower()
    fond = VERT if 'gérer' in n else ROUGE if ('aucun' in n or n == 'non') else JAUNE
    d.rounded_rectangle((cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2), 6, fill=fond)
    if fond == VERT:
        d.line((cx - s * .27, cy + s * .02, cx - s * .07, cy + s * .24, cx + s * .3, cy - s * .22), fill=BLANC, width=4, joint='curve')
    elif fond == ROUGE:
        k = s * .24
        d.line((cx - k, cy - k, cx + k, cy + k), fill=BLANC, width=4); d.line((cx - k, cy + k, cx + k, cy - k), fill=BLANC, width=4)
    else:
        d.ellipse((cx - s * .32, cy - s * .18, cx + s * .32, cy + s * .18), outline=BLANC, width=3)
        d.ellipse((cx - s * .09, cy - s * .09, cx + s * .09, cy + s * .09), fill=BLANC)


def icone_groupe(d, cx, cy, c=BLEU_MB):
    """deux silhouettes (icône « Groupes » de l'administration)"""
    for dx, k in ((-9, 1.0), (11, 0.85)):
        r = 9 * k
        d.ellipse((cx + dx - r, cy - 16 - r, cx + dx + r, cy - 16 + r), outline=c, width=3)
        d.arc((cx + dx - 16 * k, cy - 2, cx + dx + 16 * k, cy + 28 * k), 180, 360, fill=c, width=3)


def icone_base(d, cx, cy, c=BLEU_MB):
    """cylindre de base de données"""
    w, h = 26, 34
    for y in (cy - h / 2, cy, cy + h / 2):
        d.arc((cx - w, y - 8, cx + w, y + 8), 0, 180, fill=c, width=4)
    d.ellipse((cx - w, cy - h / 2 - 8, cx + w, cy - h / 2 + 8), outline=c, width=4)
    d.line((cx - w, cy - h / 2, cx - w, cy + h / 2), fill=c, width=4); d.line((cx + w, cy - h / 2, cx + w, cy + h / 2), fill=c, width=4)


def icone_dossier(d, cx, cy, c=BLEU_MB):
    d.polygon([(cx - 28, cy - 20), (cx - 8, cy - 20), (cx - 2, cy - 13), (cx + 28, cy - 13), (cx + 28, cy + 22), (cx - 28, cy + 22)],
              outline=c, width=4)
    d.line((cx - 28, cy - 6, cx + 28, cy - 6), fill=c, width=4)


def fleche(d, x0, y0, x1, y1, c=BLANC, w=5):
    import math
    a = math.atan2(y1 - y0, x1 - x0); L = 20
    xe, ye = x1 - 0.6 * L * math.cos(a), y1 - 0.6 * L * math.sin(a)
    d.line((x0, y0, xe, ye), fill=c, width=w)
    d.polygon([(x1, y1), (x1 - L * math.cos(a - .45), y1 - L * math.sin(a - .45)), (x1 - L * math.cos(a + .45), y1 - L * math.sin(a + .45))], fill=c)


os.makedirs(OUT, exist_ok=True)
# carte de fin (fonds de 077) : colonnes 0-2 et 1917-1919 plus sombres que le fond (QA) -> couleur du fond (idempotent)
for _n in ('fin_fond.png', 'fin_uni.png'):
    _im = Image.open(os.path.join(OUT, _n)); _m = _im.mode; _im = _im.convert('RGBA')
    _d = ImageDraw.Draw(_im)
    for _x in (0, 1, 2, W - 3, W - 2, W - 1):
        for _y in range(H):
            _r, _g, _b, _a = _im.getpixel((_x, _y))
            if _a and (_r, _g, _b) != (235, 244, 251) and abs(_r - 220) < 20: _im.putpixel((_x, _y), (235, 244, 251, _a))
    _im.convert(_m).save(os.path.join(OUT, _n))

# ------------------------------------------------------------------ 1. carte de titre
ti = calque(); d = ImageDraw.Draw(ti)
logo(d, 960, 250)
centre(d, 960, 370, TX['titre'], F('Lato-Black.ttf', 76), BLANC)
centre(d, 960, 478, TX['sous_titre'], F('Lato-Bold.ttf', 38), (225, 240, 252))
sauver(ti, 'intro_titre')

# ------------------------------------------------------------------ 2. schéma
t = calque(); d = ImageDraw.Draw(t)
centre(d, 960, 96, TX['schema_titre'], F('Lato-Black.ttf', 60), BLANC)
sauver(t, 'sch_titre')
PX, PW, PH = 330, 290, 96
PY = [300, 430, 590]                       # Camille et Hugo -> Ventes ; Léa -> Finance
membres = {0: 0, 1: 0, 2: 1}               # personne -> groupe
noms = TX['personnes']                     # ["Camille", "Léa", "Hugo"] -> ordre affiché : Camille, Hugo, Léa
ordre = [noms[0], noms[2], noms[1]]
fa, fn = F('Lato-Black.ttf', 34), F('Lato-Bold.ttf', 36)
for k, (nom, y) in enumerate(zip(ordre, PY)):
    c = carte(calque(), (PX - PW / 2, y - PH / 2, PX + PW / 2, y + PH / 2), r=48, alpha=50)
    d = ImageDraw.Draw(c)
    ax = PX - PW / 2 + 52
    d.ellipse((ax - 30, y - 30, ax + 30, y + 30), fill=COUL[k])
    centre(d, ax, y - 21, nom[0], fa, BLANC)
    d.text((ax + 50, y - 22), nom, font=fn, fill=MARINE)
    sauver(c, f'sch_p{k + 1}')
GX, GW, GH = 860, 300, 120
GY = [365, 590]
fg, fgl = F('Lato-Black.ttf', 40), F('Lato-Bold.ttf', 24)
for k, (g, y) in enumerate(zip(TX['groupes'], GY)):
    c = carte(calque(), (GX - GW / 2, y - GH / 2, GX + GW / 2, y + GH / 2))
    d = ImageDraw.Draw(c)
    icone_groupe(d, GX - GW / 2 + 56, y + 2)
    d.text((GX - GW / 2 + 100, y - 38), 'Groupe', font=fgl, fill=GRIS)
    d.text((GX - GW / 2 + 100, y - 8), g, font=fg, fill=MARINE)
    sauver(c, f'sch_g{k + 1}')
c = calque(); d = ImageDraw.Draw(c)
for p, g in membres.items():
    fleche(d, PX + PW / 2 + 14, PY[p], GX - GW / 2 - 12, GY[g] + (PY[p] - GY[g]) * 0.25)
sauver(c, 'sch_f1')
FX, FW, FH = 1450, 560, 190
FY = [300, 560]
ft, fl = F('Lato-Black.ttf', 44), F('Lato-Bold.ttf', 31)
for k, (cle, ico) in enumerate((('donnees', icone_base), ('collections', icone_dossier))):
    y = FY[k]
    c = carte(calque(), (FX - FW / 2, y - FH / 2, FX + FW / 2, y + FH / 2))
    d = ImageDraw.Draw(c)
    ico(d, FX - FW / 2 + 60, y - 50)
    d.text((FX - FW / 2 + 110, y - 76), TX[cle + '_titre'], font=ft, fill=MARINE)
    for i, l in enumerate(TX[cle + '_lignes']):
        yy = y - 6 + i * 50
        d.ellipse((FX - FW / 2 + 52, yy + 10, FX - FW / 2 + 66, yy + 24), fill=BLEU_MB)
        d.text((FX - FW / 2 + 84, yy), l, font=fl, fill=MARINE)
    sauver(c, 'sch_donnees' if k == 0 else 'sch_coll')
c = calque(); d = ImageDraw.Draw(c)
for g in GY:
    for fy in FY:
        fleche(d, GX + GW / 2 + 14, g + (fy - g) * 0.12, FX - FW / 2 - 14, fy + (g - fy) * 0.25, w=4)
sauver(c, 'sch_f2')
# socle : « Tous les utilisateurs » sous les groupes et les personnes
c = calque(); d = ImageDraw.Draw(c)
SY0, SY1 = 690, 770
c = carte(c, (PX - PW / 2, SY0, GX + GW / 2, SY1), r=40, alpha=50)
d = ImageDraw.Draw(c)
d.rounded_rectangle((PX - PW / 2, SY0, GX + GW / 2, SY1), 40, fill=(232, 242, 252), outline=BLANC, width=4)
icone_groupe(d, PX - PW / 2 + 56, (SY0 + SY1) / 2 + 2, c=MARINE)
d.text((PX - PW / 2 + 100, SY0 + 18), TX['socle'], font=F('Lato-Black.ttf', 38), fill=MARINE)
d.text((PX - PW / 2 + 110 + d.textlength(TX['socle'], font=F('Lato-Black.ttf', 38)), SY0 + 26), '· ' + TX['socle_note'],
       font=F('Lato-Bold.ttf', 28), fill=GRIS)
sauver(c, 'sch_socle')
# carte « cumul » : remplace les deux familles (même emplacement)
CY0, CY1 = FY[0] - FH / 2, FY[1] + FH / 2
FW = 660                                   # carte du cumul plus large que les familles (« Tous les utilisateurs : Aucun accès »)
c = carte(calque(), (FX - FW / 2, CY0, FX + FW / 2, CY1))
d = ImageDraw.Draw(c)
d.text((FX - FW / 2 + 44, CY0 + 34), TX['cumul_titre'], font=F('Lato-Black.ttf', 44), fill=MARINE)
sauver(c, 'sch_cumul')
fc, fcb = F('Lato-Bold.ttf', 31), F('Lato-Black.ttf', 33)
for i, l in enumerate(TX['cumul_lignes']):
    c = calque(); d = ImageDraw.Draw(c)
    qui, _, niveau = l.partition(' : ')
    y = CY0 + 124 + i * 70 + (24 if i == 2 else 0)
    if i == 2:   # résultat
        d.line((FX - FW / 2 + 44, y - 26, FX + FW / 2 - 44, y - 26), fill=(205, 220, 235), width=3)
    x = FX - FW / 2 + 44
    if i == 2:
        d.ellipse((x, y - 2, x + 40, y + 38), fill=COUL[0]); centre(d, x + 20, y + 2, qui[0], F('Lato-Black.ttf', 26), BLANC)
        x += 54
    f = fcb if i == 2 else fc
    d.text((x, y), qui + ' :', font=f, fill=MARINE)
    x += d.textlength(qui + ' :', font=f) + 34
    icone_droit(d, x, y + 19, niveau)
    d.text((x + 30, y), niveau, font=f, fill=MARINE)
    sauver(c, f'sch_c{i + 1}')
c = calque(); d = ImageDraw.Draw(c)
fr = F('Lato-Black.ttf', 32)
lw = d.textlength(TX['cumul_regle'], font=fr) + 56
d.rounded_rectangle((FX - lw / 2, CY1 - 92, FX + lw / 2, CY1 - 36), 28, fill=VERT)
centre(d, FX, CY1 - 83, TX['cumul_regle'], fr, BLANC)
sauver(c, 'sch_regle')

# ------------------------------------------------------------------ 3. badge de session (au-dessus de la fenêtre)
b = calque(); d = ImageDraw.Draw(b)
fb = F('Lato-Bold.ttf', 27)
lw = d.textlength(TX['badge'], font=fb) + 104
x0, y0, hb = 960 - lw / 2, 24, 52
b = ombre(b, (x0, y0, x0 + lw, y0 + hb), hb / 2, flou=10, alpha=60, dy=4)
d = ImageDraw.Draw(b)
d.rounded_rectangle((x0, y0, x0 + lw, y0 + hb), hb / 2, fill=MARINE)
ix, iy = x0 + 42, y0 + hb / 2
d.ellipse((ix - 17, iy - 17, ix + 17, iy + 17), fill=COUL[0]); centre(d, ix, iy - 14, 'C', F('Lato-Black.ttf', 22), BLANC)
d.text((x0 + 76, y0 + 10), TX['badge'], font=fb, fill=BLANC)
sauver(b, 'badge')

# ------------------------------------------------------------------ 4. carte de fin (disposition de la série)
cap_path = os.path.join(HERE, 'fin_capture.png')
if len(sys.argv) > 1:
    anc = json.load(open(os.path.join(HERE, 'anchors.json')))
    t0 = float(open(sys.argv[1] + '.t0').read())
    reel = next(r for t, r, *_ in sorted(anc) if t >= T_CAPTURE)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(reel + t0), '-i', sys.argv[1], '-frames:v', '1', '-f', 'image2pipe',
                          '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    Image.open(io.BytesIO(raw)).convert('RGB').save(cap_path)
el = calque()
DX, DY, DR = 560, 470, 165
el = ombre(el, (DX - DR, DY - DR, DX + DR, DY + DR), DR, flou=20, alpha=45)
d = ImageDraw.Draw(el)
d.ellipse((DX - DR, DY - DR, DX + DR, DY + DR), fill=BLANC)
logo(d, DX, DY, plein=BLEU_MB, pale=(190, 215, 240))
vx0, vy0, vw = 1000, 320, 600
if os.path.exists(cap_path):
    cap = Image.open(cap_path).convert('RGB')
    vh = round(vw * cap.size[1] / cap.size[0])
    vg = cap.resize((vw, vh), Image.LANCZOS)
    el = ombre(el, (vx0, vy0, vx0 + vw, vy0 + vh), 14, flou=16, alpha=55)
    m = Image.new('L', (vw, vh), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, vw - 1, vh - 1), 14, fill=255)
    el.paste(vg, (vx0, vy0), m)
    ImageDraw.Draw(el).rounded_rectangle((vx0, vy0, vx0 + vw, vy0 + vh), 14, outline=(210, 224, 238), width=2)
sauver(el, 'fin_elements')
t = calque(); d = ImageDraw.Draw(t)
centre(d, 1300, 226, TX['fin_titre'], F('Lato-Black.ttf', 56), MARINE)
sauver(t, 'fin_titre')
fv, fcl = F('Lato-Bold.ttf', 28), F('Lato-Bold.ttf', 25)   # étiquette longue : marge droite (QA)
y = vy0 + 338 + 30
c = calque(); d = ImageDraw.Draw(c)
d.text((vx0, y + 12), TX['fin_voir_aussi'], font=fv, fill=GRIS)
sauver(c, 'fin_voir')
x = vx0 + d.textlength(TX['fin_voir_aussi'], font=fv) + 22
for k, l in enumerate(TX['fin_liens']):
    c = calque(); dc = ImageDraw.Draw(c)
    lw = dc.textlength(l, font=fcl) + 44
    yy = y + k * 68
    c = ombre(c, (x, yy, x + lw, yy + 56), 28, flou=8, alpha=40, dy=3)
    dc = ImageDraw.Draw(c)
    dc.rounded_rectangle((x, yy, x + lw, yy + 56), 28, fill=BLANC, outline=(200, 220, 240), width=2)
    dc.text((x + 22, yy + 11), l, font=fcl, fill=BLEU_MB)
    sauver(c, f'fin_l{k + 1}')
c = calque(); d = ImageDraw.Draw(c)
fnote = F('Lato-Black.ttf', 24)
yy = y + 2 * 68 + 6
lw = d.textlength(TX['fin_note'], font=fnote) + 40
d.rounded_rectangle((x, yy, x + lw, yy + 40), 20, fill=(255, 241, 214))
d.text((x + 20, yy + 7), TX['fin_note'], font=fnote, fill=(176, 110, 16))
sauver(c, 'fin_note')

# ------------------------------------------------------------------ planche de contrôle
def pile(noms, base=None):
    im = (base or Image.open(os.path.join(OUT, 'intro_fond.png'))).convert('RGBA').copy()
    for n in noms: im.alpha_composite(Image.open(os.path.join(OUT, n + '.png')).convert('RGBA'))
    return im.convert('RGB')
demo = Image.new('RGB', (W, H), BLEU_MB)
if os.path.exists(cap_path):
    demo.paste(Image.open(cap_path).convert('RGB').resize((1600, 900)), (160, 100))
sch = ['sch_titre', 'sch_p1', 'sch_p2', 'sch_p3', 'sch_g1', 'sch_g2', 'sch_f1', 'sch_socle']
vues = [pile(['intro_titre']), pile(sch + ['sch_donnees', 'sch_coll', 'sch_f2']),
        pile(sch + ['sch_cumul', 'sch_c1', 'sch_c2', 'sch_c3', 'sch_regle']),
        pile(['badge'], demo), pile(['fin_elements', 'fin_titre', 'fin_voir', 'fin_l1', 'fin_l2', 'fin_note'],
                                   Image.open(os.path.join(OUT, 'fin_fond.png')))]
ctrl = Image.new('RGB', (W, int(H * 1.5)))
for i, v in enumerate(vues):
    ctrl.paste(v.resize((960, 540)), ((i % 2) * 960, (i // 2) * 540))
ctrl.save(os.path.join(OUT, 'controle.png')); print('cartes ->', OUT)
