"""Compile content-src/<key>/ into site/content/<key>.js and copy referenced images to site/img/."""
import json, os, re, shutil, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, SITE = os.path.join(ROOT, 'content-src'), os.path.join(ROOT, 'site')
used = set()
for key in ['card-sl', 'card-en', 'flik-sl', 'flik-en', 'flikc-sl', 'flikc-en']:
    d = os.path.join(SRC, key)
    out = os.path.join(SITE, 'content', key + '.js')
    if not os.path.exists(os.path.join(d, 'meta.json')):
        print('skip', key); continue
    meta = json.load(open(os.path.join(d, 'meta.json'), encoding='utf-8'))
    pages = {}
    for ch in meta['chapters']:
        for p in ch['pages']:
            f = os.path.join(d, p['id'] + '.html')
            if os.path.exists(f):
                html = open(f, encoding='utf-8').read()
                # safety net: plain ASCII quotes inside code blocks
                html = re.sub(r'(<pre[^>]*>)(.*?)(</pre>)', lambda m: m.group(1) + re.sub('[\u00bb\u00ab\u201e\u201c\u201d]', '"', m.group(2)).replace('\u2019', "'") + m.group(3), html, flags=re.S)
                # known image sizes: no layout jumps while pictures load
                def wh(m):
                    tag = m.group(0)
                    if ' width=' in tag: return tag
                    src = os.path.join(ROOT, 'img_raw', m.group(1))
                    if not os.path.exists(src): return tag
                    w, h = Image.open(src).size
                    return tag[:-1] + f' width="{w}" height="{h}">'
                html = re.sub(r'<img src="img/([^"]+)"[^>]*>', wh, html)
                pages[p['id']] = html
                used.update(re.findall(r'src="img/([^"]+)"', html))
            else:
                print('  missing page', key, p['id'])
    js = 'window.BKDOCS=window.BKDOCS||{};window.BKDOCS[' + json.dumps(key) + ']=' + \
         json.dumps({'meta': meta, 'pages': pages}, ensure_ascii=False) + ';\n'
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(js)
    print(key, len(pages), 'pages', round(len(js) / 1024), 'KB')
# ---- FAQ hub: resolve link titles from the instruction pages
def heading_text(doc, lang, page, anchor):
    f = os.path.join(SRC, f'{doc}-{lang}', page + '.html')
    m = re.search(r'<h[23] id="%s">(.*?)</h[23]>' % re.escape(anchor), open(f, encoding='utf-8').read(), re.S)
    return re.sub(r'<[^>]+>', '', m.group(1)).strip() if m else None
for lang in ['sl', 'en']:
    f = os.path.join(SRC, 'faq', f'faq-{lang}.json')
    if not os.path.exists(f): print('skip faq', lang); continue
    faq = json.load(open(f, encoding='utf-8'))
    for it in faq['items']:
        for l in it.get('links', []):
            meta = json.load(open(os.path.join(SRC, f"{l['doc']}-{lang}", 'meta.json'), encoding='utf-8'))
            pg = next(p for c in meta['chapters'] for p in c['pages'] if p['id'] == l['page'])
            t = heading_text(l['doc'], lang, l['page'], l['anchor']) if l.get('anchor') else None
            l['title'] = t or ((pg['num'] + ' ' if pg['num'] else '') + pg['title'])
            l['docName'] = meta.get('short', l['doc'])
    js = 'window.BKFAQ=window.BKFAQ||{};window.BKFAQ[' + json.dumps(lang) + ']=' + json.dumps(faq, ensure_ascii=False) + ';\n'
    open(os.path.join(SITE, 'content', f'faq-{lang}.js'), 'w', encoding='utf-8').write(js)
    print('faq', lang, len(faq['items']), 'items', round(len(js) / 1024), 'KB')

img_out = os.path.join(SITE, 'img')
shutil.rmtree(img_out, ignore_errors=True)
for rel in sorted(used):
    s = os.path.join(ROOT, 'img_raw', rel)
    if not os.path.exists(s): print('  missing image', rel); continue
    os.makedirs(os.path.dirname(os.path.join(img_out, rel)), exist_ok=True)
    shutil.copy(s, os.path.join(img_out, rel))
print(len(used), 'images')
