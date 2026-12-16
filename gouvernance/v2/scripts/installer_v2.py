"""Installe, sur une instance Metabase OSS vierge (port 3001), le « Référentiel de gouvernance v2 » proposé :
groupes de rôles + groupes BDD par direction et par service, correspondances LDAP, arborescence Direction / Service /
Atelier / Référentiel (chacun Modèles, Questions, Métriques), Donnée de référence transversale, matrice des droits
et droits sur les données. Idempotent : relançable. Usage : python3 installer_v2.py"""
import json, os, re, sys, time, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v2 import req, ICI, ORG, SCR, nom_groupe, sauver

ADMIN = {"email": "admin@altair.local", "password": "Admin2026!v2", "first_name": "Admin", "last_name": "Metabase"}

def setup():
    s, p = req("GET", "/api/session/properties", tok=None)
    if p.get("setup-token") and not p.get("has-user-setup"):
        s, r = req("POST", "/api/setup", {"token": p["setup-token"], "user": ADMIN, "prefs": {"site_name": "Altaïr v2", "site_locale": "fr"}}, tok=None)
        print("setup", s)
    s, r = req("POST", "/api/session", {"username": ADMIN["email"], "password": ADMIN["password"]}, tok=None)
    open(os.path.join(SCR, "admin_token_v2"), "w").write(r["id"])
    import v2; v2.TOK = r["id"]

def bases():
    s, dbs = req("GET", "/api/database")
    for d in dbs["data"]:  # la base d'exemple est ouverte à tous en SQL : on la retire
        if d.get("is_sample"): req("DELETE", f"/api/database/{d['id']}")
    s, dbs = req("GET", "/api/database")
    have = {d["name"]: d["id"] for d in dbs["data"]}
    want = {"Entrepôt Altaïr": ("mb_v2", "mbv2pass"), "Entrepôt Paie (restreint)": ("mb_v2_paie", "mbv2paie")}
    for n, (u, pw) in want.items():
        if n not in have:
            s, r = req("POST", "/api/database", {"engine": "postgres", "name": n, "details": {"host": "localhost", "port": 5432,
                       "dbname": "entrepot", "user": u, "password": pw, "ssl": False}, "is_full_sync": True})
            have[n] = r["id"]; print("base", n, s)
    for n, i in have.items():
        for _ in range(60):
            s, m = req("GET", f"/api/database/{i}/metadata")
            if s == 200 and len(m.get("tables", [])) > 3 or (n.startswith("Entrepôt Paie") and m.get("tables")): break
            time.sleep(3)
    return have

def ldap(G):
    m = {}
    dn = lambda cn: f"cn={cn},ou=groups,dc=altair,dc=local"
    for d, D in ORG["directions"].items():
        m[dn(f"directeurs-{d}")] = [G[nom_groupe("DIRECTEURS", d)]]
        m[dn(f"ref-data-dir-{d}")] = [G[nom_groupe("REF_DATA_DIR", d)], G[nom_groupe("BDD_DIR", d)]]
        for s in D["services"]:
            m[dn(f"svc-{d}-{s}")] = [G[nom_groupe("SVC", d, s)], G[nom_groupe("BDD_SVC", d, s)]]
            m[dn(f"ref-data-svc-{d}-{s}")] = [G[nom_groupe("REF_DATA_SVC", d, s)]]
    m[dn("equipe-data")] = [G["EQUIPE_DATA"]]
    # les groupes « rattachement-dir-* » (rattachement administratif) ne sont volontairement associés à rien
    for k, v in {"ldap-host": "localhost", "ldap-port": 389, "ldap-bind-dn": "cn=admin,dc=altair,dc=local", "ldap-password": "ldapadmin",
                 "ldap-user-base": "ou=people,dc=altair,dc=local", "ldap-group-base": "ou=groups,dc=altair,dc=local",
                 "ldap-group-sync": True, "ldap-group-mappings": m}.items():
        req("PUT", f"/api/setting/{k}", {"value": v})
    print("ldap enabled", req("PUT", "/api/setting/ldap-enabled", {"value": True})[0], len(m), "correspondances")

def groupes():
    s, g = req("GET", "/api/permissions/group"); G = {x["name"]: x["id"] for x in g}
    noms = ["EQUIPE_DATA"]
    for d, D in ORG["directions"].items():
        noms += [nom_groupe(p, d) for p in ("DIRECTEURS", "REF_DATA_DIR", "BDD_DIR")]
        for s_ in D["services"]: noms += [nom_groupe(p, d, s_) for p in ("SVC", "REF_DATA_SVC", "BDD_SVC")]
    for n in noms:
        if n not in G: G[n] = req("POST", "/api/permissions/group", {"name": n})[1]["id"]
    return G

def collections():
    s, cs = req("GET", "/api/collection", params="archived=false")
    idx = {(c.get("location"), c["name"]): c["id"] for c in cs if isinstance(c.get("id"), int)}
    def mk(nom, parent=None, desc=None):
        loc = "/" if parent is None else (C_LOC[parent] + f"{parent}/")
        if (loc, nom) in idx: cid = idx[(loc, nom)]
        else:
            cid = req("POST", "/api/collection", {"name": nom, "parent_id": parent, "description": desc})[1]["id"]; idx[(loc, nom)] = cid
        C_LOC[cid] = loc; return cid
    C_LOC = {}
    C = {}
    def trois(parent, cle):
        for t in ("Modèles", "Questions", "Métriques"): C[f"{cle}/{t}"] = mk(t, parent)
    C["transverse"] = mk("Donnée de référence transversale", None, "Modèles de données réutilisables publiés par l'équipe data.")
    trois(C["transverse"], "transverse")
    for d, D in ORG["directions"].items():
        C[d] = mk(D["libelle"], None, f"Rapports stratégiques de la {D['libelle']}.")
        trois(C[d], d)
        for s_, S in D["services"].items():
            k = f"{d}-{s_}"
            C[k] = mk(f"Service {S['libelle']}", C[d])
            C[f"{k}/atelier"] = mk("Atelier du service", C[k]); trois(C[f"{k}/atelier"], f"{k}/atelier")
            C[f"{k}/referentiel"] = mk("Référentiel du service", C[k]); trois(C[f"{k}/referentiel"], f"{k}/referentiel")
    return C

def droits_collections(G, C):
    """Matrice du référentiel v2 : Direction / Service / Atelier / Référentiel ; All Users : aucun."""
    w = {}
    def put(grp, cle, droit, sous=True):
        cids = [C[cle]] + ([C[k] for k in C if k.startswith(cle + "/") and k.count("/") == cle.count("/") + 1] if sous else [])
        for c in cids:
            cur = w.setdefault(grp, {}).get(c)
            if cur != "write": w[grp][c] = droit
    for d, D in ORG["directions"].items():
        put(G[nom_groupe("DIRECTEURS", d)], d, "read"); put(G[nom_groupe("REF_DATA_DIR", d)], d, "write")
        for s_ in D["services"]:
            k = f"{d}-{s_}"
            SVC, REF, RDD = G[nom_groupe("SVC", d, s_)], G[nom_groupe("REF_DATA_SVC", d, s_)], G[nom_groupe("REF_DATA_DIR", d)]
            for g_ in (SVC, REF, RDD): put(g_, k, "read", sous=False)
            for g_ in (SVC, REF, RDD): put(g_, f"{k}/atelier", "write")
            put(SVC, f"{k}/referentiel", "read"); put(REF, f"{k}/referentiel", "write"); put(RDD, f"{k}/referentiel", "write")
    # Donnée de référence transversale : la matrice ne dit rien. Hypothèse : équipe data en écriture, lecture pour tous les rôles.
    put(G["EQUIPE_DATA"], "transverse", "write")
    for n, gid in G.items():
        if re.match(r"(SVC|REF_DATA|DIRECTEURS)_", n): put(gid, "transverse", "read")
    s, graph = req("GET", "/api/collection/graph")
    allu = [x for x in req("GET", "/api/permissions/group")[1] if x["name"] == "All Users"][0]["id"]
    new = {str(allu): {"root": "none", **{str(c): "none" for c in C.values()}}}
    for x in req("GET", "/api/permissions/group")[1]:  # tous les groupes, y compris ceux encore absents du graphe
        if x["id"] == allu or x["name"] == "Administrators": continue
        base = {"root": "none", **{str(c): "none" for c in C.values()}}
        base.update({str(c): v for c, v in w.get(x["id"], {}).items()})
        new[str(x["id"])] = base
    s, r = req("PUT", "/api/collection/graph", {"revision": graph["revision"], "groups": new})
    print("droits collections", s, r if s != 200 else "")

def droits_donnees(G, B):
    """Étape 2 du référentiel. Constat : « Non » pour All Users ne suffit pas, chaque groupe garde les droits reçus à sa
    création (SQL natif sur toutes les bases). On fixe donc explicitement chaque groupe, base par base, schéma par schéma."""
    db, dbp = B["Entrepôt Altaïr"], B["Entrepôt Paie (restreint)"]
    s, graph = req("GET", "/api/permissions/graph")
    gn = {x["id"]: x["name"] for x in req("GET", "/api/permissions/group")[1]}
    if not os.path.exists(os.path.join(ICI, "resultats", "constat_droits_donnees_avant.json")):
        sauver("constat_droits_donnees_avant.json", {gn.get(int(k), k): v for k, v in graph["groups"].items()})
    schemas = {d: req("GET", f"/api/database/{d}/schemas")[1] for d in (db, dbp)}
    groups = {}
    def g(gid, d, cq):
        if isinstance(cq, dict): cq = {sc: cq.get(sc, "no") for sc in schemas[d]}
        groups.setdefault(str(gid), {})[str(d)] = {"view-data": "unrestricted", "create-queries": cq, "download": {"schemas": "full"}}
    for gid, n in gn.items():
        if n != "Administrators": g(gid, db, "no"); g(gid, dbp, "no")
    for d, D in ORG["directions"].items():
        g(G[nom_groupe("BDD_DIR", d)], db, {D["synthese"]: "query-builder"})
        for s_, S in D["services"].items():
            if S.get("connexion") == "paie": g(G[nom_groupe("BDD_SVC", d, s_)], dbp, {"paie": "query-builder"})
            else: g(G[nom_groupe("BDD_SVC", d, s_)], db, {S["schema"]: "query-builder"})
    g(G["EQUIPE_DATA"], db, "query-builder-and-native")
    s, r = req("PUT", "/api/permissions/graph", {"revision": graph["revision"], "groups": groups})
    print("droits données", s, r if s != 200 else "")

def exemples(C):
    """La collection « Examples » créée à l'installation est en écriture pour All Users : droits retirés, puis corbeille."""
    s, cs = req("GET", "/api/collection", params="archived=false")
    autres = [c["id"] for c in cs if isinstance(c.get("id"), int) and c["id"] not in C.values() and not c.get("personal_owner_id")]
    s, graph = req("GET", "/api/collection/graph")
    new = {gid: {str(c): "none" for c in autres} for gid in graph["groups"]}
    req("PUT", "/api/collection/graph", {"revision": graph["revision"], "groups": new})
    for c in autres: req("PUT", f"/api/collection/{c}", {"archived": True})
    print("collections hors référentiel neutralisées :", autres)

if __name__ == "__main__":
    setup(); B = bases(); G = groupes(); ldap(G); C = collections()
    droits_collections(G, C); droits_donnees(G, B); exemples(C)
    sauver("ids_v2.json", {"bases": B, "groupes": G, "collections": C})
    print(len(G), "groupes ;", len(C), "collections")
