#!/usr/bin/env python3
"""Pousse l'organigramme LDAP (Direction > Délégation > Service) dans Metabase OSS.

Metabase OSS ne lit dans le LDAP que l'appartenance aux groupes, à la connexion (pas d'attributs, pas de groupes imbriqués,
pas de création de collections). Ce script, à lancer à chaque changement d'organigramme (cron quotidien), comble l'écart :
  1. lit les groupes LDAP svc-<dir>-<del>-<svc>, referents-data-<del>, encadrement-<dir> ;
  2. crée les groupes Metabase manquants (Svc, Del, Dir, Référents, Encadrement) ;
  3. écrit les correspondances LDAP -> Metabase : un groupe de service -> [Svc, Del, Dir] (contourne l'imbrication) ;
  4. crée l'arborescence de la gouvernance B pour les nouvelles entités (sans toucher à l'existant) ;
  5. désactive dans Metabase les comptes LDAP absents de l'annuaire (OSS ne le fait pas).
Usage : python3 provisionner_depuis_ldap.py [--appliquer]   (sans option : simulation, affiche le plan)
"""
import sys, re
from ldap3 import Server, Connection, SUBTREE
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from commun import req, groups, LB

APPLY = "--appliquer" in sys.argv
conn = Connection(Server("localhost", port=389), f"cn=admin,{LB}", "ldapadmin", auto_bind=True)
conn.search(f"ou=groups,{LB}", "(objectClass=groupOfNames)", SUBTREE, attributes=["cn", "member"])
ldap_groups = {e.cn.value: e for e in conn.entries}
conn.search(f"ou=people,{LB}", "(objectClass=inetOrgPerson)", SUBTREE, attributes=["mail"])
ldap_mails = {str(e.mail.value).lower() for e in conn.entries}

plan = []
svc = {}
for cn in ldap_groups:
    m = re.fullmatch(r"svc-([a-z]+)-([a-z]+)-([a-z]+)", cn)
    if m:
        d, dl, s = (x.upper() for x in m.groups())
        svc[cn] = (d, f"{d}-{dl}", f"{d}-{dl}-{s}")
wanted = set()
for d, dl, s in svc.values():
    wanted |= {f"Dir {d}", f"Del {dl}", f"Svc {s}"}
for cn in ldap_groups:
    if cn.startswith("referents-data-"):
        wanted.add("Référents data " + cn[len("referents-data-"):].upper())
    if cn.startswith("encadrement-"):
        wanted.add("Encadrement " + cn[len("encadrement-"):].upper())
    if cn.startswith("comite-"):
        wanted.add("Comité " + cn[len("comite-"):])
existing = groups()
for name in sorted(wanted - set(existing)):
    plan.append(f"créer le groupe Metabase « {name} »")
    if APPLY:
        s, r = req("POST", "/api/permissions/group", {"name": name}); existing[name] = r["id"]
mappings = {}
for cn, (d, dl, s) in svc.items():
    mappings[f"cn={cn},ou=groups,{LB}"] = [f"Svc {s}", f"Del {dl}", f"Dir {d}"]
for cn in ldap_groups:
    if cn.startswith("referents-data-"):
        mappings[f"cn={cn},ou=groups,{LB}"] = ["Référents data " + cn[15:].upper()]
    if cn.startswith("encadrement-"):
        mappings[f"cn={cn},ou=groups,{LB}"] = ["Encadrement " + cn[12:].upper()]
    if cn.startswith("comite-"):
        mappings[f"cn={cn},ou=groups,{LB}"] = ["Comité " + cn[7:]]
    if re.fullmatch(r"dir-[a-z]+", cn):  # membres directs d'une direction (directeurs)
        mappings[f"cn={cn},ou=groups,{LB}"] = [f"Dir {cn[4:].upper()}"]
for k, v in sorted(mappings.items()):
    plan.append(f"correspondance {k.split(',')[0]} -> {v}")
if APPLY:
    req("PUT", "/api/setting/ldap-group-mappings",
        {"value": {k: [existing[n] for n in v if n in existing] for k, v in mappings.items()}})
# collections manquantes (nommage de la gouvernance B)
s, cols = req("GET", "/api/collection?archived=false")
names = {c.get("name") for c in cols}
bynames = {c.get("name"): c for c in cols if isinstance(c.get("id"), int)}
for d, dl, s_ in sorted(set(svc.values())):
    if f"Délégation {dl}" not in names:
        plan.append(f"nouvelle délégation {dl} : lancer gouvernance_b.py pour créer officiel + restreint + droits")
        continue
    n = f"Atelier – {s_}"
    if n not in names:
        plan.append(f"créer la collection « {n} » sous « Délégation {dl} » ; droits : Svc {s_}=Curate, Del {dl}=View, référents {dl}=Curate")
        if APPLY:
            parent = bynames[f"Délégation {dl}"]["id"]
            st, col = req("POST", "/api/collection", {"name": n, "parent_id": parent,
                          "description": "Espace de travail du service : brouillons partagés, purgés tous les 90 jours."})
            gr = groups(); st, cg = req("GET", "/api/collection/graph")
            G = {str(v): {str(col["id"]): "none"} for k, v in gr.items() if k != "Administrators"}
            G[str(gr[f"Svc {s_}"])][str(col["id"])] = "write"
            G[str(gr[f"Del {dl}"])][str(col["id"])] = "read"
            if f"Référents data {dl}" in gr: G[str(gr[f"Référents data {dl}"])][str(col["id"])] = "write"
            req("PUT", "/api/collection/graph", {"revision": cg["revision"], "groups": G})
# comptes à désactiver
s, users = req("GET", "/api/user")
for u in users["data"]:
    if u.get("sso_source") == "ldap" and u["email"].lower() not in ldap_mails:
        plan.append(f"désactiver {u['email']} (absent du LDAP ; ses sessions restent sinon valides jusqu'à expiration)")
        if APPLY:
            req("DELETE", f"/api/user/{u['id']}")
print(("APPLIQUÉ" if APPLY else "SIMULATION") + f" : {len(plan)} actions")
print("\n".join("- " + p for p in plan))
