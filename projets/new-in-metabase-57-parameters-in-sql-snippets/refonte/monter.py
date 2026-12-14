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
# ---- reprise : masques (coordonnées 1920×1080 de la vidéo livrée, temps local du segment) ----
# icônes Metabot (IA, absente de la vidéo) : barre du haut, et barre de l'éditeur, dont l'icône change de place selon que
# l'œil (aperçu) est affiché ou non (relevé à 10 i/s sur la vidéo livrée, voir RAPPORT) ; « Démarré depuis Question test ».
HAUT = [{"rect": [1793, 12, 52, 52], "ref_y": 6}, {"rect": [172, 22, 262, 32], "ref_y": 14}]
INFOBULLE = (45.6, {"rect": [1214, 470, 290, 54], "ref_y": 466})   # « Exécuter la requête (Ctrl + entrée) », figée sous q1
SANS_OEIL = [(8.75, 18.75), (21.85, 26.35), (30.35, 35.45)]     # instants de la vidéo livrée : Metabot à x 1045-1078
AVEC_OEIL = [(18.75, 21.85), (26.35, 30.35), (35.45, 50.45)]    # Metabot à x 985-1018
def masques(t0, t1, deb_seg, vitesse=1.0):
    """masques d'un segment qui montre la vidéo livrée de t0 à t1 (vitesse > 1 : segment accéléré)"""
    M = [{**h, "debut": 0, "fin": 999} for h in HAUT]
    for (a, b), x in [(r, 1041) for r in SANS_OEIL] + [(r, 981) for r in AVEC_OEIL]:
        a, b = max(a - 0.1, t0), min(b + 0.1, t1)
        if a < b: M.append({"rect": [x, 188, 42, 38], "ref_y": 182, "debut": round((a - deb_seg) / vitesse, 3), "fin": round((b - deb_seg) / vitesse, 3)})
    if t1 > INFOBULLE[0]: M.append({**INFOBULLE[1], "debut": round(max(0, (INFOBULLE[0] - deb_seg) / vitesse), 3), "fin": 999})
    return M
# « La catégorie en filtre de champ » (24,92-28,06 dans la vidéo livrée) disait ≈ 3 s après le geste : avancée de 1,2 s (au-delà, le silence suivant dépasserait 4 s)
DEPLACES = [(24.75, 28.30, 1.2, 'reprise_categorie.wav'),   # « La catégorie en filtre de champ. »
            (29.50, 36.40, 0.5, 'reprise_periode.wav')]     # « La période en regroupement temporel… » (garde le silence suivant < 4 s)
segments = [
    {"id": "motion", "source": f"{W}/anim_motion.mp4", "debut": 0, "fin": TP['_durees_parties']['motion']},
    {"id": "demo", "source": f"{W}/demo.mp4", "debut": 0, "fin": FIN_DEMO, "geler_apres": 2.0, "fondu": 0.4},
    # le passage muet du choix des valeurs (41,6 -> 46,42 s, 4,8 s sans voix) est accéléré ×1,3 (règle : pas de trou > 4 s)
    {"id": "reprise", "source": LIVREE, "debut": REPRISE[0], "fin": ACC[0], "son": True, "gain": 0.9, "fondu": 0.4,
     "muet": [[round(a - REPRISE[0], 2), round(b - REPRISE[0], 2)] for a, b, _, _ in DEPLACES], "masques": masques(REPRISE[0], ACC[0], REPRISE[0])},
    {"id": "reprise_acc", "source": f"{W}/reprise_acc.mp4", "debut": 0, "fin": round((ACC[1] - ACC[0]) / ACC[2], 3),
     "masques": masques(ACC[0], ACC[1], ACC[0], ACC[2])},
    # dernière réplique d'origine (46,42-49,92) remplacée par q1 (les réglages des paramètres sont propres à chaque requête)
    # (sans son : sa seule parole est remplacée ; un segment presque muet fausserait le niveau de référence de remonter.py)
    {"id": "reprise_fin", "source": LIVREE, "debut": ACC[1], "fin": REPRISE[1], "geler_apres": 3.0,
     "masques": masques(ACC[1], REPRISE[1], ACC[1])},
    {"id": "renvoi", "source": f"{W}/anim_renvoi.mp4", "debut": 0, "fin": TP['_durees_parties']['renvoi'], "fondu": 0.4},
]
voix = [{"clip": f"{W}/propres/{rang[p['id']]:02d}.wav", "segment": p['partie'], "t": TP[p['id']]}
        for p in SB if p['partie'] in ('motion', 'demo', 'renvoi')]
voix += [{"clip": f"{W}/propres/{rang['q1']:02d}.wav", "segment": "reprise_fin", "t": TP['q1']}]
for a, b, d, nom in DEPLACES:   # passages de la voix d'origine avancés de d secondes (son coupé à leur place d'origine)
    f = os.path.join(RAC, W, nom)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', f'{b - a:.2f}', '-i', os.path.join(RAC, LIVREE), '-vn',
                    '-af', 'afade=t=in:d=0.03,areverse,afade=t=in:d=0.05,areverse', f], check=True)
    voix.append({"clip": f"{W}/{nom}", "segment": "reprise", "t": round(a - REPRISE[0] - d, 2)})
acc = os.path.join(RAC, W, 'reprise_acc.mp4')
if not os.path.exists(acc):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(ACC[0]), '-t', f'{ACC[1] - ACC[0]:.3f}', '-i', os.path.join(RAC, LIVREE), '-an',
                    '-vf', f'setpts=PTS/{ACC[2]},fps=30', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', acc], check=True)
# remonter.py cale les répliques posées sur le niveau de la reprise mesuré APRÈS les coupures (« muet ») : la reprise
# ressortait 1,6 LU plus forte ; +1,6 dB sur toutes les répliques posées et −0,9 dB sur le son conservé de la reprise
# (« gain » du segment, appliqué après la mesure) : mesure par partie, voir RAPPORT
for v in voix: v['gain'] = 1.2
M = {"sortie": f"{W}/video_brute.mp4", "fin_apres_voix": 0.8, "segments": segments, "voix": voix}
json.dump(M, open(os.path.join(RAC, W, 'montage.json'), 'w'), ensure_ascii=False, indent=1)
subprocess.run([sys.executable, os.path.join(RAC, 'outils/montage/remonter.py'), os.path.join(RAC, W, 'montage.json'), *sys.argv[1:]], check=True, cwd=RAC)
if '--essai' not in sys.argv:
    # sonie : mesure puis gain fixe vers -16 LUFS et limiteur doux (crête ≤ -1,8 dBFS) ; la vidéo n'est pas réencodée
    import re
    br = os.path.join(RAC, W, 'video_brute.mp4')
    m = subprocess.run(['ffmpeg', '-hide_banner', '-i', br, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); g = -16.1 - I
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', br, '-c:v', 'copy', '-af', f'volume={g:.2f}dB,alimiter=limit=0.8:level=disabled:attack=2:release=50', '-c:a', 'aac', '-b:a', '192k',
                    '-movflags', '+faststart', os.path.join(RAC, W, 'video.mp4')], check=True)
    print(f'sonie {I:.1f} LUFS -> gain {g:+.2f} dB -> {W}/video.mp4')
