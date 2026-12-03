"""Remet la piste son d'une vidéo de référence (copie, sans réencodage) sur une vidéo dont l'image a été retouchée sans
changer aucun instant. Usage : python3 remettre_son.py video_retouchee.mp4 reference.mp4   (remplace la première)"""
import os, subprocess, sys
V, R = sys.argv[1:3]; tmp = V + '.son.mp4'
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', V, '-i', R, '-map', '0:v', '-map', '1:a', '-c', 'copy',
                '-movflags', '+faststart', tmp], check=True)
os.replace(tmp, V); print(V, ': son de', R)
