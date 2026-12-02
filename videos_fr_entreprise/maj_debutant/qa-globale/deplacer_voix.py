"""Déplace un fragment de voix (a0-a1) pour qu'il commence à `dest`, sans toucher à l'image (copiée).
Usage : deplacer_voix.py entree sortie a0 a1 dest"""
import sys, subprocess
src, dst, a0, a1, dest = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:6])
L = a1 - a0; ms = int(round(dest * 1000))
f = (f"[0:a]asplit=2[m][s];[m]volume=volume=0:enable='between(t,{a0},{a1})'[b];"
     f"[s]atrim={a0}:{a1},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={L-0.015:.3f}:d=0.015,adelay={ms}:all=1[g];"
     f"[b][g]amix=inputs=2:normalize=0:duration=first[a]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', f, '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
                '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', dst], check=True)
