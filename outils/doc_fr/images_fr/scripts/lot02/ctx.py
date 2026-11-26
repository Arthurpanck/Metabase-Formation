import sys,re,html
# usage: ctx.py page nom
p,nom=sys.argv[1],sys.argv[2]
t=open('/home/user/metabase-formation/doc_fr/'+p,encoding='utf8').read()
t=t[t.find('<article'):]
for m in re.finditer(re.escape(nom),t):
    s=t[max(0,m.start()-1500):m.end()+700]
    s=re.sub(r'<img[^>]*src="[^"]*/([^"/]+)"[^>]*>',r'[IMG \1]',s)
    s=re.sub(r'<[^>]+>',' ',s); s=html.unescape(re.sub(r'\s+',' ',s))
    print('...',s[-1100:] if len(s)>1100 else s,'\n')
