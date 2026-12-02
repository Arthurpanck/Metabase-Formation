import json, subprocess, numpy as np
SR=48000
def lire(f):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).copy()
def rms_actif(x):
    w=x[:len(x)//480*480].reshape(-1,480); r=np.sqrt((w**2).mean(1)); r=r[r>10**(-40/20)]; return np.sqrt((r**2).mean())
l2=lire('travail/a3/if/l2_voix.wav')
D=146.5; out=np.zeros(int(D*SR),np.float32)
out[:int(103.0*SR)]=l2[:int(103.0*SR)]
ref=rms_actif(l2[:int(103*SR)])
d=json.load(open('projets/fonction-if-et-case-raccourci/script_fr.json'))
nouv=[r for r in d['repliques'] if r.get('_audit_a3')=='nouvelle']
for i,r in enumerate(nouv):
    c=lire(f'travail/a3/if/clips/{i+1:02d}.mp3'); g=ref/rms_actif(c)
    s=int(r['t']*SR); out[s:s+len(c)]+=c*g; print(r['t'], round(len(c)/SR,2), 'fin', round(r['t']+len(c)/SR,2), 'gain dB', round(20*np.log10(g),1))
seg=l2[int(103.45*SR):int(111.9*SR)]; s=int(135.9*SR); out[s:s+len(seg)]+=seg
print('rep17', 135.9, 135.9+len(seg)/SR)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','travail/a3/if/voix.wav'],input=out.tobytes(),check=True)
