"""Gouvernance A (idée initiale) : Direction > Délégation > Service.
Chaque groupe : Curate sur sa collection ; le niveau supérieur voit (View) les niveaux inférieurs.
All Users : View sur la racine (plus de dépôt « à la racine »). Données : défaut (tout le monde, SQL compris)."""
import sys, json; sys.path.insert(0, __file__.rsplit("/",1)[0])
from commun import *
g = groups()
def mk(name, parent=None, desc=None):
    s, r = req("POST", "/api/collection", {"name": name, "parent_id": parent, "description": desc}); return r["id"]
ids = {}
for d, label in DIRS.items():
    ids[d] = mk(label, None, f"Collection de la {label}")
    for dl, dd in DELEGS.items():
        if dd != d: continue
        ids[dl] = mk(f"Délégation {dl}", ids[d])
        for sv, sd in SERVICES.items():
            if sd != dl: continue
            ids[sv] = mk(f"Service {sv}", ids[dl])
s, graph = req("GET", "/api/collection/graph")
G = {str(k): {} for k in g.values()}
G[str(g["All Users"])]["root"] = "read"
for c in ids.values(): G[str(g["All Users"])][str(c)] = "none"
for d in DIRS:
    G[str(g[f"Dir {d}"])][str(ids[d])] = "write"
    for dl, dd in DELEGS.items():
        if dd != d: continue
        G[str(g[f"Dir {d}"])][str(ids[dl])] = "read"
        G[str(g[f"Del {dl}"])][str(ids[dl])] = "write"
        for sv, sd in SERVICES.items():
            if sd != dl: continue
            G[str(g[f"Dir {d}"])][str(ids[sv])] = "read"
            G[str(g[f"Del {dl}"])][str(ids[sv])] = "read"
            G[str(g[f"Svc {sv}"])][str(ids[sv])] = "write"
# Les référents data ont Curate sur leur délégation (déjà via Del) : rien de plus dans l'idée initiale
G = {k: v for k, v in G.items() if v}
print(req("PUT", "/api/collection/graph", {"revision": graph["revision"], "groups": G})[0])
json.dump(ids, open(__file__.rsplit("/",2)[0] + "/resultats/collections_A.json", "w"), indent=1)
print(ids)
