#!/usr/bin/env python3
"""Diapositives de « Tableaux de bord interactifs » (montage.cartes), calques 1920×1080, style de la série :
fond clair (#EBF4FB + paysage au trait, repris de kpi-cards/077), police Lato, bleu Metabase #509EE3, texte marine.

  fond.png                       fond clair plein (couvre la vidéo)
  titre.png                      logo, titre, sous-titre
  plan_tete.png, plan_N.png      « Au programme » + persona, puis les 6 fonctions qui apparaissent une à une
  pK_tete.png                    partie K : fil d'étapes (6 pastilles, la K-ième pleine), numéro, titre, accroche
  pK_aquoi.png, pK_quand.png     les deux panneaux « À quoi ça sert » / « Quand l'utiliser »
  pK_ou.png                      la pastille « Où : … »
  recap_tete.png, recap_N.png    « En résumé » + 6 lignes besoin → fonction

Textes : cartes_fr.json (rédacteur voyant) ; à défaut, les brouillons ci-dessous.
Minutage : `python3 cartes.py --montage` écrit montage.cartes dans config.json d'après storyboard.json (et temps.json
s'il existe : début réel des répliques).
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(HERE, '../../outils/montage/polices')
OUT = os.path.join(HERE, 'cartes')
os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080
BLEU = (80, 158, 227)
BLEU_F = (35, 112, 196)
MARINE = (16, 58, 104)
TEXTE = (46, 53, 59)
GRIS = (105, 120, 140)
PALE = (205, 226, 246)
BLANC = (255, 255, 255)
FOND = (235, 244, 251)
F = lambda n, s: ImageFont.truetype(os.path.join(POL, n), s)
NOIR, GRAS, REG = 'Lato-Black.ttf', 'Lato-Bold.ttf', 'Lato-Regular.ttf'

TX = {
    "titre": {"titre": "Tableaux de bord interactifs", "sous_titre": "Du chiffre global au détail, en quelques clics"},
    "plan": {"titre": "Au programme", "persona": "Avec Claire, responsable commerciale",
             "items": ["Explorer un graphique", "Le filtrage croisé", "Les filtres liés", "La destination personnalisée",
                       "Les cartes de lien", "Appliquer les filtres"]},
    "parties": [
        {"numero": 1, "titre": "Explorer un graphique", "accroche": "Chaque point, chaque barre est cliquable, sans aucun réglage.",
         "a_quoi": ["Voir les lignes derrière un chiffre", "Découper un chiffre, zoomer sur une période"],
         "quand": ["Une question ponctuelle", "Sans modifier le tableau de bord"], "ou": "Clic sur un graphique"},
        {"numero": 2, "titre": "Le filtrage croisé", "accroche": "Un clic sur un graphique met à jour un filtre du tableau de bord.",
         "a_quoi": ["Faire d'un graphique un sélecteur", "Toute la page suit la valeur cliquée"],
         "quand": ["Une catégorie, une région à isoler", "Condition : le filtre existe déjà"],
         "ou": "Mode édition › Comportement au clic"},
        {"numero": 3, "titre": "Les filtres liés", "accroche": "Un filtre restreint les choix proposés par un autre.",
         "a_quoi": ["Ne proposer que les villes de l'État choisi", "Éviter les combinaisons vides"],
         "quand": ["Des filtres hiérarchiques", "Colonnes reliées dans les données"],
         "ou": "Mode édition › filtre › Filtres liés"},
        {"numero": 4, "titre": "La destination personnalisée", "accroche": "Le clic ouvre un autre tableau de bord, une question ou une URL.",
         "a_quoi": ["Passer d'une liste à une fiche détaillée", "Transmettre la valeur cliquée et les filtres"],
         "quand": ["Un parcours du général au détail", "Un onglet précis à ouvrir"],
         "ou": "Mode édition › Comportement au clic"},
        {"numero": 5, "titre": "Les cartes de lien", "accroche": "Un bouton sur le tableau de bord, vers un autre contenu.",
         "a_quoi": ["Guider la navigation", "Revenir à la vue d'ensemble"],
         "quand": ["Des tableaux de bord qui se suivent", "Sans transmission de filtre"],
         "ou": "Mode édition › Ajouter un lien"},
        {"numero": 6, "titre": "Appliquer les filtres", "accroche": "Automatique par défaut, ou d'un coup avec un bouton.",
         "a_quoi": ["Régler plusieurs filtres avant de lancer", "Épargner les requêtes inutiles"],
         "quand": ["Un gros tableau de bord", "Des requêtes lentes"],
         "ou": "… › Modifier les paramètres"},
    ],
    "recap": {"titre": "En résumé", "lignes": [
        ["Une question ponctuelle", "Explorer un graphique"], ["Un graphique sélecteur", "Le filtrage croisé"],
        ["Des choix cohérents", "Les filtres liés"], ["Du général au détail", "La destination personnalisée"],
        ["Naviguer entre contenus", "Les cartes de lien"], ["Un gros tableau de bord", "Le bouton « Appliquer »"]]},
}
p = os.path.join(HERE, 'cartes_fr.json')
if os.path.exists(p):
    TX.update(json.load(open(p)))


def calque():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def sauver(im, nom):
    im.save(os.path.join(OUT, nom)); return nom


def largeur(d, txt, f):
    return d.textlength(txt, font=f)


def centre(d, x, y, txt, f, fill):
    d.text((x - largeur(d, txt, f) / 2, y), txt, font=f, fill=fill)


def ajuste(d, txt, nom, taille, lmax, mini=24):
    while taille > mini and largeur(d, txt, F(nom, taille)) > lmax:
        taille -= 2
    return F(nom, taille)


def logo(d, cx, cy, pas=26, r=9, plein=BLEU, pale=PALE):
    # vrai logo Metabase (x = plein, o = pâle), sans damier (audit A1 : l'ancien motif inventé était faux)
    motif = ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]
    x0, y0 = cx - 2 * pas, cy - 2.5 * pas
    for i, l in enumerate(motif):
        for j, ch in enumerate(l):
            if ch != '.':
                x, y = x0 + j * pas, y0 + i * pas
                pl = ch == 'x'
                d.ellipse((x - r, y - r, x + r, y + r), fill=plein if pl else pale)


def ombre(im, boite, rayon=26, flou=22, alpha=45, dy=10):
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((boite[0], boite[1] + dy, boite[2], boite[3] + dy), rayon, fill=(16, 58, 104, alpha))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(flou)))


def panneau(im, boite, rayon=26):
    ombre(im, boite, rayon)
    ImageDraw.Draw(im).rounded_rectangle(boite, rayon, fill=BLANC)


def pastille_num(d, cx, cy, r, n, plein=True):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=BLEU if plein else BLANC, outline=BLEU, width=4)
    f = F(NOIR, int(r * 1.15))
    t = str(n)
    bb = d.textbbox((0, 0), t, font=f)
    d.text((cx - (bb[2] - bb[0]) / 2 - bb[0], cy - (bb[3] - bb[1]) / 2 - bb[1]), t, font=f, fill=BLANC if plein else BLEU)


def coupe(d, txt, f, lmax):
    mots, lignes, cur = txt.split(), [], ''
    for m in mots:
        essai = (cur + ' ' + m).strip()
        if largeur(d, essai, f) <= lmax: cur = essai
        else: lignes.append(cur); cur = m
    if cur: lignes.append(cur)
    return lignes


# ------------------------------------------------------------------ fond
src = os.path.join(HERE, '../kpi-cards/cartes/fin_fond.png')
fond = Image.open(src).convert('RGB') if os.path.exists(src) else Image.new('RGB', (W, H), FOND)
fond.save(os.path.join(OUT, 'fond.png'))

# ------------------------------------------------------------------ titre
im = calque(); d = ImageDraw.Draw(im)
logo(d, 960, 300, pas=30, r=11)
t = TX['titre']
centre(d, 960, 430, t['titre'], ajuste(d, t['titre'], NOIR, 96, 1600), MARINE)
centre(d, 960, 560, t['sous_titre'], ajuste(d, t['sous_titre'], REG, 46, 1500), GRIS)
sauver(im, 'titre.png')

# ------------------------------------------------------------------ plan
pl = TX['plan']
im = calque(); d = ImageDraw.Draw(im)
d.text((200, 130), pl['titre'], font=F(NOIR, 80), fill=MARINE)
fp = F(GRAS, 34)
lp = largeur(d, pl['persona'], fp)
d.rounded_rectangle((200, 250, 200 + lp + 60, 310), 30, fill=BLEU)
d.text((230, 258), pl['persona'], font=fp, fill=BLANC)
sauver(im, 'plan_tete.png')
for i, it in enumerate(pl['items']):
    im = calque(); d = ImageDraw.Draw(im)
    col, lig = i // 3, i % 3
    x, y = 200 + col * 780, 400 + lig * 160
    panneau(im, (x, y, x + 700, y + 120), 24)
    d = ImageDraw.Draw(im)
    pastille_num(d, x + 70, y + 60, 36, i + 1)
    d.text((x + 130, y + 37), it, font=ajuste(d, it, GRAS, 40, 540), fill=MARINE)
    sauver(im, f'plan_{i + 1}.png')

# ------------------------------------------------------------------ parties
for pa in TX['parties']:
    k = pa['numero']
    im = calque(); d = ImageDraw.Draw(im)
    # fil d'étapes : 6 pastilles reliées, la k-ième pleine
    x0, pasx, yfil = 960 - 2.5 * 120, 120, 90
    d.line((x0, yfil, x0 + 5 * pasx, yfil), fill=PALE, width=6)
    for j in range(6):
        cx = x0 + j * pasx
        if j + 1 == k: pastille_num(d, cx, yfil, 30, j + 1, True)
        else:
            d.ellipse((cx - 22, yfil - 22, cx + 22, yfil + 22), fill=BLANC if j + 1 > k else PALE, outline=PALE if j + 1 > k else BLEU, width=4)
            f = F(GRAS, 24); s = str(j + 1); bb = d.textbbox((0, 0), s, font=f)
            d.text((cx - (bb[2] - bb[0]) / 2 - bb[0], yfil - (bb[3] - bb[1]) / 2 - bb[1]), s, font=f, fill=BLEU if j + 1 < k else GRIS)
    centre(d, 960, 175, f"FONCTION {k}", F(NOIR, 30), BLEU)
    centre(d, 960, 225, pa['titre'], ajuste(d, pa['titre'], NOIR, 84, 1600), MARINE)
    fa = F(REG, 40)
    for i, l in enumerate(coupe(d, pa['accroche'], fa, 1500)[:2]):
        centre(d, 960, 345 + i * 52, l, fa, TEXTE)
    sauver(im, f'p{k}_tete.png')
    for nom, cle, x in (('aquoi', 'a_quoi', 160), ('quand', 'quand', 1000)):
        im = calque()
        panneau(im, (x, 470, x + 760, 830))
        d = ImageDraw.Draw(im)
        titre = "À quoi ça sert" if nom == 'aquoi' else "Quand l'utiliser"
        d.rounded_rectangle((x, 470, x + 760, 548), 26, fill=BLEU if nom == 'aquoi' else MARINE)
        d.rectangle((x, 520, x + 760, 548), fill=BLEU if nom == 'aquoi' else MARINE)
        d.text((x + 44, 488), titre, font=F(NOIR, 38), fill=BLANC)
        fb = F(REG, 34)
        yy = 580
        for b in pa[cle][:2]:
            lignes = coupe(d, b, fb, 640)
            d.ellipse((x + 44, yy + 14, x + 60, yy + 30), fill=BLEU)
            for l in lignes[:2]:
                d.text((x + 82, yy), l, font=fb, fill=TEXTE); yy += 43
            yy += 18
        sauver(im, f'p{k}_{nom}.png')
    im = calque(); d = ImageDraw.Draw(im)
    fo = F(GRAS, 34)
    txt = pa['ou']
    lo = largeur(d, 'Où :  ' + txt, fo)
    xo = 960 - (lo + 70) / 2
    d.rounded_rectangle((xo, 855, xo + lo + 70, 917), 31, fill=BLANC, outline=BLEU, width=3)
    d.text((xo + 35, 865), 'Où :', font=F(NOIR, 34), fill=BLEU)
    d.text((xo + 35 + largeur(d, 'Où :  ', F(NOIR, 34)), 865), txt, font=fo, fill=MARINE)
    sauver(im, f'p{k}_ou.png')
    if pa.get('bon'):
        im = calque(); d = ImageDraw.Draw(im)
        fb, ft = F(REG, 34), F(NOIR, 34)
        lb = largeur(d, 'Bon à savoir :  ', ft) + largeur(d, pa['bon'], fb)
        xb = 960 - (lb + 90) / 2
        ombre(im, (xb, 937, xb + lb + 90, 1003), 18, 14, 35, 6); d = ImageDraw.Draw(im)
        d.rounded_rectangle((xb, 937, xb + lb + 90, 1003), 18, fill=(255, 248, 225))
        d.rounded_rectangle((xb, 937, xb + 12, 1003), 6, fill=(241, 180, 52))
        d.text((xb + 45, 951), 'Bon à savoir :', font=ft, fill=(170, 110, 0))
        d.text((xb + 45 + largeur(d, 'Bon à savoir :  ', ft), 951), pa['bon'], font=fb, fill=TEXTE)
        sauver(im, f'p{k}_bon.png')

# ------------------------------------------------------------------ récapitulatif
rc = TX['recap']
im = calque(); d = ImageDraw.Draw(im)
centre(d, 960, 90, rc['titre'], F(NOIR, 80), MARINE)
fh = F(NOIR, 30)
d.text((330, 225), "VOTRE BESOIN", font=fh, fill=BLEU)
d.text((1060, 225), "LA FONCTION", font=fh, fill=BLEU)
sauver(im, 'recap_tete.png')
for i, (besoin, fonc) in enumerate(rc['lignes']):
    im = calque()
    y = 275 + i * 112
    panneau(im, (230, y, 1690, y + 92), 22)
    d = ImageDraw.Draw(im)
    pastille_num(d, 290, y + 46, 28, i + 1)
    d.text((340, y + 24), besoin, font=ajuste(d, besoin, REG, 38, 590), fill=TEXTE)
    ya = y + 46   # flèche dessinée (« → » absent de Lato)
    d.line((960, ya, 1010, ya), fill=BLEU, width=5)
    d.polygon([(1022, ya), (1004, ya - 12), (1004, ya + 12)], fill=BLEU)
    d.text((1060, y + 24), fonc, font=ajuste(d, fonc, GRAS, 38, 600), fill=MARINE)
    sauver(im, f'recap_{i + 1}.png')


# ------------------------------------------------------------------ planche de contrôle
def pile(noms):
    b = Image.open(os.path.join(OUT, 'fond.png')).convert('RGBA')
    for n in noms: b.alpha_composite(Image.open(os.path.join(OUT, n)))
    return b.convert('RGB').resize((960, 540))


ctrl = Image.new('RGB', (1920, 1620), 'white')
ctrl.paste(pile(['titre.png']), (0, 0))
ctrl.paste(pile(['plan_tete.png'] + [f'plan_{i}.png' for i in range(1, 7)]), (960, 0))
ctrl.paste(pile(['p2_tete.png', 'p2_aquoi.png', 'p2_quand.png', 'p2_ou.png', 'p2_bon.png']), (0, 540))
ctrl.paste(pile(['p4_tete.png', 'p4_aquoi.png', 'p4_quand.png', 'p4_ou.png', 'p4_bon.png']), (960, 540))
ctrl.paste(pile(['p1_tete.png', 'p1_aquoi.png', 'p1_quand.png', 'p1_ou.png', 'p1_bon.png']), (0, 1080))
ctrl.paste(pile(['recap_tete.png'] + [f'recap_{i}.png' for i in range(1, 7)]), (960, 1080))
ctrl.save(os.path.join(OUT, 'controle.png'))
print('cartes ok')

# ------------------------------------------------------------------ minutage (montage.cartes)
if '--montage' in sys.argv:
    SB = json.load(open(os.path.join(HERE, 'storyboard.json')))
    tp = os.path.join(HERE, 'temps.json')
    TEMPS = json.load(open(tp)) if os.path.exists(tp) else {}
    PH = {p['id']: p for p in SB['phrases']}
    deb = lambda n: TEMPS.get(str(n), PH[n]['t'])
    mp = os.path.join(HERE, 'mots.json')
    MOTS = json.load(open(mp)) if os.path.exists(mp) else []
    import unicodedata
    nz = lambda w: ''.join(ch for ch in unicodedata.normalize('NFD', w.lower()) if unicodedata.category(ch) != 'Mn')
    def mot(n, motif, defaut, apres=0.0):
        """début du premier mot de la phrase n contenant motif (QA : chaque puce apparaît quand la voix la nomme)"""
        a = deb(n) + apres
        for w, s0, s1 in MOTS:
            if a - 0.3 <= s0 <= a + 14 and motif in nz(w): return s0
        return deb(n) + defaut
    PL = {p['quoi']: p for p in SB['plans']}
    cfg = json.load(open(os.path.join(HERE, 'config.json')))
    C = []
    def c(img, a, b, fe=0.35, fs=0.35):
        C.append({"image": f"cartes/{img}", "debut": round(a, 3), "fin": round(b, 3), "fondu": fs, "fondu_entree": fe})
    # bornes des diapositives : début = 0,3 s avant la 1ʳᵉ réplique de la diapo ; fin = 0,4 s avant la 1ʳᵉ réplique de démo
    def borne_fin(n_demo): return deb(n_demo) - 0.35
    # intro : phrases 1-3, démo à 6
    a, b = 0, deb(4) - 0.35
    c('fond.png', 0, borne_fin(6), 0, 0.4)
    # pas de diapositive de titre (la passe finale ajoute une miniature au titre de la vidéo) : le plan dès la 1re image
    c('plan_tete.png', 0, b, 0, 0.3)
    for i, m in enumerate(['explor', 'filtrage', 'lies', 'destination', 'cartes', 'application']):
        c(f'plan_{i + 1}.png', mot(3, m, 0.3 + i * 1.6) - 0.15, b, 0.3, 0.3)
    # parties : (k, phrase diapo 1, phrase diapo 2, phrase démo)
    for k, n1, n2, nb, nd in ((1, 4, 5, 68, 6), (2, 14, 15, 69, 16), (3, 27, 28, 70, 29), (4, 36, 37, 71, 38),
                              (5, 49, 50, 72, 51), (6, 55, 56, 73, 57)):
        a, b = deb(n1) - 0.4, borne_fin(nd)
        if k > 1: c('fond.png', a, b, 0.4, 0.4)
        c(f'p{k}_tete.png', a if k > 1 else deb(n1) - 0.35, b, 0.35 if k > 1 else 0.35, 0.4)
        c(f'p{k}_aquoi.png', deb(n1) + 2.2, b, 0.35, 0.4)
        c(f'p{k}_quand.png', deb(n2) + 0.2, b, 0.35, 0.4)
        c(f'p{k}_ou.png', deb(n2) + 2.8, b, 0.35, 0.4)
        c(f'p{k}_bon.png', deb(nb) - 0.1, b, 0.35, 0.4)
    # récap : phrases 61-63, jusqu'à la fin
    fin = cfg['montage']['duree']
    a = deb(61) - 0.4
    c('fond.png', a, fin, 0.4, 0)
    c('recap_tete.png', a, fin, 0.35, 0)
    for i, (n, m) in enumerate([(61, 'explor'), (61, 'filtrage'), (61, 'lies'), (62, 'destination'), (62, 'cartes'), (62, 'appliquer')]):
        c(f'recap_{i + 1}.png', mot(n, m, 0.8 + (i % 3) * 1.3) - 0.15, fin, 0.3, 0)
    cfg['montage']['cartes'] = C
    # zooms (centres en px CSS du viewport 1600×900 ; le centre est ramené au milieu de l'écran, fenêtre bloquée aux bords)
    Z = []
    def z(a, b, cx, cy, f, ent=0.5, sor=0.5):
        Z.append([round(a, 2), round(a + ent, 2), round(b, 2), round(b + sor, 2), cx, cy, f])
    z(deb(7) + 2.6, deb(10) - 0.6, "auto", None, 1.5)                 # menu d'exploration, Ventiler par…
    z(deb(19) - 0.3, deb(21) - 0.75, 1400, 420, 1.6)               # (fini avant « Terminé », hors du zoom : QA A2)                   # « Mettre à jour un filtre » : filtre + colonne
    z(deb(31) + 0.6, deb(32) - 0.75, 1400, 330, 1.7)                   # onglet « Filtres liés »
    tA = mot(29, 'tape', 2.0)
    z(tA + 0.4, deb(30) - 0.9, 430, 260, 1.6)                         # villes de tous les États (QA A4)
    z(deb(34) + 2.0, deb(66) + 3.0, 430, 260, 1.6)                    # villes du Texas, choix d'Amarillo
    z(deb(40) + 0.6, deb(41) + 0.2, 1400, 420, 1.6)                   # Tableau de bord / Question enregistrée / URL
    z(deb(42) - 0.3, deb(45) - 0.75, 1400, 560, 1.5)                   # onglet + valeurs transmises
    z(deb(58) - 0.4, deb(58) + 3.6, 1360, 150, 1.7)                   # « Appliquer automatiquement les filtres »
    z(deb(60) - 0.1, deb(60) + 3.0, 800, 820, 1.6)                    # barre « 1 filtre modifié » + Appliquer
    cfg['montage']['zooms'] = sorted(Z, key=lambda z: z[0])
    json.dump(cfg, open(os.path.join(HERE, 'config.json'), 'w'), ensure_ascii=False, indent=1)
    print(len(C), 'calques,', len(Z), 'zooms dans config.json')
