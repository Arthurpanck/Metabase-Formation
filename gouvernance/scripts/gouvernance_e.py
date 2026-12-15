"""Gouvernance E : référentiel homologué découpé par DOMAINE de données, plus un domaine TRANSVERSE (Metabase OSS).

✅ Référentiel homologué                     tous : lecture | admin seul crée la structure
├── ✅ Catalogue des indicateurs homologués  (question épinglée)
├── Transverse (multi-domaines)              Comité data – Transverse : écriture
│   ├── Modèles – Transverse / Métriques – Transverse / Questions – Transverse
├── Commercial                               Comité data – Commercial (+ Transverse) : écriture
│   ├── Modèles – Commercial / Métriques – Commercial / Questions – Commercial
├── Finance, RH, Opérations, Immobilier…     idem (RH : uniquement des agrégats ; candidats RH lisibles par la Paie et les comités)

- Domaines décrits dans config/domaines.json ; comités = groupes LDAP comite-data-<domaine> (provisionner_depuis_ldap.py).
- Le Comité Transverse écrit partout : il homologue les indicateurs multi-domaines et assure les quatre yeux des domaines
  qui n'ont qu'un responsable.
- Chaque comité de domaine écrit aussi dans sa collection de la Bibliothèque (antichambre) pour en sortir les candidats.
- Migration : les éléments de l'ancien référentiel (Modèles/Métriques/Questions/Tableaux de bord homologués) sont rangés
  dans leur domaine, déduit de leur origine (Bibliothèque > domaine) et de leurs dépendances ; l'ancien groupe « Comité data »
  perd ses droits ; les anciennes collections sont vidées, fermées puis archivées.
Usage : python3 gouvernance_e.py [--appliquer]   (sans option : simulation)
"""
import sys, json, re
import psycopg2
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from commun import req, groups

BASE = __file__.rsplit("/", 2)[0]
OUT = BASE + "/resultats/"
APPLY = "--appliquer" in sys.argv
C = json.load(open(OUT + "collections_B.json"))
DOM = {k: v for k, v in json.load(open(BASE + "/config/domaines.json")).items() if not k.startswith("_")}
REF = C["ref"]
TYPES = [("modeles", "Modèles", "Modèles de données homologués (sources des métriques)."),
         ("metriques", "Métriques", "Indicateurs homologués, toujours bâtis sur un modèle homologué."),
         ("questions", "Questions", "Questions et tableaux de bord de référence, bâtis sur les métriques homologuées.")]
FICHE = (" Fiche obligatoire : DÉFINITION | CALCUL | SOURCE (modèle #id) | PÉRIMÈTRE | PROPRIÉTAIRE | HOMOLOGUÉ PAR | VERSION.")
plan = []

s, cols = req("GET", "/api/collection?archived=false")
COLS = {c["id"]: c for c in cols if isinstance(c.get("id"), int)}

def parent_of(c):
    loc = (c.get("location") or "/").rstrip("/").split("/")
    return int(loc[-1]) if loc[-1] else None

def mk(name, parent, desc):
    for c in COLS.values():
        if c.get("name") == name and parent_of(c) == parent:
            return c["id"]
    plan.append(f"créer la collection « {name} » sous {parent}")
    if not APPLY:
        return f"<{name}>"
    s, r = req("POST", "/api/collection", {"name": name, "parent_id": parent, "description": desc})
    COLS[r["id"]] = r
    return r["id"]

g = groups()
for k, d in DOM.items():
    if f"Comité data – {d['libelle']}" not in g:
        sys.exit(f"groupe « Comité data – {d['libelle']} » absent : lancer provisionner_depuis_ldap.py --appliquer")
TRANSV = g["Comité data – Transverse"]

# ---- 1. arborescence ----------------------------------------------------------------------------
ids = {}
for k, d in DOM.items():
    ids[f"ref-dom-{k}"] = mk(d["titre"], REF, d["description"] + FICHE)
    for t, nom, desc in TYPES:
        ids[f"ref-{k}-{t}"] = mk(f"{nom} – {d['libelle']}", ids[f"ref-dom-{k}"], desc + FICHE)
    if d.get("bibliotheque"):
        key = "lib-" + d["bibliotheque"]
        ids[key] = C.get(key) or mk(d["bibliotheque"], C["lib"], f"Candidats à l'homologation du domaine {d['libelle']} (« À HOMOLOGUER »).")

# ---- 2. droits ----------------------------------------------------------------------------------
if APPLY:
    s, cg = req("GET", "/api/collection/graph")          # relu APRÈS création (sinon 409)
    G = {str(v): {} for n, v in g.items() if n != "Administrators"}
    def setp(cid, gid, val):
        G[str(gid)][str(cid)] = val
    def none_all(cid):
        for gid in G:
            G[gid][str(cid)] = "none"
    setp(REF, g["All Users"], "read")
    for k, d in DOM.items():
        comite = g[f"Comité data – {d['libelle']}"]
        def lecture(cid, qui):
            if qui == "tous":
                setp(cid, g["All Users"], "read")
            else:                                  # lecture restreinte : groupes listés + comité du domaine + Transverse
                for gn in qui:                     # (pas les autres comités : un modèle s'exécute pour qui lit sa collection,
                    setp(cid, g[gn], "read")       #  quelle que soit sa connexion – constaté au tour E)
                setp(cid, comite, "read"); setp(cid, TRANSV, "read")
        # le domaine homologué se lit d'un bloc : une métrique n'est utilisable que par qui lit son modèle
        none_all(ids[f"ref-dom-{k}"]); lecture(ids[f"ref-dom-{k}"], d.get("lecture", "tous"))
        for t, _, _ in TYPES:
            cid = ids[f"ref-{k}-{t}"]
            none_all(cid); lecture(cid, d.get("lecture", "tous"))
            setp(cid, comite, "write"); setp(cid, TRANSV, "write")
        if d.get("bibliotheque"):
            lid = ids["lib-" + d["bibliotheque"]]
            if d.get("lecture_bibliotheque", "tous") != "tous":   # candidats restreints (RH)
                none_all(lid); lecture(lid, d["lecture_bibliotheque"])
            setp(lid, comite, "write"); setp(lid, TRANSV, "write")
    setp(C["lib"], TRANSV, "read")
    # ancien Comité data : plus aucun droit ; anciennes collections typées fermées
    if "Comité data" in g:
        for cid in [REF, C["lib"], C["lib-Commercial"], C["lib-Finance"], C["lib-Opérations"],
                    C["ref-modeles"], C["ref-metriques"], C["ref-questions"], C["ref-dashboards"]]:
            setp(cid, g["Comité data"], "none")
    for old in ["ref-modeles", "ref-metriques", "ref-questions", "ref-dashboards"]:
        none_all(C[old])
    G = {k: v for k, v in G.items() if v}
    print("droits collections", req("PUT", "/api/collection/graph", {"revision": cg["revision"], "groups": G})[0])

# ---- 3. migration des éléments homologués ---------------------------------------------------------
lib2dom = {ids.get("lib-" + d["bibliotheque"]) or C.get("lib-" + d["bibliotheque"]): k for k, d in DOM.items() if d.get("bibliotheque")}
old_ref = {C[x] for x in ["ref-modeles", "ref-metriques", "ref-questions", "ref-dashboards"]}

def origine(kind, iid):
    """Collection d'où l'élément est entré dans le référentiel (diff de la révision de déplacement)."""
    s, revs = req("GET", f"/api/revision?entity={kind}&id={iid}")
    for r in revs or []:
        dif = (r.get("diff") or {})
        b, a = (dif.get("before") or {}).get("collection_id"), (dif.get("after") or {}).get("collection_id")
        if a in old_ref | {REF} and b not in old_ref | {REF}:
            return b
    return None

def deps(dq):
    t = json.dumps(dq)
    return {int(x) for x in re.findall(r'"card__(\d+)"', t)} | {int(x) for x in re.findall(r'"source-card":\s*(\d+)', t)} | \
           {int(x) for x in re.findall(r'\["metric",\s*(?:\{[^}]*\},\s*)?(\d+)\]', t)}

memo = {}
def domaine_card(cid):
    if cid in memo:
        return memo[cid]
    s, c = req("GET", f"/api/card/{cid}")
    d = deps(c.get("dataset_query", {}))
    if not d:                                   # modèle racine : domaine = Bibliothèque d'origine
        memo[cid] = lib2dom.get(origine("card", cid) or c.get("collection_id"), "transverse")
    else:
        doms = {domaine_card(x) for x in d}
        memo[cid] = doms.pop() if len(doms) == 1 else "transverse"
    return memo[cid]

typ_of = {"dataset": "modeles", "metric": "metriques", "card": "questions", "dashboard": "questions"}
for old in sorted(old_ref):
    s, items = req("GET", f"/api/collection/{old}/items")
    for it in items.get("data", []):
        if it["model"] not in typ_of:
            continue
        if it["model"] == "dashboard":
            s, dsh = req("GET", f"/api/dashboard/{it['id']}")
            doms = {domaine_card(dc["card_id"]) for dc in dsh.get("dashcards", []) if dc.get("card_id")}
            dom = doms.pop() if len(doms) == 1 else "transverse"
        else:
            dom = domaine_card(it["id"])
        dest = ids[f"ref-{dom}-{typ_of[it['model']]}"]
        plan.append(f"ranger {it['model']} {it['id']} « {it['name']} » -> {DOM[dom]['libelle']} / {typ_of[it['model']]}")
        if APPLY:
            kind = "dashboard" if it["model"] == "dashboard" else "card"
            print(kind, it["id"], req("PUT", f"/api/{kind}/{it['id']}", {"collection_id": dest})[0])

# le modèle RH (masse salariale) quitte la Bibliothèque Finance, lisible par tous, pour la Bibliothèque RH restreinte
s, c144 = req("GET", "/api/card/144")
if "lib-RH" in ids and c144.get("collection_id") != ids["lib-RH"]:
    plan.append("déplacer le modèle 144 (RH) vers Bibliothèque > RH (restreinte)")
    if APPLY:
        print("modèle 144", req("PUT", "/api/card/144", {"collection_id": ids["lib-RH"]})[0])

# anciennes collections typées : archivées (droits déjà retirés : une collection archivée garde ses droits)
for old in sorted(o for o in old_ref if o in COLS):
    plan.append(f"archiver l'ancienne collection {old} « {COLS.get(old, {}).get('name')} »")
    if APPLY:
        print("archive", old, req("PUT", f"/api/collection/{old}", {"archived": True})[0])

# l'ancien groupe « Comité data » (plus de correspondance LDAP, plus de droits) est supprimé
if "Comité data" in g:
    plan.append("supprimer l'ancien groupe « Comité data »")
    if APPLY:
        print("groupe Comité data", req("DELETE", f"/api/permissions/group/{g['Comité data']}")[0])

# ---- 4. catalogue : colonnes domaine et responsables ------------------------------------------------------
if APPLY:
    cx = psycopg2.connect(host="localhost", dbname="entrepot", user="postgres", password="pgpass")
    cx.autocommit = True
    cx.cursor().execute("alter table vitrine.catalogue_homologation add column if not exists domaine text, "
                        "add column if not exists responsables text")
    req("POST", "/api/database/2/sync_schema")
    C.update(ids)
    json.dump(C, open(OUT + "collections_B.json", "w"), ensure_ascii=False, indent=1)
print(("APPLIQUÉ" if APPLY else "SIMULATION") + f" : {len(plan)} actions")
print("\n".join("- " + p for p in plan))
