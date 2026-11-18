#!/usr/bin/env python3
"""Montage : capture brute -> vidéo finale 1920x1080.
- RECALAGE DU TEMPO : chaque action a un « anchor » [temps cible, temps réel(, x, y)]. On interpole entre les anchors,
  donc les temps de chargement sont compressés et chaque clic retombe à l'instant exact de la vidéo d'origine.
  Les anchors de début de déplacement (t - dur) gardent la vitesse du curseur naturelle : seules les attentes sont compressées.
- Fenêtre aux coins arrondis + ombre sur fond clair (style vidéo Metabase), zooms « caméra » avec easing
  et flou de mouvement pendant les transitions, fondu de fin, sous-titres .ass incrustés (optionnel), audio (optionnel).
- Zoom au centre "auto" : centre = position du curseur (anchors avec x,y) la plus proche du milieu du zoom.
- Titres de section (optionnel) : montage.titres = [[debut, fin, "texte"(, {style})], ...] dessinés sur le fond, au-dessus de la fenêtre
  (sous la fenêtre quand elle est zoomée) ; style dans montage.titres_style {police, taille, couleur "#RRGGBB", y_centre, fondu}.
  Un 4ᵉ élément facultatif surcharge ce style pour un titre : {police, taille, couleur, y_centre, x (bord gauche, sinon centré),
  interligne, sur_fenetre (dessiné PAR-DESSUS la fenêtre, ex. question incrustée), boite (cartouche blanc translucide derrière)}.
  "\n" dans le texte = plusieurs lignes.
- montage.zoom_point_fixe = true : le centre d'un zoom est un POINT FIXE (il reste à la même place à l'écran, comme les
  « centres_fenetre » × viewport de detecter_zooms.py) ; sinon (défaut) il est amené au centre de l'écran, fenêtre bloquée aux bords.
- Fondu d'entrée (optionnel) : montage.fondu_debut = [a, b] -> fenêtre absente avant a, apparaît de a à b (carte de titre,
  passage face cam de l'original remplacé par un titre sur le fond).
Usage :
  python3 composer.py --projet projets/X --raw raw.mkv --sortie video.mp4 [--audio voix.wav] [--ass st.ass] [--debut 8 --fin 14]
Durée du rendu ≈ 4-5x le temps réel sur 1 processus ; utiliser rendu_parallele.py pour un rendu complet.
"""
import cv2, json, os, sys, subprocess, argparse, numpy as np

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

W, H, DUR = 1920, 1080, mt['duree']
FPS = mt.get('fps', 30)
DPR = cfg.get('dpr', 1.5)
VW, VH = cfg['viewport']['w'], cfg['viewport']['h']
K0 = mt.get('fenetre_largeur', 1494) / VW
OX, OY = (W - VW * K0) / 2, mt.get('fenetre_haut', 120)
FADE = mt.get('fondu_fin', [DUR - 2.9, DUR - 2.1])
FADE_IN = mt.get('fondu_debut')
POINT_FIXE = bool(mt.get('zoom_point_fixe', False))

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
    if tgt > pts[-1][0] + 0.05:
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


ZOOMS = []
for z in mt.get('zooms', []):
    a, b, c, d, cx, cy, f = z
    if cx == 'auto' or cx is None or cy is None:
        cx, cy = auto_center(a, b, c, d)
        print(f'zoom {a}-{d}s : centre auto = ({cx:.0f}, {cy:.0f})', flush=True)
    ZOOMS.append((a, b, c, d, float(cx), float(cy), f))


def ease(p):
    p = min(1, max(0, p))
    return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2


def camera(tau):
    """returns scale (out px per CSS px), left, top of window, zoom factor e (0..1)"""
    for a, b, c, d, cx, cy, z in ZOOMS:
        if a <= tau <= d:
            e = ease((tau - a) / (b - a)) if tau < b else (1 - ease((tau - c) / (d - c)) if tau > c else 1)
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
        r = 16 * s / K0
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


def compose(frame, tau):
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
i_end = int(round((A.fin if A.fin is not None else DUR) * FPS))

# seek direct pour un rendu partiel : on se place quelques images avant la première image source utile
if i_start > 0:
    want0 = src_index(src_time(i_start / FPS))
    target = max(0, want0 - 5)
    if target > 0:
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
    tau = i / FPS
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
