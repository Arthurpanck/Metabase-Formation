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
# fondu carte → Metabase (14,53-15,23) : l'ancien mélange contenait l'ancien titre ; refait en fondu enchaîné de 0,7 s
# entre la carte corrigée (image 14,50) et la première image Metabase pleine (15,2333) ; durée et son inchangés
A, B = 14.5333, 15.2333
fc = (f"[0:v]trim=end={A:.4f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={B - A + 0.05:.3f}[a];"
      f"[0:v]trim=start={B:.4f},setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration={B - A:.3f}:offset={A:.4f},format=yuv420p[v]")
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', spec['sortie'], '-filter_complex', fc, '-map', '[v]', '-map', '0:a',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'copy',
                '-movflags', '+faststart', S], check=True)
