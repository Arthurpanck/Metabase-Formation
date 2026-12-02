"""remesure d'un trajet dans une vidéo : fenêtre [a, b] (s) -> durée du mouvement, distance, px/s. usage: remesurer.py video a b [a b ...]"""
import sys, subprocess, numpy as np
sys.path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..'))
import monter as M
PT = {'fleche': (8, 4), 'main': (32, 8)}
v = sys.argv[1]; L = list(map(float, sys.argv[2:]))
for a, b in zip(L[::2], L[1::2]):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', v, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, 1080, 1920, 3); P = []; prev = None
    for f in F:
        d = M.trouver_curseur(f, prev); P.append((d[1] + PT[d[3]][0] * d[4], d[2] + PT[d[3]][1] * d[4], d[0])); prev = (d[1], d[2]) if d[0] > 0.75 else None
    P = np.array(P); Q = P[P[:, 2] > 0.75]
    sp = np.hypot(np.diff(Q[:, 0]), np.diff(Q[:, 1])); mv = np.where(sp > 3)[0]
    D = float(np.hypot(*(np.median(Q[-3:, :2], 0) - np.median(Q[:3, :2], 0))))
    du = (mv[-1] + 1 - mv[0]) / 30 if len(mv) else 0
    print(f'{a:7.2f}-{b:7.2f}  mouvement {du:.2f} s  {D:.0f} px  {D / max(du, 0.03):.0f} px/s')
