"""Rend muets de courts intervalles (tics) d'une vidéo : son seul réencodé (AAC 192k 48 kHz stéréo), image copiée.
Usage : python3 muet.py VIDEO.mp4 a1-b1 [a2-b2 ...]"""
import os, subprocess, sys
v = sys.argv[1]; iv = [tuple(map(float, x.split('-'))) for x in sys.argv[2:]]
f = ','.join(f"volume=enable='between(t,{a:.3f},{b:.3f})':volume=0" for a, b in iv)
out = v + '.tmp.mp4'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', v, '-map', '0:v', '-map', '0:a', '-c:v', 'copy', '-af', f, '-c:a', 'aac', '-b:a', '192k',
                '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out], check=True)
os.replace(out, v); print('ok', v)
