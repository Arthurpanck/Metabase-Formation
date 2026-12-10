#!/usr/bin/env python3
"""Silences insérés dans des clips DÉJÀ PAYÉS (0 crédit, RETEX §94 piège 4) quand une réplique enchaîne plus de gestes que
sa diction ne laisse de temps (règle 7 : ≥ 1 s par clic). Coupe dans un silence mesuré (enveloppe RMS < -55 dB).

  python3 pauses.py <clips_gen> <clips>
    <clips_gen>/NN.mp3 (sortie de generer_voix_api.py, ordre de script_fr.json) -> <clips>/id/<id>.mp3, avec les pauses
    ci-dessous. Toujours repartir des clips générés : le script est idempotent. Ensuite : plan.py voix <clips>.
PAUSES : id -> [(instant de coupe en s depuis le début UTILE du clip, durée du silence ajouté)]
  b6  « accès géré, | elle peut épingler… » : le menu « … » s'ouvre dans la pause
  e2  « Pour la partager, | elle la déplace dans | Équipe Ventes » : menu « … », « Déplacer », puis « Collections »
"""
import json, os, shutil, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
PAUSES = {'b6': [(2.73, 0.9)], 'e2': [(1.0, 1.0), (2.20, 1.8)]}
SR = 44100


def pcm(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.int16).astype(np.float32) / 32768


if __name__ == '__main__':
    gen, out = sys.argv[1], sys.argv[2]
    os.makedirs(os.path.join(out, 'id'), exist_ok=True)
    ids = [r['id'] for r in json.load(open(os.path.join(HERE, 'script_fr.json')))['repliques']]
    for n, k in enumerate(ids, 1):
        src, dst = os.path.join(gen, f'{n:02d}.mp3'), os.path.join(out, 'id', f'{k}.mp3')
        if k not in PAUSES:
            shutil.copy(src, dst); continue
        a = pcm(src)
        i0 = int(np.argmax(np.abs(a) > 10 ** (-50 / 20)))           # début utile (même seuil que assembler_voix.py)
        morceaux, prec = [], 0
        for c, d in PAUSES[k]:
            s = i0 + int(c * SR)
            w = a[s - 220:s + 220]
            rms = 20 * np.log10(np.sqrt(np.mean(w ** 2)) + 1e-9)
            assert rms < -55, f'{k} : coupe à {c} s hors silence ({rms:.0f} dB)'
            morceaux += [a[prec:s], np.zeros(int(d * SR), np.float32)]; prec = s
        morceaux.append(a[prec:])
        y = (np.clip(np.concatenate(morceaux), -1, 1) * 32767).astype(np.int16).tobytes()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', dst],
                       input=y, check=True)
        print(k, 'pauses', PAUSES[k], '->', dst)
