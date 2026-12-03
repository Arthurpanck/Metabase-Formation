import sys, glob, os, subprocess, numpy as np, cv2, json
D=sys.argv[2] if len(sys.argv)>2 else '/home/user/Metabase-Formation/videos_fr_entreprise/3-avance'
carte=cv2.resize(cv2.imread('/home/user/Metabase-Formation/outils/montage/carte_fin/carte_fin.png'),(192,108)).astype(np.float32)
SR=16000
res={}
for f in sorted(glob.glob(D+'/*.mp4')):
    n=os.path.basename(f)[:2]
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    t0=max(0,d-10)
    raw=subprocess.run(['ffmpeg','-v','error','-ss',str(t0),'-i',f,'-vf','scale=192:108','-r','30','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
    fr=np.frombuffer(raw,np.uint8).reshape(-1,108,192,3).astype(np.float32)
    mse=[float(np.abs(x-carte).mean()) for x in fr]
    # card full: first index from which all mse < 2
    full=None
    for i in range(len(mse)):
        if all(m<3 for m in mse[i:]): full=i;break
    fade=None
    if full is not None:
        j=full
        while j>0 and mse[j-1] < mse[j-2 if j>=2 else 0]+0.01 and mse[j-1]>mse[j]-0.01 and j>full-15: j-=1
        fade=j
    # audio
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
    k=SR//50; m=len(a)//k
    db=20*np.log10(np.sqrt((a[:m*k].reshape(m,k)**2).mean(1)+1e-12))
    v=np.percentile(db,95); act=db>max(-55,v-32)
    idx=np.where(act)[0]
    last=(idx[-1]+1)*0.02 if len(idx) else 0
    # gaps
    gaps=[]
    prev=None
    for i in idx:
        if prev is not None and (i-prev)*0.02>3.0: gaps.append((round(prev*0.02,2),round(i*0.02,2),round((i-prev)*0.02,1)))
        prev=i
    first=idx[0]*0.02 if len(idx) else 0
    cf=t0+full/30 if full is not None else None
    cfa=t0+fade/30 if fade is not None else None
    res[n]=dict(duree=round(d,2),premiere_voix=round(first,2),derniere_voix=round(last,2),fondu=cfa and round(cfa,2),carte=cf and round(cf,2),tenue=cf and round(d-cf,2),marge=cfa and round(cfa-last,2),silences=gaps, mse_avant=[round(x,1) for x in mse[max(0,(fade or 0)-45):(fade or 0)+3]][::5])
    print(n,json.dumps(res[n],ensure_ascii=False))
json.dump(res,open(sys.argv[1],'w'),indent=1)
