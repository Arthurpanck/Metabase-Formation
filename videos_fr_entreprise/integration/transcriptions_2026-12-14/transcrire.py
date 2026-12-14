import sys, os, json, subprocess, tempfile, time
from faster_whisper import WhisperModel
DOS='/home/user/Metabase-Formation/videos_fr_entreprise'
sortie=sys.argv[1]; part, nparts, threads = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
d=json.load(open(f'{DOS}/playlists.json'))
vids=sorted(d['videos'], key=lambda v: -v['duree_s'])[part::nparts]
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=threads)
for v in vids:
    nom=f"{v['fichier'].split('/')[0]}_{v['rang']:02d}.txt"; out=os.path.join(sortie,nom)
    if os.path.exists(out): continue
    t0=time.time()
    if True:
        import numpy as np
        raw=subprocess.run(['ffmpeg','-v','error','-i',os.path.join(DOS,v['fichier']),'-ac','1','-ar','16000','-f','s16le','-'],check=True,capture_output=True).stdout
        a=np.frombuffer(raw,np.int16).astype(np.float32)/32768
        segs,_=m.transcribe(a,language='fr',beam_size=1,condition_on_previous_text=False)
        lignes=[f"{i:3d} {s.start:7.2f} {s.end:7.2f} {s.text.strip()}" for i,s in enumerate(segs)]
    open(out+'.tmp','w').write('\n'.join(lignes)+'\n'); os.rename(out+'.tmp',out)
    print(nom, round(v['duree_s']), 's audio en', round(time.time()-t0), 's', flush=True)
print('fin partie', part, flush=True)
