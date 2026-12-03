"""Remplace le sur-titre « Bien démarrer » de la carte de titre par « Avancé » (même police, taille, couleur, place),
en suivant l'opacité de la carte (mesurée par remplacer_logo.py). Usage : surtitre.py entree.mp4 sortie.mp4 opacite.json"""
import sys, json, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
E, S, OP = sys.argv[1:4]
W, H = 1920, 1080
POL = '/home/user/Metabase-Formation/outils/montage/polices/Lato-Bold.ttf'
ref = cv2.imread('/home/user/Metabase-Formation/travail/a5/05/card4.png').astype(np.float32)  # BGR, t = 4,0 s
y0, y1, x0, x1 = 478, 546, 94, 512
# fond sans texte : interpolation linéaire entre la ligne au-dessus et la ligne au-dessous, colonne par colonne
haut, bas = ref[y0 - 2], ref[y1 + 1]
t = np.linspace(0, 1, y1 - y0)[:, None, None]
fond = ref.copy(); fond[y0:y1] = haut[None] * (1 - t) + bas[None] * t
def dessine(base, texte):
    im = Image.fromarray(np.ascontiguousarray(base[..., ::-1].clip(0, 255).astype(np.uint8)))
    ImageDraw.Draw(im).text((98, 470), texte, font=ImageFont.truetype(POL, 62), fill=(0x50, 0x9E, 0xE3))
    return np.asarray(im, np.float32)[..., ::-1]
controle = dessine(fond, 'Bien démarrer')
err = np.abs(controle - ref)[y0:y1, x0:x1].mean()
print('contrôle : écart entre « Bien démarrer » redessiné et l\'original', round(float(err), 2))
neuf = dessine(fond, 'Avancé')
delta = (neuf - ref)[y0:y1, x0:x1]
cv2.imwrite('/home/user/Metabase-Formation/travail/a5/05/card4_corrige.png', np.clip(ref + np.pad(delta, ((y0, H - y1), (x0, W - x1), (0, 0))), 0, 255).astype(np.uint8))
op = {round(a * 30): b for a, b in json.load(open(OP))}
deb, fin = min(op), max(op)
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', E, '-sws_flags', 'accurate_rnd+full_chroma_int+bitexact', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-i', E, '-sws_flags', 'accurate_rnd+full_chroma_int+bitexact', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
                        '-c:a', 'copy', S], stdin=subprocess.PIPE)
n = 0
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    k = op.get(n, 1.0 if deb <= n <= fin else 0.0)
    if k > 0:
        f = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)
        f[y0:y1, x0:x1] += k * delta
        b = np.clip(f, 0, 255).astype(np.uint8).tobytes()
    enc.stdin.write(b); n += 1
enc.stdin.close(); enc.wait(); print('images', n, '->', S)
