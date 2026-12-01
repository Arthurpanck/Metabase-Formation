"""trajets du curseur à partir de suivre.py ; + activité vocale (énergie 20 ms) de la vidéo.
usage: analyser.py cNN.json video.mp4"""
import sys, json, math, subprocess, numpy as np
r = json.load(open(sys.argv[1])); vid = sys.argv[2]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
n = len(a) // 320; e = 20 * np.log10(np.sqrt((a[:n * 320].reshape(n, 320) ** 2).mean(1)) + 1e-9)
voix = e > (np.percentile(e, 95) - 25)
def parle(t0, t1):
    i0, i1 = int(t0 / 0.02), int(t1 / 0.02) + 1
    return float(voix[i0:i1].mean()) if i1 > i0 else 0
ok = [x['s'] > 0.72 for x in r]
segs, cur = [], None
for i in range(1, len(r)):
    if not (ok[i] and ok[i - 1]): 
        if cur: segs.append(cur); cur = None
        continue
    d = math.hypot(r[i]['x'] - r[i - 1]['x'], r[i]['y'] - r[i - 1]['y'])
    if d > 6:
        if cur is None: cur = [i - 1, i, 0.0]
        cur[1] = i; cur[2] += d
    elif cur and i - cur[1] >= 2:
        segs.append(cur); cur = None
if cur: segs.append(cur)
out = []
for i0, i1, L in segs:
    t0, t1 = r[i0]['t'], r[i1]['t']; dur = t1 - t0
    D = math.hypot(r[i1]['x'] - r[i0]['x'], r[i1]['y'] - r[i0]['y'])
    if D < 120: continue
    out.append(dict(t0=t0, t1=t1, dur=round(dur, 2), dist=round(D), v=round(D / max(dur, 0.1)), de=(r[i0]['x'], r[i0]['y']), a=(r[i1]['x'], r[i1]['y']), voix=round(parle(t0, t1 + 0.5), 2)))
for o in out:
    flag = '!!' if (o['dur'] <= 0.5 and o['dist'] >= 250) else ('! ' if o['dur'] <= 0.5 and o['dist'] >= 150 else '  ')
    print(f"{flag} {o['t0']:7.1f}-{o['t1']:7.1f}  {o['dur']:.1f}s  {o['dist']:5d}px  {o['v']:5d}px/s  {o['de']}->{o['a']}  voix {o['voix']}")
json.dump(out, open(sys.argv[1].replace('.json', '_trajets.json'), 'w'))
