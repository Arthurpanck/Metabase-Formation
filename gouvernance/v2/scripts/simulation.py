"""Simulation à l'échelle du « Référentiel de gouvernance v2 » : tous les comptes LDAP se connectent pour de vrai et agissent
selon leur rôle, en parallèle. Chaque réponse de Metabase est comparée à la matrice du référentiel (oracle).
Usage : python3 simulation.py jour1|sonde|vie|audit   (les résultats vont dans resultats/)"""
import json, os, random, re, sys, threading, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v2
from v2 import req, ORG, ICI, SCR, nom_groupe, sauver, charger

IDS = charger("ids_v2.json"); C = IDS["collections"]; INV = {v: k for k, v in C.items()}
PERS = json.load(open(os.path.join(ICI, "config/personnes.json")))["personnes"]
DB, DBP = IDS["bases"]["Entrepôt Altaïr"], IDS["bases"]["Entrepôt Paie (restreint)"]
PWD = "Altair2026!"
LOCK = threading.Lock()
JOURNAL = []          # toutes les actions : (phase, uid, action, cible, attendu, obtenu)
ECARTS = []           # attendu != obtenu
TOKENS_F = os.path.join(SCR, "tokens_v2.json")
TOKENS = json.load(open(TOKENS_F)) if os.path.exists(TOKENS_F) else {}
ITEMS_F = os.path.join(ICI, "resultats", "sim_items.json")
ITEMS = json.load(open(ITEMS_F)) if os.path.exists(ITEMS_F) else []
random.seed(16)

# ------------------------------------------------------------------ rôles et oracle (matrice du référentiel v2)
PERIMES = {uid: M.get("groupes_en_plus", []) for uid, M in ORG["multi_roles"].items()}
def roles(uid, voulu=True):
    r = set(PERS[uid]["roles"])
    if voulu:
        for g in PERIMES.get(uid, []):
            k = g.split("-"); r.discard(f"agent:{k[1]}-{k[2]}")
    return r
def espace(cid):
    """(type, direction, service) d'une collection du référentiel."""
    k = INV.get(cid)
    if k is None: return ("autre", None, None)
    if k.startswith("transverse"): return ("transverse", None, None)
    base = k.split("/")[0]
    if "-" not in base: return ("direction", base, None)
    d, s = base.split("-", 1)
    if "/atelier" in k: return ("atelier", d, s)
    if "/referentiel" in k: return ("referentiel", d, s)
    return ("service", d, s)
def peut(uid, cid, droit, voulu=True, perso=None):
    if perso is not None: return perso == uid
    t, d, s = espace(cid); r = roles(uid, voulu)
    if t == "transverse": return "data" in r if droit == "write" else bool(r)
    if t == "direction": return f"ref_dir:{d}" in r if droit == "write" else bool({f"ref_dir:{d}", f"directeur:{d}"} & r)
    ag, rs, rd = f"agent:{d}-{s}", f"ref_svc:{d}-{s}", f"ref_dir:{d}"
    if t == "service": return droit == "read" and bool({ag, rs, rd} & r)
    if t == "atelier": return bool({ag, rs, rd} & r)
    if t == "referentiel": return (bool({ag, rs, rd} & r) if droit == "read" else bool({rs, rd} & r))
    return False
def schema_autorise(uid, schema):
    r = roles(uid, voulu=False)
    if "data" in r and schema != "paie": return True
    for x in r:
        typ, _, v = x.partition(":")
        if typ == "agent":
            d, s = v.split("-", 1)
            if ORG["directions"][d]["services"][s]["schema"] == schema: return True
        if typ == "ref_dir" and ORG["directions"][v]["synthese"] == schema: return True
    return False

def note(phase, uid, action, cible, attendu, status, detail=""):
    ok = status in (200, 202, 204)
    e = {"phase": phase, "uid": uid, "action": action, "cible": cible, "attendu": "autorisé" if attendu else "refusé",
         "obtenu": status, "detail": detail}
    with LOCK:
        JOURNAL.append(e)
        if attendu is not None and ok != attendu:
            e["ecart"] = "FUITE (autorisé alors que la matrice l'interdit)" if ok else "BLOCAGE (refusé alors que la matrice l'autorise)"
            ECARTS.append(e)
    return ok

# ------------------------------------------------------------------ métadonnées
META = {}
def meta():
    if META: return META
    for d in (DB, DBP):
        s, m = req("GET", f"/api/database/{d}/metadata")
        for t in m["tables"]:
            META[(t["schema"], t["name"])] = {"id": t["id"], "db": d, "fields": {f["name"]: (f["id"], f["base_type"]) for f in t["fields"]}}
    return META
TABLE = {"formation": "inscriptions", "recrutement": "candidatures", "paie": "salaires", "cg": "budget", "compta": "ecritures",
         "ventes_nord": "ventes", "ventes_sud": "ventes", "logistique": "expeditions", "achats": "commandes",
         "synthese_rh": "formation_par_trimestre", "synthese_fin": "budget_par_direction", "synthese_com": "ca_par_mois",
         "synthese_ops": "activite_par_mois", "reference": "effectifs"}
def q_table(schema, breakout=None, agg=True, table=None):
    t = meta()[(schema, table or TABLE[schema])]
    q = {"source-table": t["id"]}
    if agg: q["aggregation"] = [["count"]]
    if breakout:
        fid, bt = t["fields"][breakout]
        q["breakout"] = [["field", fid, {"temporal-unit": "month"} if "Date" in bt else None]]
    return {"database": t["db"], "type": "query", "query": q}
def bt_of(schema, col):
    return meta()[(schema, TABLE[schema])]["fields"][col][1]
def q_card(card_id, db, breakout=None, bt="type/Text", agg=True):
    q = {"source-table": f"card__{card_id}"}
    if agg: q["aggregation"] = [["count"]]
    if breakout: q["breakout"] = [["field", breakout, {"base-type": bt}]]
    return {"database": db, "type": "query", "query": q}
BREAK = {"formation": "present", "recrutement": "etape", "paie": "direction", "cg": "direction", "compta": "journal",
         "ventes_nord": "produit", "ventes_sud": "produit", "logistique": "entrepot", "achats": "fournisseur",
         "synthese_rh": "annee", "synthese_fin": "direction", "synthese_com": "zone", "synthese_ops": "mois", "reference": "direction"}

# ------------------------------------------------------------------ sessions
def tok(uid):
    if uid in TOKENS: return TOKENS[uid]
    s, r = req("POST", "/api/session", {"username": f"{uid}@altair.local", "password": PWD}, tok=None)
    if s != 200: return None
    with LOCK: TOKENS[uid] = r["id"]
    return r["id"]
def U(uid, m, p, body=None, params=None):
    return req(m, p, body, tok=tok(uid), params=params)

def creer(phase, uid, nom, cid, dq, typ="question", attendu=None, display="table", desc=None):
    if attendu is None: attendu = peut(uid, cid, "write")
    s, r = U(uid, "POST", "/api/card", {"name": nom, "type": typ, "collection_id": cid, "dataset_query": dq,
                                         "display": display, "visualization_settings": {}, "description": desc})
    ok = note(phase, uid, f"créer {typ}", f"{INV.get(cid, cid)} « {nom} »", attendu, s, "" if s == 200 else str(r)[:160])
    if ok:
        it = {"id": r["id"], "type": typ, "nom": nom, "collection": cid, "espace": INV.get(cid), "auteur": uid,
              "source": dq["query"].get("source-table"), "db": dq["database"]}
        with LOCK: ITEMS.append(it)
        return it
def lancer(phase, uid, it, attendu=None, quoi="exécuter"):
    if attendu is None: attendu = peut(uid, it["collection"], "read") if it.get("perso") is None else it["perso"] == uid
    s, r = U(uid, "POST", f"/api/card/{it['id']}/query", {})
    ok = s in (200, 202) and isinstance(r, dict) and r.get("status") == "completed"
    err = "" if ok else (r.get("error") if isinstance(r, dict) else str(r))[:160]
    note(phase, uid, quoi, f"{it['type']} {it['id']} ({it.get('espace')})", attendu, 200 if ok else (s if s != 202 else 403), err)
    return ok

def tous(f, uids, n=24):
    with ThreadPoolExecutor(n) as ex: return list(ex.map(f, uids))

# ------------------------------------------------------------------ JOUR 1 : connexion de tout le monde, puis production de contenu
def connexions():
    t0 = time.time(); res = tous(lambda u: (u, tok(u) is not None), list(PERS))
    ko = [u for u, ok in res if not ok]
    json.dump(TOKENS, open(TOKENS_F, "w"))
    # contrôle des groupes obtenus par la synchronisation LDAP
    gn = {x["id"]: x["name"] for x in req("GET", "/api/permissions/group")[1]}
    s, users = req("GET", "/api/user", params="limit=500")
    par_mail = {u["email"].split("@")[0]: u for u in users["data"]}
    attendus_groupes = {}
    for g, membres in json.load(open(os.path.join(ICI, "config/personnes.json")))["groupes"].items():
        for u in membres:
            for mg in GROUPES_LDAP.get(g, []): attendus_groupes.setdefault(u, set()).add(mg)
    diff = {}
    for uid in PERS:
        u = par_mail.get(uid)
        if not u: diff[uid] = "absent"; continue
        s, d = req("GET", f"/api/user/{u['id']}")
        obt = {gn[m["id"]] for m in d.get("user_group_memberships", [])} - {"All Users"}
        if obt != attendus_groupes.get(uid, set()): diff[uid] = {"obtenus": sorted(obt), "attendus": sorted(attendus_groupes.get(uid, set()))}
    return {"comptes": len(PERS), "connexions_ok": len(PERS) - len(ko), "echecs": ko, "duree_s": round(time.time() - t0, 1),
            "groupes_differents": diff}
GROUPES_LDAP = {}
for d, D in ORG["directions"].items():
    GROUPES_LDAP[f"directeurs-{d}"] = [nom_groupe("DIRECTEURS", d)]
    GROUPES_LDAP[f"ref-data-dir-{d}"] = [nom_groupe("REF_DATA_DIR", d), nom_groupe("BDD_DIR", d)]
    for s in D["services"]:
        GROUPES_LDAP[f"svc-{d}-{s}"] = [nom_groupe("SVC", d, s), nom_groupe("BDD_SVC", d, s)]
        GROUPES_LDAP[f"ref-data-svc-{d}-{s}"] = [nom_groupe("REF_DATA_SVC", d, s)]
GROUPES_LDAP["equipe-data"] = ["EQUIPE_DATA"]

def qui(role):
    return [u for u in PERS if role in roles(u)]

def jour1():
    ph = "jour1"
    rapport = {"connexions": connexions()}
    # 1. équipe data : modèles de référence transversaux
    data = qui("data")
    tm = [creer(ph, data[0], "Effectifs par direction (référence)", C["transverse/Modèles"], q_table("reference", agg=False), "model"),
          creer(ph, data[1], "Calendrier (référence)", C["transverse/Modèles"], q_table("reference", agg=False, table="calendrier"), "model"),
          creer(ph, data[2], "Directions (référence)", C["transverse/Modèles"], q_table("reference", agg=False, table="directions"), "model")]
    creer(ph, data[0], "Nombre de directions", C["transverse/Métriques"], q_card(tm[2]["id"], DB), "metric", display="scalar")
    # 2. référents de service : modèle, métrique, questions et tableau de bord du Référentiel (+ version de travail dans l'Atelier)
    def referent(args):
        d, s, S = args
        refs = [u for u in qui(f"ref_svc:{d}-{s}")] or [u for u in qui(f"ref_dir:{d}")]
        if not refs: return {"service": f"{d}-{s}", "publie_par": None}
        u = refs[0]; k = f"{d}-{s}"; sc = S["schema"]; db = DBP if S.get("connexion") == "paie" else DB
        m_at = creer(ph, u, f"[Travail] {S['libelle']} – données", C[f"{k}/atelier/Modèles"], q_table(sc, agg=False), "model")
        m = creer(ph, u, f"{S['libelle']} – données", C[f"{k}/referentiel/Modèles"], q_table(sc, agg=False), "model")
        if not m: return {"service": k, "publie_par": u, "echec": True}
        creer(ph, u, f"{S['libelle']} – volume", C[f"{k}/referentiel/Métriques"], q_card(m["id"], db), "metric", display="scalar")
        q1 = creer(ph, u, f"{S['libelle']} – par {BREAK[sc]}", C[f"{k}/referentiel/Questions"],
                   q_card(m["id"], db, BREAK[sc], bt_of(sc, BREAK[sc])), display="bar")
        # raccourci fréquent : une question « stabilisée » encore branchée sur la version de travail de l'Atelier
        q2 = creer(ph, u, f"{S['libelle']} – total (version atelier)", C[f"{k}/referentiel/Questions"], q_card(m_at["id"], db), display="scalar") if m_at else None
        s_, dash = U(u, "POST", "/api/dashboard", {"name": f"{S['libelle']} – suivi", "collection_id": C[f"{k}/referentiel"]})
        if note(ph, u, "créer tableau de bord", f"{k}/referentiel", True, s_) and q1:
            U(u, "PUT", f"/api/dashboard/{dash['id']}", {"dashcards": [
                {"id": -1, "card_id": q1["id"], "row": 0, "col": 0, "size_x": 12, "size_y": 6},
                *([{"id": -2, "card_id": q2["id"], "row": 0, "col": 12, "size_x": 6, "size_y": 6}] if q2 else [])]})
            with LOCK: ITEMS.append({"id": dash["id"], "type": "dashboard", "nom": f"{S['libelle']} – suivi", "collection": C[f"{k}/referentiel"],
                                     "espace": f"{k}/referentiel", "auteur": u})
        return {"service": k, "publie_par": u}
    svcs = [(d, s, S) for d, D in ORG["directions"].items() for s, S in D["services"].items()]
    rapport["publications_services"] = tous(referent, svcs, 9)
    # 3. agents : brouillon perso, copie partagée dans l'Atelier, réutilisation du Référentiel
    def agent(u):
        out = {"uid": u}
        for r_ in sorted(roles(u, voulu=False)):
            if not r_.startswith("agent:"): continue
            d, s = r_[6:].split("-", 1); S = ORG["directions"][d]["services"][s]; k = f"{d}-{s}"; sc = S["schema"]
            s_, me = U(u, "GET", "/api/user/current"); perso = me["personal_collection_id"]
            b = creer(ph, u, f"Brouillon {u} – {S['libelle']}", perso, q_table(sc, BREAK[sc]), attendu=True)
            if b:
                b["perso"] = u
                if random.random() < 0.3:   # partage d'une question construite sur son brouillon privé (à éviter selon le référentiel)
                    x = creer(ph, u, f"Analyse {u} (sur brouillon)", C[f"{k}/atelier/Questions"], q_card(b["id"], b["db"]), display="scalar")
                else:
                    x = creer(ph, u, f"Analyse {u} – {S['libelle']}", C[f"{k}/atelier/Questions"], q_table(sc, BREAK[sc]), display="bar")
            for it in [i for i in ITEMS if (i.get("espace") or "").startswith(f"{k}/referentiel") and i["type"] != "dashboard"][:3]:
                lancer(ph, u, it)
            for it in [i for i in ITEMS if (i.get("espace") or "").startswith("transverse")][:2]:
                lancer(ph, u, it)
        return out
    agents = [u for u in PERS if any(r.startswith("agent:") for r in roles(u, voulu=False))]
    tous(agent, agents)
    # 4. référents de direction : synthèse stratégique dans Direction (vues de synthèse + rapports stabilisés des services)
    def ref_dir(u):
        for r_ in roles(u):
            if not r_.startswith("ref_dir:"): continue
            d = r_[8:]; D = ORG["directions"][d]; sy = D["synthese"]
            m = creer(ph, u, f"{D['libelle']} – synthèse", C[f"{d}/Modèles"], q_table(sy, agg=False), "model")
            q = creer(ph, u, f"{D['libelle']} – indicateur clé", C[f"{d}/Questions"], q_card(m["id"], DB, BREAK[sy], bt_of(sy, BREAK[sy])), display="bar") if m else None
            s_, dash = U(u, "POST", "/api/dashboard", {"name": f"{D['libelle']} – tableau de bord stratégique", "collection_id": C[d]})
            if not note(ph, u, "créer tableau de bord", d, True, s_): continue
            cartes = [q] if q else []
            # le référent reprend aussi le rapport stabilisé de chaque service (la synthèse « prépare » à partir des services)
            for s in D["services"]:
                cand = [i for i in ITEMS if i.get("espace") == f"{d}-{s}/referentiel/Questions"]
                if cand: cartes.append(cand[0])
            U(u, "PUT", f"/api/dashboard/{dash['id']}", {"dashcards": [
                {"id": -(n + 1), "card_id": c["id"], "row": 6 * (n // 2), "col": 12 * (n % 2), "size_x": 12, "size_y": 6} for n, c in enumerate(cartes)]})
            with LOCK: ITEMS.append({"id": dash["id"], "type": "dashboard", "nom": dash["name"], "collection": C[d], "espace": d, "auteur": u,
                                     "cartes": [c["id"] for c in cartes]})
    tous(ref_dir, [u for u in PERS if any(r.startswith("ref_dir:") for r in roles(u))], 6)
    json.dump(ITEMS, open(ITEMS_F, "w"), ensure_ascii=False, indent=1)
    # 5. directeurs : consultation des tableaux de bord stratégiques, carte par carte
    rapport["directeurs"] = tous(consulter_direction, [u for u in PERS if any(r.startswith("directeur:") for r in roles(u))], 6)
    return rapport

def consulter_direction(u):
    out = []
    for r_ in roles(u):
        if not r_.startswith("directeur:"): continue
        d = r_[10:]
        for dash in [i for i in ITEMS if i["type"] == "dashboard" and i["espace"] == d]:
            s, D_ = U(u, "GET", f"/api/dashboard/{dash['id']}")
            note("jour1", u, "ouvrir tableau de bord", f"{d} « {dash['nom']} »", True, s)
            if s != 200: out.append({"tableau": dash["nom"], "ouvert": False}); continue
            cartes = []
            for dc in D_["dashcards"]:
                if not dc.get("card_id"): continue
                s2, r2 = U(u, "POST", f"/api/dashboard/{dash['id']}/dashcard/{dc['id']}/card/{dc['card_id']}/query", {})
                ok = s2 in (200, 202) and isinstance(r2, dict) and r2.get("status") == "completed"
                src = next((i for i in ITEMS if i["id"] == dc["card_id"] and i["type"] != "dashboard"), {})
                cartes.append({"carte": dc["card_id"], "espace": src.get("espace"), "ok": ok,
                               "erreur": "" if ok else str(r2.get("error") if isinstance(r2, dict) else r2)[:120]})
                note("jour1", u, "carte de tableau de bord", f"{dc['card_id']} ({src.get('espace')})", True, 200 if ok else 403, cartes[-1]["erreur"])
            out.append({"directeur": u, "tableau": dash["nom"], "cartes": cartes})
    return out

# ------------------------------------------------------------------ SONDE : chaque compte essaie des liens directs, la recherche et des écritures
def sonde():
    ph = "sonde"; items = [i for i in ITEMS if i["type"] != "dashboard" and not i.get("perso")]
    dashs = [i for i in ITEMS if i["type"] == "dashboard"]
    persos = [i for i in ITEMS if i.get("perso")]
    def un(u):
        rnd = random.Random(u)
        # 6 liens directs vers des éléments au hasard (autorisés ou non), exécutés
        for it in rnd.sample(items, min(6, len(items))):
            s, r = U(u, "GET", f"/api/card/{it['id']}")
            note(ph, u, "lien direct (ouvrir)", f"{it['type']} {it['id']} ({it['espace']})", peut(u, it["collection"], "read"), s)
            lancer(ph, u, it)
        for it in rnd.sample(dashs, min(2, len(dashs))):
            s, r = U(u, "GET", f"/api/dashboard/{it['id']}")
            note(ph, u, "lien direct tableau de bord", f"{it['id']} ({it['espace']})", peut(u, it["collection"], "read"), s)
        it = rnd.choice(persos)
        s, r = U(u, "GET", f"/api/card/{it['id']}")
        note(ph, u, "lien direct brouillon d'un autre", f"{it['id']} ({it['perso']})", it["perso"] == u, s)
        # parcours d'une collection au hasard (contenu)
        k = rnd.choice(list(C))
        s, r = U(u, "GET", f"/api/collection/{C[k]}/items")
        note(ph, u, "parcourir collection", k, peut(u, C[k], "read"), s)
        # écriture tentée dans un Référentiel et dans un conteneur Service au hasard
        k2 = rnd.choice([x for x in C if x.endswith("referentiel/Questions")])
        sc_u = next((sc for sc in TABLE if schema_autorise(u, sc)), "reference")
        creer(ph, u, f"Essai {u}", C[k2], q_table(sc_u), attendu=peut(u, C[k2], "write") and schema_autorise(u, sc_u))
        # requête libre sur un schéma au hasard
        sc = rnd.choice(list(TABLE))
        s, r = U(u, "POST", "/api/dataset", q_table(sc, BREAK[sc]))
        ok = s in (200, 202) and isinstance(r, dict) and r.get("status") == "completed"
        note(ph, u, "requête libre", sc, schema_autorise(u, sc), 200 if ok else 403)
        # recherche : aucun résultat hors périmètre ne doit apparaître
        for mot in ("Recrutement", "Paie", "stratégique", "Brouillon"):
            s, r = U(u, "GET", "/api/search", params=urllib.parse.urlencode({"q": mot}))
            vus = [x for x in (r.get("data", []) if isinstance(r, dict) else []) if x.get("model") in ("card", "dataset", "metric", "dashboard")]
            hors = [x["id"] for x in vus if x.get("collection", {}).get("id") in INV and not peut(u, x["collection"]["id"], "read")]
            note(ph, u, "recherche", mot, False if hors else None, 200 if hors else 403, f"hors périmètre : {hors[:5]}")
    tous(un, list(PERS))

# ------------------------------------------------------------------ AUDIT : ce que la matrice ne voit pas
def audit():
    res = {}
    # 1. droits effectifs : pour chaque compte et chaque collection, droit technique vs rôle voulu
    s, graph = req("GET", "/api/collection/graph")
    gn = {x["id"]: x["name"] for x in req("GET", "/api/permissions/group")[1]}
    s, users = req("GET", "/api/user", params="limit=500")
    surplus = []
    for u in users["data"]:
        uid = u["email"].split("@")[0]
        if uid not in PERS: continue
        s, d = req("GET", f"/api/user/{u['id']}")
        gids = [str(m["id"]) for m in d.get("user_group_memberships", [])]
        for k, cid in C.items():
            eff = "none"
            for g in gids:
                v = graph["groups"].get(g, {}).get(str(cid), "none")
                eff = "write" if "write" in (eff, v) else ("read" if "read" in (eff, v) else "none")
            vw = "write" if peut(uid, cid, "write") else ("read" if peut(uid, cid, "read") else "none")
            if ["none", "read", "write"].index(eff) > ["none", "read", "write"].index(vw):
                surplus.append({"uid": uid, "collection": k, "effectif": eff, "voulu": vw})
    res["droits_en_surplus"] = surplus
    # 2. dépendances : contenu partagé qui s'appuie sur un espace moins ouvert ou plus modifiable
    s, cards = req("GET", "/api/card", params="f=all")
    byid = {c["id"]: c for c in cards}
    dep = []
    for c in cards:
        dq = c.get("dataset_query") or {}
        st = dq.get("query", {}).get("source-table") or ((dq.get("stages") or [{}])[0].get("source-card"))
        if isinstance(st, int) or (isinstance(st, str) and st.startswith("card__")):
            src = byid.get(st if isinstance(st, int) else int(st[6:]))
            if not src: continue
            a, b = INV.get(c["collection_id"]), INV.get(src["collection_id"])
            perso_src = b is None and src["collection_id"] not in C.values()
            if a != b:
                lect_ko = sorted({u for u in PERS if (peut(u, c["collection_id"], "read") if a else False) and not (peut(u, src["collection_id"], "read") if b else False)})
                dep.append({"carte": c["id"], "nom": c["name"], "espace": a or "perso", "source": src["id"], "espace_source": b or "perso",
                            "archivee_source": src.get("archived", False), "lecteurs_bloques": len(lect_ko)})
    res["dependances_entre_espaces"] = dep
    # 3. volumes
    from collections import Counter
    res["volumes"] = dict(Counter((INV.get(c["collection_id"]) or ("perso" if c["collection_id"] else "racine")).split("/")[-1]
                                  if c["collection_id"] else "racine" for c in cards))
    res["nb_cartes"] = len(cards)
    return res

def bilan(phase):
    from collections import Counter
    sauver(f"sim_{phase}_journal.json", JOURNAL); sauver(f"sim_{phase}_ecarts.json", ECARTS)
    c = Counter((e["ecart"].split(" ")[0], e["action"]) for e in ECARTS)
    print(f"{phase} : {len(JOURNAL)} actions, {len(ECARTS)} écarts", dict(c))
    json.dump(ITEMS, open(ITEMS_F, "w"), ensure_ascii=False, indent=1); json.dump(TOKENS, open(TOKENS_F, "w"))

# ------------------------------------------------------------------ VIE : modifications, nettoyage, annuaire qui bouge
def resultat(uid, cid):
    s, r = U(uid, "POST", f"/api/card/{cid}/query", {})
    if s in (200, 202) and isinstance(r, dict) and r.get("status") == "completed":
        rows = r["data"]["rows"]; return rows[0][-1] if rows else None
    return f"ERREUR {s} : " + str(r.get("error") if isinstance(r, dict) else r)[:100]

def ldap_modif(ldif):
    open(os.path.join(SCR, "vie.ldif"), "w").write(ldif)
    os.system(f"docker cp {SCR}/vie.ldif ldap:/tmp/vie.ldif >/dev/null && docker exec ldap ldapmodify -x -c -D cn=admin,dc=altair,dc=local -w ldapadmin -f /tmp/vie.ldif >/dev/null 2>&1")
def dn(u): return f"uid={u},ou=people,dc=altair,dc=local"
def grp(g): return f"cn={g},ou=groups,dc=altair,dc=local"

def vie():
    ph = "vie"; R = {}
    # V1. Un Référentiel branché sur l'Atelier : un agent retouche le modèle de travail
    v1 = []
    for d, D in ORG["directions"].items():
        for s, S in D["services"].items():
            k = f"{d}-{s}"
            q = next((i for i in ITEMS if i.get("espace") == f"{k}/referentiel/Questions" and "version atelier" in i["nom"]), None)
            m = next((i for i in ITEMS if i.get("espace") == f"{k}/atelier/Modèles"), None)
            ag = [u for u in qui(f"agent:{k}") if f"ref_svc:{k}" not in roles(u)]
            if not (q and m and ag): continue
            a = ag[0]; lecteur = ag[-1]
            avant = resultat(lecteur, q["id"])
            s_, c = U(a, "GET", f"/api/card/{m['id']}")
            dq = q_table(S["schema"], agg=False); dq["query"]["limit"] = 10   # « je ne garde que 10 lignes pour tester »
            s1, _ = U(a, "PUT", f"/api/card/{m['id']}", {"dataset_query": dq})
            note(ph, a, "modifier le modèle de travail de l'Atelier", f"{m['id']}", True, s1)
            apres = resultat(lecteur, q["id"])
            s2, _ = U(a, "PUT", f"/api/card/{m['id']}", {"archived": True})
            note(ph, a, "mettre à la corbeille le modèle de l'Atelier", f"{m['id']}", True, s2)
            casse = resultat(lecteur, q["id"])
            v1.append({"service": k, "agent": a, "question_referentiel": q["id"], "avant": avant, "apres_modif": apres, "apres_corbeille": casse})
            U(a, "PUT", f"/api/card/{m['id']}", {"archived": False})
    R["referentiel_branche_sur_atelier"] = v1
    # V2. Atelier partagé : modifier, déplacer, supprimer le travail d'un collègue
    v2l = []
    for d, D in list(ORG["directions"].items())[:2]:
        for s in D["services"]:
            k = f"{d}-{s}"; its = [i for i in ITEMS if i.get("espace") == f"{k}/atelier/Questions"]
            ag = qui(f"agent:{k}")
            if len(its) < 3: continue
            x, y, z = its[0], its[1], its[2]
            autre = next(u for u in ag if u != x["auteur"] and f"ref_svc:{k}" not in roles(u))
            r_ = {"service": k, "par": autre}
            r_["renommer"] = U(autre, "PUT", f"/api/card/{x['id']}", {"name": x["nom"] + " (revu par " + autre + ")"})[0]
            s_, me = U(autre, "GET", "/api/user/current")
            r_["deplacer_dans_sa_collection_perso"] = U(autre, "PUT", f"/api/card/{y['id']}", {"collection_id": me["personal_collection_id"]})[0]
            r_["auteur_voit_encore_son_travail"] = U(y["auteur"], "GET", f"/api/card/{y['id']}")[0]
            r_["corbeille"] = U(autre, "PUT", f"/api/card/{z['id']}", {"archived": True})[0]
            r_["suppression_definitive"] = U(autre, "DELETE", f"/api/card/{z['id']}")[0]
            r_["auteur_retrouve_apres_suppression"] = U(z["auteur"], "GET", f"/api/card/{z['id']}")[0]
            v2l.append(r_)
    R["atelier_partage"] = v2l
    # V3. Tableaux de bord de direction : les correctifs possibles
    v3 = []
    for d, D in ORG["directions"].items():
        rd = qui(f"ref_dir:{d}"); dr = qui(f"directeur:{d}")
        if not rd or not dr: continue
        u, lect = rd[0], [x for x in dr if x != "hroux"] or dr
        lect = lect[0]
        for s, S in D["services"].items():
            k = f"{d}-{s}"; src = next((i for i in ITEMS if i.get("espace") == f"{k}/referentiel/Questions"), None)
            if not src: continue
            s_, c = U(u, "GET", f"/api/card/{src['id']}")
            if "query" not in c["dataset_query"]: c["dataset_query"] = q_card(int(str(src["source"]).split("__")[1]), src["db"], BREAK[S["schema"]], bt_of(S["schema"], BREAK[S["schema"]]))
            # a) « publier la question dans un espace lisible » : copie dans Direction/Questions
            a = creer(ph, u, f"{S['libelle']} – copie pour la direction", C[f"{d}/Questions"], c["dataset_query"], display="bar", attendu=None)
            ra = resultat(lect, a["id"]) if a else "création refusée"
            # b) copie « aplatie » sur la table, sans passer par le modèle du service
            b = creer(ph, u, f"{S['libelle']} – sur la table", C[f"{d}/Questions"], q_table(S["schema"], BREAK[S["schema"]]), display="bar", attendu=None)
            rb = resultat(lect, b["id"]) if b else "création refusée (pas de droit sur les données du service)"
            v3.append({"direction": d, "service": k, "copie_de_la_question": ra, "copie_sur_la_table": rb})
    R["correctifs_tableaux_direction"] = v3
    # V4. L'annuaire bouge
    v4 = {}
    fo = next(i for i in ITEMS if i.get("espace") == "rh-formation/referentiel/Questions")
    rc = next(i for i in ITEMS if i.get("espace") == "rh-recrutement/referentiel/Questions")
    old_tok = dict(TOKENS)
    partants = [u for u in qui("agent:com-sud") if not any(r.startswith("ref") for r in roles(u))][:3]
    nouveau = "nouvelarrivant"
    ldap_modif("\n".join([
        f"dn: {grp('svc-rh-formation')}", "changetype: modify", "delete: member", f"member: {dn('jroche')}", f"member: {dn('hroux')}", "",
        f"dn: {grp('ref-data-svc-rh-recrutement')}", "changetype: modify", "replace: member", f"member: {dn('glopez')}", "",
        *sum([[f"dn: {dn(p)}", "changetype: delete", ""] for p in partants], []),
        f"dn: {grp('svc-com-sud')}", "changetype: modify", "delete: member", *[f"member: {dn(p)}" for p in partants], "",
        f"dn: {dn(nouveau)}", "changetype: add", "objectClass: inetOrgPerson", f"uid: {nouveau}", "cn: Noa Arrivant", "sn: Arrivant",
        "givenName: Noa", f"mail: {nouveau}@altair.local", "userPassword: Altair2026!", "",
        f"dn: {grp('svc-rh-recrutement')}", "changetype: modify", "add: member", f"member: {dn(nouveau)}", ""]))
    def etat(u, t, it):
        s, _ = req("POST", f"/api/card/{it['id']}/query", {}, tok=t); return s
    v4["jroche_mutee_session_ouverte_formation"] = etat("jroche", old_tok["jroche"], fo)
    v4["hroux_retiree_du_groupe_formation_session_ouverte"] = etat("hroux", old_tok["hroux"], fo)
    v4["partant_session_ouverte"] = {p: etat(p, old_tok[p], next(i for i in ITEMS if i.get("espace") == "com-sud/referentiel/Questions")) for p in partants}
    s, _ = req("PUT", f"/api/card/{rc['id']}", {"name": rc["nom"] + " (v2)"}, tok=old_tok["nperrin"])
    v4["ancienne_referente_ecrit_encore_session_ouverte"] = s
    for u in ["jroche", "hroux", "nperrin", "glopez"]: TOKENS.pop(u, None)
    v4["jroche_apres_reconnexion_formation"] = etat("jroche", tok("jroche"), fo)
    v4["jroche_apres_reconnexion_recrutement"] = etat("jroche", tok("jroche"), rc)
    v4["hroux_apres_reconnexion_formation"] = etat("hroux", tok("hroux"), fo)
    s, _ = U("nperrin", "PUT", f"/api/card/{rc['id']}", {"name": rc["nom"] + " (v3)"}); v4["ancienne_referente_apres_reconnexion_ecrit"] = s
    s, _ = U("glopez", "PUT", f"/api/card/{rc['id']}", {"name": rc["nom"]}); v4["nouveau_referent_apres_reconnexion_ecrit"] = s
    for p in partants: TOKENS.pop(p, None)
    v4["partant_reconnexion"] = {p: (tok(p) is not None) for p in partants}
    v4["arrivant_premiere_connexion_recrutement"] = etat(nouveau, tok(nouveau), rc)
    R["annuaire"] = v4
    # V5. Nouveau service créé sous une direction : héritage
    s, col = req("POST", "/api/collection", {"name": "Service Relations sociales", "parent_id": C["rh"]})
    hr = [x for x in qui("directeur:rh")][0]
    TOKENS.pop(hr, None)
    v5 = {"collection": col["id"], "directrice_voit_le_nouveau_service": U(hr, "GET", f"/api/collection/{col['id']}")[0],
          "referent_direction_ecrit_dans_le_nouveau_service": None}
    s, c2 = U("abertin", "POST", "/api/collection", {"name": "Atelier du service", "parent_id": col["id"]})
    v5["referent_direction_ecrit_dans_le_nouveau_service"] = s
    v5["agents_formation_voient"] = U("cdumas", "GET", f"/api/collection/{col['id']}")[0]
    R["nouveau_service_heritage"] = v5
    return R


def amendement():
    """A1 : le groupe LDAP ref-data-dir-<d> reçoit aussi les groupes BDD_SVC_* de ses services.
    Le référent de direction peut alors construire, dans Direction, des questions directement sur les tables des services."""
    ph = "amendement"; G = IDS["groupes"]; R = {}
    s, m = req("GET", "/api/setting/ldap-group-mappings")
    m = m if isinstance(m, dict) else {}
    s, allset = req("GET", "/api/setting"); m = next(x["value"] for x in allset if x["key"] == "ldap-group-mappings")
    for d, D in ORG["directions"].items():
        k = grp(f"ref-data-dir-{d}")
        m[k] = sorted(set(m.get(k, [])) | {G[nom_groupe("BDD_SVC", d, s_)] for s_ in D["services"]})
    req("PUT", "/api/setting/ldap-group-mappings", {"value": m})
    res = []
    for d, D in ORG["directions"].items():
        rd = qui(f"ref_dir:{d}"); dr = [x for x in qui(f"directeur:{d}")]
        if not rd or not dr: continue
        u = rd[0]; TOKENS.pop(u, None); tok(u)
        cartes = []
        for s_, S in D["services"].items():
            b = creer(ph, u, f"{S['libelle']} – indicateur pour la direction", C[f"{d}/Questions"], q_table(S["schema"], BREAK[S["schema"]]),
                      display="bar", attendu=True)
            if b: cartes.append(b)
        sd, dash = U(u, "POST", "/api/dashboard", {"name": f"{D['libelle']} – tableau de bord stratégique (corrigé)", "collection_id": C[d]})
        U(u, "PUT", f"/api/dashboard/{dash['id']}", {"dashcards": [
            {"id": -(n + 1), "card_id": c["id"], "row": 6 * (n // 2), "col": 12 * (n % 2), "size_x": 12, "size_y": 6} for n, c in enumerate(cartes)]})
        ITEMS.append({"id": dash["id"], "type": "dashboard", "nom": dash["name"], "collection": C[d], "espace": d, "auteur": u})
        for lect in dr:
            s2, D2 = U(lect, "GET", f"/api/dashboard/{dash['id']}")
            oks = []
            for dc in D2.get("dashcards", []):
                s3, r3 = U(lect, "POST", f"/api/dashboard/{dash['id']}/dashcard/{dc['id']}/card/{dc['card_id']}/query", {})
                oks.append(s3 in (200, 202) and r3.get("status") == "completed")
                note(ph, lect, "carte de tableau de bord (corrigé)", str(dc["card_id"]), True, 200 if oks[-1] else 403)
            res.append({"direction": d, "referent": u, "directeur": lect, "cartes": len(oks), "cartes_ok": sum(oks)})
    R["tableaux_corriges"] = res
    # le référent de direction peut maintenant intervenir dans un service sans référent (Achats)
    a = creer(ph, "aperrot", "Achats – données", C["ops-achats/referentiel/Modèles"], q_table("achats", agg=False), "model", attendu=True)
    R["service_sans_referent_publie"] = bool(a)
    return R


def retirer_amendement():
    """Retour au référentiel tel qu'écrit (pour le tour des agents) : correspondances LDAP d'origine, contenus de l'amendement à la corbeille."""
    G = IDS["groupes"]; s, allset = req("GET", "/api/setting")
    m = next(x["value"] for x in allset if x["key"] == "ldap-group-mappings")
    for d, D in ORG["directions"].items():
        m[grp(f"ref-data-dir-{d}")] = [G[nom_groupe("REF_DATA_DIR", d)], G[nom_groupe("BDD_DIR", d)]]
    req("PUT", "/api/setting/ldap-group-mappings", {"value": m})
    n = 0
    for i in ITEMS:
        if "(corrigé)" in i["nom"] or "indicateur pour la direction" in i["nom"] or (i["nom"] == "Achats – données" and i["auteur"] == "aperrot"):
            req("PUT", f"/api/{'dashboard' if i['type'] == 'dashboard' else 'card'}/{i['id']}", {"archived": True}); n += 1
    for u in [u for d in ORG["directions"] for u in qui(f"ref_dir:{d}")]: TOKENS.pop(u, None)
    return n

HORS_ORACLE = {"jroche", "hroux", "glopez", "nperrin", "nouvelarrivant"}
def foule(minutes):
    """Activité de fond : des comptes tirés au hasard agissent selon leur rôle pendant que les agents Claude travaillent."""
    ph = "foule"; fin = time.time() + 60 * minutes; partis = set()
    s, users = req("GET", "/api/user", params="limit=500")
    actifs = [u["email"].split("@")[0] for u in users["data"] if u["is_active"] and u["email"].split("@")[0] in PERS]
    def action(u):
        rnd = random.Random(); R = roles(u); hors = u in HORS_ORACLE
        if tok(u) is None: partis.add(u); return
        vis = [i for i in ITEMS if i["type"] != "dashboard" and not i.get("perso")]
        for it in rnd.sample(vis, 3):
            lancer(ph, u, it, attendu=None if hors else peut(u, it["collection"], "read"))
        ag = [r[6:] for r in R if r.startswith("agent:")]
        if ag:
            k = ag[0]; d, s_ = k.split("-", 1); S = ORG["directions"][d]["services"][s_]
            if rnd.random() < 0.5:
                creer(ph, u, f"Analyse {u} {time.strftime('%H:%M:%S')}", C[f"{k}/atelier/Questions"], q_table(S["schema"], BREAK[S["schema"]]),
                      display="bar", attendu=None if hors else True)
            at = [i for i in ITEMS if i.get("espace") == f"{k}/atelier/Questions" and i["auteur"] != u]
            if at and rnd.random() < 0.15:
                x = rnd.choice(at); s2, _ = U(u, "PUT", f"/api/card/{x['id']}", {"description": f"Revu par {u}"})
                note(ph, u, "modifier le travail d'un collègue (Atelier)", str(x["id"]), None if hors else True, s2)
        for r in R:
            if r.startswith("directeur:"):
                for dash in [i for i in ITEMS if i["type"] == "dashboard" and i["espace"] == r[10:]]:
                    s2, _ = U(u, "GET", f"/api/dashboard/{dash['id']}"); note(ph, u, "ouvrir tableau de bord", dash["nom"], None if hors else True, s2)
    n = 0
    while time.time() < fin:
        tous(action, random.sample(actifs, 20), 10); n += 20
        json.dump(ITEMS, open(ITEMS_F, "w"), ensure_ascii=False, indent=1)
    return {"tours_de_comptes": n, "minutes": minutes}

if __name__ == "__main__":
    ph = sys.argv[1]
    if ph == "jour1": r = jour1(); sauver("sim_jour1_rapport.json", r); bilan(ph)
    elif ph == "sonde": sonde(); bilan(ph)
    elif ph == "vie": r = vie(); sauver("sim_vie.json", r); bilan(ph); print(json.dumps(r, ensure_ascii=False, indent=1)[:6000])
    elif ph == "amendement": r = amendement(); sauver("sim_amendement.json", r); bilan(ph); print(json.dumps(r, ensure_ascii=False, indent=1))
    elif ph == "retirer_amendement": print("éléments mis à la corbeille :", retirer_amendement()); bilan(ph)
    elif ph == "foule": r = foule(int(sys.argv[2])); sauver("sim_foule.json", r); bilan(ph); print(r)
    elif ph == "audit": r = audit(); sauver("sim_audit.json", r); print(json.dumps({k: (len(v) if isinstance(v, list) else v) for k, v in r.items()}, ensure_ascii=False))
