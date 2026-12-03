"""15 « Transformations : index et réexécution » : la carte de titre disait « Améliorations des transformations » (reprise
de « New in Metabase 64 », sens « nouveautés de version », comme la carte « Améliorations des visualisations » remplacée
par A4) ; la voix dit « Voici trois réglages utiles… ». Titre remplacé par « Réglages des transformations ».
Calques dessinés comme projets/new-in-metabase-64-…/cartes.py (Lato Black 66, blanc, centré en x = 960, y = 330), sans le
logo (déjà corrigé par A6 dans la vidéo) ; remplacement par audits/2-intermediaire/outils/remplacer_calque.py.
Usage : python3 titre_15.py dossier entree.mp4 sortie.mp4   (écrit ancien.png, nouveau.png, titre_15.json, lance l'outil sur la carte fixe 2,80-14,52 s, puis refait le fondu
14,53-15,23 s vers Metabase en fondu enchaîné, l'ancien mélange gardant un reflet de l'ancien titre)"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
dos, E, S = sys.argv[1:4]; os.makedirs(dos, exist_ok=True)
POL = '/home/user/Metabase-Formation/outils/montage/polices'
ft = ImageFont.truetype(os.path.join(POL, 'Lato-Black.ttf'), 66)
for nom, txt in (('ancien', 'Améliorations des transformations'), ('nouveau', 'Réglages des transformations')):
    im = Image.new('RGBA', (1920, 1080), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((960 - d.textlength(txt, font=ft) / 2, 330), txt, font=ft, fill=(255, 255, 255))
    im.save(os.path.join(dos, f'{nom}.png'))
spec = {'entree': E, 'sortie': S, 'controle': os.path.join(dos, 'controle'),
        'calques': [{'debut': 2.80, 'fin': 14.52, 'ref': 8.0, 'ancien': os.path.join(dos, 'ancien.png'),
                     'nouveau': os.path.join(dos, 'nouveau.png'), 'fond': [88, 162, 223], 'zone': [380, 312, 1540, 425],
                     'voir': [3.0, 3.1, 8.0, 14.4]}]}
p = os.path.join(dos, 'titre_15.json'); json.dump(spec, open(p, 'w'), indent=1, ensure_ascii=False)
spec['sortie'] = os.path.join(dos, 'titre.mp4'); json.dump(spec, open(p, 'w'), indent=1, ensure_ascii=False)
subprocess.run(['python3', '/home/user/Metabase-Formation/videos_fr_entreprise/audits/2-intermediaire/outils/remplacer_calque.py', p], check=True)
# remplacer_calque.py passe toute la vidéo par rgb24 sans accurate_rnd : elle sort ≈ 1 niveau plus sombre partout. On ne
# garde donc de sa sortie que la carte fixe (images 84-435, 2,80-14,50 s), raccordée à l'entrée intacte ; le fondu carte →
# Metabase (14,53-15,23 s) contenait un reflet de l'ancien titre : refait en fondu enchaîné de 0,7 s entre la carte corrigée
# (image 435) et la première image Metabase pleine (image 457, tenue pendant le fondu). Durée, son et images après 15,23 s
# inchangés (contrôle : écart image par image avec l'entrée).
# en deux morceaux pour ne pas tamponner toute la vidéo : tête (images 0-479, 0-16 s) recomposée, queue (480-fin) réencodée
tete, queue, liste = S + '.tete.mp4', S + '.queue.mp4', S + '.liste.txt'
fc = ("[0:v]split[e1][e2];[e1]trim=start_frame=0:end_frame=84,setpts=PTS-STARTPTS[p];"
      "[1:v]trim=start_frame=84:end_frame=436,setpts=PTS-STARTPTS[t];"
      "[p][t]concat=n=2:v=1:a=0,tpad=stop_mode=clone:stop_duration=0.75,settb=AVTB[pt];"
      "[e2]trim=start_frame=457:end_frame=480,setpts=PTS-STARTPTS,tpad=start_mode=clone:start_duration=0.7,settb=AVTB[q];"
      "[pt][q]xfade=transition=fade:duration=0.7:offset=14.5333,format=yuv420p[v]")
enc = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30']
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-t', '16.2', '-i', E, '-t', '15', '-i', spec['sortie'], '-filter_complex', fc,
                '-map', '[v]', '-frames:v', '480'] + enc + [tete], check=True)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', E, '-vf', "select='gte(n,480)',setpts=N/FRAME_RATE/TB", '-an']
               + enc + [queue], check=True)
open(liste, 'w').write(f"file '{tete}'\nfile '{queue}'\n")
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', liste, '-i', E, '-map', '0:v', '-map', '1:a',
                '-c', 'copy', '-movflags', '+faststart', S], check=True)
for x in (tete, queue, liste): os.remove(x)
