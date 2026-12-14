#!/usr/bin/env python3
"""Assemble la vidéo habillée et sa version non habillée à partir de la vidéo actuelle et des plans refaits.

    python3 assembler.py <video_actuelle_habillee.mp4> <dossier_plans> <sortie_habillee.mp4> <sortie_non_habillee.mp4>

- Image : la vidéo actuelle (miniature, plans Metabase, fin animée) dont les images [debut, fin) de chaque plan de
  plans.json sont remplacées par `<dossier_plans>/<id>.mp4` (même nombre d'images, vérifié). Tout se fait dans un seul
  graphe ffmpeg en YUV (trim + concat), sans passage par le RVB : les plans Metabase ne sont ni assombris ni recolorés
  (PIÈGES v95). Un seul réencodage, libx264 crf 17.
- Son : la piste de la vidéo actuelle, copiée telle quelle (-c:a copy) : identique au bit près.
- Non habillée : images 75 → 12712 (2,50 s → début du fondu vers la fin animée) et le son correspondant (AAC 256 k).
"""
import json, subprocess, sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
FPS = 30
DEBUT_CONTENU, DEBUT_FIN = 75, 12713          # 2,50 s (RETEX §93) ; fondu vers la fin animée


def nb_images(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries',
                        'stream=nb_read_frames', '-of', 'csv=p=0', str(f)], capture_output=True, text=True, check=True)
    return int(r.stdout.strip())


def main():
    src, dossier, sortie, sortie_nh = sys.argv[1:5]
    plans = json.load(open(ICI / 'plans.json'))['plans']
    total = nb_images(src)
    morceaux, pos = [], 0                       # (entrée, début, fin)
    for p in plans:
        f = Path(dossier) / f"{p['id']}.mp4"
        n = nb_images(f)
        assert n == p['fin'] - p['debut'], f"{f} : {n} images au lieu de {p['fin'] - p['debut']}"
        if p['debut'] > pos: morceaux.append((0, pos, p['debut']))
        morceaux.append((str(f), 0, n)); pos = p['fin']
    morceaux.append((0, pos, total))
    entrees = ['-i', src]; idx = {}
    for m in morceaux:
        if m[0] != 0 and m[0] not in idx: idx[m[0]] = len(idx) + 1; entrees += ['-i', m[0]]
    n0 = sum(1 for m in morceaux if m[0] == 0)
    filtres = [f"[0:v]split={n0}" + ''.join(f'[s{k}]' for k in range(n0))]
    noms, k = [], 0
    for j, (e, a, b) in enumerate(morceaux):
        if e == 0:
            filtres.append(f"[s{k}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[m{j}]"); k += 1
        else:
            filtres.append(f"[{idx[e]}:v]setpts=PTS-STARTPTS,format=yuv420p[m{j}]")
        noms.append(f'[m{j}]')
    filtres.append(''.join(noms) + f"concat=n={len(noms)}:v=1:a=0[v]")
    cmd = ['ffmpeg', '-v', 'error', '-y', *entrees, '-filter_complex', ';'.join(filtres), '-map', '[v]', '-map', '0:a',
           '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(FPS),
           '-c:a', 'copy', '-movflags', '+faststart', sortie]
    print(len(morceaux), 'morceaux'); subprocess.run(cmd, check=True)
    assert nb_images(sortie) == total, 'nombre d\'images différent'
    # version non habillée
    t0, t1 = DEBUT_CONTENU / FPS, DEBUT_FIN / FPS
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sortie, '-filter_complex',
                    f"[0:v]trim=start_frame={DEBUT_CONTENU}:end_frame={DEBUT_FIN},setpts=PTS-STARTPTS[v];"
                    f"[0:a]atrim=start={t0}:end={t1},asetpts=PTS-STARTPTS[a]", '-map', '[v]', '-map', '[a]',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k',
                    '-movflags', '+faststart', sortie_nh], check=True)
    print('terminé', sortie, sortie_nh)


if __name__ == '__main__':
    main()
