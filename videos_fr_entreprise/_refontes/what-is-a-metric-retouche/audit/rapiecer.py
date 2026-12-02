"""Remplace, dans une vidéo déjà retouchée (base), des trajets du curseur mal recomposés par des trajets refaits sur
la vidéo source (classe Trajet de outils/montage/figer_ralentir.py). Même nombre d'images : le son est copié tel quel.
Usage : rapiecer.py spec.json
spec = {"base": "...", "source": "...", "sortie": "...",
        "patchs": [{"i0": 697, "i1": 730, "t0": 22.2, "t1": 22.867, "a": [340, 663], "b": [1668, 233],
                    "sprite": "curseur", "fond": "t0"}]}      # images i0..i1 (incluses) de la base remplacées"""
import sys, json, subprocess
sys.path.insert(0, '/home/user/Metabase-Formation/outils/montage')
import figer_ralentir as fr
S = json.load(open(sys.argv[1])); W, H = fr.W, fr.H; taille = W * H * 3 // 2
P = []
for p in S['patchs']:
    T = dict(p); T['duree'] = (p['i1'] - p['i0'] + 1) / 30
    P.append((p['i0'], p['i1'], fr.Trajet(S['source'], T)))
    print(f"patch images {p['i0']}-{p['i1']} ({p['i0']/30:.2f}-{(p['i1']+1)/30:.2f} s) : {T['a']} -> {T['b']}")
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', S['base'], '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-i', S['base'], '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                        '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'copy', '-movflags', '+faststart', S['sortie']], stdin=subprocess.PIPE)
n = 0
while True:
    buf = dec.stdout.read(taille)
    if len(buf) < taille: break
    pr = next((x for x in P if x[0] <= n <= x[1]), None)
    if pr:
        N = pr[1] - pr[0] + 1; buf = pr[2].image((n - pr[0] + 0.5) / N)
    enc.stdin.write(buf); n += 1
enc.stdin.close(); enc.wait(); print(n, 'images ->', S['sortie'])
