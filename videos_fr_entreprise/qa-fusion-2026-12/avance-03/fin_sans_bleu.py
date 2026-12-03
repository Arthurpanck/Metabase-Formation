#!/usr/bin/env python3
"""Avancé 03 : refait la fin sans le passage au bleu du résumé.

Constat (avant) : le résumé animé vire au bleu soutenu (#509EE3, fond de la prise) pendant 13 images (388,93 → 389,37 s),
pendant le dernier mot (« étapes », fin de parole 389,25 s), puis la dernière image — à moitié bleue — est tenue pendant
le fondu de 0,4 s vers le clip de fin commun. Ce bleu vient de la livraison de la session Édition (la prise se termine
sur le fond bleu de l'enregistrement) ; `ajouter_fin.py --depuis-carte` l'a gardé.

Correction : on garde la vidéo jusqu'à la dernière image propre du résumé (`--propre`, numéro d'image), on tient cette
image jusqu'à `fin de parole + marge`, puis fondu `--fondu` s vers outils/montage/fin/fin_logo_metabase.mp4 joué en
entier (même enchaînement que ajouter_fin.py : le clip commence sous le fondu). Son d'origine, complété de silence
(il est muet après la parole). Sortie : libx264 crf 20 medium yuv420p 30 i/s, AAC 48 kHz 192k, mêmes canaux.

Usage : python3 fin_sans_bleu.py entree.mp4 sortie.mp4 --propre 11667 --parole 389.25 [--marge 0.5] [--fondu 0.4]
"""
import argparse, math, subprocess
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CLIP = RACINE / 'outils' / 'montage' / 'fin' / 'fin_logo_metabase.mp4'
FPS = 30


def sonde(p, quoi):
    return subprocess.run(['ffprobe', '-v', 'error'] + quoi + ['-of', 'csv=p=0', str(p)], capture_output=True,
                          text=True, check=True).stdout.strip()


ap = argparse.ArgumentParser()
ap.add_argument('entree'); ap.add_argument('sortie')
ap.add_argument('--propre', type=int, required=True, help="numéro (0 = première) de la dernière image propre du résumé")
ap.add_argument('--parole', type=float, required=True, help='fin de la dernière parole (s)')
ap.add_argument('--marge', type=float, default=0.5)
ap.add_argument('--fondu', type=float, default=0.4)
a = ap.parse_args()

clip_dur = float(sonde(CLIP, ['-show_entries', 'format=duration']))
nf = round(a.fondu * FPS)
debut_fondu = math.ceil((a.parole + a.marge) * FPS)          # image où commence le fondu
tenue = max(1, debut_fondu + nf - a.propre)                   # images de la tenue (image propre, répétée ; fondu compris)
contenu = a.propre + tenue                                    # images 0..propre-1, puis la tenue
offset = (contenu - nf) / FPS
total = offset + clip_dur
ch = int(sonde(a.entree, ['-select_streams', 'a:0', '-show_entries', 'stream=channels']) or 1)
fc = (f"[0:v]trim=end_frame={a.propre},setpts=PTS-STARTPTS[a];"
      f"[0:v]trim=start_frame={a.propre}:end_frame={a.propre + 1},setpts=PTS-STARTPTS,"
      f"loop=loop={tenue - 1}:size=1:start=0,setpts=N/{FPS}/TB[h];"
      f"[a][h]concat=n=2:v=1:a=0,fps={FPS},format=yuv420p,settb=1/{FPS}[c];"
      f"[1:v]fps={FPS},format=yuv420p,setpts=PTS-STARTPTS,settb=1/{FPS}[f];"
      f"[c][f]xfade=transition=fade:duration={a.fondu}:offset={offset:.4f},format=yuv420p[v];"
      f"[0:a]apad=whole_dur={total:.4f},atrim=end={total:.4f}[au]")
cmd = ['ffmpeg', '-v', 'error', '-y', '-i', a.entree, '-i', str(CLIP), '-filter_complex', fc, '-map', '[v]', '-map', '[au]',
       '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', str(FPS),
       '-c:a', 'aac', '-b:a', '192k' if ch > 1 else '144k', '-ar', '48000', '-ac', str(ch), '-movflags', '+faststart', a.sortie]
print(f'image propre {a.propre} ({a.propre / FPS:.3f} s), tenue {tenue} images, fondu {offset:.3f} → {offset + a.fondu:.3f} s, '
      f'durée {total:.3f} s')
subprocess.run(cmd, check=True)
print('terminé', sonde(a.sortie, ['-show_entries', 'format=duration']))
