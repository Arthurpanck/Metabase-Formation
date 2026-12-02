import subprocess, sys, numpy as np
v = sys.argv[1]; out = sys.argv[2]
W, H = 480, 270
p = subprocess.Popen(['ffmpeg','-v','error','-i',v,'-vf',f'scale={W}:{H},format=gray','-f','rawvideo','-'], stdout=subprocess.PIPE)
prev=None; d=[]
while True:
    b = p.stdout.read(W*H)
    if len(b) < W*H: break
    f = np.frombuffer(b, np.uint8).astype(np.int16)
    if prev is not None:
        x = np.abs(f-prev)
        d.append((x.mean(), (x>12).sum()))
    else: d.append((0,0))
    prev=f
np.save(out, np.array(d))
print(len(d))
