#!/usr/bin/env python3
"""Contrôles automatiques avant / après.

    python3 controler.py avant.mp4 apres.mp4 > controles.txt

- images, durée, format ;
- son : empreinte MD5 des paquets audio (identique au bit près ?) et sonie intégrée (ebur128) des deux fichiers ;
- plans Metabase gardés : écart moyen (niveaux de gris 0-255, 192×108) entre avant et après, par plan, et écart de
  luminance moyenne (assombrissement YUV ↔ RVB, PIÈGES v95) ;
- plans refaits : bornes et durée (s).
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent.parent


def sonde(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels',
                        '-of', 'json', f], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def md5_audio(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-map', '0:a', '-c', 'copy', '-f', 'md5', '-'], capture_output=True, text=True, check=True)
    return r.stdout.strip()


def lufs(f):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1]; p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r.stderr)[-1]
    return float(i), float(p)


def gris(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'scale=192:108,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 108, 192).astype(np.float32)


def main():
    avant, apres = sys.argv[1:3]
    sa, sb = sonde(avant), sonde(apres)
    print('== Format')
    for n, s in (('avant', sa), ('après', sb)):
        v = [x for x in s['streams'] if x.get('width')][0]; a = [x for x in s['streams'] if x.get('sample_rate')][0]
        print(f"{n:6s} durée {float(s['format']['duration']):.3f} s, {v['nb_frames']} images, {v['width']}x{v['height']} {v['r_frame_rate']}, {a['codec_name']} {a['sample_rate']} Hz {a['channels']} canaux")
    print('== Son')
    ma, mb = md5_audio(avant), md5_audio(apres)
    print('MD5 paquets audio avant', ma); print('MD5 paquets audio après', mb); print('identique au bit près :', ma == mb)
    la, lb = lufs(avant), lufs(apres)
    print(f'sonie intégrée avant {la[0]} LUFS (crête {la[1]} dBFS) ; après {lb[0]} LUFS (crête {lb[1]} dBFS)')
    print('== Image')
    A, B = gris(avant), gris(apres)
    assert len(A) == len(B), (len(A), len(B))
    plans = json.load(open(ICI / 'plans.json'))['plans']
    refait = np.zeros(len(A), bool)
    for p in plans: refait[p['debut']:p['fin']] = True
    # morceaux gardés
    k, deb = 0, None
    print('plans gardés (images) : écart moyen | écart de luminance moyenne (après - avant)')
    i = 0
    while i < len(A):
        if refait[i]: i += 1; continue
        j = i
        while j < len(A) and not refait[j]: j += 1
        d = np.abs(A[i:j] - B[i:j]).mean(); dl = (B[i:j].mean() - A[i:j].mean())
        print(f'  {i:6d}-{j:6d} ({i / 30:7.2f}-{j / 30:7.2f} s) : {d:.2f} | {dl:+.2f}')
        i = j
    print('plans refaits :')
    for p in plans:
        print(f"  {p['id']} {p['debut']:6d}-{p['fin']:6d} ({p['debut'] / 30:7.2f}-{p['fin'] / 30:7.2f} s, {(p['fin'] - p['debut']) / 30:6.2f} s) {p['sujet']}")
    print(f'total refait : {refait.sum() / 30:.2f} s sur {len(A) / 30:.2f} s')


if __name__ == '__main__':
    main()
