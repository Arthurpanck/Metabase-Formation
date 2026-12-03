#!/usr/bin/env python3
"""Vignettes grises 64×36 de toutes les images d'une vidéo (npy), pour aligner deux montages image par image.
Usage : python3 vignettes.py video.mp4 sortie.npy"""
import subprocess, sys
import numpy as np
v, out = sys.argv[1:3]
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', 'scale=64:36:flags=area,format=gray', '-f', 'rawvideo', '-'],
                   capture_output=True, check=True)
a = np.frombuffer(p.stdout, np.uint8).reshape(-1, 36, 64)
np.save(out, a); print(out, a.shape)
