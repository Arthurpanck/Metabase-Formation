#!/usr/bin/env python3
"""Montage : capture brute -> vidéo finale 1920x1080.
- RECALAGE DU TEMPO : chaque action a un « anchor » [temps cible, temps réel(, x, y)]. On interpole entre les anchors,
  donc les temps de chargement sont compressés et chaque clic retombe à l'instant exact de la vidéo d'origine.
  Les anchors de début de déplacement (t - dur) gardent la vitesse du curseur naturelle : seules les attentes sont compressées.
- Fenêtre aux coins arrondis + ombre sur fond clair (style vidéo Metabase), zooms « caméra » avec easing
  et flou de mouvement pendant les transitions, fondu de fin, sous-titres .ass incrustés (optionnel), audio (optionnel).
- Zoom au centre "auto" : centre = position du curseur (anchors avec x,y) la plus proche du milieu du zoom ;
  avec zoom_point_fixe, montage.zoom_auto_marge = m borne ce point pour qu'au plus m px de fond restent visibles au bord.
- Carte-titre d'introduction (montage.intro), écran de fin avec logo (montage.fin_logo) et annotations incrustées (montage.annotations : étiquettes jaunes,
  cadres pointillés, accolades, en px CSS de la page ou en px de l'écran) : voir les blocs correspondants ci-dessous.
- Cartes plein écran (optionnel) : montage.cartes = [{"image": "intro_fr.png", "debut": 0, "fin": 8.0, "fondu": 1.0}]
  (image 1920x1080, chemin relatif au projet) affichée de debut à fin, puis fondu enchaîné de « fondu » s vers la vidéo
  (écran titre de l'original, carte de fin…). "fondu_entree" (s, défaut 0) pour une carte qui apparaît en fondu.
  Forme courte acceptée : [debut, fin, "image.png", fondu] (même fondu à l'entrée et à la sortie, À L'INTÉRIEUR de [debut, fin]).
  Une image PNG avec transparence se pose par-dessus la vidéo (légende, flèche, ellipse) ; plusieurs cartes peuvent se superposer.
  "revelation": "gauche_droite" (PNG transparent) : pendant fondu_entree, le contenu apparaît de gauche à droite (titre
  manuscrit « écrit » des cartes de section, vidéo 040) au lieu d'un fondu.
  "revelation": "haut_bas" (avec "bord": px, défaut 80) : pendant fondu_entree, la carte recouvre l'image du haut vers le bas
  (voile qui descend, bord adouci, easing ; carte de fin de 052) ; PNG opaque ou transparent.
- Titres de section (optionnel) : montage.titres = [[debut, fin, "texte"(, {style})], ...] dessinés sur le fond, au-dessus de la fenêtre
  (sous la fenêtre quand elle est zoomée) ; style dans montage.titres_style {police, taille, couleur "#RRGGBB", y_centre, fondu}.
  Un 4ᵉ élément facultatif surcharge ce style pour un titre : {police, taille, couleur, y_centre, x (bord gauche, sinon centré),
  interligne, sur_fenetre (dessiné PAR-DESSUS la fenêtre, ex. question incrustée), boite (cartouche blanc translucide derrière)}.
  "\n" dans le texte = plusieurs lignes.
- Zoom à plusieurs étapes (panoramique ET changement de facteur, comme les `phases` de detecter_zooms / storyboard) : 8ᵉ
  élément facultatif sous forme de LISTE [[debut, fin, cx, cy, facteur], ...] ; le zoom tient chaque étape puis glisse
  (easing) vers la suivante (vidéo 013). Les deux formes du 8ᵉ élément (liste d'étapes ou {"pan": ...}) s'excluent.
- montage.zoom_point_fixe = true : le centre d'un zoom est un POINT FIXE (il reste à la même place à l'écran, comme les
  « centres_fenetre » × viewport de detecter_zooms.py) ; sinon (défaut) il est amené au centre de l'écran, fenêtre bloquée aux bords.
- Panoramique pendant un zoom : 8ᵉ élément facultatif {"pan": [[t1, t2, cx, cy], ...]} : de t1 à t2, le centre (ou point
  fixe) glisse vers (cx, cy) px CSS, avec easing (caméra qui suit le curseur sans dézoomer ; vidéo 008).
- Format de sortie (optionnel) : montage.sortie = [largeur, hauteur] (défaut [1920, 1080]) ; ex. [1080, 1920] pour un
  « short » vertical. Les cartes sont mises à cette taille, le logo de fin est centré.
- Fond (optionnel) : montage.fond = "#RRGGBB" (fond uni au lieu du dégradé clair, ex. "#4F9CE2" pour les shorts bleus) ;
  montage.fin_logo.fond = "#RRGGBB" pour l'écran de fin.
- Fondu d'entrée (optionnel) : montage.fondu_debut = [a, b] -> fenêtre absente avant a, apparaît de a à b (carte de titre,
  passage face cam de l'original remplacé par un titre sur le fond).
- Plans repris de l'original (optionnel) : montage.plans_originaux = [{"debut": a, "fin": b, "fondu_entree": 0, "fondu": 0,
  "decalage": 0, "source": "videos_en/X.mp4"}] : de a à b, l'image vient de la vidéo d'origine (instant tau + decalage,
  source par défaut = cfg["source"], chemin relatif à la racine du dépôt), mise à la taille de sortie ; fondus enchaînés
  avec la vidéo composée de part et d'autre (À L'EXTÉRIEUR de [a, b]). Sert pour ce qui n'est PAS Metabase et ne se
  rejoue pas (logiciel tiers montré en comparaison, vidéo 040 : Power BI). Forme courte [a, b] acceptée. Les cartes
  (transparentes ou non) restent posées par-dessus.
- Coupes dans l'original (optionnel) : montage.coupes = [[a, b], ...] (s d'origine) : passages retirés de la vidéo finale
  (voir coupes.py). Tous les instants du projet restent ceux de l'original ; la vidéo dure duree - somme des coupes ;
  --debut/--fin, --audio et --ass sont alors sur la timeline FINALE (assembler_voix.py et sous_titres.py convertissent).
Usage :
  python3 composer.py --projet projets/X --raw raw.mkv --sortie video.mp4 [--audio voix.wav] [--ass st.ass] [--debut 8 --fin 14]
Durée du rendu ≈ 4-5x le temps réel sur 1 processus ; utiliser rendu_parallele.py pour un rendu complet.
"""
import cv2, json, os, sys, subprocess, argparse, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coupes import lire as lire_coupes, vers_origine, duree_finale

ap = argparse.ArgumentParser()
ap.add_argument('--projet', required=True)
ap.add_argument('--raw', required=True)
ap.add_argument('--t0', help='fichier .t0 (défaut: <raw>.t0)')
ap.add_argument('--anchors', help='défaut: <projet>/anchors.json')
ap.add_argument('--sortie', required=True)
ap.add_argument('--audio'); ap.add_argument('--ass')
ap.add_argument('--polices', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'polices'))
ap.add_argument('--debut', type=float, default=0.0, help='rendu partiel')
ap.add_argument('--fin', type=float, help='rendu partiel')
ap.add_argument('--sans-flou', action='store_true', help='désactive le flou de mouvement des zooms')
ap.add_argument('--threads', type=int, default=0, help='threads OpenCV/x264 (0 = auto ; 1 conseillé en rendu parallèle)')
A = ap.parse_args()
cfg = json.load(open(os.path.join(A.projet, 'config.json')))
mt = cfg['montage']
if A.threads:
    cv2.setNumThreads(A.threads)

W, H = (int(v) for v in mt.get('sortie', [1920, 1080]))
DUR = mt['duree']
COUPES = lire_coupes(mt)          # passages de l'original retirés (instants d'origine) ; [] = aucun
DUR_FINALE = duree_finale(mt)
FPS = mt.get('fps', 30)
DPR = cfg.get('dpr', 1.5)
VW, VH = cfg['viewport']['w'], cfg['viewport']['h']
K0 = mt.get('fenetre_largeur', 1494) / VW
OX, OY = (W - VW * K0) / 2, mt.get('fenetre_haut', 120)
FADE = mt.get('fondu_fin', [DUR - 2.9, DUR - 2.1])
FADE_IN = mt.get('fondu_debut')
POINT_FIXE = bool(mt.get('zoom_point_fixe', False))
# écart minimal (s de vidéo) entre deux ancres retenues ; 0,02 (< 1 image à 30 i/s) permet une coupe « sèche » :
# anchor(t - 0.034) avant le chargement, anchor(t) après le rendu -> le chargement tient dans une seule image
ECART = mt.get('ecart_ancres_min', 0.05)

# ---------- anchors : [t_cible, t_reel] ou [t_cible, t_reel, x, y] ----------
t0 = float(open(A.t0 or (A.raw + '.t0')).read())
raw_anch = json.load(open(A.anchors or os.path.join(A.projet, 'anchors.json')))
anch = sorted((list(a) for a in raw_anch), key=lambda a: (a[0], a[1]))
XY = [(a[0], a[2], a[3]) for a in anch if len(a) >= 4 and a[2] is not None and a[3] is not None]
pts = [(0.0, 0.0)]
debut = [a for a in anch if a[0] <= 0.0]          # anchor(0) : la vidéo commence après la mise en place
if debut:
    pts = [(0.0, debut[-1][1])]
for a in anch:
    tgt, act = a[0], a[1]
    if tgt > pts[-1][0] + ECART:
        # temps réel en retard ou immobile pendant une pause de l'original : on FIGE l'image (même instant réel) au lieu
        # d'ignorer l'ancre, sinon le chargement suivant est étiré sur toute la pause (coupe en avance, page blanche)
        pts.append((tgt, act if act > pts[-1][1] + 0.05 else pts[-1][1]))
pts = np.array(pts)


def src_time(tau):
    if tau <= pts[-1, 0]:
        return t0 + float(np.interp(tau, pts[:, 0], pts[:, 1]))
    return t0 + pts[-1, 1] + (tau - pts[-1, 0])


# ---------- zooms : (entrée début, entrée fin, sortie début, sortie fin, centre x CSS | "auto", centre y CSS | null, facteur) ----------
def auto_center(a, b, c, d):
    if not XY:
        raise SystemExit(f'zoom [{a},{b},{c},{d}] en centre "auto" mais aucun anchor ne contient x,y')
    mid = (b + c) / 2
    t, x, y = min(XY, key=lambda p: abs(p[0] - mid))
    return float(x), float(y)


# montage.zoom_auto_marge = m (px de sortie, optionnel, avec zoom_point_fixe) : un point fixe "auto" (position du curseur)
# est borné pour que la fenêtre zoomée ne laisse pas plus de m px de fond visible sur un bord (QA 049 : curseur près du
# bord gauche -> bande de fond de 190-250 px pendant le zoom, l'original garde le bord à ≤ 60 px). Points explicites inchangés.
MARGE_AUTO = mt.get('zoom_auto_marge')


def borner_auto(cx, cy, f):
    if MARGE_AUTO is None or not POINT_FIXE or f <= 1:
        return cx, cy
    m, d = float(MARGE_AUTO), K0 * f - K0
    sz = K0 * f
    xmin, xmax = (OX - m) / d, (OX + VW * sz - W + m) / d
    ymin, ymax = (OY - m) / d, (OY + VH * sz - H + m) / d
    nx = min(max(cx, xmin), xmax) if xmin <= xmax else cx
    ny = min(max(cy, ymin), ymax) if ymin <= ymax else cy
    nx, ny = min(max(nx, 0), VW), min(max(ny, 0), VH)
    if (round(nx), round(ny)) != (round(cx), round(cy)):
        print(f'  point auto ({cx:.0f},{cy:.0f}) borné -> ({nx:.0f},{ny:.0f}) (zoom_auto_marge {m:g})', flush=True)
    return nx, ny


ZOOMS = []
PANS = {}   # indice du zoom -> [(t1, t2, cx, cy), ...] : panoramiques pendant le zoom (le centre glisse de t1 à t2)
for z in mt.get('zooms', []):
    a, b, c, d, cx, cy, f = z[:7]
    etapes = z[7] if len(z) > 7 and isinstance(z[7], list) else None   # étapes : [[debut, fin, cx, cy, facteur], ...] ("auto" permis)
    if etapes:
        E = []
        for e0, e1, ex, ey, ef in etapes:
            if ex == 'auto' or ex is None or ey is None:
                ex, ey = borner_auto(*auto_center(e0, e0, e1, e1), ef)
            E.append((e0, e1, float(ex), float(ey), ef))
        cx, cy, f = E[0][2], E[0][3], E[0][4]
        etapes = E
        print(f'zoom {a}-{d}s : {len(E)} étapes ' + ' '.join(f'({x:.0f},{y:.0f})x{g}' for _, _, x, y, g in E), flush=True)
    elif cx == 'auto' or cx is None or cy is None:
        cx, cy = borner_auto(*auto_center(a, b, c, d), f)
        print(f'zoom {a}-{d}s : centre auto = ({cx:.0f}, {cy:.0f})', flush=True)
    if len(z) > 7 and isinstance(z[7], dict) and z[7].get('pan'):
        PANS[len(ZOOMS)] = [tuple(map(float, p)) for p in z[7]['pan']]
    ZOOMS.append((a, b, c, d, float(cx), float(cy), f, etapes))


def etape_zoom(tau, etapes):
    """centre et facteur d'un zoom à plusieurs étapes : constants dans une étape, transition adoucie entre deux étapes"""
    if tau <= etapes[0][1]:
        return etapes[0][2:]
    for (p0, p1, x0, y0, f0), (n0, n1, x1, y1, f1) in zip(etapes, etapes[1:]):
        if tau <= n0:
            if tau <= p1:
                return x0, y0, f0
            e = ease((tau - p1) / max(1e-6, n0 - p1))
            return x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, f0 + (f1 - f0) * e
        if tau <= n1:
            return x1, y1, f1
    return etapes[-1][2:]


def centre_zoom(i, tau, cx, cy):
    """centre du zoom i à l'instant tau, après les panoramiques déjà commencés (option 8 : {"pan": [[t1, t2, cx, cy], ...]})"""
    for t1, t2, nx, ny in PANS.get(i, []):
        if tau <= t1:
            break
        e = ease((tau - t1) / (t2 - t1)) if tau < t2 else 1.0
        cx, cy = cx + (nx - cx) * e, cy + (ny - cy) * e
    return cx, cy


def ease(p):
    p = min(1, max(0, p))
    return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2


# montage.zoom_courbe = "sortie" : zoom qui part vite et ralentit (ease-out cubique, comme les shorts Metabase) ;
# défaut "douce" = accélère puis ralentit (ease-in-out)
_eo = lambda p: 1 - (1 - min(1, max(0, p))) ** 3
ease_zoom = _eo if mt.get('zoom_courbe') == 'sortie' else ease


def camera(tau):
    """returns scale (out px per CSS px), left, top of window, zoom factor e (0..1)"""
    for i, (a, b, c, d, cx, cy, z, etapes) in enumerate(ZOOMS):
        if a <= tau <= d:
            if etapes:
                cx, cy, z = etape_zoom(tau, etapes)
            cx, cy = centre_zoom(i, tau, cx, cy)
            e = ease_zoom((tau - a) / (b - a)) if tau < b else (1 - ease_zoom((tau - c) / (d - c)) if tau > c else 1)
            sz = K0 * z
            p0 = (OX + K0 * cx, OY + K0 * cy)
            if POINT_FIXE:  # le point (cx, cy) garde sa place à l'écran (sémantique de detecter_zooms : « point fixe »)
                l, t = p0[0] - sz * cx, p0[1] - sz * cy
            else:           # le point (cx, cy) vient au centre de l'écran, fenêtre bloquée aux bords
                px, py = W / 2, H / 2
                l, t = px - sz * cx, py - sz * cy
                l = min(0, max(W - VW * sz, l)); t = min(0, max(H - VH * sz, t))
            pz = (l + sz * cx, t + sz * cy)
            s = K0 + (sz - K0) * e
            P = (p0[0] + (pz[0] - p0[0]) * e, p0[1] + (pz[1] - p0[1]) * e)
            return s, P[0] - s * cx, P[1] - s * cy, e
    return K0, OX, OY, 0.0


def in_transition(tau):
    for a, b, c, d, *_ in ZOOMS:
        if a < tau < b or c < tau < d:
            return True
    return False


# background: soft vertical gradient
yy = np.linspace(0, 1, H)[:, None]
top, bot = np.array([246, 241, 236.0]), np.array([250, 248, 245.0])  # BGR
BG = (top * (1 - yy[..., None]) + bot * yy[..., None]).repeat(W, 1).astype(np.float32)
BG = np.broadcast_to(BG, (H, W, 3)).copy()
_hex = lambda c: np.array([int(c[i:i + 2], 16) for i in (5, 3, 1)], np.float32)   # "#RRGGBB" -> BGR
if mt.get('fond'):
    BG = np.broadcast_to(_hex(mt['fond']), (H, W, 3)).copy()
# tramage léger (fixe) : le dégradé ne couvre que quelques niveaux de gris -> bandes visibles sur les fonds unis (QA 004)
BG += np.random.default_rng(0).uniform(-0.6, 0.6, (H, W, 1)).astype(np.float32)


# titres de section : rendus une fois (PIL), puis mélangés sur le fond
TITRES = []
if mt.get('titres'):
    from PIL import Image, ImageDraw, ImageFont
    st0 = mt.get('titres_style', {})
    TFADE = st0.get('fondu', 0.12)
    for ti in mt['titres']:
        deb, fin, txt = ti[:3]
        st = {**st0, **(ti[3] if len(ti) > 3 else {})}
        fnt = ImageFont.truetype(st.get('police', '/usr/share/fonts/opentype/inter/Inter-Light.otf'), st.get('taille', 84))
        coul = st.get('couleur', '#559DE1'); rgb = [int(coul[i:i + 2], 16) for i in (1, 3, 5)]
        sp = st.get('interligne', int(st.get('taille', 84) * 0.15))
        x0_, y0_, x1_, y1_ = ImageDraw.Draw(Image.new('L', (1, 1))).multiline_textbbox((0, 0), txt, font=fnt, spacing=sp,
                                                                                      align='left' if 'x' in st else 'center')
        x0_, y0_, x1_, y1_ = int(np.floor(x0_)), int(np.floor(y0_)), int(np.ceil(x1_)), int(np.ceil(y1_))
        im = Image.new('L', (x1_ - x0_ + 8, y1_ - y0_ + 8), 0)
        ImageDraw.Draw(im).multiline_text((4 - x0_, 4 - y0_), txt, font=fnt, fill=255, spacing=sp,
                                          align='left' if 'x' in st else 'center')
        a = np.asarray(im, np.float32) / 255.0
        th, tw = a.shape
        tx = int(st['x']) if 'x' in st else (W - tw) // 2
        ty = int(st.get('y_centre', 58) - th / 2)
        boite = None
        if st.get('boite'):  # cartouche blanc translucide aux coins arrondis (comme les questions incrustées de l'original)
            pad = int(st.get('taille', 84) * 0.45)
            bm = Image.new('L', (tw + 2 * pad, th + 2 * pad), 0)
            ImageDraw.Draw(bm).rounded_rectangle((0, 0, tw + 2 * pad - 1, th + 2 * pad - 1), radius=pad, fill=255)
            bm = Image.fromarray(np.pad(np.asarray(bm), pad, constant_values=0))   # marge pour adoucir les bords
            bm = cv2.GaussianBlur(np.asarray(bm, np.float32) / 255.0, (0, 0), pad / 2.5) * float(st.get('boite_opacite', 0.94))
            pad *= 2
            boite = (bm[..., None], tx - pad, ty - pad)
        TITRES.append((deb, fin, a[..., None], np.array(rgb[::-1], np.float32), tx, ty, bool(st.get('sur_fenetre')), boite))


def dessiner_titres(out, tau, sur_fenetre=False):
    for deb, fin, a, col, tx, ty, sf, boite in TITRES:
        if sf == sur_fenetre and deb <= tau <= fin:
            k = min(1.0, (tau - deb) / TFADE, (fin - tau) / TFADE) if TFADE > 0 else 1.0
            if boite is not None:
                b, bx, by = boite
                bh, bw = b.shape[:2]
                reg = out[by:by + bh, bx:bx + bw]
                out[by:by + bh, bx:bx + bw] = reg * (1 - b * k) + np.array([255, 255, 255], np.float32) * (b * k)
            th, tw = a.shape[:2]
            reg = out[ty:ty + th, tx:tx + tw]
            out[ty:ty + th, tx:tx + tw] = reg * (1 - a * k) + col * (a * k)


# ---------- carte-titre d'introduction (optionnelle) ----------
# montage.intro = {"fin": 6.9, "fondu": 0.6, "surtitre": "...", "titre": ["ligne 1", ...],
#   "zone": [x, y, w, h]  (rectangle CSS de la capture montré à droite, en direct : l'image source courante),
#   "position": [x, y] (coin haut-gauche en px de sortie), "echelle": 2.2 (px de sortie par px CSS),
#   "gel": t (optionnel : après t, la zone garde l'image de t, p. ex. pour fermer le menu filmé avant la fin du fondu),
#   "style": {police_surtitre, police_titre, taille_surtitre, taille_titre, couleur_surtitre, couleur_titre, x, y_surtitre}}
# Fond, logo de points et texte à gauche ; à droite, la zone de la capture agrandie (coins arrondis, ombre), coupée par
# les bords de l'image comme dans les vidéos Metabase. Fondu enchaîné vers la composition normale sur [fin - fondu, fin].
POL = A.polices


LOGO_METABASE = ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]


def logo_points(dr, x, y, pas=20, r=7, motif=None):
    """logo de points (bleu plein / pâle) ; (x, y) = centre du point en haut à gauche de la grille.
    motif = liste de lignes ("x" plein, "o" pâle, "." vide) ; défaut : le vrai logo Metabase (LOGO_METABASE, relevé
    sur le SVG officiel de metabase.com, voir outils/montage/carte_fin/logo_metabase.svg)"""
    strict = True
    motif = motif or LOGO_METABASE
    for i, ligne in enumerate(motif):
        for j, ch in enumerate(ligne):
            if ch != '.':
                cx, cy = x + j * pas, y + i * pas
                plein = ch == 'x' or (not strict and ch == 'o' and (i + j) % 2 == 0)
                col = (80, 158, 227) if plein else (190, 215, 240)
                dr.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)


# ---------- écran de fin (optionnel) : montage.fin_logo = {"debut": t, "fondu": 0.8, "pas": 30, "rayon": 10,
#   "fond": "#RRGGBB", "motif": ["..o..", ...] (voir logo_points), "logo_retard": s, "logo_fondu": s, "noir": t,
#   "animation": "assemblage", "anim_duree": s}  (animation : voir logo_anime)
# "noir" : instant de la coupe au noir des dernières images (vidéo 050), posée par-dessus le logo
# logo de points centré sur le fond, après le fondu de fin de la fenêtre (montage.fondu_fin) ; avec logo_retard, l'image
# passe d'abord au fond uni, puis le logo apparaît en fondu (logo_fondu, défaut 0,4 s) logo_retard s après « debut »
FIN = mt.get('fin_logo')
if FIN:
    from PIL import Image, ImageDraw
    pas_, ray_ = FIN.get('pas', 30), FIN.get('rayon', 10)
    fond_fin = BG if not FIN.get('fond') else np.broadcast_to(_hex(FIN['fond']), (H, W, 3))
    im = Image.new('RGB', (W, H)); im.paste(Image.fromarray(np.ascontiguousarray(fond_fin.astype(np.uint8)[..., ::-1])))
    FIN_FOND = np.asarray(im, np.float32)[..., ::-1].copy()
    mot_ = FIN.get('motif')
    nl, nc = (len(mot_), max(len(l) for l in mot_)) if mot_ else (6, 5)
    logo_points(ImageDraw.Draw(im), W // 2 - int((nc - 1) / 2 * pas_), H // 2 - int((nl - 1) / 2 * pas_), pas_, ray_, mot_)
    FIN_IMG = np.asarray(im, np.float32)[..., ::-1].copy()
    FIN_GRILLE = (nl, nc, mot_ or LOGO_METABASE, True)


# fin_logo.animation = "assemblage" (vidéos « Metabase tutorial », 051) : le logo s'assemble au lieu d'apparaître en fondu,
# sur fin_logo.anim_duree s (défaut 0,8) à partir de debut (+ logo_retard) : tous les points naissent minuscules, pâles et
# écartés (×1,5), grossissent et se resserrent ; les points pleins foncent ensuite, colonnes du bord d'abord.
# Dessin suréchantillonné ×4 (bords lisses).
def _lisse(u):
    u = min(1.0, max(0.0, u)); return 1 - (1 - u) ** 3


def logo_anime(u):
    from PIL import Image, ImageDraw
    nl, nc, mot, strict = FIN_GRILLE
    pas, r, K = pas_, ray_, 4
    cote = int(max(nl, nc) * pas * 1.6 + 4 * r)
    x0, y0 = W // 2 - cote // 2, H // 2 - cote // 2
    zone = FIN_FOND[y0:y0 + cote, x0:x0 + cote][..., ::-1].astype(np.uint8)
    im = Image.fromarray(np.ascontiguousarray(zone)).resize((cote * K, cote * K))
    dr = ImageDraw.Draw(im)
    fond = np.array(zone[0, 0], np.float32)
    e = 1.5 - 0.5 * min(1.0, u / 0.78) ** 2                            # resserrement lent puis rapide (×1,3 à 45 %)
    g = _lisse(u / 0.6)                                                # taille et opacité
    pale, fonce = np.array((190, 215, 240), np.float32), np.array((80, 158, 227), np.float32)
    for i, ligne in enumerate(mot):
        for j, ch in enumerate(ligne):
            if ch == '.':
                continue
            plein = ch == 'x' or (not strict and ch == 'o' and (i + j) % 2 == 0)
            f = _lisse((u - 0.25 - 0.3 * min(j, nc - 1 - j) / max(1, (nc - 1) / 2)) / 0.35) if plein else 0.0   # bords d'abord
            col = pale + (fonce - pale) * f
            col = tuple(int(c) for c in fond + (col - fond) * min(1.0, 0.25 + g))
            cx = cote / 2 + (j - (nc - 1) / 2) * pas * e
            cy = cote / 2 + (i - (nl - 1) / 2) * pas * e
            rr = r * (0.25 + 0.75 * g)
            dr.ellipse(((cx - rr) * K, (cy - rr) * K, (cx + rr) * K, (cy + rr) * K), fill=col)
    out = FIN_FOND.copy()
    out[y0:y0 + cote, x0:x0 + cote] = np.asarray(im.resize((cote, cote), Image.LANCZOS), np.float32)[..., ::-1]
    return out
INTRO = mt.get('intro')
INTRO_GEL = None
if INTRO:
    from PIL import Image, ImageDraw, ImageFont
    st = INTRO.get('style', {})
    def _f(k, d, t):
        return ImageFont.truetype(st.get(k, os.path.join(POL, d)), st.get(t[0], t[1]))
    f_sur, f_tit = _f('police_surtitre', 'Lato-Bold.ttf', ('taille_surtitre', 68)), _f('police_titre', 'Lato-Black.ttf', ('taille_titre', 132))
    im = Image.new('RGB', (W, H)); im.paste(Image.fromarray(BG.astype(np.uint8)[..., ::-1]))
    dr = ImageDraw.Draw(im)
    hexrgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
    x0i = st.get('x', 98)
    logo_points(dr, x0i + 6, 92)
    y = st.get('y_surtitre', 460)
    if INTRO.get('surtitre'):
        dr.text((x0i, y), INTRO['surtitre'], font=f_sur, fill=hexrgb(st.get('couleur_surtitre', '#509EE3')))
        y += int(f_sur.size * 1.35)
    for ligne in INTRO.get('titre', []):
        dr.text((x0i, y), ligne, font=f_tit, fill=hexrgb(st.get('couleur_titre', '#163D6B')))
        y += int(f_tit.size * 1.08)
    INTRO_FOND = np.asarray(im, np.float32)[..., ::-1].copy()


def dessiner_intro(frame, tau):
    """image de la carte-titre à l'instant tau (float32), zone de capture comprise"""
    out = INTRO_FOND.copy()
    x, y, w, h = INTRO['zone']; px, py = INTRO['position']; f = INTRO.get('echelle', 2.2)
    k = DPR / f  # px source par px de sortie
    ww, hh = int(w * f), int(h * f)
    x1, y1 = min(W, px + ww), min(H, py + hh)
    if x1 <= px or y1 <= py:
        return out
    M = np.array([[1 / k, 0, -x * DPR / k], [0, 1 / k, -y * DPR / k]], np.float32)
    reg = cv2.warpAffine(frame, M, (x1 - px, y1 - py), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    # ombre douce + coins arrondis (seuls les coins visibles comptent)
    sh = np.zeros((H, W), np.float32)
    cv2.rectangle(sh, (px, py + 18), (px + ww, py + hh + 18), 1.0, -1)
    sh = cv2.GaussianBlur(sh, (0, 0), 28)[..., None] * 0.14
    out = out * (1 - sh) + np.array([90, 70, 50.0]) * sh
    msk = np.zeros((y1 - py, x1 - px), np.uint8); R = 46
    cv2.rectangle(msk, (R, 0), (ww - R, hh), 255, -1); cv2.rectangle(msk, (0, R), (ww, hh - R), 255, -1)
    for cx, cy in ((R, R), (ww - R, R), (R, hh - R), (ww - R, hh - R)):
        cv2.circle(msk, (cx, cy), R, 255, -1, cv2.LINE_AA)
    a = (msk.astype(np.float32) / 255.0)[..., None]
    out[py:y1, px:x1] = out[py:y1, px:x1] * (1 - a) + reg * a
    return out


# ---------- annotations (optionnelles) : étiquettes jaunes, cadres pointillés, accolades ----------
# montage.annotations = [{"t": [debut, fin], "type": "etiquette"|"cadre"|"accolade", "x", "y", ("w", "h"), "texte",
#   "repere": "page" (px CSS de la page : suit la fenêtre et les zooms, défaut) | "ecran" (px de la vidéo 1920×1080),
#   "taille": 46, "ancre": "gauche"|"centre"|"droite" (étiquette : position horizontale de x)}, ...]
# style : montage.annotations_style {police, fond "#F7D154", texte "#509EE3", trait "#509EE3", accolade "#F2C230", fondu}
ANNOT = []
if mt.get('annotations'):
    from PIL import Image, ImageDraw, ImageFont
    ast = mt.get('annotations_style', {})
    AFADE = ast.get('fondu', 0.15)
    bgr = lambda c: np.array([int(c[i:i + 2], 16) for i in (5, 3, 1)], np.float32)
    for an in mt['annotations']:
        an = dict(an)
        if an.get('type', 'etiquette') == 'etiquette':
            fnt = ImageFont.truetype(ast.get('police', os.path.join(POL, 'Lato-Regular.ttf')), an.get('taille', ast.get('taille', 46)))
            lignes = an['texte'].split('\n')
            bb = [fnt.getbbox(l) for l in lignes]
            lh = int(fnt.size * 1.12); pad = int(fnt.size * 0.22)
            tw = max(b[2] for b in bb) + 2 * pad; th = lh * len(lignes) + pad
            im = Image.new('L', (tw, th), 0); d = ImageDraw.Draw(im)
            for i, l in enumerate(lignes):
                d.text((pad, pad // 2 + i * lh - fnt.getbbox('Hg')[1] + int(fnt.size * 0.08)), l, font=fnt, fill=255)
            an['_txt'] = np.asarray(im, np.float32)[..., None] / 255.0
        ANNOT.append(an)
    A_FOND, A_TEXTE = bgr(ast.get('fond', '#F7D154')), bgr(ast.get('texte', '#509EE3'))
    A_TRAIT, A_ACC = bgr(ast.get('trait', '#509EE3')), bgr(ast.get('accolade', '#F2C230'))


def dessiner_annotations(out, tau):
    if not ANNOT:
        return out
    s, L, T, _ = camera(tau)
    for an in ANNOT:
        d0, d1 = an['t']
        if not (d0 <= tau <= d1):
            continue
        k = min(1.0, (tau - d0) / AFADE, (d1 - tau) / AFADE) if AFADE > 0 else 1.0
        page = an.get('repere', 'page') == 'page'
        X = L + s * an['x'] if page else an['x']; Y = T + s * an['y'] if page else an['y']
        typ = an.get('type', 'etiquette')
        if typ == 'etiquette':
            m = an['_txt']; th, tw = m.shape[:2]
            ancre = an.get('ancre', 'gauche')
            x0 = int(X - (tw / 2 if ancre == 'centre' else tw if ancre == 'droite' else 0)); y0 = int(Y)
            xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + tw), min(H, y0 + th)
            if xb <= xa or yb <= ya:
                continue
            reg = out[ya:yb, xa:xb]; mm = m[ya - y0:yb - y0, xa - x0:xb - x0]
            boite = reg * (1 - 0.96 * k) + A_FOND * (0.96 * k)
            out[ya:yb, xa:xb] = boite * (1 - mm * k) + A_TEXTE * (mm * k)
        else:
            calque = np.zeros((H, W), np.float32)
            if typ == 'cadre':
                w_, h_ = (s * an['w'], s * an['h']) if page else (an['w'], an['h'])
                ep = max(2, int(round(3 * (s / K0 if page else 1))))
                pts_ = [(X, Y), (X + w_, Y), (X + w_, Y + h_), (X, Y + h_), (X, Y)]
                for (ax, ay), (bx, by) in zip(pts_, pts_[1:]):
                    n = max(1, int(np.hypot(bx - ax, by - ay) // 18))
                    for i in range(n):
                        u0, u1 = i / n, (i + 0.55) / n
                        cv2.line(calque, (int(ax + (bx - ax) * u0), int(ay + (by - ay) * u0)),
                                 (int(ax + (bx - ax) * u1), int(ay + (by - ay) * u1)), 1.0, ep, cv2.LINE_AA)
                col = A_TRAIT
            else:  # accolade : trait vertical et deux becs vers la droite, à gauche de la zone désignée
                h_ = s * an['h'] if page else an['h']
                ep = max(3, int(round(5 * (s / K0 if page else 1)))); bec = int(14 * (s / K0 if page else 1))
                cv2.line(calque, (int(X), int(Y)), (int(X), int(Y + h_)), 1.0, ep, cv2.LINE_AA)
                cv2.line(calque, (int(X), int(Y)), (int(X + bec), int(Y)), 1.0, ep, cv2.LINE_AA)
                cv2.line(calque, (int(X), int(Y + h_)), (int(X + bec), int(Y + h_)), 1.0, ep, cv2.LINE_AA)
                col = A_ACC
            c = calque[..., None] * k
            out[:] = out * (1 - c) + col * c
    return out


def compose_f(frame, tau, tcam=None):
    """image float32 ; tcam = temps utilisé pour la caméra (sous-images du flou de mouvement)"""
    s, L, T, e = camera(tau if tcam is None else tcam)
    alpha_win = 1.0
    if tau > FADE[0]:
        alpha_win = max(0.0, 1 - (tau - FADE[0]) / (FADE[1] - FADE[0]))
    if FADE_IN and tau < FADE_IN[1]:
        alpha_win = min(alpha_win, max(0.0, (tau - FADE_IN[0]) / max(1e-3, FADE_IN[1] - FADE_IN[0])))
    out = BG.copy()
    dessiner_titres(out, tau)
    ww, wh = VW * s, VH * s
    # shadow (low-res)
    q = 4
    sh = np.zeros((H // q, W // q), np.float32)
    cv2.rectangle(sh, (int((L) / q), int((T + 14) / q)), (int((L + ww) / q), int((T + wh + 14) / q)), 1.0, -1)
    sh = cv2.GaussianBlur(sh, (0, 0), 9)
    sh = cv2.resize(sh, (W, H))[..., None] * 0.16 * alpha_win
    out = out * (1 - sh) + np.array([90, 70, 50.0]) * sh
    # visible window region
    x0, y0 = max(0, int(np.floor(L))), max(0, int(np.floor(T)))
    x1, y1 = min(W, int(np.ceil(L + ww))), min(H, int(np.ceil(T + wh)))
    if x1 > x0 and y1 > y0 and alpha_win > 0:
        k = DPR / s  # source px per output px
        sx0, sy0 = (x0 - L) * k, (y0 - T) * k
        fh, fw = frame.shape[:2]
        M = np.array([[1 / k, 0, -sx0 / k], [0, 1 / k, -sy0 / k]], np.float32)
        if k > 1.05:  # downscale: area-filter first
            pre = cv2.resize(frame, (int(fw / k), int(fh / k)), interpolation=cv2.INTER_AREA)
            M = np.array([[1, 0, -(sx0 / k)], [0, 1, -(sy0 / k)]], np.float32)
            reg = cv2.warpAffine(pre, M, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        else:
            reg = cv2.warpAffine(frame, M, (x1 - x0, y1 - y0), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        msk = np.zeros((y1 - y0, x1 - x0), np.uint8)
        r = 0 if (ww >= W - 1 and wh >= H - 1) else 16 * s / K0   # plein écran (zoom ×W/(VW·K0) centré) : pas de coins arrondis
        rx, ry, rw, rh = L - x0, T - y0, ww, wh
        R = int(r)
        cv2.rectangle(msk, (int(rx + R), int(ry)), (int(rx + rw - R), int(ry + rh)), 255, -1)
        cv2.rectangle(msk, (int(rx), int(ry + R)), (int(rx + rw), int(ry + rh - R)), 255, -1)
        for cx, cy in ((rx + R, ry + R), (rx + rw - R, ry + R), (rx + R, ry + rh - R), (rx + rw - R, ry + rh - R)):
            if -R < cx < msk.shape[1] + R and -R < cy < msk.shape[0] + R:
                cv2.circle(msk, (int(cx), int(cy)), R, 255, -1, cv2.LINE_AA)
        a = (msk.astype(np.float32) / 255.0)[..., None] * alpha_win
        out[y0:y1, x0:x1] = out[y0:y1, x0:x1] * (1 - a) + reg.astype(np.float32) * a
    dessiner_titres(out, tau, sur_fenetre=True)
    return out


CARTES = []
for c in mt.get('cartes', []):
    if isinstance(c, (list, tuple)):   # forme courte [debut, fin, image, fondu] : fondus compris dans [debut, fin]
        fd = float(c[3]) if len(c) > 3 else 0.3
        c = {"image": c[2], "debut": float(c[0]) + fd, "fin": float(c[1]) - fd, "fondu": fd, "fondu_entree": fd}
    im = cv2.imread(os.path.join(A.projet, c['image']), cv2.IMREAD_UNCHANGED)
    if im is None:
        raise SystemExit(f"carte introuvable : {c['image']}")
    if im.ndim == 2:
        im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
    if im.shape[:2] != (H, W):
        im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    al = (im[..., 3:4].astype(np.float32) / 255.0) if im.shape[2] == 4 else None   # transparence (PNG RGBA)
    rev = None
    if c.get('revelation') == 'gauche_droite' and al is not None:   # texte « écrit » de gauche à droite pendant fondu_entree
        cols = np.where(al[..., 0].max(axis=0) > 0.02)[0]
        if len(cols):
            rev = ('gd', float(cols.min()), float(cols.max()))
    elif c.get('revelation') == 'haut_bas':   # voile qui descend du haut de l'image pendant fondu_entree (bord adouci, avec easing)
        if al is None:
            al = np.ones((H, W, 1), np.float32)
        rev = ('hb', 0.0, float(H), float(c.get('bord', 80)))
    CARTES.append((float(c.get('debut', 0)), float(c['fin']), float(c.get('fondu', 0)), float(c.get('fondu_entree', 0)),
                   np.ascontiguousarray(im[..., :3]), al, rev))


def carte(out, tau):
    """mélange les cartes actives (écran titre, légende transparente…) par-dessus l'image composée, dans l'ordre"""
    for deb, fin, fo, fi, im, al, rev in CARTES:
        if deb - fi <= tau <= fin + fo:
            k = 1.0
            if tau < deb and fi > 0: k = (tau - (deb - fi)) / fi
            if tau > fin and fo > 0: k = 1 - (tau - fin) / fo
            if rev is not None and tau < deb and rev[0] == 'hb':   # révélation haut → bas (bord adouci de rev[3] px)
                b = rev[3]
                y = ease(min(1.0, max(0.0, k))) * (rev[2] + b)
                m = np.clip((y - np.arange(H, dtype=np.float32)) / b, 0, 1)[:, None, None]
                a = al * m
                out = (out.astype(np.float32) * (1 - a) + im.astype(np.float32) * a).astype(np.uint8)
                continue
            if rev is not None and tau < deb:   # révélation : masque qui avance de gauche à droite (bord adouci de 40 px)
                x = rev[1] + min(1.0, max(0.0, k)) * (rev[2] - rev[1] + 40)
                m = np.clip((x - np.arange(W, dtype=np.float32)) / 40.0, 0, 1)[None, :, None]
                a = al * m
                out = (out.astype(np.float32) * (1 - a) + im.astype(np.float32) * a).astype(np.uint8)
                continue
            k = ease(min(1.0, max(0.0, k)))
            if k <= 0:
                continue
            if al is None:
                out = im.copy() if k >= 1 else cv2.addWeighted(im, k, out, 1 - k, 0)
            else:
                a = al * k
                out = (out.astype(np.float32) * (1 - a) + im.astype(np.float32) * a).astype(np.uint8)
    return out


def compose(frame, tau):
    out = compose_base(frame, tau)
    if FIN and tau >= FIN['debut']:
        k = min(1.0, (tau - FIN['debut']) / FIN.get('fondu', 0.8)) if FIN.get('fondu', 0.8) > 0 else 1.0
        fin = FIN_IMG
        if FIN.get('animation') == 'assemblage':   # le logo s'assemble (logo_anime)
            u = (tau - FIN['debut'] - (FIN.get('logo_retard') or 0)) / max(1e-3, FIN.get('anim_duree', 0.8))
            fin = FIN_FOND if u <= 0 else (FIN_IMG if u >= 1 else logo_anime(u))
        elif FIN.get('logo_retard') is not None:   # fond uni d'abord, logo ensuite
            u = (tau - FIN['debut'] - FIN['logo_retard']) / max(1e-3, FIN.get('logo_fondu', 0.4))
            u = min(1.0, max(0.0, u))
            fin = FIN_FOND * (1 - u) + FIN_IMG * u
        out = np.clip(fin * k + out.astype(np.float32) * (1 - k), 0, 255).astype(np.uint8)
        if FIN.get('noir') is not None and tau >= FIN['noir']:   # passage au noir final (coupe), après le logo
            out = np.zeros_like(out)
    if ANNOT:
        out = np.clip(dessiner_annotations(out.astype(np.float32), tau), 0, 255).astype(np.uint8)
    if INTRO and tau < INTRO['fin']:
        global INTRO_GEL
        if tau <= INTRO.get('gel', INTRO['fin']):  # "gel" : au-delà, la zone montrée reste l'image de cet instant
            INTRO_GEL = frame
        frame = INTRO_GEL if INTRO_GEL is not None else frame
        fi = INTRO.get('fondu', 0.6)
        a = min(1.0, max(0.0, (INTRO['fin'] - tau) / fi)) if fi > 0 else 1.0
        out = np.clip(dessiner_intro(frame, tau) * a + out.astype(np.float32) * (1 - a), 0, 255).astype(np.uint8)
    return out


# ---------- plans repris de l'original (montage.plans_originaux) ----------
_RACINE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
PLANS = []
for p_ in mt.get('plans_originaux', []):
    if isinstance(p_, (list, tuple)):
        p_ = {"debut": p_[0], "fin": p_[1]}
    src_ = p_.get('source', cfg.get('source'))
    src_ = src_ if os.path.isabs(src_) else os.path.join(_RACINE, src_)
    PLANS.append((float(p_['debut']), float(p_['fin']), float(p_.get('fondu_entree', 0)), float(p_.get('fondu', 0)),
                  float(p_.get('decalage', 0)), src_))
_LECTEURS = {}   # source -> [VideoCapture, fps, index de la dernière image lue, image]


def image_originale(src_, t):
    """image de la vidéo d'origine à l'instant t (lecture séquentielle, saut seulement si on recule ou saute loin)"""
    if src_ not in _LECTEURS:
        c_ = cv2.VideoCapture(src_)
        if not c_.isOpened():
            raise SystemExit(f'plan original illisible : {src_}')
        _LECTEURS[src_] = [c_, c_.get(cv2.CAP_PROP_FPS) or 30, -1, None]
    L = _LECTEURS[src_]
    c_, fps_ = L[0], L[1]
    want_ = max(0, int(round(t * fps_)))
    if want_ < L[2] or want_ > L[2] + 4 * fps_ or L[3] is None and want_ > 0:
        c_.set(cv2.CAP_PROP_POS_FRAMES, want_)
        L[2] = int(c_.get(cv2.CAP_PROP_POS_FRAMES)) - 1
    while L[2] < want_:
        if not c_.grab():
            break
        L[2] += 1
        if L[2] >= want_:
            ok_, f_ = c_.retrieve()
            if ok_:
                L[3] = f_
    im_ = L[3]
    if im_ is not None and im_.shape[:2] != (H, W):
        im_ = cv2.resize(im_, (W, H), interpolation=cv2.INTER_AREA)
    return im_


def plan_original(tau):
    """(image, k) du plan original actif à tau (k = opacité, fondus compris), sinon (None, 0)"""
    for deb, fin, fi, fo, dec, src_ in PLANS:
        if deb - fi <= tau < fin + fo:
            k = 1.0
            if tau < deb and fi > 0: k = (tau - (deb - fi)) / fi
            if tau >= fin and fo > 0: k = 1 - (tau - fin) / fo
            im_ = image_originale(src_, tau + dec)
            if im_ is not None:
                return im_, ease(min(1.0, max(0.0, k)))
    return None, 0.0


def compose_base(frame, tau):
    po, kpo = plan_original(tau) if PLANS else (None, 0.0)
    if po is not None and kpo >= 1:
        return carte(po.copy(), tau)
    if po is not None and kpo > 0:
        return carte(cv2.addWeighted(po, kpo, compose_base_fenetre(frame, tau), 1 - kpo, 0), tau)
    return carte(compose_base_fenetre(frame, tau), tau)


def compose_base_fenetre(frame, tau):
    """image composée (fenêtre, zooms, flou) SANS les cartes transparentes ; une carte opaque active la remplace"""
    for deb, fin, fo, fi, im, al, _rev in CARTES:   # carte opaque : inutile de composer la fenêtre
        if al is None and deb <= tau <= fin:
            return im.copy()   # les cartes (transparentes ou non) sont posées par compose_base
    out = np.clip(compose_f(frame, tau), 0, 255).astype(np.uint8)
    if A.sans_flou or not in_transition(tau):
        return out
    # Flou de mouvement : on intègre la caméra sur [tau - dt/3, tau + dt/3] (même image source).
    # Plutôt que recomposer chaque sous-image (cher, et 3 échantillons donnent des « fantômes »), on déforme l'image
    # composée par la transformation relative de la caméra (similitude : échelle + translation), avec un nombre
    # d'échantillons adapté au déplacement (≈ 1 échantillon / 3 px).
    dt = 1.0 / FPS
    s0, L0, T0_, _ = camera(tau)
    def rel(u):
        s1, L1, T1, _ = camera(u)
        k = s1 / s0
        return np.array([[k, 0, L1 - k * L0], [0, k, T1 - k * T0_]], np.float32)
    corners = np.array([[0, 0, 1], [W, 0, 1], [0, H, 1], [W, H, 1]], np.float32).T
    disp = max(np.abs(rel(tau + s * dt / 3) @ corners - corners[:2]).max() for s in (-1, 1))
    n = int(min(15, max(3, np.ceil(2 * disp / 3))))
    if disp < 1.0:
        return out
    acc = np.zeros(out.shape, np.float32)
    for u in np.linspace(tau - dt / 3, tau + dt / 3, n):
        acc += cv2.warpAffine(out, rel(u), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return np.clip(acc / n, 0, 255).astype(np.uint8)


cap = cv2.VideoCapture(A.raw)
src_fps = cap.get(cv2.CAP_PROP_FPS) or 30
# horodatage réel des images de la capture (moteur.js enregistre l'heure d'arrivée de chaque image) :
# l'image à afficher pour un instant source t est la dernière dont le pts <= t. Repli : rang = t × fps (anciennes captures).
try:
    PTS = np.sort(np.array([float(x) for x in subprocess.check_output(
        ['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', A.raw],
        text=True).split() if x.strip() not in ('', 'N/A')]))
    PTS -= PTS[0]
except Exception:
    PTS = None


def src_index(t):
    if PTS is None or len(PTS) == 0:
        return int(round(t * src_fps))
    return max(0, int(np.searchsorted(PTS, t + 0.5 / src_fps, 'right')) - 1)


cur_idx, cur = -1, None
i_start = int(round(A.debut * FPS))
i_end = int(round((A.fin if A.fin is not None else DUR_FINALE) * FPS))   # timeline finale (coupes retirées)

# seek direct pour un rendu partiel : on se place quelques images avant la première image source utile
if i_start > 0:
    want0 = src_index(src_time(vers_origine(i_start / FPS, COUPES)))
    target = max(0, want0 - 5)
    if target > 0 and PTS is not None and len(PTS) > target:
        # capture à horodatage variable (images perdues sous forte charge) : CAP_PROP_POS_FRAMES convertit le rang en
        # temps à fps constant et tombe plusieurs secondes trop tôt (audit A3b : −7 s à 140 s). On cherche donc par
        # l'horodatage réel de l'image visée, puis on relit l'horodatage de l'image obtenue pour connaître son rang.
        cap.set(cv2.CAP_PROP_POS_MSEC, max(0.0, (PTS[target] - 0.02) * 1000.0))
        if cap.grab():
            t_cur = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000.0
            cur_idx = max(0, int(np.searchsorted(PTS, t_cur + 0.25 / src_fps, 'right')) - 1)
            ok, f = cap.retrieve()
            cur = f if ok else None
        if cur_idx > want0:   # recherche tombée après l'image voulue : on repart du début (lent mais juste)
            cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            cur_idx, cur = -1, None
    elif target > 0:
        cap.set(cv2.CAP_PROP_POS_FRAMES, target)
        cur_idx = int(cap.get(cv2.CAP_PROP_POS_FRAMES)) - 1

cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']
if A.audio:
    cmd += ['-ss', str(A.debut), '-i', A.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest']
if A.ass:  # décalage pour que les sous-titres restent justes en rendu partiel (--debut)
    cmd += ['-vf', f"setpts=PTS+{A.debut}/TB,ass={A.ass}:fontsdir={A.polices},setpts=PTS-STARTPTS"]
cmd += ['-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p']
if A.threads:
    cmd += ['-threads', str(A.threads)]
cmd += ['-movflags', '+faststart', A.sortie]
ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(i_start, i_end):
    tau = vers_origine(i / FPS, COUPES)   # instant d'origine montré à l'image i de la vidéo finale
    want = src_index(src_time(tau))
    while cur_idx < want:
        if not cap.grab():
            break
        cur_idx += 1
        if cur_idx >= want - 1:
            ok, f = cap.retrieve()
            if ok:
                cur = f
    if cur is None:  # (seek tombé après l'image voulue : on lit l'image courante)
        ok, cur = cap.read()
        cur_idx += 1
    ff.stdin.write(compose(cur, tau).tobytes())
    if i % 300 == 0:
        print(f'{tau:.1f}s', flush=True)
ff.stdin.close(); ff.wait()
print('terminé', A.sortie)
