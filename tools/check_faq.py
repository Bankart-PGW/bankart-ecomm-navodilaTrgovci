#!/usr/bin/env python3
import json, re, os, sys
from html.parser import HTMLParser

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "content-src")
errs = []
sl = json.load(open(f"{ROOT}/faq/faq-sl.json", encoding="utf-8"))
en = json.load(open(f"{ROOT}/faq/faq-en.json", encoding="utf-8"))


def pages(doc, lang):
    m = json.load(open(f"{ROOT}/{doc}-{lang}/meta.json", encoding="utf-8"))
    ids = set()

    def walk(x):
        if isinstance(x, dict):
            if "id" in x and "title" in x and os.path.exists(f"{ROOT}/{doc}-{lang}/{x['id']}.html"):
                ids.add(x["id"])
            for v in x.values():
                walk(v)
        elif isinstance(x, list):
            for v in x:
                walk(v)
    walk(m)
    return ids


PAGES = {(d, l): pages(d, l) for d in ("card", "flik", "flikc") for l in ("sl", "en")}


def anchors(doc, lang, page):
    return set(re.findall(r'id="([^"]+)"', open(f"{ROOT}/{doc}-{lang}/{page}.html", encoding="utf-8").read()))


def check_target(doc, page, anchor, where):
    for l in ("sl", "en"):
        if doc not in ("card", "flik", "flikc"):
            errs.append(f"{where}: bad doc {doc}"); return
        if page not in PAGES[(doc, l)]:
            errs.append(f"{where}: page {doc}/{page} missing in {l}"); continue
        if anchor and anchor not in anchors(doc, l, page):
            errs.append(f"{where}: anchor {doc}/{page}#{anchor} missing in {l}")


VOID = {"br", "img", "hr", "wbr"}


class P(HTMLParser):
    def __init__(self, where):
        super().__init__(convert_charrefs=True)
        self.stack, self.where, self.links = [], where, []

    def handle_starttag(self, t, a):
        a = dict(a)
        if t not in VOID:
            self.stack.append(t)
        if t == "a":
            if "data-to" in a:
                self.links.append((a.get("data-doc"), a["data-to"], a.get("data-anchor")))
            elif "href" in a:
                h = a["href"]
                if h.startswith("http") and (a.get("target") != "_blank" or a.get("rel") != "noopener"):
                    errs.append(f"{self.where}: external link w/o target/rel {h}")
                if not (h.startswith("https://") or h.startswith("mailto:")):
                    errs.append(f"{self.where}: odd href {h}")
            else:
                errs.append(f"{self.where}: <a> without href/data-to")

    def handle_endtag(self, t):
        if t in VOID:
            return
        if not self.stack or self.stack[-1] != t:
            errs.append(f"{self.where}: mismatched </{t}> stack={self.stack}")
        else:
            self.stack.pop()


def check_html(s, where):
    if re.search(r"&(?!amp;|lt;|gt;|quot;|#\d+;|nbsp;)", s):
        errs.append(f"{where}: unescaped &")
    p = P(where)
    p.feed(s); p.close()
    if p.stack:
        errs.append(f"{where}: unclosed {p.stack}")
    if not s.lstrip().startswith(("<p>", "<ul>", "<ol>", "<table>")):
        errs.append(f"{where}: does not start with block tag")
    return p.links


for f in (sl, en):
    if [c["id"] for c in f["categories"]] != ["start", "portal", "integration", "testing", "sandbox", "transactions", "errors", "postback", "xpays", "pbl", "flik"]:
        errs.append("category ids/order wrong")
si, ei = sl["items"], en["items"]
if len(si) != len(ei):
    errs.append("item count differs")
ids = [i["id"] for i in si]
if len(set(ids)) != len(ids):
    errs.append("duplicate ids")
for a, b in zip(si, ei):
    w = a["id"]
    for k in ("id", "cat", "links", "source"):
        if a[k] != b[k]:
            errs.append(f"{w}: {k} differs between sl/en")
    if not re.fullmatch(r"q-[a-z0-9-]+", w):
        errs.append(f"{w}: bad id")
    if a["source"] not in ("support", "added"):
        errs.append(f"{w}: bad source")
    if not (1 <= len(a["links"]) <= 3) and a["links"] != []:
        errs.append(f"{w}: links count")
    for l in a["links"]:
        check_target(l["doc"], l["page"], l.get("anchor"), w + " links")
    la = check_html(a["a"], w + " sl")
    lb = check_html(b["a"], w + " en")
    if la != lb:
        errs.append(f"{w}: inline doc links differ sl/en {la} vs {lb}")
    for d, p, an in la:
        check_target(d, p, an, w + " inline")
    for x in (a["q"], b["q"]):
        if "<" in x or not x.strip():
            errs.append(f"{w}: q has markup/empty")
used = {i["cat"] for i in si}
for c in sl["categories"]:
    if c["id"] not in used:
        errs.append(f"category {c['id']} unused")
# cats contiguous
seen = []
for i in si:
    if not seen or seen[-1] != i["cat"]:
        seen.append(i["cat"])
if len(seen) != len(set(seen)):
    errs.append("categories not contiguous")

print("\n".join(errs) if errs else f"ALL OK: {len(si)} items")
sys.exit(1 if errs else 0)
