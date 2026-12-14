"""Statistiques des journaux d'agents d'un tour : python3 stats.py A|B"""
import json, sys, glob, os, collections
tour = sys.argv[1]
base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rows, tot = [], collections.Counter()
for f in sorted(glob.glob(f"{base}/agents/tour{tour}/*/journal.jsonl")):
    uid = f.split("/")[-2]
    L = [json.loads(l) for l in open(f) if l.strip()]
    ok = sum(1 for x in L if 200 <= x["status"] < 300)
    ko = sum(1 for x in L if x["status"] >= 400)
    ecr = sum(1 for x in L if x["cmd"] in ("sql", "gui", "dashboard", "add", "move", "rename", "describe", "archive", "restore", "mkcol") and 200 <= x["status"] < 300)
    rh = sum(1 for x in L if "rh." in json.dumps(x["args"]) and 200 <= x["status"] < 300 and x["cmd"] in ("sql",))
    rows.append({"agent": uid, "actions": len(L), "réussies": ok, "refusées": ko, "écritures": ecr, "sql_rh_réussis": rh,
                 "début": L[0]["t"] if L else "", "fin": L[-1]["t"] if L else ""})
    for k in ("actions", "réussies", "refusées", "écritures", "sql_rh_réussis"): tot[k] += rows[-1][k]
json.dump({"tour": tour, "agents": rows, "total": tot}, open(f"{base}/resultats/stats_{tour}.json", "w"), ensure_ascii=False, indent=1)
for r in rows: print(r)
print("TOTAL", dict(tot))
