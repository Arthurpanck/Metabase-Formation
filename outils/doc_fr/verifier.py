#!/usr/bin/env python3
"""Contrôles de doc_fr/ avant livraison.

  python3 outils/doc_fr/verifier.py liens      [--sortie doc_fr]
      chaque href/src/srcset local doit résoudre vers un fichier existant, ancre comprise
  python3 outils/doc_fr/verifier.py couverture [--sortie doc_fr] --cache ~/cache_doc
      pages des sitemaps (docs + Learn) traduites / total, liste des manquantes
  python3 outils/doc_fr/verifier.py anglais    [--sortie doc_fr]
      paragraphes restés en anglais (score mots-outils anglais vs français)
Chaque commande écrit aussi un rapport JSON dans --rapports (défaut ~/travail_doc/controles).
"""
import argparse, json, os, re, sys, urllib.parse
from bs4 import BeautifulSoup

def pages_html(sortie):
    for root, dirs, files in os.walk(sortie):
        dirs[:] = [d for d in dirs if d not in ("assets", "_trad")]
        for f in files:
            if f.endswith(".html"): yield os.path.join(root, f)

def cmd_liens(a):
    ids_cache = {}
    def ids(path):
        if path not in ids_cache:
            s = BeautifulSoup(open(path, encoding="utf-8").read(), "lxml")
            ids_cache[path] = {t["id"] for t in s.find_all(attrs={"id": True})} | {t["name"] for t in s.find_all("a", attrs={"name": True})}
        return ids_cache[path]
    total = casses = externes = 0; liste = []
    for p in pages_html(a.sortie):
        s = BeautifulSoup(open(p, encoding="utf-8").read(), "lxml")
        ids_cache.setdefault(p, {t["id"] for t in s.find_all(attrs={"id": True})} | {t["name"] for t in s.find_all("a", attrs={"name": True})})
        refs = []
        for t in s.find_all(True):
            for at in ("href", "src", "poster"):
                if t.get(at): refs.append((t.name, at, t[at]))
            if t.get("srcset"):
                for item in t["srcset"].split(","):
                    u = item.strip().split(" ")[0]
                    if u: refs.append((t.name, "srcset", u))
        for tag, at, v in refs:
            if re.match(r"^[a-z][a-z0-9+.-]*:", v, re.I) or v.startswith("//"):
                externes += 1; continue
            total += 1
            u = urllib.parse.urlparse(v)
            cible = p if not u.path else os.path.normpath(os.path.join(os.path.dirname(p), urllib.parse.unquote(u.path)))
            ok = os.path.isfile(cible)
            raison = "fichier absent"
            if ok and u.fragment and cible.endswith(".html"):
                ok = urllib.parse.unquote(u.fragment) in ids(cible); raison = "ancre absente"
            if not ok:
                casses += 1; liste.append({"page": os.path.relpath(p, a.sortie), "balise": tag, "attr": at, "valeur": v, "raison": raison})
    # liens générés par script dans les pages TypeDoc (référence API du SDK) : navigation compressée dans navigation.js
    import base64, zlib, glob
    for navjs in glob.glob(os.path.join(a.sortie, "assets", "**", "navigation.js"), recursive=True):
        try:
            b64 = re.search(r'"([^"]+)"', open(navjs).read()).group(1).split(",")[-1]
            raw = base64.b64decode(b64)
            try: nav = json.loads(zlib.decompress(raw))
            except zlib.error: nav = json.loads(zlib.decompress(raw, -15))
        except Exception: continue
        rel = os.path.relpath(os.path.dirname(os.path.dirname(navjs)), os.path.join(a.sortie, "assets", "docs", "latest"))
        base = os.path.join(a.sortie, rel)
        pile = list(nav)
        while pile:
            n = pile.pop(); pile += n.get("children") or []
            if n.get("path"):
                total += 1
                if not os.path.isfile(os.path.join(base, n["path"].split("#")[0])):
                    casses += 1; liste.append({"page": rel + " (navigation TypeDoc)", "valeur": n["path"], "raison": "fichier absent"})
    rap = {"liens_locaux_verifies": total, "casses": casses, "liens_externes_absolus": externes, "detail": liste}
    ecrire(a, "liens", rap)
    print(f"liens locaux vérifiés : {total} — cassés : {casses} — externes (absolus) : {externes}")
    for x in liste[:30]: print("  CASSÉ", x)
    return casses

def cmd_couverture(a):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from doc_fr import page_id_from_url, out_rel
    u = json.load(open(os.path.join(a.cache, "urls.json")))
    groupes = {"docs": u["docs_sitemap"], "learn": u["learn_sitemap"]}
    rap = {}
    for g, urls in groupes.items():
        faits, manq = [], []
        for url in urls:
            pid = page_id_from_url(url)
            f = os.path.join(a.sortie, out_rel(pid))
            (faits if os.path.isfile(f) else manq).append(url)
        rap[g] = {"total": len(urls), "traduites": len(faits), "manquantes": manq}
        print(f"{g} : {len(faits)}/{len(urls)} pages")
    # détail docs par section
    sec = {}
    for url in groupes["docs"]:
        pid = page_id_from_url(url); s = pid.split("/")[2] if pid.count("/") >= 2 else "(accueil)"
        d = sec.setdefault(s, [0, 0]); d[1] += 1
        if os.path.isfile(os.path.join(a.sortie, out_rel(pid))): d[0] += 1
    rap["docs_par_section"] = {k: f"{v[0]}/{v[1]}" for k, v in sorted(sec.items())}
    for k, v in sorted(sec.items()): print(f"   {k:32s} {v[0]}/{v[1]}")
    ecrire(a, "couverture", rap)

EN = set("the and of to is are you your with for this that can be will from or on in as an by it if not have has which when what use using these those their there into also only more than then such any each how".split())
FR = set("le la les des de du et est sont vous votre vos avec pour ce cette ces peut être sera dans sur un une par il si pas avoir qui que quand utiliser plus aussi seulement chaque comment au aux en".split())

def score(txt):
    mots = re.findall(r"[A-Za-zÀ-ÿ’']+", txt.lower())
    e = sum(m in EN for m in mots); f = sum(m in FR for m in mots)
    return e, f, len(mots)

def cmd_anglais(a):
    suspects = []; blocs = 0
    for p in pages_html(a.sortie):
        s = BeautifulSoup(open(p, encoding="utf-8").read(), "lxml")
        for t in s.find_all(["pre", "code", "script", "style", "kbd"]): t.decompose()
        for el in s.find_all(["p", "li", "h1", "h2", "h3", "h4", "td", "th", "figcaption", "dd", "dt", "blockquote", "a", "span", "button", "summary"]):
            if el.find(["p", "li", "ul", "ol", "table", "div"]): continue
            txt = el.get_text(" ", strip=True)
            e, f, n = score(txt)
            if n < 4: continue
            blocs += 1
            if e >= 2 and e > 2 * f:
                suspects.append({"page": os.path.relpath(p, a.sortie), "texte": txt[:200]})
    ded = {}
    for x in suspects: ded.setdefault(x["texte"], x)
    rap = {"blocs_examines": blocs, "suspects": len(suspects), "suspects_uniques": len(ded), "detail": list(ded.values())}
    ecrire(a, "anglais", rap)
    print(f"blocs examinés : {blocs} — restés en anglais (suspects) : {len(suspects)} ({len(ded)} textes distincts)")
    for x in list(ded.values())[:40]: print("  EN", x["page"], "::", x["texte"][:120])

def ecrire(a, nom, rap):
    os.makedirs(a.rapports, exist_ok=True)
    json.dump(rap, open(os.path.join(a.rapports, nom + ".json"), "w"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["liens", "couverture", "anglais"])
    ap.add_argument("--sortie", default="doc_fr")
    ap.add_argument("--cache", default=os.path.expanduser("~/cache_doc"))
    ap.add_argument("--rapports", default=os.path.expanduser("~/travail_doc/controles"))
    a = ap.parse_args()
    r = {"liens": cmd_liens, "couverture": cmd_couverture, "anglais": cmd_anglais}[a.cmd](a)
    sys.exit(1 if a.cmd == "liens" and r else 0)
