#!/usr/bin/env python3
"""FAST site check. One command, no installs, prints a short report.

    python3 tools/check.py            (run from the repo root)
    python3 tools/check.py --pages runway departments/beauty   (only these pages)
    python3 tools/check.py --all          (also show known, accepted warnings)
    python3 tools/check.py --save-known   (accept today's warnings as known; do this only after the owner OKs them)

It catches the things that make the site look broken or off-brand:
  FAIL  missing photo/file, broken internal link, page with no title
  WARN  long dash in visible copy, colour outside the brand kit, same photo on two pages,
        huge image file, page missing a description
It cannot see layout. For that, open the changed pages at desktop (1440 wide) and phone (390 wide).
Exit code 1 if anything FAILs, so it also works as a pre-push gate.
"""
import hashlib, os, re, sys
from html.parser import HTMLParser

ROOT = os.path.abspath(os.getcwd())
BRAND = {"000", "000000", "d9d9d9", "fff", "ffffff", "a60000", "ffb6b6", "f7f4ee", "790100"}
SKIP_DIRS = {"tools", "node_modules", ".git", ".vercel"}
SHARED_OK = re.compile(r"(logo|favicon|cursor|icon|\.svg$|og-image|fonts)", re.I)
BIG = 900 * 1024

def rel(p): return os.path.relpath(p, ROOT)

def html_files(only):
    out = []
    for d, dirs, files in os.walk(ROOT):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not x.startswith((".", "_"))]
        for f in files:
            if f.endswith(".html") and not f.startswith("_"):
                p = os.path.join(d, f)
                route = rel(p)[:-5].replace("index", "").rstrip("/")
                if not only or route in only: out.append(p)
    return sorted(out)

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs, self.links, self.text, self.title, self.desc, self._skip = [], [], [], "", False, 0
        self._in_title = False
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag in ("script", "style"): self._skip += 1
        if tag == "title": self._in_title = True
        if tag == "meta" and a.get("name") == "description" and a.get("content"): self.desc = True
        for k in ("src", "poster", "data-src"):
            if a.get(k): self.refs.append(a[k])
        for k in ("srcset", "data-srcset"):
            if a.get(k): self.refs += [s.strip().split(" ")[0] for s in a[k].split(",") if s.strip()]
        if tag == "link" and a.get("rel") in ("stylesheet", "icon", "preload") and a.get("href"): self.refs.append(a["href"])
        if tag == "a" and a.get("href"): self.links.append(a["href"])
        if a.get("style"): self.refs += re.findall(r"url\(['\"]?([^'\")]+)", a["style"])
    def handle_endtag(self, tag):
        if tag in ("script", "style"): self._skip = max(0, self._skip - 1)
        if tag == "title": self._in_title = False
    def handle_data(self, d):
        if self._in_title: self.title += d
        elif not self._skip: self.text.append(d)

def local(url, base):
    if not url or re.match(r"^(https?:|mailto:|tel:|data:|#|javascript:)", url) or url.startswith("//"): return None
    url = url.split("#")[0].split("?")[0]
    if not url: return None
    return os.path.normpath(os.path.join(ROOT, url.lstrip("/")) if url.startswith("/") else os.path.join(os.path.dirname(base), url))

def route_exists(p):
    return any(os.path.exists(x) for x in (p, p + ".html", os.path.join(p, "index.html")))

def main():
    args = sys.argv[1:]
    only = set(a.strip("/") for a in args[args.index("--pages") + 1:]) if "--pages" in args else set()
    fails, warns, photo_pages, pending = [], [], {}, set()
    pages = html_files(only)
    for p in pages:
        src = open(p, encoding="utf-8", errors="replace").read()
        pg = Page(); pg.feed(src); name = "/" + rel(p)[:-5].replace("index", "").rstrip("/")
        if not pg.title.strip(): fails.append(f"{name}: no <title>")
        if not pg.desc and "404" not in p: warns.append(f"{name}: no meta description")
        for r in set(pg.refs):
            f = local(r, p)
            if f and not os.path.exists(f):
                if "/img/execs/" in f: pending.add(os.path.basename(f))  # exec photos not uploaded yet (cards fall back cleanly)
                else: fails.append(f"{name}: missing file {r}")
            if f and re.search(r"\.(jpe?g|png|webp|avif)$", f, re.I) and not SHARED_OK.search(f) and "/execs/" not in f:
                photo_pages.setdefault(rel(f), set()).add(name)
        for h in set(pg.links):
            f = local(h, p)
            if f and not route_exists(f): fails.append(f"{name}: broken link {h}")
        txt = " ".join(pg.text)
        for m in re.finditer(r".{0,30}[—–].{0,30}", txt):
            warns.append(f"{name}: long dash in copy: \"{m.group(0).strip()}\"")
    # the same photo on more than one page
    for f, used in photo_pages.items():
        if len(used) > 1: warns.append(f"photo {f} is used on {len(used)} pages: {', '.join(sorted(used))}")
    # identical photos under different names, and very large files
    seen = {}
    for d in ("img", "legacy", "media", "assets"):
        for dd, _, files in os.walk(os.path.join(ROOT, d)):
            for f in files:
                fp = os.path.join(dd, f)
                if not re.search(r"\.(jpe?g|png|webp|avif)$", f, re.I) or SHARED_OK.search(f): continue
                if os.path.getsize(fp) > BIG: warns.append(f"{rel(fp)} is {os.path.getsize(fp)//1024} KB (aim under 600 KB)")
                h = hashlib.md5(open(fp, "rb").read()).hexdigest()
                if h in seen: warns.append(f"{rel(fp)} is the same photo as {seen[h]}")
                seen.setdefault(h, rel(fp))
    # colours outside the brand kit (greys are fine)
    for dd, _, files in os.walk(os.path.join(ROOT, "shared")):
        for f in files:
            if not f.endswith(".css"): continue
            fp = os.path.join(dd, f)
            if only and not any(o.replace("/", "__") in f for o in only): continue
            for hx in set(re.findall(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b", open(fp, encoding="utf-8").read())):
                h = hx.lower(); full = "".join(c * 2 for c in h) if len(h) == 3 else h
                if h in BRAND or full[0:2] == full[2:4] == full[4:6]: continue
                r, g, b = (int(full[i:i + 2], 16) for i in (0, 2, 4))
                if g > r + 40 and g > b: warns.append(f"{rel(fp)}: GREEN #{h} (not allowed)")
                elif max(r, g, b) - min(r, g, b) > 60: warns.append(f"{rel(fp)}: off-brand colour #{h}")
    if pending: warns.insert(0, f"/departments/execs: {len(pending)} exec photos not uploaded yet (placeholders show)")
    # known, accepted issues live in tools/check-known.txt so a normal run only shows what is NEW
    known_f = os.path.join(ROOT, "tools", "check-known.txt")
    if "--save-known" in args:
        open(known_f, "w").write("# Accepted warnings (one per line). Delete a line once it is fixed.\n" + "\n".join(warns) + "\n")
        print(f"Saved {len(warns)} warnings as known."); return
    known = set(open(known_f).read().splitlines()) if os.path.exists(known_f) and "--all" not in args else set()
    hidden = sum(1 for w in warns if w in known); warns = [w for w in warns if w not in known]
    if hidden: print(f"({hidden} known warnings hidden, see tools/check-known.txt or run with --all)")
    print(f"FAST site check: {len(pages)} pages, {len(fails)} fail, {len(warns)} warn")
    for line in fails[:40]: print("FAIL ", line)
    for line in warns[:40]: print("WARN ", line)
    if len(fails) > 40 or len(warns) > 40: print("(more lines hidden; fix these first)")
    if not fails and not warns: print("All clear.")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
