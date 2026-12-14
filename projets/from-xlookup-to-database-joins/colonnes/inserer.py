#!/usr/bin/env python3
"""Insère la section « colonnes » (travail/col/section.mp4) dans la vidéo livrée de l'Intermédiaire n° 05.

  python3 inserer.py <vidéo livrée AVANT insertion> <section.mp4> <sortie.mp4> [--image 9463]

Point d'insertion : l'image 9463 (315,433 s) de la vidéo livrée de 5:38 est la première du motion design
« RECHERCHEX » (coupe franche, mesurée : écart d'image 45,7 contre < 1 autour) ; l'image 9462 est la dernière de la
démonstration des types de jointure, identique au départ de la section (PSNR 48 dB). Le son y est silencieux
(314,76-315,81 s). Image : livrée [0, 9463) + section (complétée à N images en répétant la dernière) + livrée [9463, fin).
Son : livré [0, 315,433) + section (mono -> stéréo, -3,01 dB : la duplication sur deux canaux ajoute +3 dB à la mesure
stéréo, PIÈGES v71) + livré [315,433, fin). Encodage comme le reste : x264 crf 17 (preset medium), AAC 48 kHz stéréo.
"""
import subprocess, sys
src, sec, out = sys.argv[1:4]
k = int(sys.argv[sys.argv.index('--image') + 1]) if '--image' in sys.argv else 9463
t = k / 30
nb = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames',
                         '-of', 'csv=p=0', sec], capture_output=True, text=True).stdout)
da = float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=duration', '-of', 'csv=p=0', sec],
                          capture_output=True, text=True).stdout)
n = max(nb, round(da * 30))          # images de la section : au moins la durée de sa voix
ds = n / 30
f = (f"[0:v]trim=end_frame={k},setpts=PTS-STARTPTS[v0];"
     f"[1:v]fps=30,format=yuv420p,setsar=1,tpad=stop_mode=clone:stop={n - nb},trim=end_frame={n},setpts=PTS-STARTPTS[v1];"
     f"[0:v]trim=start_frame={k},setpts=PTS-STARTPTS[v2];"
     f"[v0][v1][v2]concat=n=3:v=1:a=0[v];"
     f"[0:a]atrim=end={t:.6f},asetpts=PTS-STARTPTS[a0];"
     f"[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=-3.01dB,apad,atrim=end={ds:.6f},asetpts=PTS-STARTPTS[a1];"
     f"[0:a]atrim=start={t:.6f},asetpts=PTS-STARTPTS[a2];"
     f"[a0][a1][a2]concat=n=3:v=0:a=1[a]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', sec, '-filter_complex', f, '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30',
                '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out], check=True)
print(f'section : {nb} images rendues -> {n} ({ds:.3f} s), insérée à {t:.3f} s ->', out)
