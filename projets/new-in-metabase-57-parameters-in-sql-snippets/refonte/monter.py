#!/usr/bin/env python3
"""Assemblage final (outils/montage/remonter.py) : motion design -> démo (nouvelle prise) -> reprise de la démo des
paramètres (vidéo livrée, voix d'origine) -> carte de renvois. Voix nouvelles posées par segment (temps.json, local).
Usage : python3 monter.py [--essai]   (écrit travail/extraits/montage.json puis lance remonter.py)
Sources (non versionnées, dans travail/extraits/) : anim_motion.mp4, anim_renvoi.mp4 (anim/rendre.js), demo.mp4
(rendu_parallele.py de la prise), livree.mp4 = copie de la vidéo livrée
« videos_fr_entreprise/3-avance/09 - Extraits SQL Metabase avec paramètres - des filtres réutilisables.mp4 »."""
import json, os, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
W = 'travail/extraits'
SB = json.load(open(os.path.join(ICI, 'storyboard.json')))['phrases']
SC = json.load(open(os.path.join(ICI, 'script_fr.json')))['repliques']
TP = json.load(open(os.path.join(ICI, 'temps.json')))
rang = {r['id']: i + 1 for i, r in enumerate(SC)}
LIVREE = os.path.join(W, 'livree.mp4')
REPRISE = (8.75, 50.45)      # « Un extrait SQL peut contenir des paramètres. » (9,12 s) … « … d'autres requêtes. » (fin 49,92 s), avant le fondu de fin
ACC = (41.75, 46.25, 1.3)    # passage accéléré (début, fin dans la vidéo livrée, facteur)
FIN_DEMO = 75.95             # la caméra ressort du zoom à 76,0 s : image tenue ensuite (geler_apres) jusqu'après d14
segments = [
    {"id": "motion", "source": f"{W}/anim_motion.mp4", "debut": 0, "fin": TP['_durees_parties']['motion']},
    {"id": "demo", "source": f"{W}/demo.mp4", "debut": 0, "fin": FIN_DEMO, "geler_apres": 1.3, "fondu": 0.4},
    # le passage muet du choix des valeurs (41,6 -> 46,42 s, 4,8 s sans voix) est accéléré ×1,3 (règle : pas de trou > 4 s)
    {"id": "reprise", "source": LIVREE, "debut": REPRISE[0], "fin": ACC[0], "son": True, "fondu": 0.4},
    {"id": "reprise_acc", "source": f"{W}/reprise_acc.mp4", "debut": 0, "fin": round((ACC[1] - ACC[0]) / ACC[2], 3)},
    {"id": "reprise_fin", "source": LIVREE, "debut": ACC[1], "fin": REPRISE[1], "son": True, "geler_apres": 0.8},
    {"id": "renvoi", "source": f"{W}/anim_renvoi.mp4", "debut": 0, "fin": TP['_durees_parties']['renvoi'], "fondu": 0.4},
]
voix = [{"clip": f"{W}/propres/{rang[p['id']]:02d}.wav", "segment": p['partie'], "t": TP[p['id']]}
        for p in SB if p['partie'] in ('motion', 'demo', 'renvoi')]
acc = os.path.join(RAC, W, 'reprise_acc.mp4')
if not os.path.exists(acc):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(ACC[0]), '-t', f'{ACC[1] - ACC[0]:.3f}', '-i', os.path.join(RAC, LIVREE), '-an',
                    '-vf', f'setpts=PTS/{ACC[2]},fps=30', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', acc], check=True)
M = {"sortie": f"{W}/video_brute.mp4", "fin_apres_voix": 0.8, "segments": segments, "voix": voix}
json.dump(M, open(os.path.join(RAC, W, 'montage.json'), 'w'), ensure_ascii=False, indent=1)
subprocess.run([sys.executable, os.path.join(RAC, 'outils/montage/remonter.py'), os.path.join(RAC, W, 'montage.json'), *sys.argv[1:]], check=True, cwd=RAC)
if '--essai' not in sys.argv:
    # sonie : mesure puis gain fixe vers -16 LUFS (la vidéo n'est pas réencodée)
    import re
    br = os.path.join(RAC, W, 'video_brute.mp4')
    m = subprocess.run(['ffmpeg', '-hide_banner', '-i', br, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); g = -16.1 - I
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', br, '-c:v', 'copy', '-af', f'volume={g:.2f}dB', '-c:a', 'aac', '-b:a', '192k',
                    '-movflags', '+faststart', os.path.join(RAC, W, 'video.mp4')], check=True)
    print(f'sonie {I:.1f} LUFS -> gain {g:+.2f} dB -> {W}/video.mp4')
