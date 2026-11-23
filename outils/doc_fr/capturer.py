#!/usr/bin/env python3
"""Capture du HTML rendu de metabase.com (docs « latest » + Learn) dans un cache HORS dépôt.

  python3 outils/doc_fr/capturer.py pages  --cache ~/cache_doc [--sections a,b,...] [--learn]
  python3 outils/doc_fr/capturer.py assets --cache ~/cache_doc

- respecte robots.txt (jamais /docs/v*), ≤ 2 requêtes/s, User-Agent générique ;
- `pages`  : lit les sitemaps, écrit cache/html/<chemin>.html et cache/urls.json ;
- `assets` : relève CSS, images, polices référencées par les pages en cache et les copie dans cache/assets/.
"""
import argparse, json, os, re, sys, time, hashlib, urllib.parse
import urllib.request
from urllib import robotparser

UA = "Mozilla/5.0 (compatible; offline-doc-fetcher/1.0)"
BASE = "https://www.metabase.com"
_last = [0.0]

def get(url, binary=False, tries=4):
    for i in range(tries):
        wait = 0.5 - (time.time() - _last[0])
        if wait > 0: time.sleep(wait)
        _last[0] = time.time()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
                return data if binary else data.decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code in (404, 410, 403): raise
            time.sleep(2 * (i + 1))
        except Exception:
            time.sleep(2 * (i + 1))
    raise RuntimeError("échec " + url)

def robots():
    rp = robotparser.RobotFileParser(); rp.parse(get(BASE + "/robots.txt").splitlines()); return rp

def url_to_cache(cache, url):
    p = urllib.parse.urlparse(url).path.strip("/") or "index"
    return os.path.join(cache, "html", p + ".html")

def cmd_pages(a):
    rp = robots()
    docs = re.findall(r"<loc>(.*?)</loc>", get(BASE + "/docs/sitemap.xml"))
    mkt = re.findall(r"<loc>(.*?)</loc>", get(BASE + "/sitemap_marketing.xml"))
    learn = [u for u in mkt if "/learn/" in u or u.rstrip("/").endswith("/learn")]
    secs = a.sections.split(",") if a.sections else None
    sel = []
    for u in docs:
        rel = u.split("/docs/latest/", 1)[1] if "/docs/latest/" in u else ""
        top = rel.split("/")[0]
        if secs is None or top in secs or (rel == "" and "" in secs):
            sel.append(u)
    if a.learn: sel += learn
    json.dump({"docs_sitemap": docs, "learn_sitemap": learn, "selection": sel},
              open(os.path.join(a.cache, "urls.json"), "w"), indent=1)
    ok = ko = 0
    for u in sel:
        dst = url_to_cache(a.cache, u)
        if os.path.exists(dst) and not a.force: ok += 1; continue
        if not rp.can_fetch(UA, u) or "/docs/v" in u: print("robots: ignoré", u); continue
        try:
            html = get(u)
        except Exception as e:
            print("ERREUR", u, e); ko += 1; continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        open(dst, "w").write(html); ok += 1
        if ok % 25 == 0: print(ok, "pages", flush=True)
    print(f"pages : {ok} ok, {ko} erreurs (sélection {len(sel)})")

ASSET_HOSTS = ("www.metabase.com", "metabase.com", "cdn.metabase.com")

def asset_local(url):
    """Chemin local (relatif à assets/) pour une URL d'asset."""
    p = urllib.parse.urlparse(url)
    path = urllib.parse.unquote(p.path).lstrip("/")
    host = "" if p.netloc in ("www.metabase.com", "metabase.com") else p.netloc + "/"
    if p.query:
        h = hashlib.sha1(p.query.encode()).hexdigest()[:8]
        root, ext = os.path.splitext(path); path = f"{root}.{h}{ext}"
    return host + path

def cmd_assets(a):
    from bs4 import BeautifulSoup
    urls = set()
    for root, _, files in os.walk(os.path.join(a.cache, "html")):
        for f in files:
            pth = os.path.join(root, f)
            page = BASE + "/" + os.path.relpath(pth, os.path.join(a.cache, "html"))[:-5]
            s = BeautifulSoup(open(pth).read(), "lxml")
            for t in s.find_all(["img", "source", "video", "link"]):
                for attr in ("src", "href", "poster"):
                    v = t.get(attr)
                    if not v: continue
                    if t.name == "link" and not any(x in (t.get("rel") or []) for x in ("stylesheet", "icon", "apple-touch-icon")): continue
                    urls.add(urllib.parse.urljoin(page, v))
                for v in (t.get("srcset") or "").split(","):
                    v = v.strip().split(" ")[0]
                    if v: urls.add(urllib.parse.urljoin(page, v))
            for st in s.find_all(style=True):
                for m in re.findall(r"url\(['\"]?([^'\")]+)", st["style"]):
                    urls.add(urllib.parse.urljoin(page, m))
    urls = {u for u in urls if urllib.parse.urlparse(u).netloc in ASSET_HOSTS and not u.startswith("data:")}
    css_done, todo, fails = set(), sorted(urls), []
    i = 0
    while todo:
        u = todo.pop(0); i += 1
        dst = os.path.join(a.cache, "assets", asset_local(u))
        if not os.path.exists(dst):
            try: data = get(u, binary=True)
            except Exception as e: fails.append((u, str(e))); continue
            os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, "wb").write(data)
        if dst.endswith(".css") and u not in css_done:
            css_done.add(u)
            for m in re.findall(r"url\(\s*['\"]?([^'\")]+)", open(dst, errors="replace").read()):
                if m.startswith("data:") or m.startswith("#"): continue
                v = urllib.parse.urljoin(u, m)
                if urllib.parse.urlparse(v).netloc in ASSET_HOSTS and v not in urls:
                    urls.add(v); todo.append(v)
        if i % 100 == 0: print(i, "assets", len(todo), "restants", flush=True)
    json.dump({"assets": sorted(urls), "echecs": fails}, open(os.path.join(a.cache, "assets.json"), "w"), indent=1)
    print(f"assets : {len(urls)} relevés, {len(fails)} échecs")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("cmd", choices=["pages", "assets"])
    ap.add_argument("--cache", default=os.path.expanduser("~/cache_doc"))
    ap.add_argument("--sections"); ap.add_argument("--learn", action="store_true"); ap.add_argument("--force", action="store_true")
    a = ap.parse_args(); os.makedirs(a.cache, exist_ok=True)
    {"pages": cmd_pages, "assets": cmd_assets}[a.cmd](a)
