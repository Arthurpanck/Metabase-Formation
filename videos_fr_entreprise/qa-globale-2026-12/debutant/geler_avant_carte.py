"""Fin d'une vidéo habillée : fige l'image de l'instant T jusqu'au fondu vers la carte de fin, et refait ce fondu
(FONDU s, depuis l'image figée) vers la carte officielle, tenue jusqu'à la fin. Durée et son inchangés (son copié).
Sert à masquer un élément qui n'apparaît qu'une fraction de seconde avant la carte (puce non dite, illisible).
Usage : python3 geler_avant_carte.py VIDEO.mp4 T DEBUT_FONDU [--fondu 0.3333]"""
import argparse, os, subprocess
R = '/home/user/Metabase-Formation'
ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('t', type=float); ap.add_argument('fondu_debut', type=float)
ap.add_argument('--fondu', type=float, default=1 / 3); A = ap.parse_args()
D = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', A.video], capture_output=True, text=True).stdout)
carte = R + '/outils/montage/carte_fin/carte_fin.png'
gel = A.fondu_debut - A.t
fc = (f"[0:v]trim=end={A.t:.4f},setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1,"
      f"tpad=stop_duration={gel + A.fondu + 0.1:.4f}:stop_mode=clone,settb=AVTB[v];"
      f"[1:v]scale=1920:1080,fps=30,format=yuv420p,setsar=1,settb=AVTB[c];"
      f"[v][c]xfade=transition=fade:duration={A.fondu:.4f}:offset={A.fondu_debut:.4f},trim=end={D:.4f}[vo]")
out = A.video + '.tmp.mp4'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', A.video, '-loop', '1', '-framerate', '30', '-t', f'{D - A.fondu_debut + 1:.3f}', '-i', carte,
                '-filter_complex', fc, '-map', '[vo]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'copy', '-movflags', '+faststart', out], check=True)
os.replace(out, A.video); print('ok', A.video, D)
