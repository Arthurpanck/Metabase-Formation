#!/usr/bin/env python3
"""Montage de la refonte 2026-12 de la vidéo Avancé 01, à partir de la vidéo DÉJÀ RENDUE (pas de nouvelle prise du début) :

  1. répliques retouchées (script_refonte.json, entrées « remplace ») : l'ancienne voix est effacée sur [début, fin] et la
     nouvelle prise posée à la place (ancre « debut » : même début ; « fin » : même fin), au niveau des autres répliques ;
  2. blancs resserrés : entre deux répliques, on retire des images FIXES (image identique avant et après la coupe, vérifié
     image par image) jusqu'à laisser PAUSE s de silence ; une animation (tracé, surbrillance, curseur) n'est jamais coupée ;
  3. la vidéo de départ s'arrête à la coupe vers le schéma qui suit le passage Metabase des modèles (≈ 381,9 s) ; on enchaîne
     la nouvelle partie (prise refonte/ rendue par composer.py, voix posée par voix_refonte.wav).
Sortie : une vidéo sans fin (la fin commune est ajoutée ensuite par outils/montage/ajouter_fin.py) + coupes.json (plan).

  python3 monter.py voix       # travail/avance01/voix_refonte.wav (voix de la nouvelle partie, d'après minutage.json)
  python3 monter.py final      # travail/avance01/monte.mp4 + coupes.json
"""
import json, os, subprocess, sys
import numpy as np

H = os.path.dirname(os.path.abspath(__file__))
R = os.path.abspath(os.path.join(H, '../../..'))
W = os.path.join(R, 'travail/avance01')
V1 = os.path.join(W, 'actuel.mp4')            # copie de videos_fr_entreprise/3-avance/01 - Comment Metabase interroge….mp4
V2 = os.path.join(W, 'refonte.mp4')           # nouvelle partie rendue (composer.py, avec voix_refonte.wav)
SR, FPS, SPF = 48000, 30, 1600
PAUSE = 0.6          # silence laissé entre deux répliques
LECTURE = 0.5        # image fixe gardée après un élément qui vient d'apparaître (temps de lecture)
ACCEL_DES = 3.0      # au-delà de 3 s sans voix, un tracé du schéma est légèrement accéléré (×1,5 au plus)
CIBLE_LUFS = -16.3   # niveau des répliques de la vidéo de départ (mesuré sur la voix)
SEUIL_FIXE = 1.0     # deux images sont « identiques » si AUCUN bloc 10×10 de l'image 320×180 (gris) ne change de plus d'un niveau
                     # en moyenne : un écart global masquait un texte en cours d'écriture ou un point lumineux qui se déplace


def sh(*a, **k): return subprocess.run(a, check=True, capture_output=True, **k)


def lire_audio(f, sr=SR, ch=2):
    raw = sh('ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', str(ch), '-ar', str(sr), '-f', 's16le', '-').stdout
    return np.frombuffer(raw, np.int16).astype(np.float32).reshape(-1, ch) / 32768


def lufs(a):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
                       input=a.astype(np.float32).tobytes(), capture_output=True)
    return float(p.stderr.decode().split('I:')[-1].split('LUFS')[0])


def bornes(a, seuil=-45):
    m = a.mean(1); n = len(m) // 480
    e = 20 * np.log10(np.sqrt(np.mean(m[:n * 480].reshape(n, 480) ** 2, 1)) + 1e-9)
    v = np.where(e > seuil)[0]
    return v[0] * 480, (v[-1] + 1) * 480


def limiter(a, lim=10 ** (-4.5 / 20)):
    """crêtes ramenées à −4,5 dBFS comme les anciennes répliques : gain par blocs de 2 ms (min sur ±20 ms), interpolé"""
    B = 96; n = -(-len(a) // B); p = np.pad(np.abs(a).max(1), (0, n * B - len(a))).reshape(n, B).max(1)
    g = np.minimum(1, lim / np.maximum(p, 1e-9))
    g = np.array([g[max(0, i - 10):i + 11].min() for i in range(n)])
    return a * np.interp(np.arange(len(a)), np.arange(n) * B + B / 2, g)[:, None]


def clip(f):
    """prise de voix rognée au silence (+ 20 ms), au niveau des autres répliques, fondus de 5 ms"""
    a = lire_audio(f); d0, d1 = bornes(a); a = a[max(0, d0 - 960):d1 + 960].copy()
    a *= 10 ** ((CIBLE_LUFS - lufs(a)) / 20); a = limiter(a)
    r = np.linspace(0, 1, 240)[:, None]; a[:240] *= r; a[-240:] *= r[::-1]
    return a


def voix():
    MIN = json.load(open(os.path.join(H, 'minutage.json')))
    out = np.zeros((int((MIN['fin'] + 2) * SR), 2), np.float32)
    for cid, c in MIN['clips'].items():
        f = os.path.join(H, c['fichier'])
        a = lire_audio(f); d0 = int(c['coupe_debut'] * SR); a = a[d0:d0 + int(c['duree'] * SR)].copy()
        if not cid.startswith('L'): a = limiter(a * 10 ** ((CIBLE_LUFS - lufs(a)) / 20))   # L55-L57 : déjà au niveau
        r = np.linspace(0, 1, 240)[:, None]; a[:240] *= r; a[-240:] *= r[::-1]
        i = int(c['debut'] * SR); out[i:i + len(a)] += a
    sh('ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', os.path.join(W, 'voix_refonte.wav'),
       input=out.tobytes())
    print('voix_refonte.wav', round(len(out) / SR, 2), 's')


def petites(f):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'scale=320:180,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    b = p.stdout.read(); p.wait()
    return np.frombuffer(b, np.uint8).reshape(-1, 180, 320)


def final():
    S = json.load(open(os.path.join(H, 'script_refonte.json')))['repliques']
    rem = [r for r in S if 'remplace' in r]
    im = petites(V1); N = len(im)
    diff = lambda i, j: float(np.abs(im[i].astype(np.int16) - im[j]).reshape(18, 10, 32, 10).mean((1, 3)).max())
    d = np.array([0] + [diff(k - 1, k) for k in range(1, N)])
    # coupe vers le schéma après le passage Metabase des modèles : 1re image très différente après 381,5 s
    COUPE = next(k for k in range(int(381.5 * FPS), N) if d[k] > 60 and float(np.abs(im[k].astype(np.int16) - im[k - 1]).mean()) > 40)
    a1 = lire_audio(V1)
    # 1. voix : anciennes répliques effacées, nouvelles posées (instants de la vidéo de départ)
    poses = []
    for r in rem:
        s, e = r['remplace']; a1[int((s - 0.08) * SR):int((e + 0.08) * SR)] = 0
        c = clip(os.path.join(W, 'clips', r['id'] + '.mp3'))
        t = s - 0.02 if r.get('ancre', 'debut') == 'debut' else e + 0.02 - len(c) / SR
        poses.append((t, c, r['id']))
    # 2. parole (vidéo de départ + nouvelles prises) jusqu'à la coupe
    m = a1.mean(1); n = len(m) // 480
    e = 20 * np.log10(np.sqrt(np.mean(m[:n * 480].reshape(n, 480) ** 2, 1)) + 1e-9) > -50
    parle = np.zeros(N, bool)
    for k in np.where(e)[0]: parle[min(N - 1, int(k * 0.01 * FPS))] = True
    for t, c, _ in poses: parle[int(t * FPS):int((t + len(c) / SR) * FPS) + 1] = True
    parle[COUPE:] = True
    # 3. blancs : retirer des images fixes, au milieu des plus longues séries, jusqu'à PAUSE s de silence
    garde = np.ones(N, bool); coupes = []; accel = []
    k = 0
    while k < COUPE:
        if parle[k]: k += 1; continue
        g0 = k
        while k < COUPE and not parle[k]: k += 1
        g1 = k                                    # images [g0, g1) silencieuses
        trop = (g1 - g0) - int(PAUSE * FPS)
        if g0 == 0 or trop <= 0: continue
        lo, hi = g0 + 5, g1 - 4                   # marges : fin de souffle / attaque de la phrase suivante
        # temps de lecture : après chaque mouvement (tracé, surbrillance, geste), LECTURE s d'image fixe restent intactes
        prot = np.zeros(N, bool)
        for i in range(g0, g1):
            if d[i] >= SEUIL_FIXE: prot[i:i + int(LECTURE * FPS) + 1] = True
        series, i = [], lo
        while i < hi:                             # séries d'images identiques à leur voisine
            if d[i] < SEUIL_FIXE and d[min(i + 1, N - 1)] < SEUIL_FIXE and not prot[i]:
                j = i
                while j < hi and d[j] < SEUIL_FIXE and d[min(j + 1, N - 1)] < SEUIL_FIXE and not prot[j]: j += 1
                if j - i >= 3: series.append((i, j))
                i = j
            else: i += 1
        series.sort(key=lambda x: x[0] - x[1])
        for a, b in series:
            if trop <= 0: break
            nb = min(trop, b - a - 2)
            if nb <= 0: continue
            c0 = a + (b - a - nb) // 2; c1 = c0 + nb   # retire [c0, c1)
            while nb > 0 and diff(c0 - 1, c1) > 1.5 * SEUIL_FIXE: nb -= 1; c1 -= 1   # contrôle du raccord
            if nb <= 0: continue
            garde[c0:c1] = False; trop -= nb
            coupes.append([round(c0 / FPS, 3), round(c1 / FPS, 3)])
        # tracé du schéma (fond sombre) encore trop long sans voix : accéléré jusqu'à ×1,5 (une image sur trois), jamais dans
        # Metabase (geste du curseur gardé à son tempo)
        reste = [i for i in range(lo, hi) if garde[i]]
        K = int(garde[g0:g1].sum())
        if ACCEL_DES and K > ACCEL_DES * FPS and reste and np.mean([im[i].mean() for i in reste[::5]]) < 90:
            trop2 = K - max(int(ACCEL_DES * FPS), (2 * K) // 3)
            for i in reste[2::3][:trop2]:
                garde[i] = False
            accel.append([round(g0 / FPS, 3), round(g1 / FPS, 3), min(trop2, len(reste[2::3]))])
    garde[COUPE:] = False
    idx = np.where(garde)[0]
    pos = np.cumsum(garde) - 1                    # image source -> image de sortie
    # 4. son de la 1re partie : images gardées + nouvelles prises
    out = np.concatenate([a1[i * SPF:(i + 1) * SPF] for i in idx])
    for t, c, cid in poses:
        f = int(t * FPS); assert garde[f:f + int(len(c) / SR * FPS)].all(), f'coupe dans la prise {cid}'
        o = int((pos[f] + (t * FPS - f)) * SPF); out[o:o + len(c)] += c[:len(out) - o]
    # 5. nouvelle partie
    a2 = lire_audio(V2)
    im2 = petites(V2); n2 = len(im2)
    # premières images de la prise : tableau encore vide (page du schéma pas encore peinte) -> retirées, son compris
    SAUT2 = next(k for k in range(n2) if im2[k].mean() > 22)
    a2 = np.pad(a2, ((0, max(0, n2 * SPF - len(a2))), (0, 0)))[SAUT2 * SPF:n2 * SPF]; n2 -= SAUT2
    son = np.concatenate([out, a2])
    wav = os.path.join(W, 'monte.wav')
    sh('ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', wav, input=son.astype(np.float32).tobytes())
    # 6. images : vidéo de départ (images gardées) puis nouvelle partie
    sortie = os.path.join(W, 'monte.mp4')
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1920x1080', '-r', str(FPS), '-i', '-',
                            '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                            '-shortest', '-movflags', '+faststart', sortie], stdin=subprocess.PIPE)
    T = 1920 * 1080 * 3
    for f, choix in ((V1, garde), (V2, None)):
        dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
        k = 0
        while True:
            b = dec.stdout.read(T)
            if len(b) < T: break
            if (choix is None and k >= SAUT2) or (choix is not None and k < len(choix) and choix[k]): enc.stdin.write(b)
            k += 1
        dec.wait()
    enc.stdin.close(); enc.wait()
    plan = {'coupe_vers_nouvelle_partie': round(COUPE / FPS, 3), 'debut_nouvelle_partie': round(len(idx) / FPS, 3),
            'coupes': coupes, 'acceleres': accel, 'retire_s': round((COUPE - len(idx)) / FPS, 2),
            'saut_debut_nouvelle_partie': SAUT2, 'repliques': {cid: round((pos[int(t * FPS)] + (t * FPS - int(t * FPS))) / FPS, 2) for t, c, cid in poses},
            'duree': round(len(idx) / FPS + n2 / FPS, 2)}
    json.dump(plan, open(os.path.join(W, 'coupes.json'), 'w'), indent=1)
    print(f"{len(accel)} tracés accélérés ;", end=' ')
    print(f"{len(coupes)} coupes, {plan['retire_s']} s retirées avant {COUPE / FPS:.2f} s ; nouvelle partie à {plan['debut_nouvelle_partie']} s ; durée {plan['duree']} s")


if __name__ == '__main__':
    {'voix': voix, 'final': final}[sys.argv[1]]()
