"""Remplace la miniature d'ouverture d'une vidéo DÉJÀ habillée (habiller.py) et son PNG 1280×720.
Reprend miniature() de habiller.py (même dessin) ; la vignette est une image de la vidéo publiée (instant --vignette).
Montage : nouvelle miniature 2,5 s, fondu 0,4 s (2,1-2,5 s) vers la 1re image de la vidéo (image à 2,5 s, figée pendant
le fondu, comme habiller.py), puis la vidéo publiée à partir de 2,5 s, inchangée. Son copié tel quel (durée identique).
Usage : python3 changer_miniature.py VIDEO.mp4 --titre "Les documents\\nMetabase" --playlist Débutant --vignette 132
        --png miniatures/1-debutant/21.png [--essai]"""
import argparse, os, subprocess, sys, tempfile
sys.path.insert(0, '/home/user/Metabase-Formation/outils/montage')
import habiller as H
ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--titre'); ap.add_argument('--playlist')
ap.add_argument('--vignette', type=float); ap.add_argument('--png'); ap.add_argument('--essai', action='store_true')
A = ap.parse_args()
titre = A.titre.replace('\\n', '\n')
mini = H.miniature(titre, A.playlist, H.image(A.video, A.vignette))
tmp = tempfile.mkdtemp(); mp = os.path.join(tmp, 'mini.png'); mini.save(mp)
mini.resize((1280, 720)).save(A.png if not A.essai else os.path.join(tmp, 'mini_1280.png'))
if A.essai:
    print(os.path.join(tmp, 'mini_1280.png')); sys.exit()
D = H.duree(A.video); DM, FM = H.DUREE_MINI, H.FONDU_MINI
out = A.video + '.tmp.mp4'
fc = (f"[0:v]fps=30,format=yuv420p,settb=AVTB,setsar=1[m];"
      f"[1:v]trim=start={DM:.4f},setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1,"
      f"tpad=start_duration={FM}:start_mode=clone,settb=AVTB[v];"
      f"[m][v]xfade=transition=fade:duration={FM}:offset={DM - FM:.4f},trim=end={D:.4f}[vo]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-loop', '1', '-framerate', '30', '-t', f'{DM:.3f}', '-i', mp, '-i', A.video,
                '-filter_complex', fc, '-map', '[vo]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'copy', '-movflags', '+faststart', out], check=True)
os.replace(out, A.video); print('ok', A.video, round(H.duree(A.video), 2), 'avant', round(D, 2))
