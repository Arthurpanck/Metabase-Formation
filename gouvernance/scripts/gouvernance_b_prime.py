"""Correctifs B' issus du tour B :
1. un sas « Propositions » par délégation (Curate : délégation + encadrement + référents) : on y dépose une COPIE à certifier
   ou une demande d'archivage, puisque annoter l'élément d'un autre exige Curate sur sa collection ;
2. archives par direction (un référent ne voit plus les archives des autres directions) ;
3. retrait de la carte restreinte insérée pour le test T20 dans le tableau officiel."""
import sys, json; sys.path.insert(0, __file__.rsplit("/",1)[0])
from commun import *
OUT = __file__.rsplit("/",2)[0] + "/resultats/"
C = json.load(open(OUT + "collections_B.json")); ids = json.load(open(OUT + "ids_tests_B.json"))
g = groups(); enc = g["Encadrement COM"]
def mk(name, parent, desc):
    s_, cols_ = req("GET", "/api/collection?archived=false")
    for c_ in cols_:
        if c_.get("name") == name and c_.get("location", "").rstrip("/").endswith(str(parent)): return c_["id"]
    return req("POST", "/api/collection", {"name": name, "parent_id": parent, "description": desc})[1]["id"]
G = {str(v): {} for k, v in g.items() if k != "Administrators"}
for dl, d in DELEGS.items():
    pid = mk("Propositions – à certifier / à archiver", C[dl],
             "Sas : déposez ici une copie de ce que vous voulez rendre officiel, ou une question « DEMANDE D'ARCHIVAGE : <id> ». "
             "Le référent traite chaque semaine.")
    C[dl + "-propositions"] = pid
    for gid in G: G[gid][str(pid)] = "none"
    G[str(g[f"Del {dl}"])][str(pid)] = "write"
    if d == "COM": G[str(enc)][str(pid)] = "write"
    if f"Référents data {dl}" in g: G[str(g[f"Référents data {dl}"])][str(pid)] = "write"
refs = {"COM": ["Référents data COM-NORD", "Référents data COM-SUD"], "FIN": ["Référents data FIN-CG"], "OPS": []}
for d, label in DIRS.items():
    aid = mk(f"Archives – {d}", C["arch"], f"Archives de la {label}.")
    C["arch-" + d] = aid
    for gid in G: G[gid][str(aid)] = "none"
    for r in refs[d]: G[str(g[r])][str(aid)] = "write"
# les référents ne gardent l'écriture que sur la racine Archives (pour y déposer) ; l'ancienne arborescence A reste aux admins
s, cols = req("GET", "/api/collection?archived=false")
hist = next(c["id"] for c in cols if c.get("name") == "Tour A (ancienne arborescence)")
for c in cols:
    if isinstance(c.get("id"), int) and (c["id"] == hist or f"/{hist}/" in (c.get("location") or "")):
        for gid in G: G[gid][str(c["id"])] = "none"
G = {k: v for k, v in G.items() if v}
s, cg = req("GET", "/api/collection/graph")  # relire la révision APRÈS les créations (sinon 409)
print("droits", req("PUT", "/api/collection/graph", {"revision": cg["revision"], "groups": G})[0])
s, d = req("GET", f"/api/dashboard/{ids['dash_officiel']}")
dcs = [{k: x[k] for k in ["id","card_id","row","col","size_x","size_y","parameter_mappings","visualization_settings","series"] if k in x}
       for x in d["dashcards"] if x["card_id"] != ids["perf_card"]]
print("retrait carte test", req("PUT", f"/api/dashboard/{ids['dash_officiel']}", {"dashcards": dcs})[0])
json.dump(C, open(OUT + "collections_B.json", "w"), indent=1)
