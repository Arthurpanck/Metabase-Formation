#!/usr/bin/env python3
"""Position du curseur image par image (30 i/s) dans une vidéo rendue, par gabarits flèche + main multi-échelle
(zooms ×1 à ×1,8). Sert à mesurer la vitesse VISIBLE d'un trajet (règle 7), caméra comprise.
Usage : python3 mesurer_curseur.py video.mp4 debut_s fin_s     -> « t score (x,y) échelle f|m » ; score < 0,8 = douteux
"""
import cv2, numpy as np, subprocess, sys, os
v, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
D = os.path.dirname(os.path.abspath(__file__))
tpls = [cv2.cvtColor(cv2.imread(os.path.join(D, f)), cv2.COLOR_BGR2GRAY) for f in ('gabarit_fleche.png', 'gabarit_main.png')]
T = [(cv2.resize(t, None, fx=s, fy=s), s, k) for k, t in enumerate(tpls) for s in (1.0, 1.2, 1.4, 1.6, 1.8)]
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', v, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
i = 0
while True:
    buf = p.stdout.read(1920 * 1080)
    if len(buf) < 1920 * 1080: break
    g = np.frombuffer(buf, np.uint8).reshape(1080, 1920); best = (0,)
    for t, s, k in T:
        r = cv2.matchTemplate(g, t, cv2.TM_CCOEFF_NORMED); _, m, _, loc = cv2.minMaxLoc(r)
        if m > best[0]: best = (m, loc[0] + t.shape[1] // 2, loc[1] + t.shape[0] // 2, s, 'fm'[k])
    print(f'{a + i / 30:6.2f} {best[0]:.2f} ({best[1]:4d},{best[2]:4d}) x{best[3]} {best[4]}'); i += 1
