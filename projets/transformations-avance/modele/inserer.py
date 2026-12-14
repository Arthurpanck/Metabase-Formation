#!/usr/bin/env python3
"""Insère la section « partir d'un modèle » (rendu de ce sous-projet) dans la vidéo livrée de l'Avancé 10.

  python3 inserer.py <vidéo livrée AVANT insertion (4:06)> <section.mp4> <sortie.mp4>

Vidéo livrée (246,4 s, 30 i/s), mesuré le 14 décembre 2026 :
  - « Voici les commandes par catégorie. » finit à 125,48 s ; silence jusqu'à 126,64 s (« Enchaînons maintenant des
    transformations. ») ; la question « Nombre par Category » est immobile de 125,03 à 128,17 s ;
  - fondu d'origine question -> liste « Transformation des données » de 128,87 à 129,17 s ; liste nette à l'image 3876
    (129,200 s), curseur immobile.
Montage (coupe à l'image K1 = 3780 = 126,000 s, dans le silence) :
  image : livrée [0, K1) + fondu de 0,333 s (10 images, comme le fondu d'origine) de l'image K1-1 vers la section +
          section + fondu de 0,333 s vers l'image 3876 (liste), tenue jusqu'à 129,2 s de la timeline d'origine
          + livrée [3876, fin) ;
          la question, la phrase « Enchaînons… » et le fondu d'origine (126,0-129,2 s) passent ainsi sur la liste,
          déjà affichée : « Enchaînons… » est dite sur la liste au lieu de la question.
  son   : livré [0, 126,0) + voix de la section (mono -> stéréo, -3,01 dB : PIÈGES v71) + livré [126,0, fin), inchangé.
Durée ajoutée = durée de la section. Encodage comme le reste : x264 crf 17 (preset medium), AAC 48 kHz stéréo.
"""
import subprocess, sys
src, sec, out = sys.argv[1:4]
K1, KL, F = 3780, 3876, 10            # coupe, image de la liste nette, fondus de 10 images
fps = 30
nb = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames',
                         '-of', 'csv=p=0', sec], capture_output=True, text=True).stdout)
info = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=duration,channels', '-of', 'csv=p=0', sec],
                      capture_output=True, text=True).stdout.strip().split(',')
ch, da = int(info[0]), float(info[1])
n = max(nb, round(da * fps))          # images de la section : au moins la durée de sa voix
L = n / fps
d = F / fps
tenue = (KL - K1) / fps               # 3,2 s : remplace la question et le fondu d'origine
mono = 'pan=stereo|c0=c0|c1=c0,volume=-3.01dB,' if ch == 1 else ''
# entrées séparées pour chaque morceau de la vidéo livrée : un seul décodage partagé (split) garderait en mémoire les
# images brutes entre deux morceaux (plus de 100 s de 1080p)
N = f"fps={fps},format=yuv420p,setsar=1,settb=1/{fps}"
f = (f"[0:v]trim=end_frame={K1},setpts=PTS-STARTPTS[v0];"
     f"[2:v]trim=start_frame={K1 - 1}:end_frame={K1},setpts=PTS-STARTPTS,{N},tpad=stop_mode=clone:stop={F + 2}[q];"
     f"[1:v]{N},tpad=stop_mode=clone:stop={n - nb},trim=end_frame={n},setpts=PTS-STARTPTS[sec];"
     f"[3:v]trim=start_frame={KL}:end_frame={KL + 1},setpts=PTS-STARTPTS,{N},tpad=stop_mode=clone:stop={round(tenue * fps) + F - 1}[lst];"
     f"[q][sec]xfade=transition=fade:duration={d:.6f}:offset=0[x1];"
     f"[x1][lst]xfade=transition=fade:duration={d:.6f}:offset={L - d:.6f}[x2];"
     f"[4:v]trim=start_frame={KL},setpts=PTS-STARTPTS[v2];"
     f"[v0][x2][v2]concat=n=3:v=1:a=0,fps={fps}[v];"
     f"[0:a]atrim=end={K1 / fps:.6f},asetpts=PTS-STARTPTS[a0];"
     f"[1:a]aresample=48000,{mono}apad,atrim=end={L:.6f},asetpts=PTS-STARTPTS[a1];"
     f"[4:a]atrim=start={K1 / fps:.6f},asetpts=PTS-STARTPTS[a2];"
     f"[a0][a1][a2]concat=n=3:v=0:a=1[a]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', sec, '-i', src, '-i', src, '-i', src, '-filter_complex', f,
                '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(fps),
                '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out], check=True)
print(f'section : {nb} images rendues -> {n} ({L:.3f} s), insérée à {K1 / fps:.3f} s ->', out)
