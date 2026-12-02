#!/usr/bin/env python3
"""Ralenti propre d'une vidéo FR DÉJÀ RENDUE (gestes trop rapides), sans refaire la prise ni retoucher la voix.

Usage : python3 ralentir.py spec.json            (encode)
        python3 ralentir.py spec.json --essai    (affiche le plan et la correspondance des instants, sans encoder)

spec.json = {
  "entree": "videos_fr_entreprise/1-debutant/X.mp4", "sortie": "travail/X_lent.mp4",
  "ralentis": [{"debut": 19.6, "fin": 22.5, "facteur": 1.6}],   # image ralentie ×1,6 (images dupliquées, 30 i/s)
  "arrets":   [{"t": 20.05, "duree": 0.4}],                     # image figée 0,4 s à t (pause avant un clic)
  "ajouts":   [{"t": 21.0, "clip": "repl.mp3"}],              # réplique posée à l'instant t de l'ENTRÉE (converti)
  "deplacer": [{"t": 22.5, "vers": 25.2}]                      # le fragment de voix qui commence à t (±0,3 s) est posé
}                                                              # à l'instant converti de « vers » (voix calée sur le geste)
Instants : toujours ceux de la vidéo d'entrée. Les ralentis ne se chevauchent pas ; un arrêt est placé hors ralenti ou
dedans (il s'ajoute).
Voix : la piste est découpée en fragments de parole (silences < -40 dBFS sur ≥ 0,12 s) ; chaque fragment garde sa vitesse
et sa hauteur et commence à l'instant converti de son début. Comme la correspondance a une pente ≥ 1, les fragments ne se
chevauchent jamais ; ils s'écartent seulement (silences allongés). Un fragment n'est jamais coupé en deux.
Une réplique ajoutée est mise au niveau de la parole voisine (moyenne des fenêtres de 20 ms les plus fortes, ±8 s).
"""
import json, os, subprocess, sys
import numpy as np

SR = 48000
FPS = 30


def sh(*a):
    return subprocess.run(a, check=True, capture_output=True)


def duree(p):
    return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p).stdout)


def audio(p):
    raw = sh('ffmpeg', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-').stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def rms_db(a):
    h = int(0.02 * SR)
    e = np.array([np.mean(a[i:i + h] ** 2) for i in range(0, max(1, len(a) - h), h)]) + 1e-12
    e = np.sort(e)[len(e) // 2:]
    return 10 * np.log10(np.mean(e))


def fragments(a, seuil_db=-40, min_sil=0.12, marge=0.03):
    h = int(0.01 * SR)
    e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2) + 1e-12) for i in range(0, len(a), h)])
    parle = 20 * np.log10(e) > seuil_db
    out, i, n = [], 0, len(parle)
    while i < n:
        if not parle[i]:
            i += 1; continue
        j = i
        while j < n:
            if parle[j]:
                j += 1; continue
            k = j
            while k < n and not parle[k]:
                k += 1
            if (k - j) * 0.01 >= min_sil or k >= n:
                break
            j = k
        out.append((max(0.0, i * 0.01 - marge), min(len(a) / SR, j * 0.01 + marge)))
        i = j
    return out


class Carte:
    """correspondance instant d'entrée -> instant de sortie (affine par morceaux, pente ≥ 1)"""
    def __init__(self, ralentis, arrets):
        self.r = sorted((float(x['debut']), float(x['fin']), float(x['facteur'])) for x in ralentis)
        self.a = sorted((float(x['t']), float(x['duree'])) for x in arrets)
        for (a0, a1, _), (b0, _, _) in zip(self.r, self.r[1:]):
            assert a1 <= b0, 'ralentis qui se chevauchent'

    def __call__(self, t):
        out = t
        for a, b, k in self.r:
            if t > a:
                out += (min(t, b) - a) * (k - 1)
        for ta, d in self.a:
            if t > ta:
                out += d
        return out


def main():
    spec = json.load(open(sys.argv[1]))
    essai = '--essai' in sys.argv
    E, S = spec['entree'], spec['sortie']
    dur = duree(E)
    C = Carte(spec.get('ralentis', []), spec.get('arrets', []))
    dur_out = C(dur)
    print(f"  durée {dur:.2f} -> {dur_out:.2f} s (+{dur_out - dur:.2f})")
    # ---- découpage de l'image : morceaux normaux, ralentis, images figées
    bornes = {0.0, dur}
    for a, b, _ in C.r:
        bornes |= {a, b}
    for t, _ in C.a:
        bornes.add(t)
    bornes = sorted(x for x in bornes if 0 <= x <= dur)
    morceaux = []
    for x, y in zip(bornes, bornes[1:]):
        k = next((kk for a, b, kk in C.r if a <= x and y <= b), 1.0)
        morceaux.append(('seg', x, y, k))
    pieces = []
    for m in morceaux:
        for t, d in C.a:
            if abs(t - m[1]) < 1e-6 and not any(p[0] == 'gel' and abs(p[1] - t) < 1e-6 for p in pieces):
                pieces.append(('gel', t, d))
        pieces.append(m)
    for t, d in C.a:
        if abs(t - dur) < 1e-6:
            pieces.append(('gel', t, d))
    t_out = 0.0
    for p in pieces:
        if p[0] == 'gel':
            print(f"  image figée à {p[1]:.2f} s pendant {p[2]:.2f} s (sortie {t_out:.2f}-{t_out + p[2]:.2f})")
            t_out += p[2]
        else:
            d = (p[2] - p[1]) * p[3]
            if p[3] != 1:
                print(f"  ralenti ×{p[3]:.2f} : {p[1]:.2f}-{p[2]:.2f} -> sortie {t_out:.2f}-{t_out + d:.2f}")
            t_out += d
    # ---- voix
    a = audio(E)
    frs = fragments(a)
    out = np.zeros(int(dur_out * SR) + SR, np.float32)
    dep = {}
    for d in spec.get('deplacer', []):   # "jusqu_a": t2 -> tous les fragments qui commencent dans [t, t2], écarts gardés
        f = min(frs, key=lambda fr: abs(fr[0] - float(d['t'])))
        if abs(f[0] - float(d['t'])) > 0.3:
            raise SystemExit(f"aucun fragment de voix ne commence près de {d['t']} s (le plus proche : {f[0]:.2f})")
        groupe = [g for g in frs if f[0] <= g[0] <= float(d.get('jusqu_a', f[0]))]
        base = C(float(d['vers']))
        for g in groupe:
            dep[g] = base + (g[0] - f[0])
        print(f"  voix {f[0]:.2f}-{groupe[-1][1]:.2f} ({len(groupe)} fragment(s)) déplacée : sortie {C(f[0]):.2f} -> {base:.2f}")
    places = []
    for s, e in frs:
        x = a[int(s * SR):int(e * SR)]
        t0 = dep.get((s, e), C(s))
        places.append((t0, t0 + (e - s)))
        i0 = int(round(t0 * SR))
        out[i0:i0 + len(x)] += x
    places.sort()
    for (a0, a1), (b0, b1) in zip(places, places[1:]):
        if b0 < a1 - 0.02:
            print(f"  ATTENTION : voix superposées en sortie {b0:.2f}-{a1:.2f}")
    for aj in spec.get('ajouts', []):
        clip = audio(aj['clip'])
        t_in = float(aj['t']); t0 = C(t_in) + float(aj.get('decalage', 0))
        voisin = a[int(max(0, t_in - 8) * SR):int(min(dur, t_in + 8) * SR)]
        g = rms_db(voisin) - rms_db(clip)
        i0 = int(round(t0 * SR))
        deja = out[i0:i0 + len(clip)]
        alerte = ' ATTENTION : chevauche de la voix' if np.sqrt(np.mean(deja ** 2) + 1e-12) > 0.01 else ''
        out[i0:i0 + len(clip)] += clip * 10 ** (g / 20)
        print(f"  ajout {os.path.basename(aj['clip'])} : {t0:.2f}-{t0 + len(clip) / SR:.2f} s (sortie), gain {g:+.1f} dB{alerte}")
    out = out[:int(dur_out * SR)]
    if essai:
        return
    os.makedirs(os.path.dirname(os.path.abspath(S)), exist_ok=True)
    wav = S + '.voix.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', wav],
                       input=out.astype(np.float32).tobytes(), check=True)
    chain, parts = [], []
    n = len(pieces)
    chain.append('[0:v]split=%d' % n + ''.join(f'[s{i}]' for i in range(n)))
    for i, p in enumerate(pieces):
        if p[0] == 'gel':
            t, d = p[1], p[2]
            # dernière image avant t (sinon la première après)
            chain.append(f"[s{i}]trim=start={max(0, t - 1.0 / FPS):.4f}:end={t + 0.5 / FPS:.4f},setpts=PTS-STARTPTS,"
                         f"trim=end_frame=1,loop=loop=-1:size=1,trim=duration={d:.4f},setpts=N/{FPS}/TB[p{i}]")
        else:
            _, x, y, k = p
            chain.append(f"[s{i}]trim=start={x:.4f}:end={y:.4f},setpts=(PTS-STARTPTS)*{k:.5f},fps={FPS}[p{i}]")
        parts.append(f'[p{i}]')
    chain.append(''.join(parts) + f'concat=n={n}:v=1:a=0,fps={FPS},format=yuv420p[vo]')
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', E, '-i', wav, '-filter_complex', ';'.join(chain),
           '-map', '[vo]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
           '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR), '-ac', '1', '-t', f'{dur_out:.3f}',
           '-movflags', '+faststart', S]
    subprocess.run(cmd, check=True)
    os.remove(wav)
    print(f"  -> {S} ({duree(S):.2f} s, entrée {dur:.2f} s)")


if __name__ == '__main__':
    main()
