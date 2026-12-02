"""Déplace plusieurs fragments de voix d'un coup, image copiée : chaque source (a0-a1, coupée dans un silence numérique)
est rendue muette à sa place d'origine puis reposée à `dest` (fondus de 10-15 ms). Les sources sont lues sur la piste
d'origine, donc l'ordre n'importe pas et une destination peut chevaucher une source.
Usage : deplacer_voix_multi.py entree sortie a0:a1:dest [a0:a1:dest ...]"""
import sys, subprocess
src, dst, *specs = sys.argv[1:]
mv = [tuple(map(float, s.split(':'))) for s in specs]
n = len(mv)
f = [f"[0:a]asplit={n + 1}" + ''.join(f'[s{i}]' for i in range(n + 1))]
mute = '+'.join(f'between(t,{a0},{a1})' for a0, a1, _ in mv)
f.append(f"[s{n}]volume=volume=0:enable='{mute}'[b]")
for i, (a0, a1, d) in enumerate(mv):
    L = a1 - a0
    f.append(f"[s{i}]atrim={a0}:{a1},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={L - 0.015:.3f}:d=0.015,"
             f"adelay={int(round(d * 1000))}:all=1[g{i}]")
f.append('[b]' + ''.join(f'[g{i}]' for i in range(n)) + f'amix=inputs={n + 1}:normalize=0:duration=first[a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', dst], check=True)
