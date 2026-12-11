import json, urllib.request, urllib.error
B="http://localhost:3000"
TOK=open("/tmp/claude-0/s/773165298516/scratchpad/admin_token").read().strip()
def req(m,p,body=None,tok=TOK):
    r=urllib.request.Request(B+p,method=m,data=json.dumps(body).encode() if body is not None else None,
        headers={"Content-Type":"application/json",**({"X-Metabase-Session":tok} if tok else {})})
    try:
        with urllib.request.urlopen(r,timeout=120) as f:
            raw=f.read(); return f.status,(json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        raw=e.read().decode(errors="replace")
        try: return e.code,json.loads(raw)
        except Exception: return e.code,raw[:400]
SERVICES={"COM-NORD-VENTES":"COM-NORD","COM-NORD-ADV":"COM-NORD","COM-SUD-VENTES":"COM-SUD",
          "FIN-CG-BUDGET":"FIN-CG","FIN-CG-PAIE":"FIN-CG","OPS-LOG-ENTREPOTS":"OPS-LOG"}
DELEGS={"COM-NORD":"COM","COM-SUD":"COM","FIN-CG":"FIN","OPS-LOG":"OPS"}
DIRS={"COM":"Direction commerciale","FIN":"Direction financière","OPS":"Direction des opérations"}
LB="dc=altair,dc=local"
def groups():
    s,g=req("GET","/api/permissions/group"); return {x["name"]:x["id"] for x in g}
def ensure_group(name):
    g=groups()
    if name in g: return g[name]
    s,r=req("POST","/api/permissions/group",{"name":name}); return r["id"]
