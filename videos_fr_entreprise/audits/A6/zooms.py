import json,sys
c=json.load(open(sys.argv[1])); d=float(sys.argv[2]) if len(sys.argv)>2 else 2.5
z=c.get('montage',{}).get('zooms',[])
out=[]
for e in z:
    if isinstance(e,dict): print(e,file=sys.stderr); continue
    out.append(f"{e[0]+d:.2f}-{e[1]+d:.2f}"); out.append(f"{e[2]+d:.2f}-{e[3]+d:.2f}")
print(','.join(out))
