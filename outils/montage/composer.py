#!/usr/bin/env python3
"""Montage : capture brute -> vidéo finale 1920x1080.
- RECALAGE DU TEMPO : chaque action a un « anchor » [temps cible, temps réel]. On interpole entre les anchors,
  donc les temps de chargement sont compressés et chaque clic retombe à l'instant exact de la vidéo d'origine.
- Fenêtre aux coins arrondis + ombre sur fond clair (style vidéo Metabase), zooms « caméra » avec easing,
  fondu de fin, sous-titres .ass incrustés (optionnel), audio (optionnel).
Usage :
  python3 composer.py --projet projets/X --raw raw.mkv --sortie video.mp4 [--audio voix.wav] [--ass st.ass] [--debut 8 --fin 14]
Durée du rendu ≈ 4-5x le temps réel sur 4 cœurs (2 min de vidéo ≈ 9 min).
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
ap.add_argument('--debut', type=float, default=0.0, help='rendu partiel (test)')
ap.add_argument('--fin', type=float, help='rendu partiel (test)')
A = ap.parse_args()
cfg = json.load(open(os.path.join(A.projet, 'config.json')))
mt = cfg['montage']

W, H, FPS, DUR = 1920, 1080, 30, mt['duree']
DPR = cfg.get('dpr', 1.5)
VW, VH = cfg['viewport']['w'], cfg['viewport']['h']
K0 = mt.get('fenetre_largeur', 1494) / VW
OX, OY = (W - VW * K0) / 2, mt.get('fenetre_haut', 120)
FADE = mt.get('fondu_fin', [DUR - 2.9, DUR - 2.1])

t0 = float(open(A.t0 or (A.raw + '.t0')).read())
anch = sorted(json.load(open(A.anchors or os.path.join(A.projet, 'anchors.json'))))
pts = [(0.0, 0.0)]
for tgt, act in anch:
    if tgt > pts[-1][0] + 0.05 and act > pts[-1][1] + 0.05:
        pts.append((tgt, act))
pts = np.array(pts)


def src_time(tau):
    if tau <= pts[-1, 0]:
        return t0 + float(np.interp(tau, pts[:, 0], pts[:, 1]))
    return t0 + pts[-1, 1] + (tau - pts[-1, 0])


# zooms : (entrée début, entrée fin, sortie début, sortie fin, centre x CSS, centre y CSS, facteur)
ZOOMS = [tuple(z) for z in mt.get('zooms', [])]


def ease(p):
    p = min(1, max(0, p))
    return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2


def camera(tau):
    """returns scale (out px per CSS px), left, top of window"""
    for a, b, c, d, cx, cy, z in ZOOMS:
        if a <= tau <= d:
            e = ease((tau - a) / (b - a)) if tau < b else (1 - ease((tau - c) / (d - c)) if tau > c else 1)
            sz = K0 * z
            px, py = W / 2, H / 2
            l, t = px - sz * cx, py - sz * cy
            l = min(0, max(W - VW * sz, l)); t = min(0, max(H - VH * sz, t))
            p0 = (OX + K0 * cx, OY + K0 * cy)
            pz = (l + sz * cx, t + sz * cy)
            s = K0 + (sz - K0) * e
            P = (p0[0] + (pz[0] - p0[0]) * e, p0[1] + (pz[1] - p0[1]) * e)
            return s, P[0] - s * cx, P[1] - s * cy, e
    return K0, OX, OY, 0.0


# background: soft vertical gradient
yy = np.linspace(0, 1, H)[:, None]
top, bot = np.array([246, 241, 236.0]), np.array([250, 248, 245.0])  # BGR
BG = (top * (1 - yy[..., None]) + bot * yy[..., None]).repeat(W, 1).astype(np.float32)
BG = np.broadcast_to(BG, (H, W, 3)).copy()


def rounded_mask(w, h, r):
    m = np.zeros((h, w), np.uint8)
    r = int(max(1, min(r, w // 2, h // 2)))
    cv2.rectangle(m, (r, 0), (w - r - 1, h - 1), 255, -1)
    cv2.rectangle(m, (0, r), (w - 1, h - r - 1), 255, -1)
    for cx, cy in ((r, r), (w - r - 1, r), (r, h - r - 1), (w - r - 1, h - r - 1)):
        cv2.circle(m, (cx, cy), r, 255, -1, cv2.LINE_AA)
    return m


def compose(frame, tau):
    s, L, T, e = camera(tau)
    alpha_win = 1.0
    if tau > FADE[0]:
        alpha_win = max(0.0, 1 - (tau - FADE[0]) / (FADE[1] - FADE[0]))
    out = BG.copy()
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
        sx1, sy1 = (x1 - L) * k, (y1 - T) * k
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
    return np.clip(out, 0, 255).astype(np.uint8)


cap = cv2.VideoCapture(A.raw)
src_fps = cap.get(cv2.CAP_PROP_FPS) or 30
cur_idx, cur = -1, None
n = int(round((A.fin or DUR) * FPS))
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']
if A.audio:
    cmd += ['-ss', str(A.debut), '-i', A.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest']
if A.ass:  # décalage pour que les sous-titres restent justes en rendu partiel (--debut)
    cmd += ['-vf', f"setpts=PTS+{A.debut}/TB,ass={A.ass}:fontsdir={A.polices},setpts=PTS-STARTPTS"]
cmd += ['-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', A.sortie]
ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(int(A.debut * FPS), n):
    tau = i / FPS
    want = int(round(src_time(tau) * src_fps))
    while cur_idx < want:
        if not cap.grab():
            break
        cur_idx += 1
        if cur_idx >= want - 1:
            ok, f = cap.retrieve()
            if ok:
                cur = f
    ff.stdin.write(compose(cur, tau).tobytes())
    if i % 300 == 0:
        print(f'{tau:.1f}s', flush=True)
ff.stdin.close(); ff.wait()
print('terminé', A.sortie)
