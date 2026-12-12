#!/usr/bin/env python3
"""Écrit montage.json (outils/montage/remonter.py) depuis temps.json, et découpe les morceaux de voix (travail/jr/voix_m).
Segments : A (motion), B (démo), C (motion types + voix reprise), D (démo des 4 types reprise), E1 (carte t1),
E2 (Intermédiaire 6 sans « 1 = 1 »), F (conclusion). Fondus enchaînés de 0,4 s (remonter.py chevauche les segments :
un segment commence 0,4 s avant la fin du précédent ; les voix sont posées en temps LOCAL du segment, donc suivent)."""
import json, os, subprocess
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
TR = 'travail/jr'; T = json.load(open(os.path.join(ICI, 'temps.json'))); B = T['blocs']; R = T['reprises']
os.makedirs(os.path.join(RAC, TR, 'voix_m'), exist_ok=True)
F0 = 0.4; MARGE = 0.04
seg = [
    {'id': 'A', 'source': f'{TR}/motion/A.mp4', 'debut': 0, 'fin': B['A'][1] + F0},
    {'id': 'B', 'source': f'{TR}/prise/demo.mp4', 'debut': 0, 'fin': B['B'][1] - B['B'][0], 'fondu': F0},
    {'id': 'C', 'source': f'{TR}/motion/C_av.mkv', 'debut': 0, 'fin': B['C'][1] - B['C'][0], 'son': True, 'fondu': F0},
    {'id': 'D', 'source': f'{TR}/actuelle.mp4', 'debut': R['D'][0], 'fin': R['D'][1], 'son': True, 'fondu': F0},
    {'id': 'E1', 'source': f'{TR}/motion/E1.mp4', 'debut': 0, 'fin': B['E1'][1] - B['E1'][0] + F0, 'fondu': F0},
    # départ sur l'accueil cadré (net), 0,9 s avant « Nouveau » : le début n'est plus serré contre la carte t1 (QA M-2) ;
    # son coupé jusqu'à 7,9 s (fin de « Je vous montre », phrase retirée)
    {'id': 'E2', 'source': f'{TR}/i6_sansconst.mp4', 'debut': R['E2'][0], 'fin': R['E2'][1], 'son': True, 'fondu': F0, 'muet': [[0, 0.6]]},
    {'id': 'F', 'source': f'{TR}/motion/F.mp4', 'debut': 0, 'fin': B['F'][1] - B['F'][0], 'fondu': F0},
]
origine = {'A': 0, 'B': B['B'][0], 'C': B['C'][0], 'D': B['D'][0], 'E1': B['E1'][0], 'E2': B['E2'][0], 'F': B['F'][0]}
voix = []
for m in T['morceaux']:
    src = os.path.join(RAC, TR, 'voix', m['clip'] + '.mp3'); dst = os.path.join(RAC, TR, 'voix_m', m['id'] + '.wav')
    a, b = max(0, m['de'] - MARGE), m['a'] + MARGE
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,areverse,afade=t=in:d=0.02,areverse',
                    '-ar', '48000', '-ac', '1', dst], check=True)
    sg = {'A': 'A', 'B': 'B', 'E1': 'E1', 'F': 'F'}[m['bloc']]
    voix.append({'clip': f'{TR}/voix_m/{m["id"]}.wav', 'segment': sg, 't': round(m['t'] - (m['de'] - a) - origine[sg], 3)})
sup = [{'image': 'projets/from-xlookup-to-database-joins/refonte/pastille_test.png', 'segment': 'D', 'debut': 0.5, 'fin': 5.6, 'fondu': 0.3}]   # QA M-5
json.dump({'sortie': f'{TR}/refonte_non_habillee.mp4', 'segments': seg, 'voix': voix, 'superpositions': sup}, open(os.path.join(ICI, 'montage.json'), 'w'), indent=1, ensure_ascii=False)
print(len(seg), 'segments,', len(voix), 'morceaux de voix')
