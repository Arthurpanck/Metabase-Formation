#!/usr/bin/env python3
"""Ralentir un geste trop rapide dans une vidéo DÉJÀ RENDUE, sans nouvelle prise (QA vague 2, règle 7).

Usage : python3 ralentir.py spec.json
spec = {
  "entree": "....mp4", "sortie": "....mp4", "fps": 30,
  "video": [ {"ralenti": [i0, i1], "facteur": 2.0},      # images i0..i1-1 jouées facteur fois plus lentement
             {"fige": i, "images": 8},                    # image i répétée 8 fois de plus (arrêt avant un clic)
             {"remplace": [0, 7], "par": 7} ],            # images 0..6 remplacées par l'image 7 (saut de curseur, image vide)
  "silences": [ [6.55, 0.5] ]                             # (instant d'entrée, durée) : silence inséré dans la voix
}
Les durées ajoutées à l'image et au son doivent être égales (vérifié) : tout ce qui suit reste synchrone.
Sortie : H.264 yuv420p crf 17 preset medium, AAC 48 kHz (format de videos_fr_entreprise).
"""
import json, subprocess, sys
sp = json.load(open(sys.argv[1])); fps = sp.get('fps', 30)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', sp['entree']],
                           capture_output=True, text=True).stdout)
n_tot = round(dur * fps)
rempl = [o for o in sp['video'] if 'remplace' in o]
ops = sorted([o for o in sp['video'] if 'remplace' not in o], key=lambda o: o['ralenti'][0] if 'ralenti' in o else o['fige'])
# remplacements d'images : freezeframes sur le flux entier (pas de segment d'une image, qui perd son horodatage)
pre = [f"[0:v]split={len(rempl) + 1}[m0]" + ''.join(f'[r{j}]' for j in range(len(rempl)))] if rempl else []
for j, o in enumerate(rempl):
    pre.append(f"[m{j}][r{j}]freezeframes=first={o['remplace'][0]}:last={o['remplace'][1] - 1}:replace={o['par']}[m{j + 1}]")
src = f'[m{len(rempl)}]' if rempl else '[0:v]'
f, cur, ajout_v = [], 0, 0
def copie(a, b):
    if b > a: f.append(f"[s{len(f)}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{len(f)}]")
for o in ops:
    if 'ralenti' in o:
        a, b = o['ralenti']; k = o['facteur']; copie(cur, a)
        f.append(f"[s{len(f)}]trim=start_frame={a}:end_frame={b},setpts={k}*(PTS-STARTPTS)[v{len(f)}]")
        ajout_v += (b - a) * (k - 1) / fps; cur = b
    elif 'fige' in o:
        i = o['fige']; copie(cur, i)
        f.append(f"[s{len(f)}]trim=start_frame={i}:end_frame={i + 1},setpts=PTS-STARTPTS,loop=loop={o['images']}:size=1:start=0,setpts=N/{fps}/TB[v{len(f)}]")
        ajout_v += o['images'] / fps; cur = i + 1
copie(cur, n_tot + 5)
f.insert(0, ';'.join(pre + [f"{src}split={len(f)}" + ''.join(f'[s{i}]' for i in range(len(f)))]))
nv = len(f) - 1
fa, t0, ajout_a = [], 0.0, 0.0
for t, d in sorted(sp['silences']):
    fa.append(f"[0:a]atrim={t0}:{t},asetpts=PTS-STARTPTS[a{len(fa)}]")
    fa.append(f"anullsrc=r=48000:cl=mono,atrim=0:{d}[a{len(fa)}]"); t0 = t; ajout_a += d
fa.append(f"[0:a]atrim=start={t0},asetpts=PTS-STARTPTS[a{len(fa)}]")
print(f'ajout image {ajout_v:.3f} s, ajout son {ajout_a:.3f} s')
assert abs(ajout_v - ajout_a) < 0.5 / fps, 'image et son ne sont pas allongés de la même durée'
fc = ';'.join(f + fa) + ';' + ''.join(f'[v{i}]' for i in range(nv)) + f'concat=n={nv}:v=1:a=0,fps={fps},format=yuv420p[v];' + \
     ''.join(f'[a{i}]' for i in range(len(fa))) + f'concat=n={len(fa)}:v=0:a=1,aresample=48000[a]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sp['entree'], '-filter_complex', fc, '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(fps),
                '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '1', '-movflags', '+faststart', sp['sortie']], check=True)
print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', sp['sortie']],
                     capture_output=True, text=True).stdout.strip(), 's ->', sp['sortie'])
