"""Search engine support. Runs after build.py.

  * site/index.html gets the search-engine head (title, description, canonical, hreflang, Open Graph, JSON-LD)
    between <!--seo--> and <!--/seo-->.
  * For every page of the instructions and every FAQ question a static entry page is written:
        site/<doc>/<lang>/<page>/index.html      e.g. site/card/sl/3-1/
        site/faq/<lang>/<question-id>/index.html  and the hubs site/faq/<lang>/, site/en/ (English home)
    Each one is the normal app with the page's text already in the HTML (for search engines). A tiny script
    switches the address to the usual #route before the app starts, so visitors see exactly the same site.
  * site/sitemap.xml and site/robots.txt.

Change BASE when the site moves to its own domain (e.g. https://navodila.bankart.si/).
"""
import html as H, json, os, re, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, SITE = os.path.join(ROOT, 'content-src'), os.path.join(ROOT, 'site')

BASE = 'https://bankart-pgw.github.io/bankart-ecomm-navodilaTrgovci/'
GOOGLE_VERIFY = ''   # Google Search Console: the content="…" value of the HTML-tag verification method
BING_VERIFY = ''     # Bing Webmaster Tools: the content="…" value of msvalidate.01

DOCS = ('card', 'flik', 'flikc')
SITE_NAME = 'Bankart Payment Gateway'
T = {
 'sl': {'home_t': 'Bankart Payment Gateway – navodila za trgovce',
        'home_d': 'Navodila za integracijo spletnih plačil v Bankartov Payment Gateway: kartična plačila, Google Pay, Apple Pay, Click to Pay, Flik P2eM in Flik Connect – testiranje, prehod v produkcijo in pogosta vprašanja.',
        'faq_t': 'Pogosta vprašanja', 'faq_d': 'Odgovori Bankartove podpore na najpogostejša vprašanja trgovcev: dostop do portala, testiranje, prehod v produkcijo, vračila, napake, postback, Flik, Google Pay in Apple Pay.',
        'open': 'Odpri v navodilih', 'chapters': 'Poglavja', 'home': 'Domov', 'all_q': 'Vsa vprašanja'},
 'en': {'home_t': 'Bankart Payment Gateway – instructions for merchants',
        'home_d': 'Instructions for integrating online payments into Bankart’s Payment Gateway: card payments, Google Pay, Apple Pay, Click to Pay, Flik P2eM and Flik Connect – testing, going live and frequently asked questions.',
        'faq_t': 'Frequently asked questions', 'faq_d': 'Bankart support answers to the most common merchant questions: portal access, testing, going live, refunds, errors, postback, Flik, Google Pay and Apple Pay.',
        'open': 'Open in the instructions', 'chapters': 'Chapters', 'home': 'Home', 'all_q': 'All questions'},
}
OG_IMG = BASE + 'assets/og.png'
ORG = {'@type': 'Organization', 'name': 'Bankart d.o.o.', 'url': 'https://www.bankart.si/', 'logo': BASE + 'assets/logo.png'}


def esc(s): return H.escape(s, quote=True)


def cut(s, n): return s if len(s) <= n else s[:n].rsplit(' ', 1)[0].rstrip(',.;:–- ') + ' …'


def plain(html, n=None):
    s = re.sub(r'<pre.*?</pre>|<!--.*?-->|<(script|style)\b.*?</\1>', ' ', html, flags=re.S)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = re.sub(r'\s+', ' ', H.unescape(s)).strip()
    if n and len(s) > n:
        s = s[:n].rsplit(' ', 1)[0].rstrip(',.;:–- ') + ' …'
    return s


def meta(doc, L): return json.load(open(os.path.join(SRC, f'{doc}-{L}', 'meta.json'), encoding='utf-8'))


def pages(m): return [(c, p) for c in m['chapters'] for p in c['pages']]


def u_doc(doc, L, pid): return f'{doc}/{L}/{pid}/'


def u_faq(L, qid=None): return f'faq/{L}/' + (f'{qid}/' if qid else '')


def link_fix(html, L, doc):
    """Give internal links of the instructions a real href to the static page (for crawlers)."""
    def fix(m):
        tag = m.group(0)
        if 'href=' in tag: return tag
        to = re.search(r'data-to="([^"]+)"', tag)
        dd = re.search(r'data-doc="([^"]+)"', tag)
        return tag[:-1] + f' href="{u_doc(dd.group(1) if dd else doc, L, to.group(1))}">'
    return re.sub(r'<a\b[^>]*data-to="[^"]*"[^>]*>', fix, html)


def head(title, desc, path, L, alt, ld, extra=''):
    """alt: {'sl': path, 'en': path} for hreflang."""
    url = BASE + path
    h = [f'<title>{esc(title)}</title>',
         f'<meta name="description" content="{esc(desc)}">',
         f'<link rel="canonical" href="{esc(url)}">']
    for k, v in alt.items():
        h.append(f'<link rel="alternate" hreflang="{k}" href="{esc(BASE + v)}">')
    if 'sl' in alt: h.append(f'<link rel="alternate" hreflang="x-default" href="{esc(BASE + alt["sl"])}">')
    h += [f'<meta property="og:type" content="website">', f'<meta property="og:site_name" content="{SITE_NAME}">',
          f'<meta property="og:title" content="{esc(title)}">', f'<meta property="og:description" content="{esc(desc)}">',
          f'<meta property="og:url" content="{esc(url)}">', f'<meta property="og:image" content="{OG_IMG}">',
          '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
          f'<meta property="og:locale" content="{"sl_SI" if L == "sl" else "en_GB"}">',
          '<meta name="twitter:card" content="summary_large_image">', '<meta name="robots" content="index,follow">']
    if GOOGLE_VERIFY: h.append(f'<meta name="google-site-verification" content="{esc(GOOGLE_VERIFY)}">')
    if BING_VERIFY: h.append(f'<meta name="msvalidate.01" content="{esc(BING_VERIFY)}">')
    h.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace('</', '<\\/') + '</script>')
    return '<!--seo-->\n' + extra + '\n'.join(h) + '\n<!--/seo-->'


def crumbs(items):
    return {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': BASE + p} for i, (n, p) in enumerate(items)]}


# ---------- template: site/index.html (the SL home page) ----------
IDX = os.path.join(SITE, 'index.html')
tpl = open(IDX, encoding='utf-8').read()
tpl = re.sub(r'<!--seo-->.*?<!--/seo-->\n?', '', tpl, flags=re.S)
tpl = re.sub(r'\n?<title>.*?</title>|\n?<meta name="description"[^>]*>', '', tpl, flags=re.S)
# undo what an earlier run pre-filled into the home page, so the template is always the clean app shell
tpl = re.sub(r'<html lang="[a-z]+">', '<html lang="sl">', tpl, count=1)
tpl = re.sub(r'<h1 id="h1">.*?</h1>', '<h1 id="h1"></h1>', tpl, count=1, flags=re.S)
tpl = re.sub(r'<div class="crumb" id="crumb">.*?</div>', '<div class="crumb" id="crumb"></div>', tpl, count=1, flags=re.S)
tpl = re.sub(r'<article class="content" id="content">.*?</article>', '<article class="content" id="content"><p>Nalaganje …</p></article>', tpl, count=1, flags=re.S)
tpl = re.sub(r'<nav class="nav" id="nav" aria-label="Kazalo">.*?</nav>', '<nav class="nav" id="nav" aria-label="Kazalo"></nav>', tpl, count=1, flags=re.S)
assert '<article class="content" id="content"><p>Nalaganje …</p></article>' in tpl


def page(seo, L, route, h1='', crumb='', body='', nav='', depth=0):
    s = tpl.replace('<meta name="viewport" content="width=device-width, initial-scale=1">',
                    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' + seo, 1)
    s = s.replace('<html lang="sl">', f'<html lang="{L}">', 1)
    if depth:  # entry page in a sub-folder: resolve assets from the site root, then switch to the #route
        s = s.replace('<!--seo-->\n', '<!--seo-->\n<base href="' + '../' * depth + '">\n'
                      f'<script>(function(){{var b=document.baseURI;history.replaceState(null,"",b+(location.hash||"{route}"));}})();</script>\n', 1)
    if h1: s = s.replace('<h1 id="h1"></h1>', f'<h1 id="h1">{esc(h1)}</h1>', 1)
    if crumb: s = s.replace('<div class="crumb" id="crumb"></div>', f'<div class="crumb" id="crumb">{crumb}</div>', 1)
    if body: s = s.replace('<article class="content" id="content"><p>Nalaganje …</p></article>',
                           f'<article class="content" id="content">{body}</article>', 1)
    if nav: s = s.replace('<nav class="nav" id="nav" aria-label="Kazalo"></nav>', f'<nav class="nav" id="nav" aria-label="Kazalo">{nav}</nav>', 1)
    return s


def write(path, s):
    f = os.path.join(SITE, path, 'index.html') if path else IDX
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w', encoding='utf-8').write(s)


# clean previous output
for d in list(DOCS) + ['faq', 'en']:
    shutil.rmtree(os.path.join(SITE, d), ignore_errors=True)

urls = []
M = {(d, L): meta(d, L) for d in DOCS for L in ('sl', 'en')}
FAQ = {L: json.load(open(os.path.join(SRC, 'faq', f'faq-{L}.json'), encoding='utf-8')) for L in ('sl', 'en')}


def site_nav(L):
    """All instructions and the FAQ as plain links – lets crawlers find every page from the home page."""
    out = []
    for d in DOCS:
        m = M[(d, L)]
        out.append(f'<div class="gt">{esc(m.get("short", d))}</div><ul>' + ''.join(
            f'<li><a href="{u_doc(d, L, p["id"])}">{esc((p["num"] + " ") if p["num"] else "")}{esc(p["title"])}</a></li>'
            for _, p in pages(m)) + '</ul>')
    out.append(f'<div class="gt"><a href="{u_faq(L)}">{esc(T[L]["faq_t"])}</a></div>')
    return ''.join(out)


# ---------- home pages ----------
for L, path in (('sl', ''), ('en', 'en/')):
    t = T[L]
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebSite', 'name': t['home_t'], 'url': BASE + path, 'inLanguage': L, 'publisher': ORG}, ORG]}
    seo = head(t['home_t'], t['home_d'], path, L, {'sl': '', 'en': 'en/'}, ld)
    body = f'<p>{esc(t["home_d"])}</p>'
    write(path, page(seo, L, f'#home-{L}', h1=t['home_t'], body=body, nav=site_nav(L), depth=1 if path else 0))
    urls.append(path)

# ---------- instruction pages ----------
n = 0
for d in DOCS:
    for L in ('sl', 'en'):
        m, other = M[(d, L)], M[(d, 'en' if L == 'sl' else 'sl')]
        other_ids = {p['id'] for _, p in pages(other)}
        doc_name = m.get('short', d)
        nav = f'<div class="gt">{esc(doc_name)}</div><ul>' + ''.join(
            f'<li><a href="{u_doc(d, L, p["id"])}">{esc((p["num"] + " ") if p["num"] else "")}{esc(p["title"])}</a></li>'
            for _, p in pages(m)) + '</ul>'
        for c, p in pages(m):
            f = os.path.join(SRC, f'{d}-{L}', p['id'] + '.html')
            if not os.path.exists(f): continue
            raw = open(f, encoding='utf-8').read()
            body = link_fix(raw, L, d)
            title_p = (p['num'] + ' ' if p['num'] else '') + p['title']
            title = f'{title_p} – {doc_name} | {SITE_NAME}'
            desc = plain(raw, 158) or m['title']
            path = u_doc(d, L, p['id'])
            alt = {L: path}
            if p['id'] in other_ids: alt['en' if L == 'sl' else 'sl'] = u_doc(d, 'en' if L == 'sl' else 'sl', p['id'])
            chap = (c['num'] + '. ' if c['num'] else '') + c['title']
            ld = {'@context': 'https://schema.org', '@graph': [
                {'@type': 'TechArticle', 'headline': title_p[:110], 'description': desc, 'inLanguage': L,
                 'url': BASE + path, 'image': OG_IMG, 'publisher': ORG, 'author': ORG,
                 'isPartOf': {'@type': 'CreativeWork', 'name': m['title'], 'url': BASE + u_doc(d, L, pages(m)[0][1]['id'])}},
                crumbs([(T[L]['home'], '' if L == 'sl' else 'en/'), (doc_name, u_doc(d, L, pages(m)[0][1]['id'])), (title_p, path)])]}
            seo = head(title, desc, path, L, alt, ld)
            crumb = esc(chap) + (' › ' + esc(p['title']) if not (len(c['pages']) == 1 and c['title'] == p['title']) else '')
            write(path, page(seo, L, f'#{d}-{L}-{p["id"]}', h1=p['title'], crumb=crumb, body=body, nav=nav, depth=3))
            urls.append(path); n += 1

# ---------- FAQ ----------
nq = 0
for L in ('sl', 'en'):
    fq, t = FAQ[L], T[L]
    cats = {c['id']: c['title'] for c in fq['categories']}
    other = {it['id'] for it in FAQ['en' if L == 'sl' else 'sl']['items']}
    hub = u_faq(L)
    lst = ''.join(f'<h2>{esc(ct)}</h2><ul>' + ''.join(
        f'<li><a href="{u_faq(L, it["id"])}">{esc(it["q"])}</a></li>' for it in fq['items'] if it['cat'] == cid) + '</ul>'
        for cid, ct in cats.items())
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'CollectionPage', 'name': t['faq_t'], 'description': t['faq_d'], 'inLanguage': L, 'url': BASE + hub, 'publisher': ORG},
        crumbs([(t['home'], '' if L == 'sl' else 'en/'), (t['faq_t'], hub)])]}
    seo = head(f'{t["faq_t"]} | {SITE_NAME}', t['faq_d'], hub, L, {'sl': u_faq('sl'), 'en': u_faq('en')}, ld)
    write(hub, page(seo, L, f'#faq-{L}', h1=t['faq_t'], body=f'<p>{esc(t["faq_d"])}</p>{lst}', depth=2))
    urls.append(hub)
    for it in fq['items']:
        path = u_faq(L, it['id'])
        ans = link_fix(it['a'], L, 'card')
        links = ''.join(f'<li><a href="{u_doc(l["doc"], L, l["page"])}">{esc(l.get("title") or l["page"])}</a></li>' for l in it.get('links', []))
        body = ans + (f'<ul>{links}</ul>' if links else '') + f'<p><a href="{hub}">{esc(t["all_q"])} →</a></p>'
        desc = plain(it['a'], 158)
        alt = {L: path}
        if it['id'] in other: alt['en' if L == 'sl' else 'sl'] = u_faq('en' if L == 'sl' else 'sl', it['id'])
        ld = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'FAQPage', 'inLanguage': L, 'url': BASE + path, 'mainEntity': [
                {'@type': 'Question', 'name': it['q'], 'acceptedAnswer': {'@type': 'Answer', 'text': plain(it['a'])}}]},
            crumbs([(t['home'], '' if L == 'sl' else 'en/'), (t['faq_t'], hub), (cut(it['q'], 80), path)])]}
        seo = head(f'{cut(it["q"], 90)} | {SITE_NAME}', desc, path, L, alt, ld)
        write(path, page(seo, L, f'#faq-{L}-{it["id"]}', h1=it['q'], crumb=esc(t['faq_t'] + ' › ' + cats.get(it['cat'], '')),
                         body=body, depth=3))
        urls.append(path); nq += 1

# ---------- sitemap.xml, robots.txt ----------
open(os.path.join(SITE, 'sitemap.xml'), 'w', encoding='utf-8').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join(f'  <url><loc>{esc(BASE + u)}</loc></url>\n' for u in urls) + '</urlset>\n')
open(os.path.join(SITE, 'robots.txt'), 'w', encoding='utf-8').write(
    f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')
print(f'seo: {n} instruction pages, {nq} FAQ pages, {len(urls)} URLs in sitemap.xml')
