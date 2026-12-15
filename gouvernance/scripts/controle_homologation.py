#!/usr/bin/env python3
"""Contrôle quotidien du référentiel homologué (Metabase OSS, à lancer en admin, par cron).

Pour chaque élément du « ✅ Référentiel homologué » : empreinte de la définition (requête, dépendances, filtres),
auteur, homologateur (celui qui l'a déplacé dans le référentiel, d'après l'historique des révisions), contrôles :
  FICHE INCOMPLÈTE, NOM NON PRÉFIXÉ, AUTO-HOMOLOGATION (auteur = homologateur), DÉPENDANCE NON HOMOLOGUÉE,
  DÉRIVE (définition modifiée depuis l'homologation), SORTI DU RÉFÉRENTIEL (archivé ou déplacé),
  et, si le référentiel est découpé par domaine (config/domaines.json, gouvernance_e.py) :
  HOMOLOGATEUR NON HABILITÉ (ni comité du domaine, ni comité Transverse), MAUVAIS RANGEMENT (type ou niveau),
  DÉPENDANCE HORS DOMAINE (un domaine ne s'appuie que sur lui-même ou sur le Transverse),
  et hors référentiel : NOM TROMPEUR (« ✅ » ou « homologué(e)(s) » dans le nom ; « à homologuer » est permis).
Écrit le catalogue vitrine.catalogue_homologation (lu par tous) et un compte rendu resultats/controle_homologation.md.
Options : --restaurer  remet chaque élément en dérive à sa révision homologuée (/api/revision/revert).
          --rehomologuer <id>  accepte la définition actuelle d'un élément (après décision du Comité).
"""
import sys, json, hashlib, re, time, urllib.parse
import psycopg2
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from commun import req

OUT = __file__.rsplit("/", 2)[0] + "/resultats/"
C = json.load(open(OUT + "collections_B.json"))
RESTAURER = "--restaurer" in sys.argv
REHOMO = int(sys.argv[sys.argv.index("--rehomologuer") + 1]) if "--rehomologuer" in sys.argv else None
REF_ROOT = C["ref"]

s, users = req("GET", "/api/user?include_deactivated=true")
U = {u["id"]: u["email"].split("@")[0] for u in users["data"]}
s, cols = req("GET", "/api/collection?archived=false")
COL = {c["id"]: c for c in cols if isinstance(c.get("id"), int)}
s, arch = req("GET", "/api/collection?archived=true")
ALLC = {**COL, **{c["id"]: c for c in (arch or []) if isinstance(c.get("id"), int)}}
sous_ref = lambda c: c["id"] == REF_ROOT or f"/{REF_ROOT}/" in (c.get("location") or "")
ref_ids = {cid for cid, c in COL.items() if sous_ref(c)}            # référentiel actuel
ref_all = {cid for cid, c in ALLC.items() if sous_ref(c)}           # y compris anciennes collections archivées

# --- domaines (référentiel découpé) --------------------------------------------------------
import os
DOMF = __file__.rsplit("/", 2)[0] + "/config/domaines.json"
DOM = {k: v for k, v in json.load(open(DOMF)).items() if not k.startswith("_")} if os.path.exists(DOMF) else {}
COL2DOM = {}                                                         # collection -> (domaine, type ou None)
for k in DOM:
    if f"ref-dom-{k}" in C:
        COL2DOM[C[f"ref-dom-{k}"]] = (k, None)
        for t in ("modeles", "metriques", "questions"):
            COL2DOM[C[f"ref-{k}-{t}"]] = (k, t)
TYPE_ATTENDU = {"modèle": "modeles", "métrique": "metriques", "question": "questions", "tableau de bord": "questions"}
def membres(nom_groupe):
    gid = next((g["id"] for g in req("GET", "/api/permissions/group")[1] if g["name"] == nom_groupe), None)
    return {m["email"].split("@")[0] for m in req("GET", f"/api/permissions/group/{gid}")[1].get("members", [])} if gid else set()
COMITE = {k: membres(f"Comité data – {d['libelle']}") for k, d in DOM.items()}

def norm(x):
    """Définition normalisée (sans les champs techniques qui bougent tout seuls)."""
    if isinstance(x, dict):
        return {k: norm(v) for k, v in sorted(x.items()) if k not in ("lib/uuid", "ident", "entity_id", "lib/metadata")}
    if isinstance(x, list):
        return [norm(v) for v in x]
    return x

def deps_of(dq):
    txt = json.dumps(dq)
    ids = set(int(m) for m in re.findall(r'"card__(\d+)"', txt))
    ids |= set(int(m) for m in re.findall(r'"source-card":\s*(\d+)', txt))
    ids |= set(int(m) for m in re.findall(r'\["metric",\s*(?:\{[^}]*\},\s*)?(\d+)\]', txt))
    return ids

cache = {}
def card(cid):
    if cid not in cache:
        cache[cid] = req("GET", f"/api/card/{cid}")[1]
    return cache[cid]

def empreinte_card(cid, seen=None):
    seen = seen or set()
    c = card(cid)
    if not isinstance(c, dict) or "dataset_query" not in c:
        return "absent", []
    d = deps_of(c["dataset_query"])
    parts = [json.dumps(norm(c["dataset_query"]), sort_keys=True), c.get("type", "")]
    dep_info = []
    for x in sorted(d - seen):
        e, _ = empreinte_card(x, seen | {cid})
        parts.append(f"{x}:{e}")
        dep_info.append(x)
    return hashlib.sha256("|".join(parts).encode()).hexdigest()[:16], dep_info

def empreinte_dash(c):
    cids = sorted(dc["card_id"] for dc in c.get("dashcards", []) if dc.get("card_id"))
    sub = [f"{x}:{empreinte_card(x)[0]}" for x in cids]
    params = json.dumps(norm([{k: p.get(k) for k in ("slug", "type")} for p in c.get("parameters", [])]), sort_keys=True)
    maps = json.dumps(norm([dc.get("parameter_mappings") for dc in c.get("dashcards", [])]), sort_keys=True)
    return hashlib.sha256("|".join(sub + [params, maps]).encode()).hexdigest()[:16], cids

def homologateur(kind, iid, creator):
    s, revs = req("GET", f"/api/revision?entity={kind}&id={iid}")
    for r in revs or []:  # du plus récent au plus ancien : la dernière ENTRÉE dans le référentiel (pas un rangement interne)
        dif = r.get("diff") or {}
        b, a = (dif.get("before") or {}).get("collection_id"), (dif.get("after") or {}).get("collection_id")
        if a in ref_all and b not in ref_all and "collection_id" in (dif.get("before") or {}):
            return U.get((r.get("user") or {}).get("id"), "?"), r["timestamp"], r["id"]
    last = (revs or [{}])[0]
    return creator, last.get("timestamp"), last.get("id")

def last_editor(kind, iid):
    s, revs = req("GET", f"/api/revision?entity={kind}&id={iid}")
    r = (revs or [{}])[0]
    return U.get((r.get("user") or {}).get("id"), "?"), (r.get("description") or "")[:120], r.get("id")

# --- éléments du référentiel ---------------------------------------------------------
elements = []
for col in sorted(ref_ids):
    s, items = req("GET", f"/api/collection/{col}/items")
    for it in items.get("data", []):
        if it["model"] in ("card", "dataset", "metric", "dashboard"):
            elements.append((it["model"], it["id"], col))

cx = psycopg2.connect(host="localhost", dbname="entrepot", user="postgres", password="pgpass")
cx.autocommit = True
cur = cx.cursor()
cur.execute("alter table vitrine.catalogue_homologation add column if not exists revision_reference int, "
            "add column if not exists domaine text, add column if not exists responsables text")
cur.execute("delete from vitrine.catalogue_homologation where statut_controle = 'EN ATTENTE D''HOMOLOGATION'")
cur.execute("select element_id, empreinte, revision_reference, statut_controle, type, homologue_par from vitrine.catalogue_homologation")
registre = {r[0]: {"empreinte": r[1], "rev": r[2], "statut": r[3], "type": r[4], "homo": r[5]} for r in cur.fetchall()}

lignes, alertes = [], []
vus = set()
for model, iid, col in elements:
    kind = "dashboard" if model == "dashboard" else "card"
    key = iid if kind == "card" else -iid       # dashboards en négatif dans le catalogue
    vus.add(key)
    if kind == "card":
        c = card(iid)
        emp, deps = empreinte_card(iid)
        typ = {"metric": "métrique", "model": "modèle"}.get(c.get("type"), "question")
    else:
        s, c = req("GET", f"/api/dashboard/{iid}")
        emp, deps = empreinte_dash(c)
        typ = "tableau de bord"
    auteur = U.get(c.get("creator_id"), "?")
    homo, quand, rev = homologateur(kind, iid, auteur)
    desc = c.get("description") or ""
    statut = []
    if not all(k in desc.upper() for k in ("DÉFINITION", "SOURCE", "PROPRIÉTAIRE", "VERSION")):
        statut.append("FICHE INCOMPLÈTE")
    if not c["name"].startswith("✅"):
        statut.append("NOM NON PRÉFIXÉ")
    if homo == auteur and auteur != "admin":
        statut.append("AUTO-HOMOLOGATION")
    hors = [d for d in deps if (card(d) or {}).get("collection_id") not in ref_ids]
    if hors:
        statut.append("DÉPENDANCE NON HOMOLOGUÉE " + ",".join(map(str, hors)))
    dom, rang = COL2DOM.get(col, (None, None))
    if COL2DOM:
        if auteur != "admin" and (rang is None or TYPE_ATTENDU.get(typ) != rang):
            statut.append("MAUVAIS RANGEMENT")
        # habilitation vérifiée à l'homologation (nouvel élément ou nouvel homologateur) : un responsable qui quitte
        # son comité n'invalide pas ce qu'il a homologué quand il en avait le droit
        deja = registre.get(key, {})
        if dom and homo != "admin" and (deja.get("homo") != homo or "NON HABILITÉ" in (deja.get("statut") or "")) \
                and homo not in COMITE.get(dom, set()) | COMITE.get("transverse", set()):
            statut.append("HOMOLOGATEUR NON HABILITÉ")
        if dom and dom != "transverse":
            autres = sorted({COL2DOM.get((card(d) or {}).get("collection_id"), (None,))[0] for d in deps} - {dom, "transverse", None})
            if autres:
                statut.append("DÉPENDANCE HORS DOMAINE " + ",".join(DOM[a]["libelle"] for a in autres))
    dom_lib = DOM[dom]["libelle"] if dom else ""
    resp = ", ".join(sorted(COMITE.get(dom, set()))) if dom else ""
    detail = ""
    prev = registre.get(key)
    if REHOMO == iid and prev:
        prev = None  # le Comité accepte la nouvelle définition
    if prev and prev["empreinte"] and prev["empreinte"] != emp:
        qui, quoi, _ = last_editor(kind, iid)
        statut.append("DÉRIVE")
        detail = f"définition modifiée depuis l'homologation (dernière modification : {qui}, « {quoi} »)"
        if RESTAURER and prev["rev"]:
            st, _ = req("POST", "/api/revision/revert", {"entity": kind, "id": iid, "revision_id": prev["rev"]})
            detail += f" ; restauration de la révision {prev['rev']} : HTTP {st}"
            cache.pop(iid, None)
            emp2 = empreinte_card(iid)[0] if kind == "card" else empreinte_dash(req("GET", f"/api/dashboard/{iid}")[1])[0]
            if True:
                if emp2 == prev["empreinte"]:
                    emp, statut = emp2, [x for x in statut if x != "DÉRIVE"] + ["RESTAURÉ"]
        ref_emp, ref_rev = (prev["empreinte"], prev["rev"]) if "DÉRIVE" in statut else (emp, rev)
    else:
        ref_emp, ref_rev = (prev["empreinte"], prev["rev"]) if prev else (emp, rev)
    st_txt = " ; ".join(statut) if statut else "OK"
    if statut and statut != ["RESTAURÉ"]:
        alertes.append(f"{typ} {iid} « {c['name']} » : {st_txt} {detail}".strip())
    lignes.append((key, typ, c["name"], COL[col]["name"], desc[:500], auteur, homo, quand, ref_emp,
                   ",".join(map(str, deps)), st_txt, detail, ref_rev, dom_lib, resp))
    cur.execute("""insert into vitrine.catalogue_homologation (element_id,type,nom,collection,definition,auteur,homologue_par,
        date_homologation,empreinte,dependances,statut_controle,detail_controle,controle_le,revision_reference,domaine,responsables)
        values (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,now(),%s,%s,%s)
        on conflict (element_id) do update set type=excluded.type,nom=excluded.nom,collection=excluded.collection,
        definition=excluded.definition,auteur=excluded.auteur,homologue_par=excluded.homologue_par,
        date_homologation=coalesce(vitrine.catalogue_homologation.date_homologation, excluded.date_homologation),
        empreinte=excluded.empreinte,dependances=excluded.dependances,statut_controle=excluded.statut_controle,
        detail_controle=excluded.detail_controle,controle_le=now(),revision_reference=excluded.revision_reference,
        domaine=excluded.domaine,responsables=excluded.responsables""",
                lignes[-1])

# --- sortis du référentiel --------------------------------------------------------------
for key, r in registre.items():
    if key not in vus and r["statut"] != "SORTI DU RÉFÉRENTIEL":
        alertes.append(f"élément {abs(key)} : SORTI DU RÉFÉRENTIEL (archivé, supprimé ou déplacé)")
        cur.execute("update vitrine.catalogue_homologation set statut_controle='SORTI DU RÉFÉRENTIEL', controle_le=now() where element_id=%s", (key,))

# --- noms trompeurs hors référentiel (inventaire complet : la recherche Metabase ignore « ✅ ») ----
trompeurs = []
s, allcards = req("GET", "/api/card?f=all")
s, alldash = req("GET", "/api/search?models=dashboard")
inv = [("card", c["id"], c["name"], c.get("collection_id"), c.get("archived")) for c in allcards] + \
      [("dashboard", d["id"], d["name"], (d.get("collection") or {}).get("id"), d.get("archived")) for d in alldash.get("data", [])]
for kind, iid, name, col, arch in inv:
    if not arch and col not in ref_ids and ("✅" in name or re.search(r"(?<!non )homologu[ée]e?s?\b", name.lower())):
        # « ✅ » en tête = faux badge (alerte) ; mention ailleurs dans le nom = à vérifier (information)
        qui = U.get(((req("GET", f"/api/revision?entity={kind}&id={iid}")[1] or [{}])[0].get("user") or {}).get("id"), "?")
        trompeurs.append((kind, iid, name, (COL.get(col) or {}).get("name", "perso/racine"), qui))
mentions = []
for t in trompeurs:
    if t[2].lstrip().startswith("✅") or re.match(r"\s*homologu", t[2].lower()):
        alertes.append(f"{t[0]} {t[1]} « {t[2]} » dans « {t[3]} » (dernière modif. {t[4]}) : NOM TROMPEUR (faux badge hors référentiel)")
    else:
        mentions.append(f"{t[0]} {t[1]} « {t[2]} » dans « {t[3]} » ({t[4]}) : mention « homologué » hors référentiel, à vérifier")

# --- file d'attente : candidats « À HOMOLOGUER » des Bibliothèques de domaine (lisible dans le catalogue) -------------
attente = []
for k, d in DOM.items():
    lid = C.get("lib-" + (d.get("bibliotheque") or ""))
    if not lid:
        continue
    s, items = req("GET", f"/api/collection/{lid}/items")
    for it in (items or {}).get("data", []):
        if it["model"] not in ("card", "dataset", "metric", "dashboard") or "HOMOLOGUER" not in (it.get("description") or "").upper():
            continue
        kind = "dashboard" if it["model"] == "dashboard" else "card"
        key = it["id"] if kind == "card" else -it["id"]
        if key in vus:
            continue
        typ = {"dataset": "modèle", "metric": "métrique", "dashboard": "tableau de bord"}.get(it["model"], "question")
        obj = req("GET", f"/api/{kind}/{it['id']}")[1]
        auteur = U.get(obj.get("creator_id"), "?")
        resp = sorted(COMITE.get(k, set()) - {auteur}) or sorted(COMITE.get("transverse", set()) - {auteur})
        attente.append((key, typ, it["name"], d["libelle"], auteur, ", ".join(resp)))
        cur.execute("""insert into vitrine.catalogue_homologation (element_id,type,nom,collection,definition,auteur,statut_controle,
            detail_controle,controle_le,domaine,responsables) values (%s,%s,%s,%s,%s,%s,'EN ATTENTE D''HOMOLOGATION',%s,now(),%s,%s)
            on conflict (element_id) do nothing""",
            (key, typ, it["name"], "Bibliothèque > " + d["bibliotheque"], (it.get("description") or "")[:500], auteur,
             "à homologuer par : " + ", ".join(resp), d["libelle"], ", ".join(sorted(COMITE.get(k, set())))))

ts = time.strftime("%Y-%m-%d %H:%M")
md = [f"# Contrôle du référentiel homologué – {ts}", f"- éléments homologués : {len(lignes)}", f"- alertes : {len(alertes)}", "",
      "| Élément | Domaine | Type | Nom | Auteur | Homologué par | Statut |", "|---|---|---|---|---|---|---|"]
md += [f"| {abs(l[0])} | {l[13] or '–'} | {l[1]} | {l[2]} | {l[5]} | {l[6]} | {l[10]} |" for l in lignes]
md += ["", "## Alertes"] + [f"- {a}" for a in alertes]
md += ["", "## À vérifier (information)"] + [f"- {m}" for m in mentions]
md += ["", "## File d'attente (candidats « À HOMOLOGUER »)"] + \
      [f"- {a[1]} {abs(a[0])} « {a[2]} » ({a[3]}, auteur {a[4]}) : à homologuer par {a[5]}" for a in attente]
open(OUT + "controle_homologation.md", "w").write("\n".join(md))
json.dump({"horodatage": ts, "elements": [list(map(str, l)) for l in lignes], "alertes": alertes, "a_verifier": mentions, "attente": [list(map(str, a)) for a in attente]},
          open(OUT + "controle_homologation.json", "w"), ensure_ascii=False, indent=1)
print("\n".join(md))
sys.exit(1 if alertes else 0)
