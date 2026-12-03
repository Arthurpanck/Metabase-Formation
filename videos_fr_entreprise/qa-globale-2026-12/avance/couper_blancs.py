"""Retire des passages d'image FIXE et de silence (cartes de section tenues trop longtemps sans voix), image et son
ensemble. Chaque morceau gardé est une entrée séparée (-ss / -to, recherche exacte), recollés par le filtre concat : pas de
tampon de toute la vidéo, et le son est coupé à l'échantillon près aux mêmes instants que l'image (aselect, lui, coupe par
trames AAC de 21 ms et décalait la voix de ±9 ms). Bornes à choisir sur des images (multiples de 1/30 s) fixes et dans un
silence numérique.
Usage : python3 couper_blancs.py entree.mp4 sortie.mp4 a1-b1 [a2-b2 …]   (instants de l'entrée, en s)"""
import sys, subprocess
E, S = sys.argv[1:3]
iv = sorted(tuple(float(x) for x in a.split('-')) for a in sys.argv[3:])
D = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', E], capture_output=True, text=True).stdout)
garde, t = [], 0.0
for a, b in iv: garde.append((t, a)); t = b
garde.append((t, D))
cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y']
for a, b in garde: cmd += ['-ss', f'{a:.4f}', '-to', f'{b:.4f}', '-i', E]
fc = ''.join(f'[{k}:v]setpts=PTS-STARTPTS[v{k}];[{k}:a]asetpts=PTS-STARTPTS[a{k}];' for k in range(len(garde)))
fc += ''.join(f'[v{k}][a{k}]' for k in range(len(garde))) + f'concat=n={len(garde)}:v=1:a=1[v][a]'
cmd += ['-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
        '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', S]
subprocess.run(cmd, check=True)
print(S, 'retiré', round(sum(b - a for a, b in iv), 2), 's')
