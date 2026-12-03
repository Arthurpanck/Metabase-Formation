#!/usr/bin/env python3
"""Remplace un logo de points ANIMÉ (points qui pulsent) posé sur un fond uni par le vrai logo Metabase, fixe.

Usage : logo_anime.py spec.json [--essai]
spec = {"entree": ..., "sortie": ..., "controle": "dossier",
        "logos": [{"debut": 29.2, "fin": 32.6, "ref": 30.5,             # intervalle, image de référence (logo opaque)
                   "points": [[x, y], ...], "r": 11,                       # centres des points de l'ancien logo, rayon
                   "nouveau": ["..o..", "xooox", ...], "x0": .., "y0": .., "pas": .., "rn": ..,   # vrai motif, grille
                   "plein": [r, g, b], "pale": [r, g, b]}]}                 # couleurs (défaut : relevées sur la référence)
Principe : opacité k(t) = contraste moyen des anciens points / contraste médian du plateau (≈ 1). Sur le plateau
(k ≥ 0,95), la zone devient l'image A = fond de la référence + vrai logo (anticrénelé) : la pulsation disparaît. Pendant
un fondu (k < 0,95), image + k·(A − Z), où Z est la zone de l'image de plateau la plus proche (erreur ≤ k × écart de
pulsation, sur quelques images). Son copié ; vidéo réencodée libx264 medium crf 17 yuv420p 30 i/s.
"""
import json, os, subprocess, sys
import numpy as np

W, H, FPS = 1920, 1080, 30


def lire(video, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', video, '-frames:v', '1', '-f', 'rawvideo',
                          '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float32)


def preparer(L, ref):
    P = np.array(L['points'], np.float32); r = L['r']
    pas, rn, x0, y0 = L['pas'], L['rn'], L['x0'], L['y0']
    M = L['nouveau']
    xs = list(P[:, 0]) + [x0, x0 + pas * 4]; ys = list(P[:, 1]) + [y0, y0 + pas * (len(M) - 1)]
    m = int(max(r, rn)) + 10
    zx0, zy0, zx1, zy1 = int(min(xs)) - m, int(min(ys)) - m, int(max(xs)) + m + 1, int(max(ys)) + m + 1
    Z = ref[zy0:zy1, zx0:zx1]
    bord = np.concatenate([Z[0], Z[-1], Z[:, 0], Z[:, -1]]); fond = np.median(bord, 0)
    gy, gx = np.mgrid[zy0:zy1, zx0:zx1]
    disques = np.zeros(Z.shape[:2], bool)
    for x, y in P:
        disques |= np.hypot(gy - y, gx - x) <= r - 1.5
    # couleurs plein / pâle relevées : points les plus et les moins contrastés
    c = []
    for x, y in P:
        d = np.hypot(gy - y, gx - x) <= r - 2
        c.append(Z[d].mean(0))
    c = np.array(c); e = np.abs(c - fond).sum(1)
    plein = np.array(L.get('plein', c[np.argmax(e)]), np.float32); pale = np.array(L.get('pale', c[np.argmin(e)]), np.float32)
    A = np.broadcast_to(fond, Z.shape).copy()
    for i, l in enumerate(M):
        for j, ch in enumerate(l):
            if ch == '.':
                continue
            a = np.clip(rn + 0.5 - np.hypot(gy - (y0 + i * pas), gx - (x0 + j * pas)), 0, 1)[..., None]
            A = A * (1 - a) + (plein if ch == 'x' else pale) * a
    return dict(zone=(zx0, zy0, zx1, zy1), A=A, fond=fond, disques=disques, debut=L['debut'], fin=L['fin'],
                couleurs=dict(plein=plein.round().tolist(), pale=pale.round().tolist(), fond=fond.round().tolist()))


def contraste(img, P):
    zx0, zy0, zx1, zy1 = P['zone']
    return float(np.abs(img[zy0:zy1, zx0:zx1][P['disques']] - P['fond']).mean())


def main():
    spec = json.load(open(sys.argv[1])); essai = '--essai' in sys.argv
    E, S = spec['entree'], spec['sortie']
    ctrl = spec.get('controle'); ctrl and os.makedirs(ctrl, exist_ok=True)
    preps = []
    for L in spec['logos']:
        ref = lire(E, L['ref']); P = preparer(L, ref)
        print(f"logo {L['debut']}-{L['fin']} s : couleurs {P['couleurs']}")
        preps.append(P)
    # passe 1 : contraste image par image
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', E, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    n = 0; C = {i: [] for i in range(len(preps))}; plateaux = {i: {} for i in range(len(preps))}
    while True:
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            break
        t = n / FPS
        for i, P in enumerate(preps):
            if P['debut'] <= t <= P['fin']:
                img = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32)
                C[i].append((n, contraste(img, P)))
                zx0, zy0, zx1, zy1 = P['zone']; plateaux[i][n] = img[zy0:zy1, zx0:zx1].copy()
        n += 1
    dec.wait()
    K = {}
    for i, P in enumerate(preps):
        v = np.array([c for _, c in C[i]]); ref = np.median(v[v > 0.5 * v.max()])
        K0 = {k: c / ref for k, c in C[i]}
        bas = [x for x in K0.values() if x < 0.15]
        base = float(np.median(bas)) if bas else 0.0      # plancher de la mesure hors carte (autre contenu) : retranché
        K[i] = {k: float(np.clip((x - base) / (1 - base), 0, 1.2)) for k, x in K0.items()}
        K[i] = {k: (x if x >= 0.03 else 0.0) for k, x in K[i].items()}
        print(f'  plancher {base:.3f}')
        pl = [k for k, x in K[i].items() if x >= 0.95]
        P['plateau'] = (min(pl), max(pl))
        plateaux[i] = {k: plateaux[i][k] for k in (min(pl), max(pl))}
        print(f"  plateau images {min(pl)}-{max(pl)} ({min(pl)/FPS:.2f}-{max(pl)/FPS:.2f} s) ; k : " +
              ' '.join(f'{k/FPS:.2f}:{x:.2f}' for k, x in sorted(K[i].items()) if x < 0.95))
        if ctrl:
            from PIL import Image
            zx0, zy0, zx1, zy1 = P['zone']
            a = plateaux[i][min(pl)]; im = np.concatenate([a, np.full((a.shape[0], 6, 3), 255, np.float32), P['A']], 1)
            Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).resize((im.shape[1] * 3, im.shape[0] * 3)).save(
                os.path.join(ctrl, f"logo_{P['debut']:.1f}_avant_apres.png"))
    if essai:
        return
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', E, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-i', E, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium',
                            '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'copy', '-movflags', '+faststart', S],
                           stdin=subprocess.PIPE)
    # images de fondu (0 < k < 0,95) : remplacées par un fondu enchaîné reconstruit entre l'image juste avant (ou après)
    # le fondu, intacte, et l'image de plateau corrigée la plus proche (la carte s'anime souvent en entrant : zoom des points)
    def corriger(buf, n):
        for i, P in enumerate(preps):
            k = K[i].get(n)
            if k is not None and k >= 0.95:
                img = np.frombuffer(buf, np.uint8).reshape(H, W, 3).copy()
                zx0, zy0, zx1, zy1 = P['zone']; img[zy0:zy1, zx0:zx1] = np.clip(P['A'], 0, 255).astype(np.uint8)
                return img.tobytes()
        return buf
    fondu = lambda n: any(K[i].get(n) is not None and 0 < K[i][n] < 0.95 for i in range(len(preps)))
    melange = lambda a, b, x: (np.frombuffer(a, np.uint8).astype(np.float32) * (1 - x) +
                               np.frombuffer(b, np.uint8).astype(np.float32) * x).round().astype(np.uint8).tobytes()
    n, avant, attente = 0, None, []
    while True:
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            break
        if fondu(n):
            attente.append(buf); n += 1; continue
        out = corriger(buf, n)
        if attente:
            m = len(attente)
            for q in range(m):
                enc.stdin.write(melange(avant if avant is not None else attente[0], out, (q + 1) / (m + 1)))
            print(f'  fondu reconstruit : {m} images avant {n / FPS:.2f} s')
            attente = []
        enc.stdin.write(out); avant = out; n += 1
    for q, x in enumerate(attente):
        enc.stdin.write(x)
    enc.stdin.close(); enc.wait(); dec.wait()
    print(f'  -> {S} ({n} images)')


if __name__ == '__main__':
    main()
