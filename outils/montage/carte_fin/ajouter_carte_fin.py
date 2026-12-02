#!/usr/bin/env python3
"""Resserre la fin d'une vidéo FR déjà rendue et y ajoute la carte « Merci d'avoir regardé ! » (logo Metabase).

  1. repère la fin de la dernière parole (énergie par fenêtres de 20 ms, seuil relatif au niveau de la voix) ;
  2. coupe la vidéo MARGE secondes après (1 s par défaut : pas de long blanc final) ;
  3. fondu enchaîné (0,3 s) vers la carte, tenue CARTE secondes (3 s), en silence.

Usage : python3 ajouter_carte_fin.py entree.mp4 sortie.mp4 [--marge 1.0] [--carte 3.0] [--fondu 0.3]
                                     [--fin-voix 52.3] [--coupe 54.7] [--essai]
  --fin-voix : impose l'instant de fin de la dernière parole (si la détection se trompe : musique, bruit…).
  --coupe    : impose l'instant de coupe (par exemple juste avant une ancienne carte de fin déjà présente).
  --essai    : affiche seulement le plan (fin de voix détectée, coupe, durée finale), sans encoder.
La carte (carte_fin.png, 1920×1080) se régénère avec `node generer_carte.js`. Une vidéo d'une autre taille reçoit la
carte mise à l'échelle sur fond identique. Encodage identique à composer.py (libx264 -preset medium -crf 17, AAC).
"""
import argparse, os, subprocess, sys
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
CARTE = os.path.join(ICI, 'carte_fin.png')
FOND = (221, 238, 247)
SR = 16000


def sh(*a):
    return subprocess.run(a, check=True, capture_output=True)


def sonde(p):
    """largeur, hauteur, i/s, durée utile = la plus courte des pistes image et son (une piste son plus longue que
    l'image ferait tomber le fondu vers la carte après la dernière image : pas de carte du tout)"""
    out = sh('ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,duration',
             '-of', 'default=nw=1', p).stdout.decode()
    d = dict(l.split('=', 1) for l in out.split() if '=' in l)
    num, den = d['r_frame_rate'].split('/')
    a = sh('ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
           p).stdout.decode().strip()
    durees = [float(x) for x in (d.get('duration'), a) if x and x != 'N/A']
    if not durees:   # .mkv : pas de durée par piste, seulement celle du conteneur
        durees = [float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                           p).stdout.decode().strip())]
    return int(d['width']), int(d['height']), float(num) / float(den), min(durees)


def canaux(p):
    out = sh('ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels,sample_rate',
             '-of', 'default=nw=1', p).stdout.decode()
    d = dict(l.split('=', 1) for l in out.split() if '=' in l)
    return int(d.get('channels', 1)), int(d.get('sample_rate', 48000))


def fin_parole(p):
    raw = sh('ffmpeg', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-').stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    n = SR // 50  # 20 ms
    k = len(a) // n
    if k == 0:
        return 0.0
    rms = np.sqrt((a[:k * n].reshape(k, n) ** 2).mean(1) + 1e-12)
    db = 20 * np.log10(rms)
    voix = np.percentile(db, 95)                 # niveau typique de la parole
    seuil = max(-55.0, voix - 32.0)
    actif = db > seuil
    # dernière zone active d'au moins 60 ms (3 fenêtres) : ignore les clics isolés
    i = k - 1
    while i >= 2:
        if actif[i] and actif[i - 1] and actif[i - 2]:
            return (i + 1) * n / SR
        i -= 1
    return 0.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('entree'); ap.add_argument('sortie')
    ap.add_argument('--marge', type=float, default=1.0)
    ap.add_argument('--carte', type=float, default=3.0)
    ap.add_argument('--fondu', type=float, default=0.3)
    ap.add_argument('--fin-voix', type=float)
    ap.add_argument('--coupe', type=float)
    ap.add_argument('--essai', action='store_true')
    o = ap.parse_args()

    w, h, fps, dur = sonde(o.entree)
    ch, sr = canaux(o.entree)
    fv = o.fin_voix if o.fin_voix is not None else fin_parole(o.entree)
    coupe = o.coupe if o.coupe is not None else min(dur, fv + o.marge)
    total = coupe - o.fondu + o.carte
    print(f'{os.path.basename(o.entree)} : durée {dur:.2f} s, fin de voix {fv:.2f} s, coupe {coupe:.2f} s '
          f'(retire {dur - coupe:.2f} s), carte {o.carte:.1f} s → {total:.2f} s')
    if o.essai:
        return
    if not os.path.exists(CARTE):
        sys.exit('carte_fin.png absente : lancer `node generer_carte.js`')

    fond = '0x%02x%02x%02x' % FOND
    vcarte = (f'[1:v]scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color={fond},'
              f'fps={fps:g},format=yuv420p,setsar=1,trim=0:{o.carte + 0.1:.3f},setpts=PTS-STARTPTS[c]')
    filtre = ';'.join([
        f'[0:v]trim=0:{coupe:.3f},setpts=PTS-STARTPTS,fps={fps:g},format=yuv420p,setsar=1[v0]',
        vcarte,
        f'[v0][c]xfade=transition=fade:duration={o.fondu:.3f}:offset={coupe - o.fondu:.3f},'
        f'trim=0:{total:.3f}[v]',
        f'[0:a]atrim=0:{coupe:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0, coupe - o.fondu):.3f}:d={o.fondu:.3f},'
        f'apad=whole_dur={total:.3f}[a]',
    ])
    sh('ffmpeg', '-v', 'error', '-y', '-i', o.entree, '-loop', '1', '-framerate', f'{fps:g}', '-i', CARTE,
       '-filter_complex', filtre, '-map', '[v]', '-map', '[a]',
       '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', f'{fps:g}',
       '-c:a', 'aac', '-b:a', '192k', '-ar', str(sr), '-ac', str(ch), '-movflags', '+faststart', o.sortie)
    print(f'→ {o.sortie} ({sonde(o.sortie)[3]:.2f} s)')


if __name__ == '__main__':
    main()
