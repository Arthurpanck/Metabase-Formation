#!/usr/bin/env python3
"""Clips de l'ouverture -> clips utiles + mots horodatés (repris de combiner-series-sans-sql/complexe/voix_clips.py).
Clips nouveaux : voix/NN.mp3 (ElevenLabs, Clémence, eleven_v4). Reprises : r1 et r3, son de la vidéo habillée livrée
(contenu à partir de 2,50 s) : r1 « Une transformation, c'est une requête SQL… vraie table. » (2,30-9,35 s),
r3 « Voyons comment en créer une. » (16,20-18,30 s).
1. bornes de la parole par fenêtres de 10 ms au-dessus de −50 dB, bruits isolés < 40 ms ignorés (claquements de fin) ;
2. clip utile = [début − 0,05 ; fin + 0,10], fondus de 15 ms -> travail/tm/utiles/<id>.wav (48 kHz mono) ;
3. Whisper medium (fr, mots horodatés) sur le clip utile précédé d'1 s de silence ;
4. écrit voix/mots.json {id: {"duree", "mots": [[a, b, mot]…], "texte", "claquement", "lufs"}}.
Usage : python3 voix_clips.py"""
import json, os, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.abspath(os.path.join(HERE, '../../..'))
SRC = os.path.join(R, 'videos_fr_entreprise/3-avance/11 - Transformations Metabase - créer, enchaîner, planifier, accélérer.mp4')
V, U = os.path.join(HERE, 'voix'), os.path.join(R, 'travail/tm/utiles')
SR = 48000
CLIPS = {'n1': '01', 'n2': '02', 'r1': (2.30, 9.35), 'n3': '03', 'n4': '04', 'n5': '05', 'n6': '06', 'r3': (16.20, 18.30)}


def lire(p, t0=None, t1=None):
    pre = ['-ss', str(t0), '-to', str(t1)] if t0 is not None else []
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error'] + pre + ['-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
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
        if isinstance(nn, tuple):
            y, bruit = utile(lire(SRC, *nn))
        else:
            y, bruit = utile(lire(os.path.join(V, f'{nn}.mp3')))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        os.path.join(U, f'{k}.wav')], input=y.tobytes(), check=True)
        lufs = float(subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', os.path.join(U, f'{k}.wav'), '-af', 'ebur128',
                                     '-f', 'null', '-'], capture_output=True, text=True).stderr.rsplit('I:', 1)[1].split('LUFS')[0])
        mots = mots_de(y)
        M[k] = {"duree": round(len(y) / SR, 2), "mots": mots, "texte": ' '.join(w[2] for w in mots), "claquement": round(bruit, 2), "lufs": lufs}
        print(k, f'{len(y) / SR:.2f} s', 'bruit isolé', f'{bruit:.2f} s', f'{lufs:.1f} LUFS', '|', M[k]['texte'], flush=True)
    json.dump(M, open(os.path.join(V, 'mots.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
