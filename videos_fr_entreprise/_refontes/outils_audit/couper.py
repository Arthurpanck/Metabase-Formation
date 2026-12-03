#!/usr/bin/env python3
"""Coupe des passages d'une vidéo rendue (audit A2). Les segments gardés de l'image et du son sont donnés séparément
(même durée chacun) pour pouvoir poser la coupe du son dans le silence qui précède un changement d'image.
Usage : python3 couper.py spec.json
spec = {"entree": "...mp4", "sortie": "...mp4",
        "video": [[0, 401.45], [415.0, 434.1]], "audio": [[0, 401.30], [414.85, 434.1]],
        "fondu_audio_fin": 0.05}
Encodage : libx264 -preset medium -crf 17 yuv420p, AAC 48 kHz mono 192k."""
import json, subprocess, sys
sp = json.load(open(sys.argv[1]))
V, A = sp['video'], sp['audio']
assert len(V) == len(A)
for (a, b), (c, d) in zip(V, A):
    assert abs((b - a) - (d - c)) < 1e-6, ((a, b), (c, d))
f = []
for i, (a, b) in enumerate(V):
    f.append(f"[0:v]trim=start={a}:end={b},setpts=PTS-STARTPTS[v{i}]")
for i, (a, b) in enumerate(A):
    f.append(f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS[a{i}]")
n = len(V)
f.append(''.join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][a0]")
tot = sum(b - a for a, b in V)
fo = sp.get('fondu_audio_fin', 0)
f.append(f"[a0]afade=t=out:st={tot - fo}:d={fo}[a]" if fo else "[a0]anull[a]")
cmd = ['ffmpeg', '-v', 'error', '-y', '-i', sp['entree'], '-filter_complex', ';'.join(f), '-map', '[v]', '-map', '[a]',
       '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30',
       '-c:a', 'aac', '-ar', '48000', '-ac', '1', '-b:a', '192k', '-movflags', '+faststart', sp['sortie']]
subprocess.run(cmd, check=True)
print('durée attendue', round(tot, 3))
