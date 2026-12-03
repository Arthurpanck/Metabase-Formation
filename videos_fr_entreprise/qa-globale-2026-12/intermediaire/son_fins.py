"""Son et fins des vidéos d'un dossier : sonie intégrée (ebur128), canaux (L = R ?), première / dernière voix,
silences > 3,5 s dans la voix, fondu et tenue de la carte de fin officielle, marge dernière voix → fondu, écart de
l'image à 1 s avec la miniature PNG. Usage : son_fins.py dossier sortie.json [NN ...]"""
import sys, glob, os, subprocess, re, numpy as np, cv2, json
D, OUT, *sel = sys.argv[1:]
R = '/home/user/Metabase-Formation'
carte = cv2.resize(cv2.imread(R + '/outils/montage/carte_fin/carte_fin.png'), (192, 108)).astype(np.float32)
MIN = R + '/videos_fr_entreprise/miniatures/' + os.path.basename(D.rstrip('/'))
SR = 16000; res = {}
for f in sorted(glob.glob(D + '/*.mp4')):
    n = os.path.basename(f)[:2]
    if sel and n not in sel: continue
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    t0 = max(0, d - 10)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-i', f, '-vf', 'scale=192:108', '-r', '30', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 108, 192, 3).astype(np.float32)
    mse = [float(np.abs(x - carte).mean()) for x in fr]
    full = next((i for i in range(len(mse)) if all(m < 4.5 for m in mse[i:])), None)
    fade = None
    if full is not None:  # début du fondu : première image qui s'éloigne de l'image de contenu précédente
        j = full
        while j > 1 and mse[j - 1] < mse[j - 2] - 0.3: j -= 1
        fade = j
    st = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '2', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
    a2 = np.frombuffer(st, np.int16).astype(np.float32).reshape(-1, 2) / 32768
    lr = float(np.abs(a2[:, 0] - a2[:, 1]).max())
    a = a2.mean(1); k = SR // 50; m = len(a) // k
    db = 20 * np.log10(np.sqrt((a[:m * k].reshape(m, k) ** 2).mean(1) + 1e-12))
    v = np.percentile(db, 95); idx = np.where(db > max(-55, v - 32))[0]
    last = (idx[-1] + 1) * 0.02; first = idx[0] * 0.02
    gaps = [(round(p * 0.02, 2), round(i * 0.02, 2), round((i - p) * 0.02, 1)) for p, i in zip(idx[:-1], idx[1:]) if (i - p) * 0.02 > 3.5]
    lufs = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', lufs)[-1])
    ch = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=channels,sample_rate', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()
    mini = None
    if os.path.exists(f'{MIN}/{n}.png'):
        im = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '1', '-i', f, '-frames:v', '1', '-vf', 'scale=192:108', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
        mn = cv2.resize(cv2.imread(f'{MIN}/{n}.png'), (192, 108)).astype(np.float32)
        mini = round(float(np.abs(np.frombuffer(im, np.uint8).reshape(108, 192, 3).astype(np.float32) - mn).mean()), 2)
    cf = t0 + full / 30 if full is not None else None; cfa = t0 + fade / 30 if fade is not None else None
    res[n] = dict(duree=round(d, 2), lufs=I, audio=ch, ecart_LR=round(lr, 4), premiere_voix=round(first, 2), derniere_voix=round(last, 2),
                  fondu=cfa and round(cfa, 2), carte_pleine=cf and round(cf, 2), tenue=cf and round(d - cf, 2),
                  voix_fondu=cfa and round(cfa - last, 2), voix_fin=round(d - last, 2), miniature_1s=mini, silences=gaps)
    print(n, json.dumps(res[n], ensure_ascii=False), flush=True)
json.dump(res, open(OUT, 'w'), indent=1, ensure_ascii=False)
