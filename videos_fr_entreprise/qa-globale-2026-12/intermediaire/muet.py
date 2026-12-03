"""Rend muets des tics isolés (bouffée de 10-15 ms avant un silence numérique), image copiée.
Usage : muet.py entree sortie t [t ...]   (fenêtre muette, à l'échantillon près : t-0,015 → t+0,010 ; aeval, car l'option enable de volume
ne s'applique que par trame audio de ~21 ms et laissait passer le tic)"""
import sys, subprocess
src, dst, *ts = sys.argv[1:]
en = '+'.join(f'between(t\\,{float(t) - 0.015:.3f}\\,{float(t) + 0.010:.3f})' for t in ts)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:v', '-map', '0:a', '-c:v', 'copy', '-af', f"aeval='val(ch)*not({en})':c=same",
                '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', dst], check=True)
