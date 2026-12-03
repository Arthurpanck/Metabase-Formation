"""Refait la fin d'une vidéo déjà habillée, au réglage de habiller.py : dernière image de contenu (instant TI) tenue jusqu'à
dernière parole + 0,55 s, fondu enchaîné de 0,3 s vers la carte officielle outils/montage/carte_fin/carte_fin.png,
fin à dernière parole + 1,75 s (carte pleine ≈ 0,9 s). Le son est gardé jusqu'à parole + 0,30 s (fondu de sortie 40 ms),
puis silence. Tout ce qui suivait TI (ancien fondu, ancienne carte) est remplacé.
Usage : python3 refaire_fin.py entree.mp4 sortie.mp4 TI PAROLE
  TI     : instant (s) de la dernière image de contenu à garder (avant l'ancien fondu / la coupe)
  PAROLE : fin de la dernière parole (s), mesurée à l'enveloppe (fenêtres 20 ms, 95e centile − 38 dB, comme controles.py)
Encodage : libx264 -preset medium -crf 17 yuv420p 30 i/s, AAC 192k 48 kHz stéréo, +faststart."""
import sys, subprocess
E, S, TI, TP = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
CARTE = '/home/user/Metabase-Formation/outils/montage/carte_fin/carte_fin.png'
T1 = TP + 0.55; FIN = round(TP + 1.75, 3); TA = TP + 0.30
hold = T1 + 0.3 - TI + 0.05
fc = (f"[0:v]trim=end={TI + 0.5/30:.4f},setpts=PTS-STARTPTS,fps=30,tpad=stop_mode=clone:stop_duration={hold:.3f},"
      f"format=yuv420p,settb=AVTB[a];"
      f"[1:v]scale=1920:1080,fps=30,format=yuv420p,settb=AVTB[b];"
      f"[a][b]xfade=transition=fade:duration=0.3:offset={T1:.3f}[v];"
      f"[0:a]atrim=end={TA:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={TA-0.04:.3f}:d=0.04,apad=whole_dur={FIN:.3f}[s]")
cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', E, '-loop', '1', '-framerate', '30', '-t', f'{FIN - T1 + 0.5:.3f}', '-i', CARTE,
       '-filter_complex', fc, '-map', '[v]', '-map', '[s]', '-t', f'{FIN:.3f}', '-c:v', 'libx264', '-preset', 'medium',
       '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
       '-movflags', '+faststart', S]
subprocess.run(cmd, check=True)
print(f'{S} : image tenue {TI:.2f} → {T1:.2f}, fondu {T1:.2f}-{T1+0.3:.2f}, fin {FIN:.2f}')
