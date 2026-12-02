#!/usr/bin/env python3
"""A1 : retire la remarque « Et les dates ? Pas de formule… » (réplique b7) et la 6e puce de la diapositive
« Bonnes pratiques » de la vidéo livrée par R1 (instants de cette vidéo, 391,17 s).

  - image : on garde les images 0..10822 (la puce 6 apparaît en fondu aux images 10823-10829), on tient l'image 10822
    HOLD images de plus, puis on reprend à l'image 11046 (début du fondu vers « À retenir ») ;
  - fondu 11046-11053 : il part de la diapositive AVEC la puce 6 ; on remplace cette part de l'image par la diapositive
    sans la puce : F' = F + (1 - a) (P5 - P6), a = opacité de « À retenir » mesurée sur chaque image (projection) ;
  - son : même découpe aux mêmes instants (silence numérique de part et d'autre, vérifié), HOLD images de silence.
Usage : python3 couper_dates.py entree.mp4 sortie.mp4
"""
import subprocess, sys, wave, tempfile, os
import numpy as np

E, S = sys.argv[1:3]
W, H, FPS, SR = 1920, 1080, 30, 48000
GARDE, REPRISE, FONDU_FIN, HOLD = 10822, 11046, 11053, 12


def image(n):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', E, '-vf', f'select=eq(n\\,{n})', '-vsync', '0', '-frames:v', '1',
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)


P5, P6, R = image(GARDE), image(REPRISE - 1), image(FONDU_FIN + 1)
d = (R - P6).ravel(); dd = float(d @ d)

tmp = tempfile.mkdtemp()
wav_in, wav_out = os.path.join(tmp, 'a.wav'), os.path.join(tmp, 'b.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', E, '-vn', '-ac', '1', '-ar', str(SR), wav_in], check=True)
w = wave.open(wav_in); a = np.frombuffer(w.readframes(w.getnframes()), np.int16)
c0, c1 = round((GARDE + 1) * SR / FPS), round(REPRISE * SR / FPS)
a2 = np.concatenate([a[:c0], np.zeros(round(HOLD * SR / FPS), np.int16), a[c1:]])
o = wave.open(wav_out, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(a2.tobytes()); o.close()

dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', E, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                        '-i', '-', '-i', wav_out, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium',
                        '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR), '-ac', '1',
                        '-shortest', S], stdin=subprocess.PIPE)
n = 0
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3:
        break
    if n <= GARDE or n > FONDU_FIN:
        enc.stdin.write(b)
    elif REPRISE <= n <= FONDU_FIN:
        F = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)
        al = float((F - P6).ravel() @ d) / dd
        F2 = F + (1 - al) * (P5 - P6)
        print(f'image {n} : opacité « À retenir » {al:.3f}')
        enc.stdin.write(np.clip(np.rint(F2), 0, 255).astype(np.uint8).tobytes())
    if n == GARDE:
        for _ in range(HOLD):
            enc.stdin.write(b)
    n += 1
enc.stdin.close(); enc.wait(); dec.wait()
print('images lues', n, '->', S)
