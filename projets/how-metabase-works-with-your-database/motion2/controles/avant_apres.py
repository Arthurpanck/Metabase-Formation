#!/usr/bin/env python3
"""Planche avant / après aux mêmes instants (deux vidéos de même horloge).

    python3 avant_apres.py avant.mp4 apres.mp4 sortie.png t1 t2 ... [--titre "..."]

Chaque ligne : image de la vidéo d'avant | image de la vidéo d'après, à l'instant t (s), 800×450 chacune.
"""
import subprocess, sys
from PIL import Image, ImageDraw, ImageFont

POLICE = __file__.rsplit('/projets/', 1)[0] + '/outils/montage/polices/Lato-Bold.ttf'


def image(video, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', video, '-frames:v', '1', '-vf', 'scale=800:450',
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return Image.frombytes('RGB', (800, 450), raw)


def main():
    a = sys.argv[1:]
    titre = None
    if '--titre' in a: i = a.index('--titre'); titre = a[i + 1]; del a[i:i + 2]
    avant, apres, sortie, ts = a[0], a[1], a[2], [float(x) for x in a[3:]]
    haut = 60 if titre else 0
    P = Image.new('RGB', (1620, haut + 40 + len(ts) * 470), 'white'); d = ImageDraw.Draw(P)
    f, f2 = ImageFont.truetype(POLICE, 26), ImageFont.truetype(POLICE, 30)
    if titre: d.text((10, 12), titre, fill='black', font=f2)
    d.text((10, haut + 6), 'AVANT (vidéo actuelle)', fill='#B00020', font=f); d.text((830, haut + 6), 'APRÈS (motion2)', fill='#0B6E2E', font=f)
    for k, t in enumerate(ts):
        y = haut + 40 + k * 470
        P.paste(image(avant, t), (0, y)); P.paste(image(apres, t), (820, y))
        m, s = divmod(t, 60); lab = f'{int(m)}:{s:05.2f}'
        for x in (0, 820): d.rectangle((x, y, x + 130, y + 34), fill='red'); d.text((x + 6, y + 2), lab, fill='white', font=f)
    P.save(sortie)


if __name__ == '__main__':
    main()
