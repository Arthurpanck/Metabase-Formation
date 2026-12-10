#!/usr/bin/env python3
"""Rendu complet en parallèle : découpe la timeline en N segments, lance N composer.py en même temps,
recolle sans réencodage, puis ajoute audio (et sous-titres) en une passe finale.
Usage : mêmes arguments que composer.py + [--parts N] (défaut = nombre de cœurs) [--garder-segments]
  python3 rendu_parallele.py --projet projets/X --raw raw.mkv --sortie video.mp4 [--audio voix.wav] [--ass st.ass]
Les frontières de segments tombent sur des images entières ; chaque segment commence par une image-clé IDR
(nouvel encodage x264), donc la concaténation « -c copy » est valide.
"""
import argparse, json, os, shutil, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--projet', required=True)
ap.add_argument('--raw', required=True)
ap.add_argument('--t0'); ap.add_argument('--anchors')
ap.add_argument('--sortie', required=True)
ap.add_argument('--audio'); ap.add_argument('--ass')
ap.add_argument('--polices', default=os.path.join(HERE, 'polices'))
ap.add_argument('--sans-flou', action='store_true')
ap.add_argument('--parts', type=int, default=os.cpu_count() or 4)
ap.add_argument('--garder-segments', action='store_true')
A = ap.parse_args()

cfg = json.load(open(os.path.join(A.projet, 'config.json')))
sys.path.insert(0, HERE)
from coupes import duree_finale
DUR, FPS = duree_finale(cfg), cfg['montage'].get('fps', 30)   # montage.coupes retirées (timeline finale)
nframes = int(round(DUR * FPS))
N = max(1, min(A.parts, nframes // FPS))
bounds = [round(k * nframes / N) for k in range(N + 1)]          # en images entières
tmp = tempfile.mkdtemp(prefix='rendu_', dir=os.path.dirname(os.path.abspath(A.sortie)))
t_start = time.time()

procs = []
for k in range(N):
    seg = os.path.join(tmp, f'seg_{k:02d}.mp4')
    cmd = [sys.executable, os.path.join(HERE, 'composer.py'), '--projet', A.projet, '--raw', A.raw, '--sortie', seg,
           '--debut', f'{bounds[k] / FPS:.6f}', '--fin', f'{bounds[k + 1] / FPS:.6f}', '--threads', '1']
    if A.t0: cmd += ['--t0', A.t0]
    if A.anchors: cmd += ['--anchors', A.anchors]
    if A.sans_flou: cmd += ['--sans-flou']
    log = open(os.path.join(tmp, f'seg_{k:02d}.log'), 'w')
    procs.append((seg, subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT), log))
print(f'{N} segments lancés ({DUR}s, {FPS} i/s)…', flush=True)
for seg, p, log in procs:
    p.wait(); log.close()
    if p.returncode != 0 or not os.path.exists(seg):
        sys.exit(f'échec du segment {seg} (voir {seg[:-4]}.log)')
t_seg = time.time()
print(f'segments terminés en {t_seg - t_start:.0f}s', flush=True)

lst = os.path.join(tmp, 'liste.txt')
open(lst, 'w').write(''.join(f"file '{seg}'\n" for seg, _, _ in procs))
video = os.path.join(tmp, 'video.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', video], check=True)

cmd = ['ffmpeg', '-v', 'error', '-y', '-i', video]
if A.audio:
    cmd += ['-i', A.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest']
if A.ass:  # incrustation = réencodage vidéo
    cmd += ['-vf', f"ass={A.ass}:fontsdir={A.polices}", '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p']
else:
    cmd += ['-c:v', 'copy']
cmd += ['-movflags', '+faststart', A.sortie]
subprocess.run(cmd, check=True)
if not A.garder_segments:
    shutil.rmtree(tmp)
print(f'terminé {A.sortie} en {time.time() - t_start:.0f}s (segments {t_seg - t_start:.0f}s)')
