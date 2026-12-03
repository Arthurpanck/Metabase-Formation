"""Mesures par vidéo Débutant publiée : format, sonie (ebur128), canaux, silences > 3,5 s dans le contenu
(hors miniature 0-2,5 s et carte de fin), tics isolés, dernière parole, carte de fin (écart à carte_fin.png).
Usage : python3 mesures.py sortie.json [NN ...]"""
import sys, glob, os, subprocess, json, re, numpy as np, cv2
R = '/home/user/Metabase-Formation'
D = R + '/videos_fr_entreprise/1-debutant'
carte = cv2.resize(cv2.imread(R + '/outils/montage/carte_fin/carte_fin.png'), (192, 108)).astype(np.float32)
def sh(c): return subprocess.run(c, capture_output=True, text=True)
res = {}
sel = sys.argv[2:]
for f in sorted(glob.glob(D + '/*.mp4')):
    n = os.path.basename(f)[:2]
    if sel and n not in sel: continue
    pr = json.loads(sh(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]).stdout)
    v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]; a = [s for s in pr['streams'] if s['codec_type'] == 'audio'][0]
    d = float(pr['format']['duration'])
    eb = sh(['ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-']).stderr
    lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', eb)[-1])
    # stéréo réelle ? (corrélation des canaux)
    st = np.frombuffer(sh.__call__ if False else subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '2', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).reshape(-1, 2).astype(np.float32)
    lr = float(np.abs(st[:, 0] - st[:, 1]).mean() / (np.abs(st).mean() + 1e-9))
    m = st.mean(1) / 32768; SR = 16000; k = SR // 50; nb = len(m) // k
    db = 20 * np.log10(np.sqrt((m[:nb * k].reshape(nb, k) ** 2).mean(1) + 1e-12))
    act = db > -45; idx = np.where(act)[0]
    last = (idx[-1] + 1) * 0.02 if len(idx) else 0; first = idx[0] * 0.02 if len(idx) else 0
    gaps = []
    for i0, i1 in zip(idx[:-1], idx[1:]):
        g = (i1 - i0) * 0.02
        if g > 3.5 and i0 * 0.02 > 2.5: gaps.append([round(i0 * 0.02 + 0.02, 1), round(i1 * 0.02, 1), round(g, 1)])
    # carte de fin
    t0 = max(0, d - 8)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-i', f, '-vf', 'scale=192:108', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 108, 192, 3).astype(np.float32)
    mse = [float(np.abs(x - carte).mean()) for x in fr]
    full = next((i for i in range(len(mse)) if all(q < 6 for q in mse[i:])), None)
    cf = t0 + full / 30 if full is not None else None
    res[n] = dict(fichier=os.path.basename(f), duree=round(d, 2), taille=f"{v['width']}x{v['height']}", fps=v['r_frame_rate'], pix=v['pix_fmt'],
                  son=f"{a['codec_name']} {a['sample_rate']} {a['channels']}c", lr_diff=round(lr, 3), lufs=lufs, premiere_voix=round(first, 2),
                  derniere_voix=round(last, 2), carte_pleine=cf and round(cf, 2), fin_apres_parole=round(d - last, 2), carte_min=round(min(mse), 2),
                  silences=gaps)
    print(n, json.dumps(res[n], ensure_ascii=False), flush=True)
json.dump(res, open(sys.argv[1], 'w'), indent=1, ensure_ascii=False)
