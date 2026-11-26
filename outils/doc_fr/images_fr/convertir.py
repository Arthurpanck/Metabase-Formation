#!/usr/bin/env python3
"""Conversion d'une capture PNG vers le format de l'image remplacée (png, webp, jpg, gif statique).
  convertir.py capture.png cible.webp [--largeur-max N]
  convertir.py --planche original nouvelle sortie.png     (planche de contrôle côte à côte)
"""
import sys
from PIL import Image

def planche(a, b, out):
    ia = Image.open(a).convert('RGB'); ib = Image.open(b).convert('RGB')
    h = 900
    ia = ia.resize((max(1, ia.width * h // ia.height), h)) if ia.height > h else ia
    ib = ib.resize((max(1, ib.width * h // ib.height), h)) if ib.height > h else ib
    W = ia.width + ib.width + 30; H = max(ia.height, ib.height)
    c = Image.new('RGB', (W, H), (255, 60, 60)); c.paste(ia, (0, 0)); c.paste(ib, (ia.width + 30, 0))
    if W > 2400: c = c.resize((2400, H * 2400 // W))
    c.save(out)

def main():
    args = sys.argv[1:]
    if args[0] == '--planche':
        return planche(*args[1:4])
    src, dst = args[0], args[1]
    im = Image.open(src)
    if '--largeur-max' in args:
        lm = int(args[args.index('--largeur-max') + 1])
        if im.width > lm: im = im.resize((lm, im.height * lm // im.width), Image.LANCZOS)
    ext = dst.rsplit('.', 1)[-1].lower()
    if ext == 'webp': im.save(dst, 'WEBP', quality=90, method=6)
    elif ext in ('jpg', 'jpeg'): im.convert('RGB').save(dst, 'JPEG', quality=90)
    elif ext == 'gif': im.convert('RGB').convert('P', palette=Image.ADAPTIVE).save(dst, 'GIF')
    else: im.save(dst, 'PNG', optimize=True)

main()
