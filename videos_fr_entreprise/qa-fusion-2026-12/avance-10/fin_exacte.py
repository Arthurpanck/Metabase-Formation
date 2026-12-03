"""Rétablit la fin animée exacte après figer_ralentir.py (QA fusion, Avancé 10).

figer_ralentir.py arrondit la durée de sortie à l'image inférieure : la dernière image du clip commun
(outils/montage/fin/fin_logo_metabase.mp4, 96 images) disparaît. On garde la vidéo corrigée jusqu'au début du clip
(repéré : ses N-1 dernières images = clip[0:N-1]) et on recolle les 96 dernières images de la vidéo d'avant correction
(= clip, fondu d'entrée compris, vérifié à l'image près). Son : celui de la vidéo corrigée, prolongé de silence
(la fin est muette dans les deux versions).

Usage : python3 fin_exacte.py corrigee.mp4 avant.mp4 sortie.mp4
"""
import subprocess, sys
import numpy as np

corr, avant, sortie = sys.argv[1:4]
CLIP = 'outils/montage/fin/fin_logo_metabase.mp4'


def nb(f):
    return int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-show_entries', 'stream=nb_read_frames',
                               '-select_streams', 'v', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)


def fin(f, n):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-sseof', '-6', '-i', f, '-vf', 'scale=480:270', '-f', 'rawvideo',
                        '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(-1, 270, 480).astype(float)[-n:]


c = fin(CLIP, 96)
nc, na = nb(corr), nb(avant)
fa = fin(avant, 96)
assert max(abs(fa[i] - c[i]).mean() for i in range(12, 96)) < 0.5, "avant : les 96 dernières images ne sont pas le clip"
fc = fin(corr, 95)
manque = max(abs(fc[i] - c[i]).mean() for i in range(12, 95)) < 0.5
assert manque, "corrigée : ne finit pas par clip[0:95] (cas non prévu, ne rien faire)"
garde = nc - 95                      # images de la vidéo corrigée avant le clip
t_garde, t_avant = garde / 30, (na - 96) / 30
duree = (garde + 96) / 30
print(f'corrigée {nc} images, garde {garde} ; avant {na}, recolle depuis {na - 96} ; sortie {garde + 96} images ({duree:.3f} s)')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', corr, '-i', avant, '-filter_complex',
                f'[0:v]trim=end_frame={garde},setpts=PTS-STARTPTS[a];[1:v]trim=start_frame={na - 96},setpts=PTS-STARTPTS[b];'
                f'[a][b]concat=n=2:v=1:a=0,fps=30,format=yuv420p[v];[0:a]apad,atrim=end={duree:.4f}[s]',
                '-map', '[v]', '-map', '[s]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
                '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', sortie],
               check=True)
print('->', sortie, nb(sortie), 'images')
