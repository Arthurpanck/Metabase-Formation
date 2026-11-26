#!/usr/bin/env python3
"""Traduction hors ligne du HTML rendu de metabase.com (docs « latest » + Learn).

Chaîne :  capturer.py (cache hors dépôt)  →  doc_fr.py extraire  →  traduction (sous-agents)
          →  doc_fr.py fusionner  →  doc_fr.py construire  →  verifier.py

  extraire   --cache C --travail T          segments à traduire, dédupliqués, par page : T/a_traduire/<page>.json
  fusionner  --travail T --trad doc_fr/_trad  réponses T/traduit/<page>.json → mémoire doc_fr/_trad/<section>.json
  construire --cache C --sortie doc_fr      HTML traduit, liens relatifs, assets locaux, bandeau

Segment = suite d'enfants « en ligne » (texte, <a>, <code>, <strong>…) d'un bloc. Il est présenté au traducteur
sous forme de squelette : les balises gardent leur nom mais leurs attributs sont remplacés par k="n"
(<a k="0">Join data</a>), les éléments opaques (img, svg, br) deviennent <img k="1"/>. Le contenu de <code>,
<kbd>, <samp> ne doit pas changer. À la reconstruction, chaque k retrouve ses attributs d'origine.
"""
import argparse, copy, hashlib, html, json, os, re, sys, urllib.parse
from collections import defaultdict, OrderedDict
from bs4 import BeautifulSoup, NavigableString, Tag, Comment, Doctype

BASE = "https://www.metabase.com"
INLINE = {"a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "data", "dfn", "em", "i", "img", "kbd", "mark",
          "q", "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var", "wbr", "svg", "del", "ins",
          "font", "picture", "input"}
OPAQUE = {"img", "svg", "br", "wbr", "picture", "input", "math", "video", "audio", "iframe", "source"}
SKIP = {"script", "style", "pre", "svg", "math", "textarea", "noscript", "template", "head", "iframe", "video",
        "audio", "select", "option"}
LITERAL = {"code", "kbd", "samp", "var"}          # contenu à reproduire tel quel
ATTRS_TXT = ("alt", "title", "aria-label", "placeholder")
LETTRES = re.compile(r"[A-Za-z]{2,}")


# ---------------------------------------------------------------- pages et chemins
def page_id_from_url(url):
    p = urllib.parse.urlparse(url).path.strip("/")
    for suf in (".html", ".md"):
        if p.endswith(suf): p = p[: -len(suf)]
    if p.endswith("/index"): p = p[:-6]
    return p

def out_rel(pid):
    """Chemin du fichier de sortie (relatif à doc_fr/) pour un identifiant de page."""
    if pid == "docs/latest": return "index.html"
    if pid.startswith("docs/latest/"): return pid[len("docs/latest/"):] + ".html"
    if pid == "learn": return "learn/index.html"
    return pid + ".html"

def section_of(pid):
    if pid.startswith("docs/latest/"): return pid.split("/")[2]
    if pid == "docs/latest": return "accueil"
    if pid.startswith("learn"):
        parts = pid.split("/")
        return "learn-" + (parts[1] if len(parts) > 1 else "index")
    return "autre"

def list_pages(cache):
    pages = []
    for root, _, files in os.walk(os.path.join(cache, "html")):
        for f in files:
            if f.endswith(".html"):
                rel = os.path.relpath(os.path.join(root, f), os.path.join(cache, "html"))[:-5]
                pages.append(rel)
    return sorted(pages, key=prio)

PRIO = ["accueil", "getting-started", "questions", "dashboards", "exploration-and-organization", "data-modeling",
        "documents", "ai", "data-apps", "usage-and-performance-tools", "permissions", "people-and-groups",
        "databases", "configuring-metabase", "monitor", "other-resources"]
def prio(pid):
    s = section_of(pid)
    return (PRIO.index(s) if s in PRIO else (50 if s.startswith("learn") else 40), pid)

def is_learn(pid): return pid == "learn" or pid.startswith("learn/")


# ---------------------------------------------------------------- nettoyage
def nettoyer(soup, pid):
    """Supprime suivi, formulaires, bandeaux cookies, widgets en ligne ; garde la mise en page."""
    for sc in soup.find_all("script"):
        txt = sc.string or ""
        if sc.get("src") is None and "mb-theme" in txt and "localStorage" in txt and sc.find_parent("head"):
            continue  # thème clair/sombre : local, sans réseau
        if re.fullmatch(r"assets/(main|navigation|icons|search|custom)\.js", sc.get("src") or ""):
            continue  # pages TypeDoc (référence API du SDK) : navigation et icônes générées localement
        sc.decompose()
    for t in soup.find_all(["noscript", "iframe", "form"]):
        src = t.get("src", "") if t.name == "iframe" else ""
        if t.name == "iframe" and re.search(r"youtube|vimeo|loom|wistia", src): continue
        t.decompose()
    for l in soup.find_all("link"):
        rel = " ".join(l.get("rel") or [])
        href = l.get("href", "")
        if "stylesheet" in rel or "icon" in rel: continue
        if rel == "canonical": continue
        l.decompose()
    for m in soup.find_all("meta"):
        if m.get("name") in ("google-site-verification",) or "verification" in (m.get("name") or ""): m.decompose()
    sel = [
        "[data-promo-banner]", ".promo-banner", "#inkeep", "[data-inkeep-cmd]", "#was-this-helpful-widget",
        ".was-this-helpful", "[data-copy-markdown]", ".newsletter-subscribe", "#gdpr-cookie-notice",
        ".gdpr-cookie-notice", "[data-cookie-consent]", "dialog[data-image-zoom]", ".image-lightbox",
        "[data-docs-version-selector]", ".nav-actions", "[data-ask-ai]",
    ]
    for s in sel:
        for t in soup.select(s): t.decompose()
    # « Ask AI / Copy page as Markdown / Open as Markdown » (barre de droite des docs)
    for t in soup.find_all(["a", "button"]):
        txt = t.get_text(" ", strip=True)
        if txt in ("Ask AI", "Copy page as Markdown", "Open as Markdown", "Copy page"):
            par = t.parent
            t.decompose()
            if par and not par.get_text(strip=True) and par.name in ("div", "li"): par.decompose()
    for t in soup.find_all(string=lambda s: isinstance(s, Comment)): t.extract()
    # texte « Pour les agents IA… » en tête des docs
    for p in soup.find_all("p"):
        if p.get_text(" ", strip=True).startswith("For AI agents:"): p.decompose()
    # « Read docs for other versions of Metabase. »
    for d in soup.find_all("div"):
        if d.get_text(" ", strip=True).startswith("Read docs for other versions of Metabase") and len(d.get_text()) < 80:
            d.decompose()
    return soup


# ---------------------------------------------------------------- segmentation
def is_inline(node):
    if isinstance(node, NavigableString): return True
    if not isinstance(node, Tag): return False
    if node.name not in INLINE: return False
    if node.name in OPAQUE: return True
    return all(is_inline(c) for c in node.children if isinstance(c, Tag))

def translatable_text(nodes):
    out = []
    def rec(n):
        if isinstance(n, NavigableString):
            if not isinstance(n, Comment): out.append(str(n))
        elif isinstance(n, Tag) and n.name not in LITERAL and n.name not in OPAQUE:
            for c in n.children: rec(c)
    for n in nodes: rec(n)
    return "".join(out)

def iter_runs(root):
    """Génère les suites (listes de nœuds frères) à traduire, dans l'ordre du document."""
    def visit(el):
        if not isinstance(el, Tag): return
        cls = el.get("class") or []
        if el.name in SKIP or el.get("translate") == "no" or "notranslate" in cls: return
        if "tsd-signature" in cls: return  # signatures TypeDoc : code dont l'indentation compte
        if el.name in LITERAL and is_inline(el) and el.parent is not None and el.parent.name in ("pre",): return
        run = []
        kids = list(el.children)
        for c in kids + [None]:
            if c is not None and is_inline(c) and not (isinstance(c, Tag) and c.name in SKIP and c.name not in OPAQUE):
                run.append(c); continue
            if run:
                # retirer les blancs en tête/queue
                while run and isinstance(run[0], NavigableString) and not run[0].strip(): run.pop(0)
                while run and isinstance(run[-1], NavigableString) and not run[-1].strip(): run.pop()
                if run and LETTRES.search(translatable_text(run)):
                    yield run
                run = []
            if c is not None: yield from visit(c)
    yield from visit(root)

def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def squelette(run):
    """→ (texte squelette, liste des éléments indexés par k)."""
    elems = []
    def rec(n):
        if isinstance(n, NavigableString):
            if isinstance(n, Comment): return ""
            return esc(re.sub(r"\s+", " ", str(n)))
        k = len(elems); elems.append(n)
        if n.name in OPAQUE: return f'<{n.name} k="{k}"/>'
        inner = "".join(rec(c) for c in n.children)
        return f'<{n.name} k="{k}">{inner}</{n.name}>'
    s = "".join(rec(n) for n in run)
    s = re.sub(r"\s+", " ", s).strip()
    return s, elems

def literal_contents(s):
    """Contenus des balises littérales d'un squelette (pour contrôle)."""
    return sorted(re.findall(r'<(code|kbd|samp|var) k="(\d+)">(.*?)</\1>', s))

def attr_segments(soup):
    """(élément, attribut, texte) traduisibles hors flux : alt, title, meta description, <title>."""
    out = []
    t = soup.find("title")
    if t and t.string and LETTRES.search(t.string): out.append((t, None, t.string.strip()))
    for m in soup.find_all("meta"):
        key = m.get("name") or m.get("property") or ""
        if key in ("description", "title", "og:title", "og:description", "twitter:title", "twitter:description"):
            c = m.get("content", "")
            if LETTRES.search(c): out.append((m, "content", c.strip()))
    body = soup.body or soup
    for el in body.find_all(True):
        if el.name in ("script", "style"): continue
        for a in ATTRS_TXT:
            v = el.get(a)
            if isinstance(v, str) and LETTRES.search(v) and not v.startswith("http"):
                out.append((el, a, v.strip()))
    return out


def load_page(cache, pid):
    raw = open(os.path.join(cache, "html", pid + ".html"), encoding="utf-8").read()
    soup = BeautifulSoup(raw, "lxml")
    return nettoyer(soup, pid)


# ---------------------------------------------------------------- extraire
def cmd_extraire(a):
    pages = list_pages(a.cache)
    occurrences = defaultdict(set)
    per_page = OrderedDict()
    for pid in pages:
        soup = load_page(a.cache, pid)
        segs = []
        for run in iter_runs(soup.body):
            s, _ = squelette(run); segs.append(s)
        for _, _, v in attr_segments(soup): segs.append(esc(v))
        per_page[pid] = segs
        for s in segs: occurrences[s].add(pid)
    memoire = charger_memoire(a.trad)
    dossier = os.path.join(a.travail, "a_traduire"); os.makedirs(dossier, exist_ok=True)
    vus = set(memoire)
    commun = [s for s, ps in occurrences.items() if len(ps) >= a.seuil_commun and s not in vus]
    stats = {"pages": len(pages), "segments_uniques": len(occurrences), "deja_traduits": len(vus & set(occurrences))}
    def ecrire(nom, liste, pid=None):
        items = [{"id": i, "en": s} for i, s in enumerate(liste)]
        chemin = os.path.join(dossier, nom + ".json")
        os.makedirs(os.path.dirname(chemin), exist_ok=True)
        json.dump({"page": pid, "url": (BASE + "/" + pid) if pid else None, "segments": items},
                  open(chemin, "w"), ensure_ascii=False, indent=1)
        return sum(len(re.sub(r"<[^>]+>", " ", s).split()) for s in liste)
    mots = {}
    if commun:
        mots["_commun"] = ecrire("_commun", sorted(commun, key=lambda s: -len(occurrences[s])))
        vus |= set(commun)
    for pid, segs in per_page.items():
        new = []
        for s in segs:
            if s not in vus: new.append(s); vus.add(s)
        if new: mots[pid] = ecrire(pid, new, pid)
    par_section = defaultdict(lambda: [0, 0])
    for pid, n in mots.items():
        sec = "_commun" if pid == "_commun" else section_of(pid)
        par_section[sec][0] += 1; par_section[sec][1] += n
    stats["mots_a_traduire"] = sum(mots.values())
    stats["par_section"] = {k: {"fichiers": v[0], "mots": v[1]} for k, v in sorted(par_section.items())}
    json.dump(stats, open(os.path.join(a.travail, "stats_extraction.json"), "w"), indent=1, ensure_ascii=False)
    print(json.dumps(stats, indent=1, ensure_ascii=False))


# ---------------------------------------------------------------- mémoire de traduction
def charger_memoire(trad_dir):
    mem = {}
    if trad_dir and os.path.isdir(trad_dir):
        for f in sorted(os.listdir(trad_dir)):
            if f.endswith(".json"):
                mem.update(json.load(open(os.path.join(trad_dir, f), encoding="utf-8")))
    return mem

def controler(en, fr):
    """Liste des problèmes d'une traduction de squelette (vide = OK)."""
    pb = []
    if not isinstance(fr, str) or not fr.strip(): return ["vide"]
    ke = sorted(re.findall(r'<(\w+) k="(\d+)"', en)); kf = sorted(re.findall(r'<(\w+) k="(\d+)"', fr))
    if ke != kf: pb.append(f"balises k différentes : {ke} ≠ {kf}")
    le = literal_contents(en); lf = literal_contents(fr)
    if le != lf: pb.append("contenu de code modifié")
    try:
        BeautifulSoup(fr, "html.parser")
    except Exception as e: pb.append(f"HTML invalide {e}")
    if fr.count("<") != fr.count(">"): pb.append("chevrons déséquilibrés")
    return pb

def cmd_controler(a):
    """Contrôle d'un ou plusieurs fichiers de réponse T/traduit/<page>.json (pour les traducteurs)."""
    src = os.path.join(a.travail, "a_traduire"); dst = os.path.join(a.travail, "traduit")
    cibles = a.pages.split(",") if a.pages else []
    total_pb = 0
    for rel in cibles:
        rel = rel.strip()
        segs = {str(x["id"]): x["en"] for x in json.load(open(os.path.join(src, rel + ".json"), encoding="utf-8"))["segments"]}
        f = os.path.join(dst, rel + ".json")
        if not os.path.exists(f): print(f"{rel} : MANQUANT {f}"); total_pb += 1; continue
        try: rep = json.load(open(f, encoding="utf-8"))
        except Exception as e: print(f"{rel} : JSON invalide : {e}"); total_pb += 1; continue
        manq = [i for i in segs if i not in rep]
        pbs = [(i, controler(segs[i], rep[i])) for i in segs if i in rep]
        pbs = [(i, p) for i, p in pbs if p]
        for i, p in pbs: print(f"{rel} #{i} : {'; '.join(p)}")
        if manq: print(f"{rel} : {len(manq)} id manquants : {manq[:20]}")
        total_pb += len(pbs) + len(manq)
        if not pbs and not manq: print(f"{rel} : OK ({len(segs)} segments)")
    sys.exit(1 if total_pb else 0)

def cmd_fusionner(a):
    src = os.path.join(a.travail, "a_traduire"); dst = os.path.join(a.travail, "traduit")
    os.makedirs(a.trad, exist_ok=True)
    memoires = defaultdict(dict)
    for f in os.listdir(a.trad):
        if f.endswith(".json"): memoires[f[:-5]] = json.load(open(os.path.join(a.trad, f), encoding="utf-8"))
    ok = ko = manquants = 0; erreurs = []
    for root, _, files in os.walk(dst):
        for f in files:
            if not f.endswith(".json"): continue
            rel = os.path.relpath(os.path.join(root, f), dst)[:-5]
            ent = os.path.join(src, rel + ".json")
            if not os.path.exists(ent): continue
            segs = {str(s["id"]): s["en"] for s in json.load(open(ent, encoding="utf-8"))["segments"]}
            try: rep = json.load(open(os.path.join(root, f), encoding="utf-8"))
            except Exception as e: erreurs.append((rel, "JSON illisible", str(e))); continue
            if isinstance(rep, dict) and "segments" in rep and isinstance(rep["segments"], list):
                rep = {str(s["id"]): s.get("fr") for s in rep["segments"]}
            sec = "_commun" if rel == "_commun" else section_of(rel)
            for i, en in segs.items():
                fr = rep.get(i)
                if fr is None: manquants += 1; continue
                pb = controler(en, fr)
                if pb: ko += 1; erreurs.append((rel, i, "; ".join(pb))); continue
                memoires[sec][en] = fr; ok += 1
    for sec, m in memoires.items():
        json.dump(dict(sorted(m.items())), open(os.path.join(a.trad, sec + ".json"), "w", encoding="utf-8"),
                  ensure_ascii=False, indent=0)
    json.dump(erreurs, open(os.path.join(a.travail, "erreurs_fusion.json"), "w"), ensure_ascii=False, indent=1)
    print(f"fusion : {ok} segments acceptés, {ko} rejetés, {manquants} manquants → {a.travail}/erreurs_fusion.json")


# ---------------------------------------------------------------- reconstruction
def restaurer(fr, elems):
    """Squelette FR → liste de nœuds BeautifulSoup avec les attributs d'origine."""
    frag = BeautifulSoup(f"<div>{fr}</div>", "html.parser").div
    def rec(n):
        if isinstance(n, NavigableString): return [NavigableString(str(n))]
        k = n.get("k")
        if k is None or not k.isdigit() or int(k) >= len(elems):
            out = []
            for c in list(n.children): out += rec(c)
            return out
        orig = elems[int(k)]
        if orig.name in OPAQUE: return [copy.copy(orig)]
        new = copy.copy(orig); new.clear()
        for c in list(n.children):
            for x in rec(c): new.append(x)
        return [new]
    out = []
    for c in list(frag.children): out += rec(c)
    return out

class Construction:
    def __init__(self, a):
        self.a = a
        self.pages = list_pages(a.cache)
        self.pset = set(self.pages)
        self.mem = charger_memoire(a.trad)
        self.ids = {}            # pid -> set des id d'ancre
        self.assets = set()
        self.rapport = defaultdict(int); self.manques = defaultdict(int); self.ancres_perdues = []

    def ids_de(self, pid):
        if pid not in self.ids:
            soup = load_page(self.a.cache, pid)
            self.ids[pid] = {t.get("id") for t in soup.find_all(attrs={"id": True})} | \
                            {t.get("name") for t in soup.find_all("a", attrs={"name": True})}
        return self.ids[pid]

    def rel(self, src_out, dst_out):
        r = os.path.relpath(dst_out, os.path.dirname(src_out) or ".")
        return r.replace(os.sep, "/")

    def asset_ref(self, src_out, url):
        from capturer import asset_local
        loc = asset_local(url)
        if not os.path.exists(os.path.join(self.a.cache, "assets", loc)): return None
        self.assets.add(loc)
        return self.rel(src_out, "assets/" + loc)

    def lien(self, pid, src_out, href):
        if href and href.startswith("javascript:navigateBack"):
            # bouton « Back to documentation » des pages TypeDoc : URL de repli réécrite en local
            return re.sub(r"fallbackUrl: '([^']+)'", lambda m: "fallbackUrl: '" + self.lien(pid, src_out, m.group(1)) + "'", href)
        if not href or href.startswith(("mailto:", "tel:", "javascript:", "data:")): return href
        page_url = BASE + "/" + pid
        if href.startswith("#"):
            frag = href[1:]
            if frag and urllib.parse.unquote(frag) not in self.ids_de(pid):
                self.ancres_perdues.append((pid, href)); return "#"
            return href
        absu = urllib.parse.urljoin(page_url, href)
        p = urllib.parse.urlparse(absu)
        if p.netloc not in ("www.metabase.com", "metabase.com"): return href
        tid = page_id_from_url(absu)
        if tid in self.pset:
            dst = out_rel(tid)
            r = self.rel(src_out, dst) if dst != src_out else os.path.basename(dst)
            if p.fragment:
                frag = urllib.parse.unquote(p.fragment)
                if frag in self.ids_de(tid): r += "#" + p.fragment
                else: self.ancres_perdues.append((pid, href))
            self.rapport["liens_internes"] += 1
            return r
        self.rapport["liens_externes_site"] += 1
        return urllib.parse.urlunparse(("https", "www.metabase.com", p.path, p.params, p.query, p.fragment))

    def traduire(self, soup, pid):
        for run in list(iter_runs(soup.body)):
            s, elems = squelette(run)
            fr = self.mem.get(s)
            if fr is None:
                self.manques[pid] += 1; continue
            nodes = restaurer(fr, elems)
            # préserver les blancs autour de la suite
            first = run[0]
            for n in nodes: first.insert_before(n)
            for n in run: n.extract()
            self.rapport["segments_traduits"] += 1
        for el, at, v in attr_segments(soup):
            fr = self.mem.get(esc(v))
            if fr is None: self.manques[pid] += 1; continue
            fr = html.unescape(fr)
            if at is None: el.string = fr
            else: el[at] = fr

    def bandeau(self, soup, pid, src_out):
        orig = BASE + "/" + pid
        div = soup.new_tag("div", attrs={"class": "docfr-bandeau", "role": "note"})
        div.append("Traduction non officielle de la documentation Metabase — ")
        a = soup.new_tag("a", href=orig); a.string = "voir la page d’origine (anglais)"
        div.append(a)
        soup.body.insert(0, div)
        css = soup.new_tag("link", rel="stylesheet", href=self.rel(src_out, "assets/doc_fr.css"))
        soup.head.append(css)
        js = soup.new_tag("script", src=self.rel(src_out, "assets/doc_fr.js")); js["defer"] = ""
        soup.head.append(js)

    def construire_page(self, pid):
        soup = load_page(self.a.cache, pid)
        src_out = out_rel(pid)
        self.traduire(soup, pid)
        if soup.html: soup.html["lang"] = "fr"
        for t in soup.find_all(["a", "area"], href=True): t["href"] = self.lien(pid, src_out, t["href"])
        page_url = BASE + "/" + pid
        for t in soup.find_all(["img", "source", "video", "link", "image", "use", "script"]):
            for at in ("src", "href", "poster", "xlink:href"):
                v = t.get(at)
                if not v or v.startswith(("data:", "#")): continue
                if t.name == "link" and not any(x in (t.get("rel") or []) for x in ("stylesheet", "icon", "apple-touch-icon")):
                    continue
                if t.name == "link" and "canonical" in (t.get("rel") or []): continue
                u = urllib.parse.urljoin(page_url, v)
                if urllib.parse.urlparse(u).netloc in ("www.metabase.com", "metabase.com", "cdn.metabase.com"):
                    r = self.asset_ref(src_out, u)
                    t[at] = r if r else u
            if t.get("srcset"):
                parts = []
                for item in t["srcset"].split(","):
                    bits = item.strip().split(" ", 1)
                    if not bits[0]: continue
                    u = urllib.parse.urljoin(page_url, bits[0])
                    r = self.asset_ref(src_out, u) if urllib.parse.urlparse(u).netloc.endswith("metabase.com") else None
                    parts.append(" ".join([r or u] + bits[1:]))
                t["srcset"] = ", ".join(parts)
        for t in soup.find_all(style=True):
            def rep(m):
                u = urllib.parse.urljoin(page_url, m.group(2))
                r = self.asset_ref(src_out, u) if urllib.parse.urlparse(u).netloc.endswith("metabase.com") else None
                return f"url({m.group(1)}{r or u}{m.group(1)})"
            t["style"] = re.sub(r"url\((['\"]?)([^'\")]+)\1\)", rep, t["style"])
        self.bandeau(soup, pid, src_out)
        dst = os.path.join(self.a.sortie, src_out)
        os.makedirs(os.path.dirname(dst) or ".", exist_ok=True)
        out = str(soup)
        if not out.lstrip().lower().startswith("<!doctype"): out = "<!DOCTYPE html>\n" + out
        open(dst, "w", encoding="utf-8").write(out)

    def copier_assets(self):
        import shutil
        # CSS : réécrire les url() absolues en relatives
        todo = list(self.assets); faits = set()
        # images refaites en français (outils/doc_fr/images_fr/) : ne pas les écraser par l'original anglais du cache
        fr = os.path.join(self.a.sortie, "_images_fr.json")
        images_fr = set(json.load(open(fr, encoding="utf-8"))["remplacees"]) if os.path.exists(fr) else set()
        while todo:
            loc = todo.pop()
            if loc in faits: continue
            faits.add(loc)
            src = os.path.join(self.a.cache, "assets", loc); dst = os.path.join(self.a.sortie, "assets", loc)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if loc.endswith(".css"):
                from capturer import asset_local
                css = open(src, encoding="utf-8", errors="replace").read()
                host = loc.split("/")[0] if "." in loc.split("/")[0] else "www.metabase.com"
                css_url = "https://" + (loc if host != "www.metabase.com" else "www.metabase.com/" + loc)
                def rep(m):
                    v = m.group(2)
                    if v.startswith(("data:", "#")): return m.group(0)
                    u = urllib.parse.urljoin(css_url, v)
                    if not urllib.parse.urlparse(u).netloc.endswith("metabase.com"): return m.group(0)
                    l2 = asset_local(u)
                    if not os.path.exists(os.path.join(self.a.cache, "assets", l2)): return m.group(0)
                    todo.append(l2)
                    return f"url({m.group(1)}{os.path.relpath('assets/' + l2, os.path.dirname('assets/' + loc))}{m.group(1)})"
                css = re.sub(r"url\(\s*(['\"]?)([^'\")]+)\1\s*\)", rep, css)
                open(dst, "w", encoding="utf-8").write(css)
            elif loc in images_fr and os.path.exists(dst):
                continue
            else:
                if not os.path.exists(dst) or os.path.getsize(dst) != os.path.getsize(src): shutil.copyfile(src, dst)
        here = os.path.dirname(os.path.abspath(__file__))
        for f in ("doc_fr.css", "doc_fr.js"):
            shutil.copyfile(os.path.join(here, "static", f), os.path.join(self.a.sortie, "assets", f))

def cmd_construire(a):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    c = Construction(a)
    pages = c.pages if not a.pages else [p for p in c.pages if any(p.startswith(x) for x in a.pages.split(","))]
    for i, pid in enumerate(pages):
        c.construire_page(pid)
        if (i + 1) % 50 == 0: print(i + 1, "pages construites", flush=True)
    c.copier_assets()
    rap = dict(c.rapport); rap["pages"] = len(pages)
    rap["segments_manquants"] = sum(c.manques.values())
    rap["pages_incompletes"] = {p: n for p, n in sorted(c.manques.items())}
    rap["ancres_absentes_dans_l_original"] = c.ancres_perdues
    os.makedirs(a.travail, exist_ok=True)
    json.dump(rap, open(os.path.join(a.travail, "rapport_construction.json"), "w"), ensure_ascii=False, indent=1)
    print({k: v for k, v in rap.items() if not isinstance(v, (dict, list))},
          "ancres absentes :", len(c.ancres_perdues), "pages incomplètes :", len(c.manques))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["extraire", "fusionner", "construire", "controler"])
    ap.add_argument("--cache", default=os.path.expanduser("~/cache_doc"))
    ap.add_argument("--travail", default=os.path.expanduser("~/travail_doc"))
    ap.add_argument("--trad", default="doc_fr/_trad")
    ap.add_argument("--sortie", default="doc_fr")
    ap.add_argument("--pages", help="préfixes d'identifiants de page, séparés par des virgules")
    ap.add_argument("--seuil-commun", type=int, default=8)
    a = ap.parse_args()
    {"extraire": cmd_extraire, "fusionner": cmd_fusionner, "construire": cmd_construire, "controler": cmd_controler}[a.cmd](a)
