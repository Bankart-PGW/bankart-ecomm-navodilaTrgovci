#!/usr/bin/env python3
"""Read the Visa and Mastercard test cards for Apple Pay on the web from Apple's
"Sandbox Testing" page and store them in site/data/applepay-cards.json.

Only the section "Test Cards for Apps and the Web" is read (not China mainland, not POS).
Standard library only. Safe by design: if the page cannot be read or the result does
not pass the checks, the JSON file is left untouched and the script exits with code 1.

Usage:
  python tools/update_applepay_cards.py site/data/applepay-cards.json            # fetch from apple.com
  python tools/update_applepay_cards.py site/data/applepay-cards.json --html f   # parse a saved page (testing)

In GitHub Actions it writes  commit=true|false  to $GITHUB_OUTPUT: true when the cards
changed, or when the stored check date is 25+ days old (keeps a scheduled workflow in a
quiet repository from being disabled by GitHub after 60 days without activity).
"""
import datetime as dt, html, json, os, re, sys, urllib.request

URL = 'https://developer.apple.com/apple-pay/sandbox-testing/'
SECTION = 'Test Cards for Apps and the Web'
NETWORKS = (('mastercard', 'Mastercard'), ('visa', 'Visa'))
KEEPALIVE_DAYS = 25


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; merchant-docs-updater)',
                                               'Accept-Language': 'en'})
    with urllib.request.urlopen(req, timeout=30) as r:
        if r.status != 200:
            raise RuntimeError(f'HTTP {r.status}')
        return r.read().decode('utf-8', 'replace')


def text(fragment):
    s = re.sub(r'<br\s*/?>', '\n', fragment, flags=re.I)
    s = re.sub(r'<[^>]+>', ' ', s)
    return html.unescape(s).replace('\xa0', ' ')


def luhn(digits):
    total = 0
    for i, ch in enumerate(reversed(digits)):
        d = int(ch)
        if i % 2:
            d = d * 2 - 9 if d > 4 else d * 2
        total += d
    return total % 10 == 0


def parse(page):
    start = page.find(SECTION)
    if start < 0:
        raise ValueError(f'section "{SECTION}" not found')
    end = page.find('<h2', start + len(SECTION))
    sec = page[start:end if end > 0 else len(page)]
    as_of = re.search(r'as of\s+([A-Z][a-z]+\s+\d{4})', text(sec))
    out = {}
    for key, name in NETWORKS:
        m = re.search(r'<h5[^>]*>\s*' + name + r'\s*</h5>(.*?)(?=<h5|\Z)', sec, re.S | re.I)
        if not m:
            raise ValueError(f'{name}: heading not found')
        cards = []
        for li in re.findall(r'<li[^>]*>(.*?)</li>', m.group(1), re.S | re.I):
            t = text(li)
            num = re.search(r'\b(\d{4}(?:\s?\d{4}){3})\b', t)
            exp = re.search(r'Exp(?:iration)?\s*Date:\s*(\d{2}/\d{2,4})', t, re.I)
            cvc = re.search(r'\b(CVC|CVV|CID)\s*:\s*(\d{3,4})\b', t, re.I)
            if not (num and exp and cvc):
                raise ValueError(f'{name}: unexpected entry {t.strip()!r}')
            digits = re.sub(r'\D', '', num.group(1))
            cards.append({'number': ' '.join(digits[i:i + 4] for i in range(0, 16, 4)),
                          'expiry': exp.group(1), 'cvc': cvc.group(2), 'cvcLabel': cvc.group(1).upper()})
        out[key] = cards
    return out, (as_of.group(1) if as_of else None)


def validate(cards):
    for key, _ in NETWORKS:
        lst = cards.get(key) or []
        if not 1 <= len(lst) <= 50:
            raise ValueError(f'{key}: {len(lst)} cards')
        for c in lst:
            d = c['number'].replace(' ', '')
            ok_prefix = d.startswith('4') if key == 'visa' else re.match(r'5[1-5]|2[2-7]', d)
            if len(d) != 16 or not ok_prefix or not luhn(d):
                raise ValueError(f'{key}: invalid card number {c["number"]}')


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    path = sys.argv[1]
    old = {}
    if os.path.exists(path):
        with open(path, encoding='utf-8') as f:
            old = json.load(f)
    try:
        page = open(sys.argv[3], encoding='utf-8').read() if '--html' in sys.argv else fetch(URL)
        cards, as_of = parse(page)
        validate(cards)
    except Exception as e:  # keep the previous list
        print(f'::error::Apple Pay test cards were not updated: {e}')
        sys.exit(1)

    today = dt.date.today().isoformat()
    changed = cards != old.get('cards')
    data = {
        'source': URL,
        'section': SECTION,
        'asOf': as_of,
        'checked': today,
        'changed': today if changed else old.get('changed', today),
        'cards': cards,
    }
    try:
        stale = (dt.date.today() - dt.date.fromisoformat(old.get('checked', '2000-01-01'))).days >= KEEPALIVE_DAYS
    except ValueError:
        stale = True
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')
    counts = ', '.join(f'{k}: {len(v)}' for k, v in cards.items())
    print(f'OK – {counts}; as of {as_of}; changed: {changed}')
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
            f.write(f'commit={"true" if changed or stale else "false"}\n')


if __name__ == '__main__':
    main()
