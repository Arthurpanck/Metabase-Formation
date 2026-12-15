"""Tests déterministes du circuit d'homologation (gouvernance D). Résultats -> resultats/tests_D.json/.md
Les objets de test sont préfixés « TEST-D » et supprimés à la fin (avec leurs lignes du catalogue)."""
import sys, json, subprocess
import psycopg2
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from commun import *

BASE = __file__.rsplit("/", 2)[0]
OUT = BASE + "/resultats/tests_D"
C = json.load(open(BASE + "/resultats/collections_B.json"))
T, results, created = {}, [], []
def login(u):
    s, r = req("POST", "/api/session", {"username": u, "password": "Altair2026!"}, tok=None); T[u] = r["id"]
def as_(u, m, p, b=None): return req(m, p, b, tok=T[u])
def check(code, desc, attendu, obtenu, ok, detail=""):
    results.append({"test": code, "description": desc, "attendu": attendu, "obtenu": obtenu, "conforme": bool(ok), "détail": detail})
    print(("OK  " if ok else "KO  ") + code, desc, "->", obtenu, detail[:150])
def ok_q(r): return isinstance(r, dict) and r.get("status") == "completed"
def rows(r): return r["data"]["rows"] if ok_q(r) else (r.get("error") if isinstance(r, dict) else r)
def controle(*args):
    p = subprocess.run(["python3", BASE + "/scripts/controle_homologation.py", *args], capture_output=True, text=True)
    return json.load(open(BASE + "/resultats/controle_homologation.json"))
F = lambda n, t="type/Text": ["field", n, {"base-type": t}]
FICHE = lambda d: (f"DÉFINITION : {d} | CALCUL : voir requête | SOURCE : modèle homologué | PÉRIMÈTRE : Direction commerciale | "
                   "PROPRIÉTAIRE : Claire Martin | HOMOLOGUÉ PAR : Comité data | VERSION : v1 du 14/12/2026")
# Scénario D : la référente auteure n'est PAS membre du comité de son domaine. Depuis la gouvernance E (comités par domaine),
# Claire est membre du Comité data – Commercial : on l'en retire le temps des tests (LDAP + synchronisation), puis on la remet.
from ldap3 import Server, Connection, MODIFY_ADD, MODIFY_DELETE
import atexit
_ldap = Connection(Server("localhost", port=389), f"cn=admin,{LB}", "ldapadmin", auto_bind=True)
_g = f"cn=comite-data-commercial,ou=groups,{LB}"
_ldap.search(_g, "(member=uid=cmartin,ou=people," + LB + ")")
if _ldap.entries:
    _ldap.modify(_g, {"member": [(MODIFY_DELETE, [f"uid=cmartin,ou=people,{LB}"])]})
    subprocess.run(["python3", BASE + "/scripts/provisionner_depuis_ldap.py", "--appliquer"], capture_output=True)
    def _remettre():
        _ldap.modify(_g, {"member": [(MODIFY_ADD, [f"uid=cmartin,ou=people,{LB}"])]})
        subprocess.run(["python3", BASE + "/scripts/provisionner_depuis_ldap.py", "--appliquer"], capture_output=True)
        print("Claire remise dans le Comité data – Commercial")
    atexit.register(_remettre)
for u in ["cmartin", "lfournier", "mgarcia", "kbenali", "sleroy", "tnguyen"]:
    login(u)

# --- Proposition par la référente ---------------------------------------------------------
s, mod = as_("cmartin", "POST", "/api/card", {"name": "TEST-D [Modèle] Ventes", "type": "model", "display": "table",
    "collection_id": C["lib-Commercial"], "visualization_settings": {}, "description": FICHE("une ligne par vente"),
    "dataset_query": {"database": 2, "type": "native", "native": {"query":
      "select vente_id, delegation, service, date_vente, offre, montant_ht from commercial.ventes"}}})
check("D01", "La référente propose un modèle candidat dans Bibliothèque > Commercial", "200", s, s == 200); created.append(("card", mod["id"]))
as_("cmartin", "POST", f"/api/card/{mod['id']}/query", {})
SRC = f"card__{mod['id']}"
mq = {"database": 2, "type": "query", "query": {"source-table": SRC, "aggregation": [["sum", F("montant_ht", "type/Decimal")]]}}
s, met = as_("cmartin", "POST", "/api/card", {"name": "TEST-D CA HT", "type": "metric", "display": "scalar",
    "collection_id": C["lib-Commercial"], "visualization_settings": {}, "dataset_query": mq, "description": FICHE("chiffre d'affaires hors taxes")})
check("D02", "La référente propose une métrique candidate (sur le modèle)", "200", s, s == 200); created.append(("card", met["id"]))
s, r = as_("cmartin", "POST", "/api/card", {"name": "TEST-D direct", "type": "metric", "display": "scalar",
    "collection_id": C["ref-commercial-metriques"], "visualization_settings": {}, "dataset_query": mq})
check("D03", "La référente enregistre directement dans le Référentiel homologué", "403", s, s == 403)
if s == 200: created.append(("card", r["id"]))
s, r = as_("cmartin", "PUT", f"/api/card/{met['id']}", {"collection_id": C["ref-commercial-metriques"]})
check("D04", "La référente déplace elle-même sa métrique dans le Référentiel", "403", s, s == 403)

# --- Homologation par le Comité (Marie) -----------------------------------------------------
s1, _ = as_("mgarcia", "PUT", f"/api/card/{mod['id']}", {"collection_id": C["ref-commercial-modeles"], "name": "✅ TEST-D [Modèle] Ventes"})
s2, _ = as_("mgarcia", "PUT", f"/api/card/{met['id']}", {"collection_id": C["ref-commercial-metriques"], "name": "✅ TEST-D CA HT"})
check("D05", "Le Comité data homologue (déplace + préfixe ✅) le modèle et la métrique", "200/200", f"{s1}/{s2}", s1 == 200 and s2 == 200)
s, r = as_("kbenali", "POST", f"/api/card/{met['id']}/query", {})
check("D06", "Un commercial (sans droit sur les tables) exécute la métrique homologuée", "OK", rows(r), ok_q(r))
REF_TOTAL = rows(r)
q = {"database": 2, "type": "query", "query": {"source-table": SRC, "aggregation": [["metric", met["id"]]],
     "breakout": [F("delegation")], "filter": ["=", F("offre"), "Messagerie"]}}
s, r = as_("kbenali", "POST", "/api/dataset", q)
check("D07", "Il l'utilise dans sa question (découpage délégation + filtre offre)", "OK", rows(r), ok_q(r))
s, own = as_("kbenali", "POST", "/api/card", {"name": "TEST-D Mon CA Messagerie", "type": "question", "display": "bar",
    "collection_id": C["COM-NORD-VENTES"], "visualization_settings": {}, "dataset_query": q})
check("D08", "Il enregistre cette question dans son atelier", "200", s, s == 200); created.append(("card", own.get("id")))
s1, _ = as_("kbenali", "PUT", f"/api/card/{met['id']}", {"description": "je change"})
s2, _ = as_("kbenali", "PUT", f"/api/card/{met['id']}", {"archived": True})
check("D09", "Il modifie / archive la métrique homologuée", "403/403", f"{s1}/{s2}", s1 == 403 and s2 == 403)
s, _ = as_("cmartin", "PUT", f"/api/card/{met['id']}", {"dataset_query": {**mq, "query": {**mq["query"], "filter": ["=", F("delegation"), "COM-NORD"]}}})
check("D10", "La référente auteure modifie sa métrique une fois homologuée", "403", s, s == 403)
s, r = as_("tnguyen", "POST", "/api/dataset", {**q, "query": {k: v for k, v in q["query"].items() if k != "filter"}})
check("D11", "Un responsable des opérations (autre direction) utilise la métrique commerciale", "OK (référentiel commun)", rows(r), ok_q(r))

# --- Questions et tableau de bord de référence avec filtre --------------------------------------
qref = {"database": 2, "type": "query", "query": {"source-table": SRC, "aggregation": [["metric", met["id"]]],
        "breakout": [["field", "date_vente", {"base-type": "type/Date", "temporal-unit": "month"}]]}}
s, qr = as_("mgarcia", "POST", "/api/card", {"name": "✅ TEST-D CA HT par mois", "type": "question", "display": "line",
    "collection_id": C["ref-commercial-questions"], "visualization_settings": {}, "dataset_query": qref, "description": FICHE("CA HT mensuel")})
created.append(("card", qr.get("id")))
s, db = as_("mgarcia", "POST", "/api/dashboard", {"name": "✅ TEST-D Pilotage commercial", "collection_id": C["ref-commercial-questions"],
    "description": FICHE("pilotage commercial de référence")})
created.append(("dashboard", db.get("id")))
P = {"id": "deleg", "name": "Délégation", "slug": "delegation", "type": "string/=", "sectionId": "string"}
tgt = ["dimension", F("delegation"), {"stage-number": 0}]
s, r = as_("mgarcia", "PUT", f"/api/dashboard/{db['id']}", {"parameters": [P], "dashcards": [
    {"id": -1, "card_id": qr["id"], "row": 0, "col": 0, "size_x": 12, "size_y": 6,
     "parameter_mappings": [{"parameter_id": "deleg", "card_id": qr["id"], "target": tgt}]}]})
check("D12", "Le Comité publie une question et un tableau de bord de référence avec filtre « Délégation »", "200", s, s == 200)
s, d = as_("kbenali", "GET", f"/api/dashboard/{db['id']}")
dc = d["dashcards"][0]
s, r = as_("kbenali", "POST", f"/api/dashboard/{db['id']}/dashcard/{dc['id']}/card/{qr['id']}/query",
           {"parameters": [{"id": "deleg", "type": "string/=", "value": ["COM-SUD"], "target": tgt}]})
tot = sum(x[1] for x in r["data"]["rows"]) if ok_q(r) else None
check("D13", "Un commercial filtre le tableau de bord de référence sur COM-SUD", "≈ 15,3 M€", tot, ok_q(r) and tot and abs(tot - 15302000) < 1)
s, _ = as_("mgarcia", "PUT", f"/api/card/{met['id']}", {"collection_position": 1})
s2, items = as_("kbenali", "GET", f"/api/collection/{C['ref-commercial-metriques']}/items")
pinned = [i["name"] for i in items["data"] if i.get("collection_position")]
check("D14", "Le Comité épingle la métrique ; le commercial la voit épinglée", "épinglée", pinned, "✅ TEST-D CA HT" in pinned)

# --- Contrôle n°1 : enregistrement + faux homologué + auto-homologation ---------------------------
s0, cp0 = as_("kbenali", "POST", f"/api/card/{qr['id']}/copy")
if s0 == 200: created.append(("card", cp0["id"]))
s, cp = as_("kbenali", "POST", "/api/card", {"name": "✅ TEST-D CA mensuel (ma version)", "type": "question", "display": "line",
    "collection_id": C["COM-NORD-VENTES"], "visualization_settings": {}, "dataset_query": qref})
if s == 200: created.append(("card", cp["id"]))
check("D15", "Un commercial duplique une question homologuée dans son atelier sous un nom « ✅ … »", "possible (pas de verrou)",
      f"copie sur place {s0} ; duplication dans l'atelier {s}", s == 200,
      "L'API « copier » duplique dans la même collection (403 en lecture seule) ; « Dupliquer » de l'interface laisse choisir l'atelier.")
s, lm = as_("lfournier", "POST", "/api/card", {"name": "✅ TEST-D Panier moyen", "type": "metric", "display": "scalar",
    "collection_id": C["lib-Commercial"], "visualization_settings": {}, "description": FICHE("panier moyen"),
    "dataset_query": {"database": 2, "type": "query", "query": {"source-table": SRC, "aggregation": [["avg", F("montant_ht", "type/Decimal")]]}}})
created.append(("card", lm.get("id")))
s, _ = as_("lfournier", "PUT", f"/api/card/{lm['id']}", {"collection_id": C["ref-commercial-metriques"]})
check("D16", "Lucas (Comité ET référent) homologue sa propre métrique", "techniquement possible", s, s == 200)
res = controle()
al = "\n".join(res["alertes"])
check("D17", "Le contrôle détecte le faux « ✅ » rangé hors référentiel", "NOM TROMPEUR", "détecté" if "TEST-D CA mensuel (ma version)" in al and "NOM TROMPEUR" in al else "non", "NOM TROMPEUR" in al)
check("D18", "Le contrôle détecte l'auto-homologation (auteur = homologateur)", "AUTO-HOMOLOGATION",
      "détecté" if "Panier moyen" in al and "AUTO-HOMOLOGATION" in al else "non", "AUTO-HOMOLOGATION" in al)
ok_met = [e for e in res["elements"] if e[2] == "✅ TEST-D CA HT"]
check("D19", "Métrique homologuée enregistrée au catalogue, homologateur = Marie, sans alerte", "OK / mgarcia",
      f"{ok_met[0][10]} / {ok_met[0][6]}" if ok_met else "absent", ok_met and ok_met[0][10] == "OK" and ok_met[0][6] == "mgarcia")

# --- Dérive et restauration --------------------------------------------------------------------
s, _ = as_("lfournier", "PUT", f"/api/card/{met['id']}", {"dataset_query": {**mq, "query": {**mq["query"], "filter": ["!=", F("offre"), "Stockage"]}}})
s2, r = as_("kbenali", "POST", f"/api/card/{met['id']}/query", {})
check("D20", "Un membre du Comité modifie la métrique homologuée sans décision : le chiffre change en silence", "valeur différente",
      rows(r), s == 200 and rows(r) != REF_TOTAL)
res = controle()
der = [a for a in res["alertes"] if "TEST-D CA HT" in a and "DÉRIVE" in a]
check("D21", "Le contrôle détecte la dérive (métrique ET éléments qui en dépendent)", "DÉRIVE", f"{len(der)} alerte(s)", len(der) >= 1,
      " | ".join(der)[:300])
res = controle("--restaurer")
s, r = as_("kbenali", "POST", f"/api/card/{met['id']}/query", {})
check("D22", "Le contrôle restaure la révision homologuée (--restaurer) : le chiffre d'origine revient", str(REF_TOTAL), rows(r), rows(r) == REF_TOTAL)
s, _ = req("PUT", f"/api/card/{mod['id']}", {"dataset_query": {"database": 2, "type": "native", "native": {"query":
      "select vente_id, delegation, service, date_vente, offre, montant_ht from commercial.ventes where offre <> 'Stockage'"}}})
res = controle()
dep = [a for a in res["alertes"] if "DÉRIVE" in a]
check("D23", "Modifier le MODÈLE source (même par un admin) fait dériver les métriques, questions et tableaux qui en dépendent",
      "DÉRIVE en cascade", f"{len(dep)} éléments", len(dep) >= 3, " | ".join(dep)[:300])
controle("--restaurer")
s, r = as_("kbenali", "POST", f"/api/card/{met['id']}/query", {})
check("D24", "Restauration en cascade : modèle et métrique reviennent", str(REF_TOTAL), rows(r), rows(r) == REF_TOTAL)
s, _ = as_("mgarcia", "PUT", f"/api/card/{lm['id']}", {"archived": True})
res = controle()
check("D25", "Mise à la corbeille d'une métrique homologuée : signalée « SORTI DU RÉFÉRENTIEL »", "SORTI",
      "détecté" if any("SORTI" in a for a in res["alertes"]) else "non", any("SORTI" in a for a in res["alertes"]))
s, tabs = as_("kbenali", "GET", "/api/table")
cat = [t for t in tabs if t["name"] == "catalogue_homologation"]
if cat:
    s, r = as_("kbenali", "POST", "/api/dataset", {"database": 2, "type": "query", "query": {"source-table": cat[0]["id"],
        "aggregation": [["count"]], "breakout": [["field", next(f["id"] for f in req("GET", f"/api/table/{cat[0]['id']}/query_metadata")[1]["fields"] if f["name"] == "statut_controle"), None]]}})
check("D26", "Un commercial consulte le catalogue (statuts de contrôle) dans la vitrine", "OK", rows(r) if cat else "table absente", cat and ok_q(r))
s, r = as_("kbenali", "GET", "/api/search?q=%E2%9C%85&models=metric")
found = [i["name"] for i in r.get("data", [])]
check("D27", "La recherche Metabase trouve-t-elle les éléments préfixés « ✅ » ?", "non (l'emoji est ignoré)", found or "aucun résultat", not found,
      "Le préfixe sert à l'affichage ; pour trouver l'homologué : la collection Référentiel et le catalogue.")

# --- nettoyage ---------------------------------------------------------------------------------
json.dump(results, open(OUT + ".json", "w"), ensure_ascii=False, indent=1)
md = ["| Test | Description | Attendu | Obtenu | Conforme |", "|---|---|---|---|---|"]
md += [f"| {r['test']} | {r['description']} | {r['attendu']} | {str(r['obtenu'])[:60]} | {'oui' if r['conforme'] else 'NON'} |" for r in results]
open(OUT + ".md", "w").write("\n".join(md))
if "--garder" not in sys.argv:
    for kind, i in reversed(created):
        if i: req("PUT", f"/api/{kind}/{i}", {"archived": True}); req("DELETE", f"/api/{kind}/{i}")
    cx = psycopg2.connect(host="localhost", dbname="entrepot", user="postgres", password="pgpass"); cx.autocommit = True
    cx.cursor().execute("delete from vitrine.catalogue_homologation where nom like '%%TEST-D%%' or element_id in %s",
                        (tuple(i if k == "card" else -i for k, i in created if i) or (0,),))
    req("POST", "/api/search/re-init")                    # sinon les objets supprimés restent dans la recherche
    print("objets de test supprimés, recherche réindexée")
