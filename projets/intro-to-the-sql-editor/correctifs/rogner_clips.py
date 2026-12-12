#!/usr/bin/env python3
# Usage : python3 rogner_clips.py dossier_clips/   (NN.mp3 ElevenLabs -> NN.wav rogné ; ignore les claquements de fin de fichier, RETEX §94)
# Rogne chaque clip à sa parole (fenêtres 10 ms > -45 dB, bruits isolés < 40 ms ignorés), 0,05 s de marge ; écrit NN.wav
import sys, glob, subprocess, numpy as np, wave, os
SR=48000
for p in sorted(glob.glob(sys.argv[1]+'/*.mp3')):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(raw,np.float32).reshape(-1,2); m=x.mean(1); n=SR//100; k=len(m)//n
    db=20*np.log10(np.sqrt((m[:k*n].reshape(k,n)**2).mean(1))+1e-9); on=db>-45
    # runs
    runs=[]; i=0
    while i<k:
        if on[i]:
            j=i
            while j<k and on[j]: j+=1
            runs.append((i,j)); i=j
        else: i+=1
    runs=[r for r in runs if r[1]-r[0]>=4]
    a=max(0,runs[0][0]*n-int(0.05*SR)); b=min(len(m),runs[-1][1]*n+int(0.08*SR))
    y=x[a:b].copy(); r=int(0.01*SR); y[:r]*=np.linspace(0,1,r)[:,None]; y[-r:]*=np.linspace(1,0,r)[:,None]
    out=p[:-4]+'.wav'
    with wave.open(out,'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
    print(os.path.basename(p), f"parole {a/SR:.2f}-{b/SR:.2f} ({(b-a)/SR:.2f} s) ; fichier {len(m)/SR:.2f} s")
