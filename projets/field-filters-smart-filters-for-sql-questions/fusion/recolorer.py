#!/usr/bin/env python3
"""Fond bleu uni de l'ex-07 (#58A2E1, montage.fond) -> fond clair dégradé de l'ex-06, image par image, sans nouvelle prise.

Fond = pixels bleutés (b - r > 20) reliés au bord de l'image (la fenêtre Metabase, blanche, arrête le remplissage ; les
boutons bleus de l'interface ne touchent jamais le bord). Ombre de la fenêtre : facteur s = b / 221 (le fond d'origine
assombri), lissé et étendu aux pixels de bord ; part de fond a = (b - r) / (136 s) (bords anticrénelés mêlant bleu et
blanc). Sortie : pixel + a·s·(F - B0), F = dégradé vertical relevé sur l'ex-06 (colonne x = 3, image à 300 s).
Usage : python3 recolorer.py ex07.mp4 ex06.mp4 sortie.mp4 [--debut 9.0 --fin 61.6]
"""
import subprocess, sys
import numpy as np, cv2
src, ref, dst = sys.argv[1:4]
arg = lambda k, d: float(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
t0, t1 = arg('--debut', 0.0), arg('--fin', None)
W, H = 1920, 1080
SWS = ['-sws_flags', 'accurate_rnd+full_chroma_int']
B0 = np.array([85, 160, 221], np.float32)
img = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', '300', '-i', ref, '-frames:v', '1', *SWS, '-f', 'rawvideo',
                                    '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout, np.uint8).reshape(H, W, 3)
prof = cv2.GaussianBlur(img[:, 1:6].astype(np.float32).mean(axis=1, keepdims=True), (1, 31), 0)   # (H,1,3)
F = np.broadcast_to(prof, (H, W, 3)).astype(np.float32)
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-i', src] + (['-t', f'{t1 - t0:.3f}'] if t1 else []) +
                       ['-an', *SWS, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-ss', f'{t0:.3f}', '-i', src] + (['-t', f'{t1 - t0:.3f}'] if t1 else []) +
                       ['-map', '0:v', '-map', '1:a', *SWS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p',
                        '-c:a', 'aac', '-b:a', '256k', '-shortest', dst], stdin=subprocess.PIPE)
k = np.ones((5, 5), np.uint8); n = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    p = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32)
    r, g, b = p[..., 0], p[..., 1], p[..., 2]
    cand = ((b - r) > 20).astype(np.uint8)
    nlab, lab = cv2.connectedComponents(cand, connectivity=4)
    bords = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bords = bords[bords > 0]
    fond = np.isin(lab, bords)
    zone = cv2.dilate(fond.astype(np.uint8), k, iterations=1).astype(bool)
    pur = fond & ((b - r) > 110)
    s = np.where(pur, b / B0[2], 0).astype(np.float32); wgt = pur.astype(np.float32)
    sb = cv2.GaussianBlur(s, (0, 0), 3); wb = cv2.GaussianBlur(wgt, (0, 0), 3)
    smap = np.where(wb > 1e-3, sb / np.maximum(wb, 1e-3), 1.0)
    smap = np.where(pur, b / B0[2], smap)
    a = np.clip((b - r) / (136.0 * np.maximum(smap, 0.3)), 0, 1) * zone
    out = p + (a * smap)[..., None] * (F - B0)
    enc.stdin.write(np.clip(out + 0.5, 0, 255).astype(np.uint8).tobytes()); n += 1
enc.stdin.close(); enc.wait(); dec.wait()
print(n, 'images ->', dst)
