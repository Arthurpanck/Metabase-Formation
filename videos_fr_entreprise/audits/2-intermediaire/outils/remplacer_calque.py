#!/usr/bin/env python3
"""Remplace, dans une vidéo DÉJÀ RENDUE, un calque d'une carte (titre, logo…) par un autre calque, en suivant ses fondus
image par image (fondu d'entrée, de sortie, fondu enchaîné vers l'image suivante). Généralise remplacer_logo.py à un
calque quelconque (texte compris) posé sur un fond UNI.

Usage : python3 remplacer_calque.py spec.json [--essai]
spec.json = {
  "entree": "a.mp4", "sortie": "b.mp4", "controle": "dossier",     # images avant / après aux instants "voir"
  "calques": [{
     "debut": 2.3, "fin": 6.7,            # intervalle traité (s, vidéo d'entrée)
     "ref": 4.0,                          # instant où le calque est entièrement visible, sur son fond uni
     "ancien": "titre_ancien.png", "nouveau": "titre_nouveau.png",   # calques RGBA 1920×1080, même place que le rendu
     "fond": [79, 156, 226],              # couleur du fond uni sous le calque (couleur du PNG)
     "zone": [500, 100, 1420, 430],       # rectangle traité (x0, y0, x1, y1)
     "apres": 6.8,                        # (facultatif) image qui suit la carte, pour un fondu enchaîné carte → image
     "voir": [2.9, 4.0, 6.5],
     "reecrire": true                     # (défaut) quand g ≥ 0,98, la zone est réécrite : fond uni + nouveau calque
  }]
}
Principe : la couleur rendue est relevée sur l'image de référence (ajustement affine PNG → vidéo, canal par canal).
À chaque image, g = part du fond de carte dans le mélange (mesurée sur les pixels de la zone hors des deux calques,
contre l'image « apres ») ; k = opacité du calque (projection de l'image moins le fond mélangé sur le calque ancien).
L'image devient image + k·(N − A), A et N = calques prémultipliés moins le fond : exact pour tout mélange linéaire.
Son copié ; vidéo réencodée libx264 medium crf 17, yuv420p, 30 i/s.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

W, H, FPS = 1920, 1080, 30


def lire(video, t):
    t = max(0.0, round(t * FPS) / FPS - 0.002); t0 = max(0.0, t - 1)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-i', video, '-ss', f'{t - t0:.3f}', '-frames:v', '1',
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float32)


def preparer(video, c):
    x0, y0, x1, y1 = c['zone']
    A = np.array(Image.open(c['ancien']).convert('RGBA'), np.float32)[y0:y1, x0:x1]
    N = np.array(Image.open(c['nouveau']).convert('RGBA'), np.float32)[y0:y1, x0:x1]
    B = np.array(c['fond'], np.float32)
    aA, aN = A[..., 3:] / 255, N[..., 3:] / 255
    compA = B * (1 - aA) + A[..., :3] * aA            # ancien calque sur le fond, couleurs PNG
    compN = B * (1 - aN) + N[..., :3] * aN
    R = lire(video, c['ref'])[y0:y1, x0:x1]
    gain, off = [], []
    for k in range(3):                                # ajustement affine PNG -> vidéo
        x = compA[..., k].ravel(); y = R[..., k].ravel()
        M = np.vstack([x, np.ones_like(x)]).T
        g, o = np.linalg.lstsq(M, y, rcond=None)[0]; gain.append(g); off.append(o)
    gain, off = np.array(gain, np.float32), np.array(off, np.float32)
    Bv = B * gain + off
    DA = compA * gain + off - Bv                       # calque ancien moins le fond, en couleurs vidéo
    DN = compN * gain + off - Bv
    vide = ((aA[..., 0] < 0.01) & (aN[..., 0] < 0.01))
    plein = aA[..., 0] > 0.3
    apres = lire(video, c['apres'])[y0:y1, x0:x1] if c.get('apres') is not None else None
    err = np.abs(R - (compA * gain + off)).mean()
    print(f"  référence {c['ref']} s : écart moyen calque ancien / vidéo = {err:.2f} niveaux (gain {np.round(gain, 3)}, décalage {np.round(off, 1)})")
    return dict(Bv=Bv, DA=DA, DN=DN, vide=vide, plein=plein, apres=apres, dAN=DN - DA)


def traiter(I, c, P):
    x0, y0, x1, y1 = c['zone']
    Z = I[y0:y1, x0:x1]
    g = 1.0
    if P['apres'] is not None:
        T = P['apres']; v = P['vide']
        d = (P['Bv'] - T)[v]; e = (Z - T)[v]
        den = float((d * d).sum())
        if den > 1e3:
            g = float(np.clip((e * d).sum() / den, 0, 1))
        base = (1 - g) * T + g * P['Bv']
    else:
        base = np.broadcast_to(P['Bv'], Z.shape)
    m = P['plein']
    DA = P['DA'][m]
    k = float(np.clip(((Z - base)[m] * DA).sum() / max(1e-6, float((DA * DA).sum())), 0, 1.05))
    if g >= 0.98 and c.get('reecrire', True):
        # fond uni : la zone est réécrite (fond relevé sur l'image + nouveau calque) ; une simple différence laisserait
        # le liseré de l'ancien calque (bords adoucis par le sous-échantillonnage des couleurs de l'encodage)
        Bm = np.median(Z[P['vide']], 0)
        Z[:] = np.clip(Bm + k * P['DN'], 0, 255)
    else:
        Z[:] = np.clip(Z + k * P['dAN'], 0, 255)
    return g, k


def main():
    spec = json.load(open(sys.argv[1])); essai = '--essai' in sys.argv
    E = spec['entree']
    P = [preparer(E, c) for c in spec['calques']]
    if spec.get('controle'):
        os.makedirs(spec['controle'], exist_ok=True)
        for i, c in enumerate(spec['calques']):
            for t in c.get('voir', []):
                I = lire(E, t); Image.fromarray(np.rint(I).astype(np.uint8)).save(f"{spec['controle']}/c{i}_{t:.2f}_avant.png")
                g, k = traiter(I, c, P[i])
                Image.fromarray(np.rint(I).astype(np.uint8)).save(f"{spec['controle']}/c{i}_{t:.2f}_apres.png")
                print(f'  contrôle {t:.2f} s : g={g:.2f} k={k:.2f}')
    if essai:
        return
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', E, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-i', E, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                            '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'copy', '-movflags', '+faststart', spec['sortie']],
                           stdin=subprocess.PIPE)
    n = 0
    while True:
        b = dec.stdout.read(W * H * 3)
        if len(b) < W * H * 3:
            break
        t = n / FPS; n += 1
        actifs = [(c, P[i]) for i, c in enumerate(spec['calques']) if c['debut'] <= t <= c['fin']]
        if actifs:
            I = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32).copy()
            for c, p in actifs:
                g, k = traiter(I, c, p)
                if k > 0.01:
                    print(f'  {t:6.3f} s  g={g:.2f}  k={k:.2f}')
            b = np.rint(I).astype(np.uint8).tobytes()
        enc.stdin.write(b)
    enc.stdin.close(); enc.wait(); dec.wait()
    print('écrit', spec['sortie'], n, 'images')


if __name__ == '__main__':
    main()
