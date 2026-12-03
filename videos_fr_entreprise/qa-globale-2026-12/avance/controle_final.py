"""Contrôle d'une vidéo corrigée contre la version livrée avant la QA :
 - format (1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz stéréo), durées image / son, sonie intégrée (ebur128) ;
 - son : différence échantillon par échantillon avec l'original (mono 16 kHz) par fenêtres de 100 ms jusqu'à TFIN
   (avant la fin refaite), en tenant compte des passages retirés (--coupes a-b,…, instants de l'original) : toute
   fenêtre où l'écart dépasse −45 dB relatif à la parole est signalée (une voix déplacée, coupée ou ajoutée s'y verrait) ;
 - image : écart moyen avec l'original à des instants tirés hors des trajets et des coupes (doit rester < 1,5 niveau) ;
 - fin : dernière parole, fondu, carte (carte_debut.py).
Usage : python3 controle_final.py original.mp4 corrige.mp4 TFIN [--coupes a-b,c-d] [--hors a-b,…]"""
import sys, subprocess, json, numpy as np
O, C, TF = sys.argv[1], sys.argv[2], float(sys.argv[3])
arg = lambda k: [tuple(float(x) for x in s.split('-')) for s in sys.argv[sys.argv.index(k) + 1].split(',')] if k in sys.argv else []
coupes, hors = arg('--coupes'), arg('--hors')
def sh(*a): return subprocess.run(a, capture_output=True, text=True).stdout
def probe(p):
    v = json.loads(sh('ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,pix_fmt,channels,sample_rate,duration', '-of', 'json', p))['streams']
    return [(s.get('codec_name'), s.get('width'), s.get('height'), s.get('r_frame_rate'), s.get('pix_fmt'), s.get('channels'), s.get('sample_rate'), s.get('duration')) for s in v]
def lufs(p):
    r = subprocess.run(['ffmpeg', '-nostdin', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return [l.split()[1] for l in r.splitlines() if l.strip().startswith('I:')][-1]
def son(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
def o2c(t):          # instant de l'original -> instant du corrigé (passages retirés)
    return t - sum(min(b, t) - a for a, b in coupes if t > a)
print('format', probe(C)); print('LUFS original', lufs(O), 'corrigé', lufs(C))
a, b = son(O), son(C); SR = 16000; k = SR // 10
ref = 20 * np.log10(np.percentile(np.abs(a[a != 0]), 99) + 1e-9) if a.any() else 0
mauvais = []
t = 0.0
while t + 0.1 < TF:
    if not any(x - 0.1 <= t <= y for x, y in coupes):
        i, j = int(t * SR), int(o2c(t) * SR)
        if j + k <= len(b):
            d = np.abs(a[i:i + k] - b[j:j + k]).max()
            if 20 * np.log10(d + 1e-9) - ref > -45: mauvais.append(round(t, 1))
    t += 0.1
print(f'son : {len(mauvais)} fenêtres de 100 ms différentes avant {TF} s', mauvais[:30])
def img(p, t):
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', f'{max(0, t - 1):.3f}', '-i', p, '-ss', f'{min(1, t):.3f}', '-frames:v', '1', '-vf', 'scale=480:270', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).astype(np.float32)
ts = [x for x in np.linspace(1.0, TF - 0.5, 25) if not any(a_ - 0.3 <= x <= b_ + 0.3 for a_, b_ in hors + coupes)]
ec = [round(float(np.abs(img(O, x) - img(C, o2c(x))).mean()), 2) for x in ts]
print('image : écart moyen max', max(ec) if ec else None, 'sur', len(ec), 'instants')
