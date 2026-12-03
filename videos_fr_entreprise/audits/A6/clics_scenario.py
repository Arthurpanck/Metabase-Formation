import re,sys
f=sys.argv[1]; d=float(sys.argv[2]) if len(sys.argv)>2 else 2.5
ev=[]
for i,l in enumerate(open(f),1):
    if l.strip().startswith('//'): continue
    for m in re.finditer(r'\b(clickAt|hoverAt|dragAt|typeAt|clic)\(\s*([\d.]+)\s*,\s*([^,]{0,50})',l):
        dur=re.search(r'dur:\s*([\d.]+)',l)
        ev.append((float(m.group(2))+d,m.group(1),dur.group(1) if dur else '-',m.group(3).strip()[:40]))
ev.sort(); prev=None
for t,k,du,c in ev:
    gap='' if prev is None or k!='clickAt' else f'{t-prev:5.2f}'
    flag=' <0.8' if gap and float(gap)<0.8 else ''
    print(f'{t:7.2f} {k:8s} dur {du:4s} {gap}{flag}  {c}')
    if k=='clickAt': prev=t
