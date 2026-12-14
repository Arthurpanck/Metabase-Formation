#!/usr/bin/env python3
"""Clips ElevenLabs -> clips utiles + mots horodatés, pour caler_T.py et le montage.
1. bornes de la parole par fenêtres de 10 ms au-dessus de −50 dB, en ignorant les bruits isolés < 40 ms (claquement des
   derniers échantillons de certains fichiers ElevenLabs, RETEX « Couper une vidéo livrée en deux », utile() de en_deux) ;
2. clip utile = [début − 0,05 ; fin + 0,10] avec fondus de 15 ms -> travail/types/clips_utiles/NN.wav (48 kHz mono) ;
3. Whisper (medium, fr, mots horodatés) sur le clip utile précédé d'1 s de silence (contrôle du 1er mot) ;
4. écrit travail/types/mots.json {chemin du mp3: {"duree": durée du clip utile, "mots": [[a, b, mot], …], "texte",
   "claquement": durée de bruit isolé retiré après la parole}}.
Usage : python3 mots_clips.py [NN …]   (défaut : tous les clips)"""
import json, os, subprocess, sys, glob
import numpy as np
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'))
C, U = os.path.join(R, 'travail/types/clips'), os.path.join(R, 'travail/types/clips_utiles')
SR = 48000

def lire(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                        check=True, capture_output=True).stdout, np.float32).copy()

def bornes(x):
    n = SR // 100; k = len(x) // n
    e = 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9) > -50
    runs, i0 = [], None
    for i, v in enumerate(list(e) + [False]):
        if v and i0 is None: i0 = i
        if not v and i0 is not None:
            runs.append((i0, i)); i0 = None
    vrais = [r for r in runs if r[1] - r[0] >= 4]
    bruit_apres = sum(b - a for a, b in runs if a >= vrais[-1][1]) * 0.01
    return vrais[0][0] * 0.01, vrais[-1][1] * 0.01, bruit_apres

def main():
    from faster_whisper import WhisperModel
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    os.makedirs(U, exist_ok=True)
    out_p = os.path.join(R, 'travail/types/mots.json')
    M = json.load(open(out_p)) if os.path.exists(out_p) else {}
    nums = sys.argv[1:] or sorted(os.path.basename(p)[:2] for p in glob.glob(os.path.join(C, '*.mp3')))
    for nn in nums:
        p = os.path.join(C, f'{nn}.mp3'); x = lire(p)
        a, b, bruit = bornes(x)
        a0, b0 = max(0, a - 0.05), min(len(x) / SR, b + 0.10)
        y = x[int(a0 * SR):int(b0 * SR)].copy(); r = int(0.015 * SR)
        y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
        w = os.path.join(U, f'{nn}.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', w], input=y.tobytes(), check=True)
        z = np.concatenate([np.zeros(SR, np.float32), y])
        z = z[:len(z) // 3 * 3]; z16 = z.reshape(-1, 3).mean(1)   # 48 -> 16 kHz
        segs, _ = m.transcribe(z16, language='fr', word_timestamps=True, beam_size=5)
        mots = [[round(wd.start - 1, 2), round(wd.end - 1, 2), wd.word.strip()] for s in segs for wd in s.words]
        M[f'travail/types/clips/{nn}.mp3'] = {"duree": round(len(y) / SR, 2), "mots": mots,
                                              "texte": ' '.join(w_[2] for w_ in mots), "claquement": round(bruit, 2),
                                              "brut": [round(a, 2), round(b, 2), round(len(x) / SR, 2)]}
        print(nn, f'{len(y) / SR:.2f} s', 'bruit isolé après la parole', f'{bruit:.2f} s', '|', M[f'travail/types/clips/{nn}.mp3']['texte'], flush=True)
    json.dump(M, open(out_p, 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
