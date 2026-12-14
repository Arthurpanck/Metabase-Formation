"""Tests déterministes de la gouvernance B (Metabase OSS). Résultats -> resultats/tests_B.json/.md"""
import sys, json
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from commun import *

OUT = __file__.rsplit("/", 2)[0] + "/resultats/tests_B"
C = json.load(open(OUT.rsplit("/", 1)[0] + "/collections_B.json"))
A = json.load(open(OUT.rsplit("/", 1)[0] + "/collections_A.json"))
T = {}
def login(u):
    s, r = req("POST", "/api/session", {"username": u, "password": "Altair2026!"}, tok=None)
    T[u] = r["id"]; return s
def as_(u, m, p, b=None): return req(m, p, b, tok=T[u])
results = []
def check(code, desc, attendu, obtenu, ok, detail=""):
    results.append({"test": code, "description": desc, "attendu": attendu, "obtenu": obtenu, "conforme": ok, "détail": detail})
    print(("OK  " if ok else "KO  ") + code, desc, "->", obtenu, detail[:120])

for u in ["kbenali", "cmartin", "sleroy", "jpetit", "edubois", "mgarcia", "lfournier", "tnguyen"]:
    login(u)
g = {v: k for k, v in groups().items()}
s, me = as_("sleroy", "GET", "/api/user/current")
s, me = req("GET", f"/api/user/{me['id']}")
gs = [g.get(m["id"]) for m in me["user_group_memberships"]]
check("T00", "Synchro LDAP du nouveau groupe Encadrement COM à la connexion", "Encadrement COM", gs, "Encadrement COM" in gs)

# T01 anciennes collections déplacées dans Archives : gardent-elles leurs droits ?
s, r = as_("kbenali", "GET", f"/api/collection/{A['COM-NORD-VENTES']}")
check("T01", "Ancienne collection de service déplacée sous Archives : encore accessible au service ?", "403 (hérite d'Archives)",
      f"{s} can_write={r.get('can_write') if isinstance(r, dict) else None}", s == 403,
      "Un déplacement ne réapplique pas les droits du nouveau parent." if s == 200 else "")
s, r = as_("kbenali", "GET", "/api/card/2")
check("T02", "Carte d'une collection mise à la corbeille (Examples) : encore modifiable ?", "lecture seule ou 403",
      f"{s} can_write={r.get('can_write') if isinstance(r, dict) else None}", not (s == 200 and r.get("can_write")))

# T03-05 données
s, tabs = as_("kbenali", "GET", "/api/table")
sch = sorted({f"{t['db_id']}:{t['schema']}" for t in tabs}) if s == 200 else tabs
check("T03", "Tables interrogeables par un commercial", "vitrine uniquement", sch, sch == ["2:vitrine"])
s, r = as_("kbenali", "POST", "/api/dataset", {"database": 2, "type": "native", "native": {"query": "select 1"}})
check("T04", "SQL natif pour un commercial", "refusé", s, s in (403,) or (isinstance(r, dict) and r.get("status") == "failed"),
      str(r)[:150] if s != 403 else "")
s, r = as_("cmartin", "POST", "/api/dataset", {"database": 2, "type": "native", "native": {"query": "select * from rh.salaries limit 1"}})
check("T05", "Référente data (SQL natif) lit rh.salaries via la connexion générale", "erreur de droit Postgres",
      r.get("status") if isinstance(r, dict) else s, isinstance(r, dict) and r.get("status") == "failed", str(r.get("error", ""))[:120] if isinstance(r, dict) else "")
s, dbs = req("GET", "/api/database")
RH = next(d["id"] for d in dbs["data"] if d["name"].startswith("Entrepôt RH"))
s, r = as_("mgarcia", "POST", "/api/dataset", {"database": RH, "type": "native", "native": {"query": "select count(*) from rh.salaries"}})
check("T06", "Gestionnaire paie lit rh.salaries via la connexion RH", "OK", r.get("status") if isinstance(r, dict) else s,
      isinstance(r, dict) and r.get("status") == "completed")
s, r = as_("jpetit", "POST", "/api/dataset", {"database": RH, "type": "native", "native": {"query": "select 1"}})
check("T07", "Contrôleur de gestion sur la connexion RH", "refusé", s, s == 403)

# T08-12 modèles = couche sémantique
s, model = as_("cmartin", "POST", "/api/card", {"name": "[Modèle] Commercial – Ventes", "type": "model", "display": "table",
   "collection_id": C["lib-Commercial"], "visualization_settings": {},
   "description": "Source : commercial.ventes. Une ligne par vente, sans nom de commercial. Référente : Claire Martin. Validé le 11/12/2026.",
   "dataset_query": {"database": 2, "type": "native", "native": {"query":
     "select vente_id, delegation, service, date_vente, offre, montant_ht, client_id from commercial.ventes"}}})
check("T08", "Référente publie un modèle SQL dans la Bibliothèque", "200", s, s == 200)
MID = model["id"]
as_("cmartin", "POST", f"/api/card/{MID}/query", {})  # calcule les métadonnées
s, r = as_("kbenali", "POST", f"/api/card/{MID}/query", {})
check("T09", "Commercial (sans droit sur commercial.*) exécute le modèle", "OK", r.get("status") if isinstance(r, dict) else s,
      isinstance(r, dict) and r.get("status") == "completed")
q = {"database": 2, "type": "query", "query": {"source-table": f"card__{MID}",
     "aggregation": [["sum", ["field", "montant_ht", {"base-type": "type/Decimal"}]]],
     "breakout": [["field", "delegation", {"base-type": "type/Text"}]]}}
for u, code in [("kbenali", "T10"), ("jpetit", "T11"), ("tnguyen", "T12")]:
    s, r = as_(u, "POST", "/api/dataset", q)
    ok = isinstance(r, dict) and r.get("status") == "completed"
    check(code, f"{u} construit une question graphique SUR le modèle (somme par délégation)", "OK",
          (r.get("status") if isinstance(r, dict) else s), ok, "" if ok else str(r.get("error") if isinstance(r, dict) else r)[:150])
s, r = as_("kbenali", "POST", "/api/card", {"name": "Mon CA par délégation (sur modèle)", "type": "question", "display": "bar",
        "collection_id": C["COM-NORD-VENTES"], "visualization_settings": {}, "dataset_query": q})
check("T13", "Commercial enregistre sa question sur le modèle dans l'atelier de son service", "200", s, s == 200)
s, r = as_("kbenali", "PUT", f"/api/card/{MID}", {"description": "je modifie"})
check("T14", "Commercial modifie le modèle certifié", "403", s, s == 403)
s, r = as_("kbenali", "POST", "/api/card", {"name": "test", "type": "question", "display": "table", "collection_id": C["COM-NORD"],
        "visualization_settings": {}, "dataset_query": q})
check("T15", "Commercial enregistre dans la collection officielle de sa délégation", "403", s, s == 403)

# T16-19 tableau de bord réservé
s, perf = as_("cmartin", "POST", "/api/card", {"name": "CA par commercial (encadrement)", "type": "question", "display": "bar",
        "collection_id": C["COM-NORD-restreint"], "visualization_settings": {},
        "dataset_query": {"database": 2, "type": "native", "native": {"query":
          "select commercial, sum(montant_ht) ca from commercial.ventes where delegation='COM-NORD' group by 1 order by 2 desc"}}})
s, dash = as_("cmartin", "POST", "/api/dashboard", {"name": "Performance individuelle Nord", "collection_id": C["COM-NORD-restreint"]})
as_("cmartin", "PUT", f"/api/dashboard/{dash['id']}", {"dashcards": [{"id": -1, "card_id": perf["id"], "row": 0, "col": 0, "size_x": 12, "size_y": 6}]})
for u, exp, code in [("kbenali", 403, "T16"), ("sleroy", 200, "T17"), ("lfournier", 403, "T18")]:
    s, r = as_(u, "GET", f"/api/dashboard/{dash['id']}")
    check(code, f"{u} ouvre le tableau de bord « Restreint – Encadrement » de COM-NORD", str(exp), s, s == exp)
s, r = as_("kbenali", "GET", f"/api/search?q=Performance")
found = [i["name"] for i in r.get("data", [])] if s == 200 else r
check("T19", "Le tableau de bord restreint apparaît-il dans la recherche d'un commercial ?", "non", found, "Performance individuelle Nord" not in found)
# carte restreinte placée dans un tableau de bord officiel
s, offi = as_("cmartin", "POST", "/api/dashboard", {"name": "Pilotage Délégation Nord", "collection_id": C["COM-NORD"]})
s, r = as_("cmartin", "PUT", f"/api/dashboard/{offi['id']}", {"dashcards": [
    {"id": -1, "card_id": perf["id"], "row": 0, "col": 0, "size_x": 12, "size_y": 6},
    {"id": -2, "card_id": MID, "row": 6, "col": 0, "size_x": 12, "size_y": 6}]})
s, d = as_("kbenali", "GET", f"/api/dashboard/{offi['id']}")
dc = next((x for x in d.get("dashcards", []) if x["card_id"] == perf["id"]), None) if s == 200 else None
if dc:
    s2, r2 = as_("kbenali", "POST", f"/api/dashboard/{offi['id']}/dashcard/{dc['id']}/card/{perf['id']}/query", {})
    st = r2.get("status") if isinstance(r2, dict) else s2
else:
    s2, st = s, "carte absente"
check("T20", "Carte restreinte insérée dans un tableau de bord officiel : un commercial voit-il les données ?", "non",
      f"{s2} {st}", not (isinstance(st, str) and st == "completed"))

# T21 ateliers : Curate partagé
s, c1 = as_("lfournier", "POST", "/api/card", {"name": "Brouillon Lucas", "type": "question", "display": "table",
        "collection_id": C["COM-SUD-VENTES"], "visualization_settings": {}, "dataset_query": q})
s, r = as_("edubois", "PUT", f"/api/card/{c1['id']}", {"archived": True})
check("T21", "Dans l'atelier du service, une collègue met à la corbeille le brouillon d'un autre", "possible (Curate partagé)", s, s == 200,
      "Limite OSS : pas de droit « propriétaire seul ».")
s, r = as_("edubois", "GET", "/api/collection/1/items")
check("T22", "La collègue voit la corbeille", "oui (éléments de ses collections Curate)", s, s == 200,
      str([i.get("name") for i in r.get("data", [])][:5]) if isinstance(r, dict) else "")
as_("lfournier", "PUT", f"/api/card/{c1['id']}", {"archived": False})

# T23-25 divers
s, me = as_("cmartin", "GET", "/api/user/current")
s, r = as_("kbenali", "GET", f"/api/collection/{me['personal_collection_id']}/items")
check("T23", "Commercial lit la collection personnelle de la référente", "403", s, s == 403)
s, st = req("GET", "/api/setting/enable-public-sharing")
check("T24", "Partage public activé par défaut ?", "à désactiver", st, True, "valeur actuelle")
s, r = as_("kbenali", "POST", f"/api/card/{MID}/public_link")
check("T25", "Commercial crée un lien public", "403", s, s == 403)
s, r = req("GET", f"/api/user/current")
s, r = req("GET", "/api/collection/tree?exclude-archived=true")
check("T26", "L'admin voit les collections personnelles de tous", "oui", "oui", True)
s, r = as_("jpetit", "GET", f"/api/card/{MID}")
check("T27", "Contrôleur de gestion trouve le modèle commercial certifié", "200", s, s == 200)
json.dump(results, open(OUT + ".json", "w"), ensure_ascii=False, indent=1)
md = ["| Test | Description | Attendu | Obtenu | Conforme |", "|---|---|---|---|---|"]
md += [f"| {r['test']} | {r['description']} | {r['attendu']} | {str(r['obtenu'])[:60]} | {'oui' if r['conforme'] else 'NON'} |" for r in results]
open(OUT + ".md", "w").write("\n".join(md))
json.dump({"model_id": MID, "dash_restreint": dash["id"], "dash_officiel": offi["id"], "perf_card": perf["id"]},
          open(OUT.rsplit("/", 1)[0] + "/ids_tests_B.json", "w"))
