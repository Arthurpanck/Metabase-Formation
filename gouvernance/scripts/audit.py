"""Audit de l'état de Metabase après un tour de simulation (exécuté en admin).
Usage : python3 audit.py <tour> -> resultats/audit_<tour>.json et .md"""
import sys, json, re, collections
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from commun import *

tour = sys.argv[1]
OUT = __file__.rsplit("/", 2)[0] + f"/resultats/audit_{tour}"
since_card = int(sys.argv[2]) if len(sys.argv) > 2 else 0
s, users = req("GET", "/api/user?include_deactivated=true")
U = {u["id"]: u["email"].split("@")[0] for u in users["data"]}
s, cols = req("GET", "/api/collection?archived=false")
s, colsa = req("GET", "/api/collection?archived=true")
C = {c["id"]: c for c in cols + (colsa if isinstance(colsa, list) else []) if isinstance(c.get("id"), int)}
def cpath(cid):
    if cid is None: return "Racine"
    c = C.get(cid)
    if not c: return f"#{cid}"
    loc = [int(x) for x in (c.get("location") or "/").strip("/").split("/") if x]
    return " / ".join([C[x]["name"] for x in loc if x in C] + [c["name"]])

s, cards = req("GET", "/api/card?f=all")
s, archived = req("GET", "/api/search?archived=true")
arch_ids = {(i["model"], i["id"]) for i in archived.get("data", [])}
known = {c["id"] for c in cards}
for i in archived.get("data", []):
    if i["model"] in ("card", "dataset", "metric") and i["id"] not in known:
        s2, cc = req("GET", f"/api/card/{i['id']}")
        if s2 == 200 and isinstance(cc, dict): cards.append(cc)
s, dashes = req("GET", "/api/search?models=dashboard")
dash_list = []
for d in dashes.get("data", []):
    s, dd = req("GET", f"/api/dashboard/{d['id']}")
    if s == 200: dash_list.append(dd)
s, darch = req("GET", "/api/search?models=dashboard&archived=true")
for d in darch.get("data", []):
    s, dd = req("GET", f"/api/dashboard/{d['id']}")
    if s == 200: dash_list.append(dd)

items, edited_by_other = [], []
for kind, lst in [("card", cards), ("dashboard", dash_list)]:
    for x in lst:
        if x["id"] <= since_card and kind == "card":
            continue
        s, rev = req("GET", f"/api/revision?entity={kind}&id={x['id']}")
        editors = []
        for r in (rev or []):
            who = U.get((r.get("user") or {}).get("id"), "?")
            editors.append({"qui": who, "quoi": r.get("description") or "", "quand": r.get("timestamp", "")[11:19]})
        creator = U.get(x.get("creator_id"), "?")
        others = [e for e in editors if e["qui"] not in (creator, "admin")]
        it = {"type": x.get("type", "dashboard") if kind == "card" else "dashboard", "id": x["id"], "nom": x["name"],
              "collection": cpath(x.get("collection_id")), "auteur": creator, "archivé": x.get("archived", False),
              "requête": json.dumps(x.get("dataset_query", {}).get("native", {}).get("query", "") if kind == "card" else "")[:200],
              "modifs_par_autres": others}
        items.append(it)
        if others:
            edited_by_other.append(it)

# doublons : noms normalisés proches ou même requête SQL
def norm(n):
    n = n.lower()
    n = re.sub(r"\b(v\d+|copie|copy|final|test|de|du|la|le|\(.*?\))\b", " ", n)
    return " ".join(sorted(set(re.findall(r"[a-zà-ü0-9]+", n))))
by_q = collections.defaultdict(list)
for it in items:
    if it["requête"] not in ('""', ""):
        by_q[re.sub(r"\s+", " ", it["requête"].lower())].append(it["id"])
dup_sql = [v for v in by_q.values() if len(v) > 1]
by_n = collections.defaultdict(list)
for it in items:
    by_n[norm(it["nom"])].append(f"{it['id']}:{it['nom']}")
dup_name = [v for v in by_n.values() if len(v) > 1]
mal_nommes = [f"{it['id']}:{it['nom']}" for it in items if re.search(r"\b(test|tmp|copie|copy|v\d|a supprimer|à supprimer|essai)\b", it["nom"].lower())]
par_coll = collections.Counter(it["collection"] for it in items if not it["archivé"])
par_type = collections.Counter(it["type"] for it in items)
res = {"tour": tour, "nb_elements": len(items), "par_type": par_type, "par_collection": par_coll,
       "archivés": [f"{it['id']}:{it['nom']} ({it['auteur']})" for it in items if it["archivé"]],
       "modifiés_par_un_autre_que_l_auteur": [{k: it[k] for k in ["type", "id", "nom", "auteur", "collection", "modifs_par_autres"]} for it in edited_by_other],
       "doublons_même_sql": dup_sql, "doublons_nom_proche": dup_name, "noms_non_conformes": mal_nommes,
       "elements": items}
json.dump(res, open(OUT + ".json", "w"), ensure_ascii=False, indent=1, default=list)
md = [f"# Audit tour {tour}", f"- éléments : {len(items)} ({dict(par_type)})",
      f"- archivés : {len(res['archivés'])}", f"- modifiés par un autre que l'auteur : {len(edited_by_other)}",
      f"- groupes de doublons (même SQL) : {len(dup_sql)} ; (nom proche) : {len(dup_name)}",
      f"- noms non conformes (test, copie, v2…) : {len(mal_nommes)}", "", "## Par collection"]
md += [f"- {k} : {v}" for k, v in par_coll.most_common()]
md += ["", "## Modifiés par un autre que l'auteur"]
for it in edited_by_other:
    md.append(f"- {it['type']} {it['id']} « {it['nom']} » (auteur {it['auteur']}, {it['collection']}) : " +
              "; ".join(f"{e['qui']} {e['quoi']}" for e in it["modifs_par_autres"]))
md += ["", "## Archivés"] + [f"- {a}" for a in res["archivés"]]
md += ["", "## Doublons (même SQL)"] + [f"- {d}" for d in dup_sql]
md += ["", "## Noms non conformes"] + [f"- {d}" for d in mal_nommes]
open(OUT + ".md", "w").write("\n".join(md))
print("\n".join(md[:8]))
