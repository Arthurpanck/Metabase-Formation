#!/usr/bin/env python3
"""Planches de contrôle : images extraites à N i/s (dossier de JPEG numérotés 0001…) assemblées en grilles horodatées.
Usage : python3 planches.py dossier_images fps sortie_prefixe [--cols 6] [--lignes 5] [--w 400]"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
d, fps, pre = sys.argv[1], float(sys.argv[2]), sys.argv[3]
a = sys.argv
cols = int(a[a.index('--cols') + 1]) if '--cols' in a else 6
rows = int(a[a.index('--lignes') + 1]) if '--lignes' in a else 5
W = int(a[a.index('--w') + 1]) if '--w' in a else 400
fs = sorted(glob.glob(os.path.join(d, '*.jpg')))
H = W * 9 // 16
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception:
    font = ImageFont.load_default()
n = cols * rows
for k in range(0, len(fs), n):
    sheet = Image.new('RGB', (cols * W, rows * H), 'black')
    for i, f in enumerate(fs[k:k + n]):
        im = Image.open(f).resize((W, H))
        t = (k + i) / fps  # image i (0-based) d'un filtre fps : instant ≈ i/fps
        dr = ImageDraw.Draw(im)
        dr.rectangle([0, 0, 78, 22], fill='yellow')
        dr.text((3, 1), f'{t:6.1f}', fill='black', font=font)
        sheet.paste(im, ((i % cols) * W, (i // cols) * H))
    sheet.save(f'{pre}_{k // n:02d}.jpg', quality=82)
print(len(fs), 'images,', (len(fs) + n - 1) // n, 'planches')
