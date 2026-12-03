"""Remplace les images de [a, b[ par l'image de l'instant b, tenue (passage vide comblé par l'écran qui suit) ; le son
n'est pas touché. Trois morceaux encodés pareil (libx264 crf 17, 30 i/s) puis concaténés, pour ne pas garder deux
décodeurs en mémoire sur une longue vidéo. Usage : tenir_image.py entree sortie a b"""
import sys, subprocess, tempfile, os
src, dst, a, b = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
fa, fb = round(a * 30), round(b * 30)           # premières images remplacée / gardée
d = tempfile.mkdtemp(); enc = ['-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', '-an']
run = lambda *x: subprocess.run(['ffmpeg', '-v', 'error', '-y', *x], check=True)
run('-i', src, '-vf', f'trim=end_frame={fa},setpts=N/30/TB', *enc, f'{d}/a.mp4')
run('-ss', f'{fb / 30:.4f}', '-i', src, '-vf', f'trim=end_frame=1,setpts=N/30/TB,tpad=stop={fb - fa - 1}:stop_mode=clone', *enc, f'{d}/b.mp4')
run('-ss', f'{fb / 30:.4f}', '-i', src, '-vf', 'setpts=N/30/TB', *enc, f'{d}/c.mp4')
open(f'{d}/l.txt', 'w').write(''.join(f"file '{d}/{x}.mp4'\n" for x in 'abc'))
run('-f', 'concat', '-safe', '0', '-i', f'{d}/l.txt', '-i', src, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', dst)
