"""Gouvernance B (proposée) : à appliquer après le tour A.

Principes :
- La collection d'une direction/délégation = l'« officiel » : Curate pour les référents data (+ encadrement), View pour les membres.
- Sous chaque délégation : un « Atelier » par service (Curate pour le service) et un « Restreint – Encadrement ».
- À la racine : « Bibliothèque de données » (modèles certifiés : Curate référents, View tous) et « Archives » (référents/admin).
- Données : SQL natif seulement pour les référents ; tables brutes du commercial seulement pour référents/encadrement ;
  les autres passent par la vitrine et les modèles. RH = connexion Metabase séparée (rôle Postgres mb_rh).
"""
import sys, json
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from commun import *

OUT = __file__.rsplit("/", 2)[0] + "/resultats/"

# --- 1. Groupe d'encadrement issu du LDAP ------------------------------------------
enc = ensure_group("Encadrement COM")
g = groups()
s, maps = req("GET", "/api/setting/ldap-group-mappings")
maps = maps or {}
maps[f"cn=encadrement-com,ou=groups,{LB}"] = [enc]
print("mapping", req("PUT", "/api/setting/ldap-group-mappings", {"value": maps})[0])

# --- 2. Connexions : générale (sans RH) et RH -------------------------------------
s, db2 = req("GET", "/api/database/2")
det = db2["details"]; det.update({"user": "mb_general", "password": "mbgeneral"})
print("db2", req("PUT", "/api/database/2", {"details": det, "name": "Entrepôt Altaïr (hors RH)"})[0])
s, dbs = req("GET", "/api/database")
rh = next((d for d in dbs["data"] if d["name"].startswith("Entrepôt RH")), None)
if not rh:
    s, rh = req("POST", "/api/database", {"engine": "postgres", "name": "Entrepôt RH (restreint)",
             "details": {"host": "localhost", "port": 5432, "dbname": "entrepot", "user": "mb_rh",
                         "password": "mbrh", "ssl": False, "schema-filters-type": "inclusion",
                         "schema-filters-patterns": "rh"}})
RH = rh["id"]
req("POST", "/api/database/2/sync_schema")
req("POST", f"/api/database/{RH}/sync_schema")

# --- 3. Droits sur les données -------------------------------------------------------
s, pg = req("GET", "/api/permissions/graph")
NONE = {"view-data": "unrestricted", "create-queries": "no", "download": {"schemas": "none"}}
ALL_SCHEMAS = ["commercial", "finance", "operations", "rh", "vitrine"]
def qb(schemas):  # query builder sur une liste de schémas de la base 2 ; « no » EXPLICITE sur les autres
    # Piège : l'API fusionne le graphe ; un schéma non cité garde son ancien droit.
    return {"view-data": "unrestricted", "create-queries": {s_: ("query-builder" if s_ in schemas else "no") for s_ in ALL_SCHEMAS},
            "download": {"schemas": "full"}}
NATIVE = {"view-data": "unrestricted", "create-queries": "query-builder-and-native", "download": {"schemas": "full"}}
P = {}
for name, gid in g.items():
    if name == "Administrators":
        continue
    P[str(gid)] = {"2": NONE, str(RH): NONE, "1": NONE}
P[str(g["All Users"])]["2"] = qb(["vitrine"])
for r in ["COM-NORD", "COM-SUD", "FIN-CG"]:
    P[str(g[f"Référents data {r}"])]["2"] = NATIVE
P[str(enc)]["2"] = qb(["vitrine", "commercial"])
P[str(g["Dir FIN"])]["2"] = qb(["vitrine", "finance"])
P[str(g["Dir OPS"])]["2"] = qb(["vitrine", "operations"])
P[str(g["Svc FIN-CG-PAIE"])][str(RH)] = NATIVE
print("data", req("PUT", "/api/permissions/graph", {"revision": pg["revision"], "groups": P})[0])

# --- 4. Collections --------------------------------------------------------------
def mk(name, parent=None, desc=None):
    s, r = req("POST", "/api/collection", {"name": name, "parent_id": parent, "description": desc}); return r["id"]
A = json.load(open(OUT + "collections_A.json"))
arch = mk("Archives", None, "Contenu retiré de l'officiel. Ne pas utiliser. Purge annuelle par les référents.")
hist = mk("Tour A (ancienne arborescence)", arch, "Ancienne arborescence, à trier par les référents.")
for k in ["COM", "FIN", "OPS"]:
    req("PUT", f"/api/collection/{A[k]}", {"parent_id": hist})
C = {"arch": arch}
C["lib"] = mk("Bibliothèque de données", None,
              "Modèles certifiés réutilisables par tous. Seuls les référents data publient ici. "
              "Convention : « [Modèle] Domaine – Objet », description = source, définition, référent, date.")
for dom in ["Commercial", "Finance", "Opérations"]:
    C["lib-" + dom] = mk(dom, C["lib"], f"Modèles certifiés du domaine {dom}.")
for d, label in DIRS.items():
    C[d] = mk(label, None, f"OFFICIEL {label} : contenu validé. Brouillons dans les ateliers ou la collection personnelle.")
    if d == "COM":
        C["COM-codir"] = mk("Restreint – Comité de direction", C[d], "Visible de l'encadrement et des référents COM uniquement.")
    for dl, dd in DELEGS.items():
        if dd != d: continue
        C[dl] = mk(f"Délégation {dl}", C[d], f"OFFICIEL Délégation {dl} : publié par les référents data.")
        C[dl + "-restreint"] = mk("Restreint – Encadrement", C[dl], "Tableaux de bord réservés à l'encadrement et aux référents.")
        for sv, sd in SERVICES.items():
            if sd != dl: continue
            C[sv] = mk(f"Atelier – {sv}", C[dl], "Espace de travail du service : brouillons partagés, purgés tous les 90 jours. "
                                                    "Ce qui doit être officiel est proposé au référent data.")
s, cg = req("GET", "/api/collection/graph")
G = {str(v): {} for v in g.values() if v != g["Administrators"]}
def setp(group, coll, lvl):
    G[str(g[group] if isinstance(group, str) else group)][str(C[coll] if isinstance(coll, str) else coll)] = lvl
for coll in list(C.values()) + [hist]:
    for gid in G: G[gid][str(coll)] = "none"
G[str(g["All Users"])]["root"] = "read"
refs = {"COM": ["Référents data COM-NORD", "Référents data COM-SUD"], "FIN": ["Référents data FIN-CG"], "OPS": []}
allrefs = ["Référents data COM-NORD", "Référents data COM-SUD", "Référents data FIN-CG"]
setp("All Users", "lib", "read")
for dom in ["Commercial", "Finance", "Opérations"]: setp("All Users", "lib-" + dom, "read")
for r in refs["COM"]: setp(r, "lib-Commercial", "write")
setp("Référents data FIN-CG", "lib-Finance", "write")
for r in allrefs:
    setp(r, "arch", "write"); setp(r, hist, "write")
for d in DIRS:
    setp(f"Dir {d}", d, "read")
    for r in refs[d]: setp(r, d, "write")
    if d == "COM":
        setp(enc, "COM", "write"); setp(enc, "COM-codir", "write")
        for r in refs["COM"]: setp(r, "COM-codir", "write")
    for dl, dd in DELEGS.items():
        if dd != d: continue
        setp(f"Del {dl}", dl, "read")
        if d == "COM": setp(enc, dl, "read"); setp(enc, dl + "-restreint", "read")
        ref = f"Référents data {dl}"
        if ref in g:
            setp(ref, dl, "write"); setp(ref, dl + "-restreint", "write")
        for sv, sd in SERVICES.items():
            if sd != dl: continue
            setp(f"Del {dl}", sv, "read")
            setp(f"Svc {sv}", sv, "write")
            if ref in g: setp(ref, sv, "write")
            if d == "COM": setp(enc, sv, "read")
# Piège : une collection déplacée garde ses droits -> on réécrit ceux de toute l'ancienne arborescence A
for old in list(A.values()) + [2]:
    for gid in G: G[gid][str(old)] = "none"
    for r in allrefs: setp(r, old, "write")
s_, alla = req("GET", "/api/collection?archived=false")
for c in alla:  # sous-collections créées par les agents dans l'ancienne arborescence (ex. « Encadrement (restreint) »)
    if isinstance(c.get("id"), int) and f"/{hist}/" in (c.get("location") or ""):
        for gid in G: G[gid][str(c["id"])] = "none"
        for r in allrefs: setp(r, c["id"], "write")
G = {k: v for k, v in G.items() if v}
print("collections", req("PUT", "/api/collection/graph", {"revision": cg["revision"], "groups": G})[0])
json.dump(C, open(OUT + "collections_B.json", "w"), indent=1)
print(json.dumps(C))
