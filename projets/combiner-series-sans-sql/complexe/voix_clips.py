#!/usr/bin/env python3
"""Clips ElevenLabs des répliques nouvelles -> clips utiles + mots horodatés (repris de
filtres-tableau-de-bord-section-regroupement/types/mots_clips.py).
1. bornes de la parole par fenêtres de 10 ms au-dessus de −50 dB, bruits isolés < 40 ms ignorés (claquements de fin) ;
2. clip utile = [début − 0,05 ; fin + 0,10], fondus de 15 ms -> travail/graphique-complexe/utiles/<id>.wav (48 kHz mono) ;
   o4 = 1re phrase de voix/04.mp3 (« Les séries n'ont plus le même découpage. », coupée au creux d'énergie avant « Or »)
   + 0,40 s + voix/04b.mp3 (« Or une question applique le même regroupement à toutes les métriques. ») : la fin de 04
   (« toutes ses métriques ») était entendue « toutes symétriques » par Whisper medium, large-v3 et small ;
3. Whisper medium (fr, mots horodatés) sur le clip utile précédé d'1 s de silence ;
4. écrit voix/mots.json {id: {"duree", "mots": [[a, b, mot]…], "texte", "claquement"}}.
Usage : python3 voix_clips.py"""
import json, os, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.abspath(os.path.join(HERE, '../../..'))
V, U = os.path.join(HERE, 'voix'), os.path.join(R, 'travail/graphique-complexe/utiles')
SR = 48000
CLIPS = {'o1': '01', 'o2': '02', 'o3': '03', 'o4': None, 'o5': '05', 'o6': '06', 't1': '07', 'n4': '08'}


def lire(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                        check=True, capture_output=True).stdout, np.float32).copy()


def energie(x):
    n = SR // 100; k = len(x) // n
    return 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9)


def bornes(x):
    e = energie(x) > -50
    runs, i0 = [], None
    for i, v in enumerate(list(e) + [False]):
        if v and i0 is None: i0 = i
        if not v and i0 is not None: runs.append((i0, i)); i0 = None
    vrais = [r for r in runs if r[1] - r[0] >= 4]
    bruit_apres = sum(b - a for a, b in runs if a >= vrais[-1][1]) * 0.01
    return vrais[0][0] * 0.01, vrais[-1][1] * 0.01, bruit_apres


def utile(x):
    a, b, bruit = bornes(x)
    a0, b0 = max(0, a - 0.05), min(len(x) / SR, b + 0.10)
    y = x[int(a0 * SR):int(b0 * SR)].copy(); r = int(0.015 * SR)
    y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
    return y, bruit


def main():
    from faster_whisper import WhisperModel
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    os.makedirs(U, exist_ok=True)

    def mots_de(y):
        z = np.concatenate([np.zeros(SR, np.float32), y]); z = z[:len(z) // 3 * 3].reshape(-1, 3).mean(1)
        segs, _ = m.transcribe(z, language='fr', word_timestamps=True, beam_size=5)
        return [[round(w.start - 1, 2), round(w.end - 1, 2), w.word.strip()] for s in segs for w in s.words]

    M = {}
    for k, nn in CLIPS.items():
        if nn:
            y, bruit = utile(lire(os.path.join(V, f'{nn}.mp3')))
        else:
            # o4 : 1re phrase de 04 + 04b
            y4, _ = utile(lire(os.path.join(V, '04.mp3')))
            w4 = mots_de(y4)
            i = next(j for j, w in enumerate(w4) if w[2].lower().startswith('or'))
            a, b = w4[i - 1][1], w4[i][0]                      # fin de « découpage. », début de « Or »
            e = energie(y4); ia, ib = int(a * 100), max(int(a * 100) + 1, int(b * 100))
            coupe = (ia + int(np.argmin(e[ia:ib]))) * 0.01 + 0.02
            p1 = y4[:int(coupe * SR)].copy(); r = int(0.02 * SR); p1[-r:] *= np.linspace(1, 0, r)
            y4b, bruit = utile(lire(os.path.join(V, '04b.mp3')))
            y = np.concatenate([p1, np.zeros(int(0.40 * SR), np.float32), y4b])
            print('o4 : coupe de 04 à', round(coupe, 2), 's')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        os.path.join(U, f'{k}.wav')], input=y.tobytes(), check=True)
        mots = mots_de(y)
        M[k] = {"duree": round(len(y) / SR, 2), "mots": mots, "texte": ' '.join(w[2] for w in mots), "claquement": round(bruit, 2)}
        print(k, f'{len(y) / SR:.2f} s', 'bruit isolé', f'{bruit:.2f} s', '|', M[k]['texte'], flush=True)
    json.dump(M, open(os.path.join(V, 'mots.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
