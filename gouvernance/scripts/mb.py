#!/usr/bin/env python3
"""Client Metabase minimal pour les agents de simulation (API = ce que fait l'interface).

Usage : python3 mb.py --as <uid> [--journal DIR] <commande> [args]
Toutes les commandes écrivent une ligne JSON dans DIR/journal.jsonl (action, statut HTTP, résumé).
Commandes :
  login <mot_de_passe>                 se connecter (LDAP ou local)
  whoami                               qui suis-je, mes groupes
  collections                          arbre des collections visibles (+ droit d'écriture)
  items <collection_id|root|perso>     contenu d'une collection
  search <texte>                       recherche globale
  tables                               tables interrogeables (id, schéma.nom)
  fields <table_id|card__ID>           colonnes d'une table ou d'un modèle
  sql <collection_id> <nom> <requete_sql> [--display table|bar|line|scalar|pie] [--model] [--desc TXT]
  gui <collection_id> <nom> <table_id|card__ID> [--count] [--sum COL] [--group COL] [--filter COL=VAL]
                                       [--display ...] [--model] [--desc TXT]
  metric <collection_id> <nom> <card__ID> (--sum COL|--avg COL|--count|--ratio COL_A/COL_B) [--filter COL=VAL] [--exclude COL=VAL] [--desc TXT]
                                       (--ratio : somme de COL_A divisée par somme de COL_B, ex. loyer au m²)
                                       créer une métrique (toujours sur un modèle : card__ID)
  gui ... [--metric ID] [--avg COL]    utiliser une métrique (ou une moyenne) dans une question
          [--group "delegation,date_vente:month"]  plusieurs regroupements, par jour/semaine/mois/trimestre/année
          [--exclude COL=VAL]          exclure une valeur (combinable avec --filter)
  dup <card_id> <collection_id> [nouveau_nom]   dupliquer une question/métrique/modèle dans une collection
  pin <card|dashboard> <id> <position|0>        épingler (1 = en tête) ou désépingler (0)
  filtre <dashboard_id> <libellé> <colonne>     ajouter un filtre texte relié à toutes les cartes du tableau de bord
  dashrun <dashboard_id> [colonne=valeur]       exécuter toutes les cartes d'un tableau de bord (avec filtre)
  history <card|dashboard> <id>        historique des révisions
  revert <card|dashboard> <id> <revision_id>    revenir à une révision
  catalogue                            catalogue des éléments homologués (statut du contrôle quotidien)
  run <card_id>                        exécuter une question (5 premières lignes)
  show <card|dashboard|collection> <id>   détails
  dashboard <collection_id> <nom> [--desc TXT]   créer un tableau de bord
  add <dashboard_id> <card_id>         ajouter une question à un tableau de bord
  move <card|dashboard|collection> <id> <collection_id|root>
  rename <card|dashboard|collection> <id> <nouveau_nom>
  describe <card|dashboard|collection> <id> <description>
  archive <card|dashboard|collection> <id>     mettre à la corbeille
  restore <card|dashboard|collection> <id>
  mkcol <parent_id|root> <nom> [--desc TXT]    créer une sous-collection
  raw <METHODE> <chemin> [json]        appel d'API brut
"""
import json, os, sys, time, urllib.request, urllib.error

BASE = os.environ.get("MB_URL", "http://localhost:3000")
STATE = os.environ.get("MB_STATE", "/tmp/claude-0/s/773165298516/scratchpad/sessions")


def http(method, path, body=None, tok=None):
    data = json.dumps(body).encode() if body is not None else None
    h = {"Content-Type": "application/json"}
    if tok:
        h["X-Metabase-Session"] = tok
    r = urllib.request.Request(BASE + path, method=method, data=data, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=120) as f:
            raw = f.read()
            return f.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        raw = e.read().decode(errors="replace")
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, raw[:500]


class Client:
    def __init__(self, uid, journal):
        self.uid, self.journal = uid, journal
        os.makedirs(STATE, exist_ok=True)
        self.tokfile = os.path.join(STATE, uid + ".tok")
        self.tok = open(self.tokfile).read().strip() if os.path.exists(self.tokfile) else None

    def log(self, cmd, args, status, summary):
        if not self.journal:
            return
        os.makedirs(self.journal, exist_ok=True)
        with open(os.path.join(self.journal, "journal.jsonl"), "a") as f:
            f.write(json.dumps({"t": time.strftime("%H:%M:%S"), "user": self.uid, "cmd": cmd,
                                "args": args, "status": status, "summary": summary}, ensure_ascii=False) + "\n")

    def call(self, m, p, b=None):
        return http(m, p, b, self.tok)


def kind_path(kind):
    return {"card": "card", "question": "card", "model": "card", "dataset": "card", "metric": "card", "dashboard": "dashboard",
            "collection": "collection"}[kind]


def opt(args, name, default=None, flag=False):
    if name in args:
        i = args.index(name)
        if flag:
            args.pop(i)
            return True
        v = args[i + 1]
        del args[i:i + 2]
        return v
    return False if flag else default


def field_ref(c, source, col):
    """Retrouve une colonne par son nom dans une table ou un modèle."""
    if str(source).startswith("card__"):
        s, meta = c.call("GET", f"/api/card/{source[6:]}")
        cols = (meta or {}).get("result_metadata") or []
        for f in cols:
            if f["name"].lower() == col.lower() or (f.get("display_name") or "").lower() == col.lower():
                return ["field", f["name"], {"base-type": f.get("base_type", "type/Text")}]
    else:
        s, meta = c.call("GET", f"/api/table/{source}/query_metadata")
        for f in (meta or {}).get("fields", []):
            if f["name"].lower() == col.lower() or f["display_name"].lower() == col.lower():
                return ["field", f["id"], None]
    raise SystemExit(f"colonne introuvable : {col}")


def breakouts(c, src, spec):
    """--group "col1,col2:month" : plusieurs regroupements, unité de temps optionnelle (day, week, month, quarter, year)."""
    out = []
    for part in spec.split(","):
        name, _, unit = part.strip().partition(":")
        f = field_ref(c, src, name)
        if unit:
            f = [f[0], f[1], dict(f[2] or {}, **{"temporal-unit": unit})]
        out.append(f)
    return out


def filters(c, src, flt, exc):
    """--filter COL=VAL (égal) et --exclude COL=VAL (différent), combinables."""
    conds = []
    for spec, op in ((flt, "="), (exc, "!=")):
        if spec:
            k, v = spec.split("=", 1)
            conds.append([op, field_ref(c, src, k), v])
    return None if not conds else conds[0] if len(conds) == 1 else ["and"] + conds


def main():
    a = sys.argv[1:]
    uid = opt(a, "--as")
    journal = opt(a, "--journal", os.environ.get("MB_JOURNAL"))
    if not uid or not a:
        print(__doc__)
        return
    c = Client(uid, journal)
    cmd, args = a[0], a[1:]
    orig = list(args)
    status, out = 0, None
    if cmd == "login":
        email = uid if "@" in uid else uid
        status, r = http("POST", "/api/session", {"username": email, "password": args[0]})
        if status == 200:
            open(c.tokfile, "w").write(r["id"])
            out = "connecté"
        else:
            out = r
        orig = ["***"]
    elif cmd == "whoami":
        status, r = c.call("GET", "/api/user/current")
        if status == 200:
            out = {k: r.get(k) for k in ["id", "email", "common_name", "sso_source", "is_superuser",
                                          "personal_collection_id"]}
            out["groupes"] = [g.get("name", g.get("id")) for g in r.get("user_group_memberships", [])]
            s2, groups = c.call("GET", "/api/permissions/group")
            if s2 == 200:
                ids = {g["id"] for g in r.get("user_group_memberships", [])}
                out["groupes"] = [g["name"] for g in groups if g["id"] in ids]
            else:
                out["groupes"] = "liste des groupes non visible pour un non-admin (identifiants : %s)" % [g["id"] for g in r.get("user_group_memberships", [])]
        else:
            out = r
    elif cmd == "collections":
        status, r = c.call("GET", "/api/collection/tree?exclude-archived=true")
        def walk(nodes, d=0):
            res = []
            for n in nodes:
                res.append("  " * d + f"[{n['id']}] {n['name']}" + (" (écriture)" if n.get("can_write") else " (lecture)")
                           + (" [perso]" if n.get("personal_owner_id") else ""))
                res += walk(n.get("children", []), d + 1)
            return res
        out = "\n".join(walk(r)) if status == 200 else r
    elif cmd == "items":
        cid = args[0]
        if cid == "perso":
            s, me = c.call("GET", "/api/user/current")
            cid = me["personal_collection_id"]
        status, r = c.call("GET", f"/api/collection/{cid}/items")
        if status == 200:
            out = [f"{i['model']} {i['id']} « {i['name']} »" + (f" (par {i.get('last-edit-info', {}).get('email', '?')})" if i.get('last-edit-info') else "") for i in r["data"]]
        else:
            out = r
    elif cmd == "search":
        status, r = c.call("GET", "/api/search?q=" + urllib.request.quote(" ".join(args)))
        if status == 200:
            out = [f"{i['model']} {i['id']} « {i['name']} » dans « {(i.get('collection') or {}).get('name')} »" for i in r["data"][:25]]
        else:
            out = r
    elif cmd == "tables":
        status, r = c.call("GET", "/api/table")
        out = [f"{t['id']} {t['schema']}.{t['name']} (db {t['db_id']})" for t in r] if status == 200 else r
    elif cmd == "fields":
        src = args[0]
        if src.startswith("card__"):
            status, r = c.call("GET", f"/api/card/{src[6:]}")
            out = [f["name"] for f in (r.get("result_metadata") or [])] if status == 200 else r
        else:
            status, r = c.call("GET", f"/api/table/{src}/query_metadata")
            out = [f["name"] for f in r.get("fields", [])] if status == 200 else r
    elif cmd in ("sql", "gui"):
        display = opt(args, "--display", "table")
        is_model = opt(args, "--model", flag=True)
        desc = opt(args, "--desc")
        if cmd == "sql":
            col, name, q = args[0], args[1], " ".join(args[2:])
            s, dbs = c.call("GET", "/api/database")
            dbid = next(d["id"] for d in (dbs["data"] if isinstance(dbs, dict) else dbs) if d["engine"] == "postgres")
            dq = {"database": dbid, "type": "native", "native": {"query": q}}
        else:
            cnt = opt(args, "--count", flag=True)
            sm = opt(args, "--sum")
            avg = opt(args, "--avg")
            met = opt(args, "--metric")
            grp = opt(args, "--group")
            flt = opt(args, "--filter")
            exc = opt(args, "--exclude")
            col, name, src = args[0], args[1], args[2]
            if src.startswith("card__"):
                s, card = c.call("GET", f"/api/card/{src[6:]}")
                dbid = card.get("database_id") if s == 200 else 2
                q = {"source-table": src}
            else:
                s, t = c.call("GET", f"/api/table/{src}")
                dbid = t.get("db_id", 2) if s == 200 else 2
                q = {"source-table": int(src)}
            ag = []
            if cnt:
                ag.append(["count"])
            if sm:
                ag.append(["sum", field_ref(c, src, sm)])
            if avg:
                ag.append(["avg", field_ref(c, src, avg)])
            if met:
                ag.append(["metric", int(met)])
            if ag:
                q["aggregation"] = ag
            if grp:
                q["breakout"] = breakouts(c, src, grp)
            if flt or exc:
                q["filter"] = filters(c, src, flt, exc)
            dq = {"database": dbid, "type": "query", "query": q}
        body = {"name": name, "dataset_query": dq, "display": display, "visualization_settings": {},
                "collection_id": None if col == "root" else int(col), "type": "model" if is_model else "question"}
        if desc:
            body["description"] = desc
        status, r = c.call("POST", "/api/card", body)
        out = {"card_id": r["id"], "type": r.get("type"), "collection_id": r.get("collection_id")} if status == 200 else r
    elif cmd == "run":
        status, r = c.call("POST", f"/api/card/{args[0]}/query", {})
        if status in (200, 202) and isinstance(r, dict) and r.get("status") == "completed":
            out = {"colonnes": [x["name"] for x in r["data"]["cols"]], "lignes": r["data"]["rows"][:5],
                   "nb_lignes": r.get("row_count")}
        else:
            out = (r.get("error") if isinstance(r, dict) else r)
            status = status if status != 202 else 403
    elif cmd == "show":
        status, r = c.call("GET", f"/api/{kind_path(args[0])}/{args[1]}")
        if status == 200:
            keys = ["id", "name", "description", "collection_id", "type", "archived", "can_write", "creator_id"]
            out = {k: r.get(k) for k in keys if k in r}
            if args[0] == "dashboard":
                out["cartes"] = [(d.get("card") or {}).get("name") for d in r.get("dashcards", [])]
            if args[0] == "card":
                out["auteur"] = (r.get("creator") or {}).get("email")
                out["dernière_modif"] = (r.get("last-edit-info") or {}).get("email")
        else:
            out = r
    elif cmd == "dashboard":
        desc = opt(args, "--desc")
        body = {"name": args[1], "collection_id": None if args[0] == "root" else int(args[0])}
        if desc:
            body["description"] = desc
        status, r = c.call("POST", "/api/dashboard", body)
        out = {"dashboard_id": r["id"]} if status == 200 else r
    elif cmd == "add":
        did, cid = int(args[0]), int(args[1])
        s, d = c.call("GET", f"/api/dashboard/{did}")
        if s != 200:
            status, out = s, d
        else:
            cards = [{k: dc[k] for k in ["id", "card_id", "row", "col", "size_x", "size_y", "parameter_mappings",
                                          "visualization_settings", "series"] if k in dc} for dc in d.get("dashcards", [])]
            row = max([x["row"] + x["size_y"] for x in cards] or [0])
            cards.append({"id": -1, "card_id": cid, "row": row, "col": 0, "size_x": 12, "size_y": 6,
                          "parameter_mappings": [], "visualization_settings": {}, "series": []})
            status, r = c.call("PUT", f"/api/dashboard/{did}", {"dashcards": cards})
            out = "ajouté" if status == 200 else r
    elif cmd in ("move", "rename", "describe", "archive", "restore"):
        kind, iid = args[0], args[1]
        if cmd == "move":
            dest = None if args[2] == "root" else int(args[2])
            body = {"parent_id": dest} if kind == "collection" else {"collection_id": dest}
        elif cmd == "rename":
            body = {"name": " ".join(args[2:])}
        elif cmd == "describe":
            body = {"description": " ".join(args[2:])}
        else:
            body = {"archived": cmd == "archive"}
        status, r = c.call("PUT", f"/api/{kind_path(kind)}/{iid}", body)
        out = "ok" if status == 200 else r
    elif cmd == "mkcol":
        desc = opt(args, "--desc")
        body = {"name": " ".join(args[1:]), "parent_id": None if args[0] == "root" else int(args[0])}
        if desc:
            body["description"] = desc
        status, r = c.call("POST", "/api/collection", body)
        out = {"collection_id": r["id"]} if status == 200 else r
    elif cmd == "metric":
        desc = opt(args, "--desc"); sm = opt(args, "--sum"); avg = opt(args, "--avg")
        cnt = opt(args, "--count", flag=True); flt = opt(args, "--filter"); exc = opt(args, "--exclude"); rat = opt(args, "--ratio")
        col, name, src = args[0], args[1], args[2]
        if not src.startswith("card__"):
            src = "card__" + src
        s_, card = c.call("GET", f"/api/card/{src[6:]}")
        if rat:
            a_, b_ = rat.split("/", 1)
            agg = ["/", ["sum", field_ref(c, src, a_)], ["sum", field_ref(c, src, b_)]]
        else:
            agg = ["count"] if cnt else ["sum", field_ref(c, src, sm)] if sm else ["avg", field_ref(c, src, avg)]
        q = {"source-table": src, "aggregation": [agg]}
        if flt or exc:
            q["filter"] = filters(c, src, flt, exc)
        body = {"name": name, "type": "metric", "display": "scalar", "visualization_settings": {},
                "collection_id": int(col), "dataset_query": {"database": card.get("database_id", 2), "type": "query", "query": q}}
        if desc: body["description"] = desc
        status, r = c.call("POST", "/api/card", body)
        out = {"metric_id": r["id"], "collection_id": r.get("collection_id")} if status == 200 else r
    elif cmd == "dup":
        s_, card = c.call("GET", f"/api/card/{args[0]}")
        if s_ != 200:
            status, out = s_, card
        else:
            body = {k: card.get(k) for k in ["dataset_query", "display", "visualization_settings", "type"]}
            nom = " ".join(args[2:]) if len(args) > 2 else card["name"].lstrip("✅ ").strip() + " (copie)"
            # une copie n'est jamais homologuée : pas de « ✅ », pas de fiche « HOMOLOGUÉ PAR » recopiée
            body.update({"name": nom, "collection_id": int(args[1]),
                         "description": f"COPIE NON HOMOLOGUÉE de #{args[0]} « {card['name']} ». Pour le chiffre officiel, utiliser #{args[0]}."})
            status, r = c.call("POST", "/api/card", body)
            out = {"card_id": r["id"], "collection_id": r.get("collection_id")} if status == 200 else r
    elif cmd == "pin":
        pos = int(args[2])
        status, r = c.call("PUT", f"/api/{kind_path(args[0])}/{args[1]}", {"collection_position": pos or None})
        out = "ok" if status == 200 else r
    elif cmd == "filtre":
        did, label, colname = int(args[0]), args[1], args[2]
        s_, d = c.call("GET", f"/api/dashboard/{did}")
        if s_ != 200:
            status, out = s_, d
        else:
            pid = "filtre_" + colname + ("_" + str(len(d.get("parameters", []))) if d.get("parameters") else "")
            params = d.get("parameters", []) + [{"id": pid, "name": label, "slug": colname, "type": "string/=", "sectionId": "string"}]
            tgt = ["dimension", ["field", colname, {"base-type": "type/Text"}], {"stage-number": 0}]
            dcs = []
            for x in d.get("dashcards", []):
                y = {k: x[k] for k in ["id", "card_id", "row", "col", "size_x", "size_y", "parameter_mappings", "visualization_settings", "series"] if k in x}
                if x.get("card_id"):
                    y["parameter_mappings"] = (x.get("parameter_mappings") or []) + [{"parameter_id": pid, "card_id": x["card_id"], "target": tgt}]
                dcs.append(y)
            status, r = c.call("PUT", f"/api/dashboard/{did}", {"parameters": params, "dashcards": dcs})
            out = {"filtre": pid, "cartes_reliees": len(dcs)} if status == 200 else r
    elif cmd == "dashrun":
        did = int(args[0])
        s_, d = c.call("GET", f"/api/dashboard/{did}")
        if s_ != 200:
            status, out = s_, d
        else:
            pv = {}
            for a_ in args[1:]:
                k, v = a_.split("=", 1); pv[k] = v
            out, status = [], 200
            for x in d.get("dashcards", []):
                if not x.get("card_id"):
                    continue
                params = []
                for pm in x.get("parameter_mappings") or []:
                    prm = next((p_ for p_ in d.get("parameters", []) if p_["id"] == pm["parameter_id"]), None)
                    if prm and prm["slug"] in pv:
                        params.append({"id": prm["id"], "type": prm["type"], "value": [pv[prm["slug"]]], "target": pm["target"]})
                st, r = c.call("POST", f"/api/dashboard/{did}/dashcard/{x['id']}/card/{x['card_id']}/query", {"parameters": params})
                ok = isinstance(r, dict) and r.get("status") == "completed"
                out.append({"carte": (x.get("card") or {}).get("name"), "http": st,
                            "lignes": r["data"]["rows"][:4] if ok else (r.get("error") if isinstance(r, dict) else r)})
                if not ok:
                    status = 403 if st in (202, 403) else st
    elif cmd == "history":
        status, r = c.call("GET", f"/api/revision?entity={kind_path(args[0])}&id={args[1]}")
        out = [{"revision": x["id"], "qui": (x.get("user") or {}).get("common_name"), "quoi": x.get("description"),
                "quand": x.get("timestamp", "")[:19]} for x in r] if status == 200 else r
    elif cmd == "revert":
        status, r = c.call("POST", "/api/revision/revert", {"entity": kind_path(args[0]), "id": int(args[1]), "revision_id": int(args[2])})
        out = "ok" if status == 200 else r
    elif cmd == "catalogue":
        s_, tabs = c.call("GET", "/api/table")
        t = next((x for x in tabs if x["name"] == "catalogue_homologation"), None) if s_ == 200 else None
        if not t:
            status, out = 404, "catalogue introuvable"
        else:
            status, r = c.call("POST", "/api/dataset", {"database": t["db_id"], "type": "query", "query": {"source-table": t["id"]}})
            if isinstance(r, dict) and r.get("status") == "completed":
                cols_ = [x["name"] for x in r["data"]["cols"]]
                keep = [k for k in ["element_id", "domaine", "type", "nom", "auteur", "homologue_par", "responsables", "statut_controle", "detail_controle"] if k in cols_]
                out = [{k: row[cols_.index(k)] for k in keep} for row in r["data"]["rows"]]
            else:
                out = r
    elif cmd == "raw":
        body = json.loads(args[2]) if len(args) > 2 else None
        status, out = c.call(args[0].upper(), args[1], body)
    else:
        print(__doc__)
        return
    if isinstance(out, dict) and "message" in out and status >= 400:
        out = out["message"]
    summary = out if isinstance(out, str) else json.dumps(out, ensure_ascii=False)[:600]
    c.log(cmd, orig, status, summary)
    print(f"[HTTP {status}]")
    print(out if isinstance(out, str) else json.dumps(out, ensure_ascii=False, indent=1)[:6000])


if __name__ == "__main__":
    main()
