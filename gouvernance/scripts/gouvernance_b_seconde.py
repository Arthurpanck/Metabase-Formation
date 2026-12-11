"""Correctif B'' issu du tour C : la racine « Archives » ne doit être lisible que par les admins
(sinon tout référent y voit les archives des autres directions). Son contenu direct part dans « Archives – COM »
(il venait de la Direction commerciale) ; les référents n'ont plus que leurs archives de direction."""
import sys, json; sys.path.insert(0, __file__.rsplit("/",1)[0])
from commun import *
C = json.load(open(__file__.rsplit("/",2)[0] + "/resultats/collections_B.json"))
s, items = req("GET", f"/api/collection/{C['arch']}/items")
for it in items["data"]:
    if it["model"] in ("card", "dataset", "dashboard"):
        kind = "dashboard" if it["model"] == "dashboard" else "card"
        print("déplacé", kind, it["id"], it["name"], req("PUT", f"/api/{kind}/{it['id']}", {"collection_id": C["arch-COM"]})[0])
g = groups(); s, cg = req("GET", "/api/collection/graph")
G = {str(g[r]): {str(C["arch"]): "none"} for r in ["Référents data COM-NORD", "Référents data COM-SUD", "Référents data FIN-CG"]}
print("droits", req("PUT", "/api/collection/graph", {"revision": cg["revision"], "groups": G})[0])
