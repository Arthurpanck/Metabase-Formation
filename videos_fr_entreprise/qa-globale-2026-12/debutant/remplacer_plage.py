"""10 Personnaliser : remplace le passage « Plage automatique » désactivée (images 8847-9017 de la vidéo publiée,
294,90-300,60 s, barres plafonnées à 100 €) par la nouvelle prise (rendu composer.py 266-281 s du scénario, images
186-353 : interrupteur, survol de Min, Max = 30000, résultat), avec l'image 326 (résultat affiché, curseur immobile)
tenue 1,1 s de plus (gain net +1,0 s) pour que le nouvel axe se lise ; 1,0 s de silence est insérée dans la pause de voix qui suit
(301,60 s, entre « graphiques. » et « Sauvegarder. »). Durée : +1,0 s. Son réencodé AAC 192k stéréo, image -crf 17.
Usage : python3 remplacer_plage.py PUBLIEE.mp4 RENDU_266_281.mp4 SORTIE.mp4"""
import subprocess, sys
pub, mien, out = sys.argv[1:4]
A, C = 8847, 9018            # vidéo publiée : 1re image sans plage auto ; 1re image après le retour à l'automatique
M0, MH, M1 = 186, 326, 354   # nouvelle prise : 1re image sans plage auto ; image tenue ; début du dézoom
TENUE = 33                   # images ajoutées : 168 + 33 = 201 images pour 171 remplacées, soit +30 (1,0 s)
T_SIL = 301.60               # insertion du silence (s, vidéo publiée)
fc = (f"[1:v]split=3[m1][m2][m3];"
      f"[0:v]split=2[p1][p2];"
      f"[p1]trim=start_frame=0:end_frame={A},setpts=PTS-STARTPTS[a];"
      f"[m1]trim=start_frame={M0}:end_frame={MH},setpts=PTS-STARTPTS[b1];"
      f"[m2]trim=start_frame={MH}:end_frame={MH + 1},setpts=PTS-STARTPTS,loop=loop={TENUE}:size=1:start=0,setpts=N/30/TB[b2];"
      f"[m3]trim=start_frame={MH + 1}:end_frame={M1},setpts=PTS-STARTPTS[b3];"
      f"[p2]trim=start_frame={C},setpts=PTS-STARTPTS[c];"
      f"[a][b1][b2][b3][c]concat=n=5:v=1:a=0,fps=30,format=yuv420p[vo];"
      f"[0:a]asplit=2[s1][s2];[s1]atrim=end={T_SIL},asetpts=PTS-STARTPTS[x1];"
      f"anullsrc=r=48000:cl=stereo,atrim=end={(TENUE + (M1 - M0) - (C - A)) / 30:.4f}[z];"
      f"[s2]atrim=start={T_SIL},asetpts=PTS-STARTPTS[x2];[x1][z][x2]concat=n=3:v=0:a=1[ao]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', pub, '-i', mien, '-filter_complex', fc, '-map', '[vo]', '-map', '[ao]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30',
                '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out], check=True)
print('ok', out)
