import sys,subprocess,numpy as np
f,t0,t1=sys.argv[1],float(sys.argv[2]),float(sys.argv[3])
SR=16000
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(t0),'-t',str(t1-t0),'-i',f,'-vn','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
k=SR//20;m=len(a)//k
db=20*np.log10(np.sqrt((a[:m*k].reshape(m,k)**2).mean(1)+1e-12))
print(' '.join(f'{t0+i*0.05:.2f}:{int(v)}' for i,v in enumerate(db)))
