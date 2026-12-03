"""Clics isolés : bouffée de ≤ 10 ms (fenêtres de 5 ms) au-dessus de -50 dBFS, entourée de 100 ms de quasi-silence
(< -65 dBFS) de chaque côté : un « tic » dans un blanc, typique d'une coupe sans fondu."""
import sys, subprocess, numpy as np
f = sys.argv[1]; SR = 48000
a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
n = SR//200; k = len(a)//n
lv = 10*np.log10((a[:k*n].reshape(k,n)**2).mean(1)+1e-14)
out=[]
for i in range(25, k-25):
    if lv[i] > -50 and lv[i-22:i-1].max() < -65 and lv[i+2:i+23].max() < -65:
        out.append(round(i*n/SR,2))
print(f.split('/')[-1][:2], len(out), out[:20])
