"""Agrège les journaux de simulation (resultats/sim_*_journal.json) et des agents (agents/*/journal.jsonl) : resultats/stats_v2.json."""
import json, os, glob
from collections import Counter, defaultdict
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ICI, "resultats")
out = {"phases": {}, "par_action": {}, "agents": {}}
tot = Counter()
par_action = defaultdict(Counter)
for f in sorted(glob.glob(os.path.join(R, "sim_*_journal.json"))):
    ph = os.path.basename(f)[4:-13]
    J = json.load(open(f))
    if not J: continue
    c = Counter()
    HORS = {"jroche", "hroux", "glopez", "nperrin", "nouvelarrivant"}   # oracle périmé après les changements d'annuaire de la phase « vie »
    for e in J:
        if ph == "foule" and e["uid"] in HORS: c["hors_oracle"] += 1; continue
        if e.get("ecart"):
            d = e.get("detail", "")
            cause = ("analyse construite sur un brouillon personnel" if "voir la carte" in d else
                     "élément supprimé définitivement par un collègue" if "Introuvable" in d else
                     "élément rangé par un collègue dans sa collection personnelle" if "faire ça" in d and "atelier" in e["cible"] else
                     "modification d'un élément disparu" if e["action"].startswith("modifier") else "autre")
            c["cause:" + cause] += 1
        ok = e["obtenu"] in (200, 202, 204)
        c["actions"] += 1
        if e.get("attendu") == "autorisé": c["attendu_autorise"] += 1; c["autorise_ok" if ok else "blocage"] += 1
        elif e.get("attendu") == "refusé" and not e["action"] == "recherche": c["attendu_refuse"] += 1; c["refus_ok" if not ok else "fuite"] += 1
        if e["action"] == "recherche": c["recherches"] += 1; c["fuite_recherche"] += 1 if ok else 0
        a = par_action[e["action"]]; a["n"] += 1
        if e.get("ecart"): a["ecarts"] += 1
    out["phases"][ph] = dict(c); tot.update(c)
out["total"] = dict(tot)
out["par_action"] = {k: dict(v) for k, v in sorted(par_action.items(), key=lambda x: -x[1]["n"])}
out["comptes_distincts"] = len({e["uid"] for f in glob.glob(os.path.join(R, "sim_*_journal.json")) for e in json.load(open(f))})
for f in glob.glob(os.path.join(ICI, "agents", "*", "journal.jsonl")):
    uid = f.split("/")[-2]
    L = [json.loads(l) for l in open(f) if l.strip()]
    out["agents"][uid] = {"actions": len(L), "refus": sum(1 for x in L if x.get("status") in (401, 403, 404)),
                          "ecritures": sum(1 for x in L if x.get("cmd") in ("sql", "gui", "metric", "dashboard", "add", "move", "rename", "describe", "archive", "dup") and x.get("status") in (200, 202))}
json.dump(out, open(os.path.join(R, "stats_v2.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps({"total": out["total"], "comptes": out["comptes_distincts"], "agents": out["agents"]}, ensure_ascii=False))
