#!/usr/bin/env python3
"""Recale, sans crédit ElevenLabs, la réplique 3 (« … : réglages, « Affichage », « Figer les colonnes » et « Figer les
lignes ». ») dont les mots tombaient ~1 s avant les clics (QA) : le clip déjà assemblé est découpé à ses silences
internes (RMS 10 ms) et chaque morceau est posé à l'instant de l'action (méthode PIÈGES v51 / v55).
Usage : python3 recaler_voix.py travail/<slug>/voix_fr_brut.wav travail/<slug>/voix_fr.wav
"""
import sys, wave
import numpy as np
src, dst = sys.argv[1], sys.argv[2]
w = wave.open(src); sr = w.getframerate(); p = w.getparams()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
# (début, fin) du morceau dans la voix assemblée, nouvel instant de début du mot
MORCEAUX = [((10.75, 11.60), 11.50),   # « réglages » : clic sur la roue 11,83 (voix d'origine 11,52)
            ((11.74, 12.60), 12.90),   # « Affichage » : onglet 13,08 (voix d'origine 13,12)
            ((12.84, 13.90), 13.80),   # « Figer les colonnes et » : interrupteur 14,2 (voix d'origine 13,90)
            ((13.92, 15.00), 15.00)]   # « Figer les lignes » : interrupteur 15,5 (voix d'origine 15,10)
y = x.copy()
a0, a1 = MORCEAUX[0][0][0], MORCEAUX[-1][0][1]
y[int(a0 * sr):int(a1 * sr)] = 0
f = int(0.005 * sr); env = np.ones(1)
for (d, e), n in MORCEAUX:
    m = x[int(d * sr):int(e * sr)].copy()
    m[:f] *= np.linspace(0, 1, f); m[-f:] *= np.linspace(1, 0, f)
    i = int((n - 0.05) * sr)   # 50 ms de silence gardés avant le mot
    y[i:i + len(m)] += m
o = wave.open(dst, 'w'); o.setparams(p); o.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes()); o.close()
print('voix recalée ->', dst)
