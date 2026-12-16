"""Outils communs du test v2 (instance Metabase OSS sur le port 3001)."""
import json, os, unicodedata, urllib.request, urllib.error
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCR = "/tmp/claude-0/s/773165298516/scratchpad"
B = os.environ.get("MB2_URL", "http://localhost:3001")
ORG = json.load(open(os.path.join(ICI, "config/organisation.json")))
TOK = open(os.path.join(SCR, "admin_token_v2")).read().strip() if os.path.exists(os.path.join(SCR, "admin_token_v2")) else None

def req(m, p, body=None, tok="admin", params=None, timeout=120):
    if tok == "admin":
        import v2; tok = v2.TOK
    url = B + p + (("?" + params) if params else "")
    r = urllib.request.Request(url, method=m, data=json.dumps(body).encode() if body is not None else None,
                               headers={"Content-Type": "application/json", **({"X-Metabase-Session": tok} if tok else {})})
    try:
        with urllib.request.urlopen(r, timeout=timeout) as f:
            raw = f.read(); return f.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        raw = e.read().decode(errors="replace")
        try: return e.code, json.loads(raw)
        except Exception: return e.code, raw[:400]

def norm(t): return unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().upper().replace(" ", "_").replace("'", "")

def nom_groupe(prefixe, d, s=None):
    if s is None: return f"{prefixe}_{d.upper()}"
    return f"{prefixe}_{norm(ORG['directions'][d]['services'][s]['libelle'])}"

def sauver(nom, obj): json.dump(obj, open(os.path.join(ICI, "resultats", nom), "w"), ensure_ascii=False, indent=1)
def charger(nom): return json.load(open(os.path.join(ICI, "resultats", nom)))
