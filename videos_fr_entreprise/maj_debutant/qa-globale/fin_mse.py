import sys,subprocess,numpy as np
f=sys.argv[1]; span=float(sys.argv[2]) if len(sys.argv)>2 else 12
d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
t0=d-span
raw=subprocess.run(['ffmpeg','-v','error','-ss',str(t0),'-i',f,'-vf','scale=192:108','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,108,192).astype(np.float32)
# print per-frame: std of frame and diff to previous
prev=None
for i,x in enumerate(fr):
    t=t0+i/30
    dd=np.abs(x-prev).mean() if prev is not None else 0
    print(f'{t:7.2f} std={x.std():5.1f} mean={x.mean():5.1f} diff={dd:5.2f}')
    prev=x
