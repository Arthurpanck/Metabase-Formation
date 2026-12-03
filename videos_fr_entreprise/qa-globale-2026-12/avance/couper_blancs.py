"""Retire des passages d'image FIXE et de silence (cartes de section tenues trop longtemps sans voix), image et son
ensemble, en flux (select / aselect, pas de trim + concat qui sature la mémoire). Les bornes doivent tomber dans des
images fixes et un silence numérique : la coupe est alors invisible et inaudible.
Usage : python3 couper_blancs.py entree.mp4 sortie.mp4 a1-b1 [a2-b2 …]   (instants de l'entrée, en s)"""
import sys, subprocess
E, S = sys.argv[1:3]
iv = [tuple(float(x) for x in a.split('-')) for a in sys.argv[3:]]
cond = '+'.join(f'between(t,{a:.4f},{b:.4f})' for a, b in iv)
fc = (f"[0:v]select='not({cond})',setpts=N/FRAME_RATE/TB[v];"
      f"[0:a]aselect='not({cond})',asetpts=N/SR/TB[a]")
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', E, '-filter_complex', fc, '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac',
                '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', S], check=True)
print(S, 'retiré', round(sum(b - a for a, b in iv), 2), 's')
