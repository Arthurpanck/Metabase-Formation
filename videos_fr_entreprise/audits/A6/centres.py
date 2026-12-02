import subprocess,numpy as np,cv2,sys
f=sys.argv[1]; t=float(sys.argv[2]); x=int(sys.argv[3]); y=int(sys.argv[4]); w=int(sys.argv[5]) if len(sys.argv)>5 else 150
raw=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',f,'-frames:v','1','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
g=np.frombuffer(raw,np.uint8).reshape(1080,1920)
sub=g[y-20:y+w,x-20:x+w].astype(int); bg=np.median(sub)
m=(np.abs(sub-bg)>25).astype(np.uint8)
n,lab,st,cen=cv2.connectedComponentsWithStats(m)
P=[(round(cen[i][0]+x-20,1), round(cen[i][1]+y-20,1), st[i,2]) for i in range(1,n) if st[i,4]>15]
xs=sorted(set(p[0] for p in P)); ys=sorted(set(p[1] for p in P))
print('n',len(P),'x0',min(xs),'y0',min(ys),'xs',xs[:8],'ys',ys[:8],'diam',[p[2] for p in P][:5])
