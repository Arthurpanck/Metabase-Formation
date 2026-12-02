"""Vidéo 11 (kpi-cards) : le calque sch_cadre.png (barre « Pilotage des ventes ») porte encore le faux motif de points.
1) régénère le calque avec le vrai motif (même dessin que cartes.py : logo(pas=9, r=3)) ;
2) incruste la différence (nouveau - ancien) dans la vidéo, pondérée par l'opacité du calque estimée image par image."""
import subprocess, sys, shutil, numpy as np
from PIL import Image, ImageDraw
SRC, DST = sys.argv[1], sys.argv[2]
CAD = 'projets/kpi-cards/cartes/sch_cadre.png'
BLEU = (79, 156, 226); PALE = (190, 215, 240)
X0, Y0, X1, Y1 = 270, 180, 326, 242
old = Image.open(CAD).convert('RGBA')
new = old.copy(); d = ImageDraw.Draw(new)
d.rectangle((X0, Y0, X1 - 1, Y1 - 1), fill=(255, 255, 255, 255))
cx, cy, pas, r = 250 + 48, 175 + 36, 9, 3
motif = ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]
for i, l in enumerate(motif):
    for j, ch in enumerate(l):
        if ch != '.':
            x, y = cx - 2 * pas + j * pas, cy - 2.5 * pas + i * pas
            d.ellipse((x - r, y - r, x + r, y + r), fill=BLEU if ch == 'x' else PALE)
o = np.asarray(old).astype(np.float32)[Y0:Y1, X0:X1, :3]
n = np.asarray(new).astype(np.float32)[Y0:Y1, X0:X1, :3]
assert (np.asarray(old)[Y0:Y1, X0:X1, 3] == 255).all()
delta = n - o
# pixels « dot plein ancien » vs fond blanc pour estimer l'opacité
dotm = (np.abs(o - np.array(BLEU)).sum(2) < 10); bgm = (o.min(2) > 250)
diff_old = (o[bgm].mean(0) - o[dotm].mean(0)).mean()
W, H, FPS = 1920, 1080, 30
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-i', SRC, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
                        '-c:a', 'copy', '-movflags', '+faststart', DST], stdin=subprocess.PIPE)
k = 0
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    t = k / FPS; k += 1
    if 4.9 <= t <= 11.5:
        fr = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32).copy()
        reg = fr[Y0:Y1, X0:X1]
        a = float(np.clip((reg[bgm].mean(0) - reg[dotm].mean(0)).mean() / diff_old, 0, 1))
        if a > 0.02:
            fr[Y0:Y1, X0:X1] = np.clip(reg + a * delta, 0, 255)
            print(f'{t:6.2f} opacité {a:.2f}')
        b = fr.round().astype(np.uint8).tobytes()
    enc.stdin.write(b)
enc.stdin.close(); enc.wait(); dec.wait()
new.save(CAD)
