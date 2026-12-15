"""Tests du référentiel homologué découpé par DOMAINE + TRANSVERSE (gouvernance E). Résultats -> resultats/tests_E.json/.md
Objets de test préfixés « TEST-E », supprimés à la fin (sauf --garder) ; l'annuaire LDAP est remis dans son état initial.
Le domaine Immobilier ajouté par E27 est conservé (il fait partie de la cible)."""
import sys, json, subprocess, time
import psycopg2
from ldap3 import Server, Connection, MODIFY_ADD, MODIFY_DELETE
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from commun import req, groups, LB

BASE = __file__.rsplit("/", 2)[0]
OUT = BASE + "/resultats/tests_E"
CJ = lambda: json.load(open(BASE + "/resultats/collections_B.json"))
C = CJ()
T, results, created = {}, [], []
def login(u):
    s, r = req("POST", "/api/session", {"username": u, "password": "Altair2026!"}, tok=None); T[u] = r["id"]
def as_(u, m, p, b=None): return req(m, p, b, tok=T[u])
def check(code, desc, attendu, obtenu, ok, detail=""):
    results.append({"test": code, "description": desc, "attendu": attendu, "obtenu": obtenu, "conforme": bool(ok), "détail": detail})
    print(("OK  " if ok else "KO  ") + code, desc, "->", obtenu, detail[:160])
def ok_q(r): return isinstance(r, dict) and r.get("status") == "completed"
def rows(r): return r["data"]["rows"] if ok_q(r) else (r.get("error") if isinstance(r, dict) else r)
def run(*cmd):
    return subprocess.run(["python3", *cmd], capture_output=True, text=True, cwd=BASE)
def controle(*args):
    run("scripts/controle_homologation.py", *args)
    return json.load(open(BASE + "/resultats/controle_homologation.json"))
def alertes(res, iid): return [a for a in res["alertes"] if f" {iid} «" in a]
def statut(res, iid):
    return next((e[10] for e in res["elements"] if abs(int(e[0])) == iid), "absent")
def fref(card_id, col):
    meta = req("GET", f"/api/card/{card_id}")[1].get("result_metadata") or []
    f = next(m for m in meta if m["name"] == col)
    return ["field", col, {"base-type": f.get("base_type", "type/Text")}]
def metric(u, nom, coll, src_card, agg, desc="", db=2):
    s, r = as_(u, "POST", "/api/card", {"name": nom, "type": "metric", "display": "scalar", "visualization_settings": {},
        "collection_id": coll, "description": desc or None, "dataset_query": {"database": db, "type": "query",
        "query": {"source-table": f"card__{src_card}", "aggregation": [agg]}}})
    if s == 200: created.append(("card", r["id"]))
    return s, r
def move(u, iid, coll, name=None, kind="card"):
    b = {"collection_id": coll}
    if name: b["name"] = name
    return as_(u, "PUT", f"/api/{kind}/{iid}", b)[0]
FICHE = lambda d, src, prop: (f"DÉFINITION : {d} | CALCUL : voir requête | SOURCE : modèle #{src} | PÉRIMÈTRE : groupe | "
                              f"PROPRIÉTAIRE : {prop} | HOMOLOGUÉ PAR : comité du domaine | VERSION : v1 du 15/12/2026")
ldap = Connection(Server("localhost", port=389), f"cn=admin,{LB}", "ldapadmin", auto_bind=True)
def ldap_membre(groupe, uid, ajouter):
    ldap.modify(f"cn={groupe},ou=groups,{LB}", {"member": [(MODIFY_ADD if ajouter else MODIFY_DELETE, [f"uid={uid},ou=people,{LB}"])]})
    return ldap.result["description"]
def sync():
    return run("scripts/provisionner_depuis_ldap.py", "--appliquer").stdout

for u in ["cmartin", "lfournier", "mgarcia", "jpetit", "nlambert", "tnguyen", "kbenali"]:
    login(u)
R = lambda dom, t: C[f"ref-{dom}-{t}"]

# ===== A. Cloisonnement par domaine ==============================================================
s, m1 = metric("cmartin", "TEST-E Nombre de clients", C["lib-Commercial"], 82, ["count"], FICHE("nombre de clients", 82, "Claire Martin"))
s2 = move("lfournier", m1["id"], R("commercial", "metriques"), "✅ TEST-E Nombre de clients")
check("E01", "Claire (Comité Commercial) propose ; Lucas (Comité Commercial) homologue dans Métriques – Commercial",
      "200/200", f"{s}/{s2}", s == 200 and s2 == 200)
s, r = metric("cmartin", "TEST-E direct Finance", R("finance", "metriques"), 82, ["count"])
check("E02", "Claire enregistre dans Métriques – Finance (autre domaine)", "403", s, s == 403)
s, r = metric("cmartin", "TEST-E direct Transverse", R("transverse", "metriques"), 82, ["count"])
check("E03", "Claire enregistre dans Métriques – Transverse", "403", s, s == 403)
s1 = as_("jpetit", "PUT", "/api/card/175", {"description": "modif Finance"})[0]
s2 = as_("jpetit", "PUT", "/api/card/175", {"archived": True})[0]
check("E04", "Julien (Comité Finance) modifie / archive une métrique homologuée Commercial", "403/403", f"{s1}/{s2}", s1 == 403 and s2 == 403)
s, m5 = metric("jpetit", "TEST-E Écart budget", C["lib-Finance"], 139, ["sum", fref(139, "ecart")],
               FICHE("écart réalisé – budget", 139, "Julien Petit"))
s2 = move("jpetit", m5["id"], R("finance", "metriques"), "✅ TEST-E Écart budget")
check("E05", "Julien, seul responsable Finance, propose PUIS homologue lui-même (les droits le permettent)", "200/200", f"{s}/{s2}",
      s == 200 and s2 == 200)
res = controle()
check("E06", "Le contrôle signale l'auto-homologation du responsable unique", "AUTO-HOMOLOGATION", statut(res, m5["id"]),
      "AUTO-HOMOLOGATION" in statut(res, m5["id"]))
s1 = move("mgarcia", m5["id"], C["lib-Finance"]); s2 = move("mgarcia", m5["id"], R("finance", "metriques"))
res = controle()
check("E07", "Marie (Comité Transverse) réhomologue (quatre yeux d'un domaine à responsable unique)", "OK",
      statut(res, m5["id"]), s1 == s2 == 200 and statut(res, m5["id"]) == "OK")
s, r = metric("mgarcia", "TEST-E écriture Transverse dans Opérations", R("operations", "metriques"), 82, ["count"])
check("E08", "Le Comité Transverse peut écrire dans tous les domaines (ici Opérations)", "200", s, s == 200)
s = move("jpetit", m5["id"], R("transverse", "metriques"))
check("E09", "Julien promeut lui-même sa métrique Finance en Transverse", "403", s, s == 403)
lect = [as_("kbenali", "GET", f"/api/collection/{R(d, 'metriques')}/items")[0] for d in ["commercial", "finance", "rh", "operations", "transverse"]]
s, r = metric("kbenali", "TEST-E consommateur", R("commercial", "metriques"), 82, ["count"])
check("E10", "Karim (consommateur) lit les métriques de tous les domaines, n'écrit nulle part", "200×5 / 403",
      f"{'/'.join(map(str, lect))} / {s}", set(lect) == {200} and s == 403)

# ===== B. RH : modèles cachés, métriques lisibles ==================================================
s1 = as_("kbenali", "GET", f"/api/collection/{R('rh', 'modeles')}/items")[0]
s2 = as_("kbenali", "GET", f"/api/collection/{C['lib-RH']}/items")[0]
s3 = as_("kbenali", "GET", "/api/card/144")[0]
check("E11", "Karim ne voit ni la Bibliothèque > RH ni le modèle de masse salariale qui y attend (fuite du tour C corrigée)",
      "403/403", f"{s2}/{s3}", s2 == s3 == 403)
mod_rh = 144
s0 = move("lfournier", mod_rh, R("rh", "modeles"), "✅ [Modèle] RH – Masse salariale par direction")
s, m12 = metric("mgarcia", "TEST-E Effectif", C["lib-RH"], mod_rh, ["sum", fref(mod_rh, "effectif")],
                FICHE("effectif (ETP) par direction, agrégé", mod_rh, "Marie Garcia"), db=3)
s2 = move("lfournier", m12["id"], R("rh", "metriques"), "✅ TEST-E Effectif")
check("E12", "Marie (Comité RH) propose une métrique RH agrégée ; Lucas (Transverse) homologue modèle et métrique",
      "200/200/200", f"{s0}/{s}/{s2}", s0 == s == s2 == 200)
s, r = as_("kbenali", "POST", f"/api/card/{m12['id']}/query", {})
check("E13", "Karim (sans aucun droit sur la connexion RH) exécute la métrique RH homologuée", "OK (agrégat)", rows(r), ok_q(r))
E13_ok = ok_q(r)
s, r = as_("kbenali", "POST", "/api/dataset", {"database": 3, "type": "query", "query": {"source-table": f"card__{mod_rh}",
           "aggregation": [["metric", m12["id"]]], "breakout": [fref(mod_rh, "direction")]}})
check("E14", "Il la ventile par direction (le modèle agrégé est lisible : pas de donnée nominative exposée)", "OK", rows(r), ok_q(r))
E14_ok = ok_q(r)

# ===== C. Transverse ================================================================================
q = {"database": 2, "type": "query", "query": {"source-table": "card__76", "aggregation": [["sum", fref(76, "montant_ht")]],
     "joins": [{"source-table": f"card__{mod_rh}", "alias": "RH", "fields": "none",
                "condition": ["=", ["field", "delegation", {"base-type": "type/Text"}], ["field", "direction", {"base-type": "type/Text", "join-alias": "RH"}]]}]}}
s, r = as_("lfournier", "POST", "/api/dataset", q)
check("E15", "Croiser directement Ventes (connexion générale) et RH (connexion RH) dans une requête", "impossible (2 connexions)",
      "refusé" if not ok_q(r) else "accepté", not ok_q(r), str(rows(r))[:150])
sql = ("select e.direction, sum(e.effectif) as effectif, coalesce(max(c.ca_ht), 0) as ca_ht "
       "from vitrine.effectifs_par_direction e left join (select 'COM'::text as direction, sum(montant_ht) as ca_ht from commercial.ventes) c "
       "on c.direction = e.direction group by e.direction")
s, mt = as_("lfournier", "POST", "/api/card", {"name": "TEST-E [Modèle] Transverse – CA et effectif par direction", "type": "model",
    "display": "table", "collection_id": C["lib-Transverse"], "visualization_settings": {},
    "description": FICHE("CA HT et effectif agrégé par direction (vue vitrine des effectifs)", "SQL", "Lucas Fournier"),
    "dataset_query": {"database": 2, "type": "native", "native": {"query": sql}}})
created.append(("card", mt.get("id"))); as_("lfournier", "POST", f"/api/card/{mt['id']}/query", {})
s2, m16 = metric("lfournier", "TEST-E CA HT par ETP", C["lib-Transverse"], mt["id"],
                 ["/", ["sum", fref(mt["id"], "ca_ht")], ["sum", fref(mt["id"], "effectif")]],
                 FICHE("CA HT par équivalent temps plein", mt["id"], "Lucas Fournier"))
s3 = move("mgarcia", mt["id"], R("transverse", "modeles"), "✅ TEST-E [Modèle] Transverse – CA et effectif par direction")
s4 = move("mgarcia", m16["id"], R("transverse", "metriques"), "✅ TEST-E CA HT par ETP")
check("E16", "Lucas crée un modèle transverse (vue agrégée des effectifs, même connexion) et la métrique « CA HT par ETP » ; Marie homologue",
      "200×4", f"{s}/{s2}/{s3}/{s4}", s == s2 == s3 == s4 == 200)
s, r = as_("kbenali", "POST", "/api/dataset", {"database": 2, "type": "query", "query": {"source-table": f"card__{mt['id']}",
           "aggregation": [["metric", m16["id"]]], "breakout": [fref(mt["id"], "direction")]}})
check("E17", "Karim utilise la métrique transverse par direction", "COM ≈ 306 218 €/ETP", rows(r), ok_q(r))

# ===== D. Contrôles propres aux domaines =================================================================
s, m18 = metric("jpetit", "✅ TEST-E CA vu par la Finance", R("finance", "metriques"), 76, ["sum", fref(76, "montant_ht")],
                FICHE("CA HT pour la Finance", 76, "Julien Petit"))
s2, q19 = as_("cmartin", "POST", "/api/card", {"name": "TEST-E CA par ETP (Commercial)", "type": "question", "display": "bar",
    "collection_id": C["lib-Commercial"], "visualization_settings": {}, "description": FICHE("CA HT par ETP, vue commerciale", mt["id"], "Claire Martin"),
    "dataset_query": {"database": 2, "type": "query", "query": {"source-table": f"card__{mt['id']}", "aggregation": [["metric", m16["id"]]],
                                                                "breakout": [fref(mt["id"], "direction")]}}})
created.append(("card", q19.get("id")))
s3 = move("lfournier", q19["id"], R("commercial", "questions"), "✅ TEST-E CA par ETP (Commercial)")
s4, m20 = metric("lfournier", "✅ TEST-E rangée chez les modèles", R("commercial", "modeles"), 76, ["count"], FICHE("x", 76, "Lucas Fournier"))
s5 = as_("lfournier", "POST", "/api/card", {"name": "TEST-E dans le conteneur", "type": "metric", "display": "scalar",
         "visualization_settings": {}, "collection_id": C["ref-dom-commercial"],
         "dataset_query": {"database": 2, "type": "query", "query": {"source-table": "card__76", "aggregation": [["count"]]}}})
if s5[0] == 200: created.append(("card", s5[1]["id"]))
res = controle()
check("E18", "Julien bâtit une métrique Finance sur le modèle Commercial : le contrôle signale la dépendance hors domaine",
      "DÉPENDANCE HORS DOMAINE", statut(res, m18["id"]), s == 200 and "HORS DOMAINE" in statut(res, m18["id"]))
check("E19", "Une question Commercial qui s'appuie sur une métrique Transverse est admise", "OK", statut(res, q19["id"]),
      s2 == s3 == 200 and statut(res, q19["id"]) == "OK")
check("E20", "Une métrique rangée dans « Modèles – Commercial » est signalée", "MAUVAIS RANGEMENT", statut(res, m20["id"]),
      "MAUVAIS RANGEMENT" in statut(res, m20["id"]))
check("E21", "Un comité enregistre directement dans le conteneur « Commercial » (structure réservée à l'admin)", "403", s5[0], s5[0] == 403)

# ===== E. Rotation des responsables (LDAP) ==========================================================
ldap_membre("comite-data-commercial", "cmartin", False)                 # Claire quitte le comité, sans se déconnecter
s, m22 = metric("lfournier", "TEST-E Clients actifs", C["lib-Commercial"], 82, ["count"], FICHE("clients actifs", 82, "Lucas Fournier"))
s1 = move("cmartin", m22["id"], R("commercial", "metriques"), "✅ TEST-E Clients actifs")
check("E22", "Avant la synchronisation de nuit, Claire (retirée du LDAP, session ouverte) homologue encore", "200 (fenêtre)", s1, s1 == 200)
out = sync()
s2 = metric("cmartin", "TEST-E après retrait", R("commercial", "metriques"), 82, ["count"])[0]
res = controle()
check("E23", "Après la synchronisation de nuit : Claire perd l'écriture sans se reconnecter, et son homologation est signalée",
      "403 + NON HABILITÉ", f"{s2} + {statut(res, m22['id'])}", s2 == 403 and "NON HABILITÉ" in statut(res, m22["id"]),
      "retrait appliqué : " + str("retirer cmartin" in out))
ldap_membre("comite-data-transverse", "mgarcia", False); sync()
res = controle()
check("E24", "Marie quitte le Transverse : ce qu'elle a homologué quand elle en avait le droit reste valide", "OK",
      statut(res, m5["id"]), statut(res, m5["id"]) == "OK")
ldap_membre("comite-data-commercial", "cmartin", True); ldap_membre("comite-data-transverse", "mgarcia", True); sync()
s3 = move("cmartin", 177, R("commercial", "metriques"))   # écriture rétablie (déplacement neutre)
check("E25", "Retour dans le LDAP : droits rétablis à la synchronisation suivante, sans reconnexion", "200", s3, s3 == 200)

# ===== F. Ajouter un domaine (Immobilier) ===========================================================
t0 = time.time()
dom = json.load(open(BASE + "/config/domaines.json"))
dom.setdefault("immobilier", {"libelle": "Immobilier", "titre": "Immobilier", "bibliotheque": "Immobilier",
                              "description": "Sites, surfaces, loyers.", "lecture_modeles": "tous"})
json.dump(dom, open(BASE + "/config/domaines.json", "w"), ensure_ascii=False, indent=1)
ldap.search(f"ou=groups,{LB}", "(cn=comite-data-immobilier)")
if not ldap.entries:
    ldap.add(f"cn=comite-data-immobilier,ou=groups,{LB}", "groupOfNames",
             {"cn": "comite-data-immobilier", "member": [f"uid=tnguyen,ou=people,{LB}"],
              "description": "Comité data – Immobilier : responsables de l'homologation du domaine"})
sync(); run("scripts/gouvernance_e.py", "--appliquer"); C = CJ()
req("POST", "/api/database/2/sync_schema"); time.sleep(5)
duree = round(time.time() - t0)
s1 = metric("tnguyen", "TEST-E surface", R("immobilier", "metriques"), 82, ["count"])[0]
s2 = metric("tnguyen", "TEST-E chez Opérations", R("operations", "metriques"), 82, ["count"])[0]
check("E26", "Ajouter le domaine Immobilier : 1 entrée de configuration + 1 groupe LDAP, puis les 2 scripts",
      "arborescence + droits", f"{duree} s ; Thao écrit en Immobilier {s1}, pas en Opérations {s2}", s1 == 200 and s2 == 403)
tabs = req("GET", "/api/table")[1]
cat = next(t for t in tabs if t["name"] == "catalogue_homologation")
fid = next(f["id"] for f in req("GET", f"/api/table/{cat['id']}/query_metadata")[1]["fields"] if f["name"] == "domaine")
s, r = as_("kbenali", "POST", "/api/dataset", {"database": 2, "type": "query", "query": {"source-table": cat["id"],
           "aggregation": [["count"]], "breakout": [["field", fid, None]]}})
check("E27", "Karim lit le catalogue par domaine (nombre d'éléments homologués par domaine)", "OK", rows(r), ok_q(r))

# ===== bilan ===============================================================================================
json.dump(results, open(OUT + ".json", "w"), ensure_ascii=False, indent=1)
md = ["| Test | Description | Attendu | Obtenu | Conforme |", "|---|---|---|---|---|"]
md += [f"| {r['test']} | {r['description']} | {r['attendu']} | {str(r['obtenu'])[:70]} | {'oui' if r['conforme'] else 'NON'} |" for r in results]
open(OUT + ".md", "w").write("\n".join(md))
if "--garder" not in sys.argv:
    for kind, i in reversed(created):
        if i: req("PUT", f"/api/{kind}/{i}", {"archived": True}); req("DELETE", f"/api/{kind}/{i}")
    req("PUT", "/api/card/144", {"collection_id": C["lib-RH"], "name": "[Modèle] RH – Masse salariale par direction"})
    cx = psycopg2.connect(host="localhost", dbname="entrepot", user="postgres", password="pgpass"); cx.autocommit = True
    cx.cursor().execute("delete from vitrine.catalogue_homologation where nom like '%%TEST-E%%' or element_id in %s",
                        (tuple(i for k, i in created if i) + (144,),))
    req("POST", "/api/search/re-init")
    print("objets de test supprimés, recherche réindexée")
print(f"{sum(r['conforme'] for r in results)}/{len(results)} conformes")
