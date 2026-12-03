"""Pour chaque vidéo : début du fondu vers la carte de fin, début de la carte pleine (écart moyen < 3 en gris 192×108),
dernière parole (enveloppe 20 ms, seuil = 95e centile − 38 dB, comme controles.py) et marge parole → fondu."""
import sys, glob, os, subprocess, numpy as np, cv2
R='/home/user/Metabase-Formation'
carte=cv2.cvtColor(cv2.resize(cv2.imread(R+'/outils/montage/carte_fin/carte_fin.png'),(192,108),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32)
for f in sorted(glob.glob(sys.argv[1]+'/*.mp4')):
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    t0=d-8
    raw=subprocess.run(['ffmpeg','-v','error','-ss',f'{t0:.3f}','-i',f,'-vf','scale=192:108:flags=area','-r','30','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    fr=np.frombuffer(raw,np.uint8).reshape(-1,108,192).astype(np.float32)
    e=np.array([np.abs(x-carte).mean() for x in fr])
    full=len(e)
    while full>0 and e[full-1]<3: full-=1
    # fondu : on remonte tant que l'écart décroît d'une image à l'autre de plus de 0,3
    fade=full
    while fade>1 and e[fade-1]-e[fade]>0.3 and e[fade-2]>e[fade-1]: fade-=1
    SR=16000
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',f'{d-30:.3f}','-i',f,'-vn','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
    k=SR//50; m=len(a)//k; db=20*np.log10(np.sqrt((a[:m*k].reshape(m,k)**2).mean(1)+1e-12))
    thr=np.percentile(db,95)-38; idx=np.where(db>thr)[0]; lp=d-30+(idx[-1]+1)*0.02
    tf=t0+fade/30; tc=t0+full/30
    print(f"{os.path.basename(f)[:2]} durée {d:7.2f} parole_fin {lp:7.2f} fondu {tf:7.2f} carte {tc:7.2f} | marge parole→fondu {tf-lp:+5.2f} | fin−parole {d-lp:4.2f} | carte pleine {d-tc:4.2f}")
