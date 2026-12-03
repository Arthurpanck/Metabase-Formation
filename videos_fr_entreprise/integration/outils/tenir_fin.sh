#!/bin/bash
# tenir_fin.sh video tfige fp D sortie : image tenue de tfige à fp+0.5, fondu 0,3 s vers la carte (dernière image), son copié
set -e
v="$1"; tf=$2; fp=$3; D=$4; out="$5"; S=$(dirname "$out")
ffmpeg -v error -y -sseof -0.3 -i "$v" -update 1 "$S/carte.png"
python3 - "$v" "$tf" "$fp" "$D" "$out" "$S/carte.png" <<'PY'
import sys, subprocess
v, tf, fp, D, out, carte = sys.argv[1], *map(float, sys.argv[2:5]), sys.argv[5], sys.argv[6]
off = fp + 0.5
fc = (f"[0:v]trim=end={tf},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={off + 0.3 - tf:.3f},fps=30,settb=1/30[a];"
      f"[1:v]fps=30,format=yuv420p,setpts=PTS-STARTPTS,settb=1/30[c];"
      f"[a][c]xfade=transition=fade:duration=0.3:offset={off:.3f},trim=end={D},format=yuv420p[v]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-loop', '1', '-framerate', '30', '-t', f'{D - off + 0.5:.3f}', '-i', carte,
                '-filter_complex', fc, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'copy', '-movflags', '+faststart', out], check=True)
PY
