"""Partner banks: one source of truth for what each bank offers, its contact and logo.

Rebuilds
  * the bank table on every contacts page (content-src/<doc>-<lang>/contacts.html, <!--banks--> block),
  * the BANKS data on the home page (site/assets/app.js, /*BANKS*/ block).
Card docs list banks with card payments, Flik docs banks with Flik P2eM, Flik Connect docs banks with Flik Connect.
Logos are loaded from the bank-supplied URLs; if one fails, the page shows the bank's initials instead."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'content-src')
SUP = 'customer.support@bankart.si'

# offer keys: mv = Mastercard/Visa, dd = Diners/Discover, dina = DinaCard, xpay = Apple Pay & Google Pay,
#             p2em = Flik P2eM (on the Payment Gateway), fc = Flik Connect
# (key, name, initials, region si|ex, email or '', offers, logo url, note key)
BANKS = [
 ('nlb', 'NLB Ljubljana', 'NLB', 'si', 'prodajna.mesta@nlb.si', 'mv xpay p2em fc',
  'https://www.nlb.si/etc.clientlibs/nlb/clientlibs/clientlib-site/resources/images/favicon/NLB-og-1200x630.jpg', ''),
 ('otp', 'OTP banka d.d.', 'OTP', 'si', 'obracunski.center@otpbanka.si', 'mv xpay p2em fc',
  'https://www.otpbanka.si/images/mobile_horizontal_logo_color.png?master=1', ''),
 ('spk', 'Sparkasse Pay', 'SP', 'si', 'prodajna.mesta@sparkassepay.si', 'dd',
  'https://accie.eu/images/img-members-Sparkasse-Pay_Logo.png', 'spk'),
 ('lon', 'Hranilnica LON', 'LON', 'si', 'info@lon.si', 'p2em fc',
  'https://image.pitchbook.com/9EK4HyVbwevM676L3IJAtgvYZFv1635338017727_200x200', ''),
 ('dh', 'Delavska hranilnica', 'DH', 'si', 'flik-ecomm@dh.si', 'p2em',
  'https://dhdenarnik.delavska-hranilnica.si/delavska-hranilnica-logo.png', ''),
 ('dbs', 'Deželna banka Slovenije', 'DBS', 'si', 'flikpos@dbs.si', 'p2em',
  'https://www.jzs.si/wp-content/uploads/2025/05/DBS-logo-1x.png', ''),
 ('gb', 'Gorenjska banka', 'GB', 'si', 'flik@gbkr.si', 'p2em',
  'https://d2r8vflesq2l65.cloudfront.net/fileadmin/_processed_/1/4/csm_Gorenjska-Banka-Logo-2026_d120d26340.png', ''),
 ('phv', 'Primorska hranilnica Vipava', 'PHV', 'si', 'info@phv.si', 'p2em',
  'https://podpora.rekono.si/wp-content/uploads/2025/05/logo-primorska-hranilnica.png', ''),
 ('isp', 'Intesa Sanpaolo', 'ISP', 'si', 'info@intesasanpaolobank.si', 'p2em', '', ''),
 ('uc', 'UniCredit', 'UC', 'si', '', 'fc',
  'https://www.unicreditbank.si/etc/designs/cee2020-pws/img/side_menu/unicredit-logo.svg', ''),
 ('nlbsk', 'NLB Skopje', 'NLB', 'ex', 'ecommerce@nlb.mk', 'mv dd',
  'https://amcham.mk/wp-content/uploads/2022/10/nlb-banka-logo.jpg', ''),
 ('nlbsa', 'NLB Sarajevo', 'NLB', 'ex', 'digitalsales@nlb.ba', 'mv',
  'https://www.visasoutheasteurope.com/dam/VCOM/regional/cemea/genericsee/home-page/images/nlb-banka-800x450.jpg', ''),
 ('nlbbl', 'NLB Banja Luka', 'NLB', 'ex', 'ecommerce@nlb-rs.ba', 'mv',
  'https://abrs.ba/wp-content/uploads/2023/10/nlb_logo.jpg', ''),
 ('nlbpg', 'NLB Podgorica', 'NLB', 'ex', 'ecommerce@nlb.me', 'mv xpay',
  'https://www.nlb.si/etc.clientlibs/nlb/clientlibs/clientlib-site/resources/images/favicon/NLB-og-1200x630.jpg', ''),
 ('nlbpr', 'NLB Priština', 'NLB', 'ex', 'UTMS_POS@nlb-kos.com', 'mv',
  'https://cdn.brandfetch.io/idCnGqQpi8/w/400/h/400/theme/dark/icon.png?c=1bxid64Mup7aczewSAYMX&t=1711372359621', ''),
 ('kbb', 'NLB Komercijalna banka Beograd', 'KBB', 'ex', 'ecommerce@nlbkb.rs', 'mv dina',
  'https://www.sinpeks.com/rs/wp-content/uploads/2024/10/logo-nlb-komercijalna-banka.jpg', ''),
]
OFFER = {'mv': 'Mastercard, Visa', 'dd': 'Diners, Discover', 'dina': 'DinaCard', 'xpay': 'Apple Pay, Google Pay',
         'p2em': 'Flik P2eM', 'fc': 'Flik Connect'}
T = {
 'sl': {'bank': 'Banka', 'offer': 'Ponudba', 'mail': 'E-pošta',
        'nomail': 'kontakt banke bo dodan – do takrat',
        'spk': 'Sparkasse Pay ponuja samo sprejem kartic <strong>Diners in Discover</strong>, razen pri karticah, ki so <em>co-branded</em> z Mastercard.',
        'flik': '<strong>Flik je na voljo le v Sloveniji</strong>, zato banke izven Slovenije ponujajo samo kartična plačila.'},
 'en': {'bank': 'Bank', 'offer': 'Offering', 'mail': 'E-mail',
        'nomail': 'bank contact to be added – meanwhile',
        'spk': 'Sparkasse Pay offers acceptance of <strong>Diners and Discover</strong> cards only, except for cards <em>co-branded</em> with Mastercard.',
        'flik': '<strong>Flik is available in Slovenia only</strong>, so banks outside Slovenia offer card payments only.'},
}
WANT = {'card': {'mv', 'dd', 'dina'}, 'flik': {'p2em'}, 'flikc': {'fc'}}
B, E = '<!--banks-->', '<!--/banks-->'
LOGO_DIR = os.path.join(ROOT, 'site', 'assets', 'banks')


def logo_url(b):
    """A logo saved in site/assets/banks/<key>.<ext> wins over the remote URL (remote images may be blocked by the bank's server)."""
    for ext in ('svg', 'png', 'webp', 'jpg', 'jpeg'):
        if os.path.exists(os.path.join(LOGO_DIR, f'{b[0]}.{ext}')):
            return f'assets/banks/{b[0]}.{ext}'
    return b[6]


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def logo(b):
    ini, url = b[2], logo_url(b)
    if not url:
        return f'<span class="bk-logo bk-ini" aria-hidden="true">{esc(ini)}</span>'
    return (f'<img class="bk-logo" src="{esc(url)}" alt="" width="96" height="34" loading="lazy" '
            f'referrerpolicy="no-referrer" data-ini="{esc(ini)}">')


def mail(m, L):
    if m:
        return f'<a href="mailto:{m}">{m}</a>'
    return f'<span class="bk-nomail">{T[L]["nomail"]}</span> <a href="mailto:{SUP}">{SUP}</a>'


def table(doc, L):
    t = T[L]
    rows = [b for b in BANKS if WANT[doc] & set(b[5].split())]
    out = [f'<table class="bk-t"><thead><tr><th>{t["bank"]} / {t["mail"].lower()}</th><th>{t["offer"]}</th></tr></thead><tbody>']
    for b in rows:
        offers = ''.join(f'<span class="bk-o {o}">{OFFER[o]}</span>' for o in b[5].split())
        out.append(f'<tr><td><span class="bk">{logo(b)}<span class="bk-nm"><strong>{esc(b[1])}</strong>{mail(b[4], L)}</span></span></td>'
                   f'<td><span class="bk-os">{offers}</span></td></tr>')
    out.append('</tbody></table>')
    notes = []
    if doc == 'card':
        notes.append(t['spk'])
        if any(b[3] == 'ex' for b in rows):
            notes.append(t['flik'])
    out += [f'<p class="small">{n}</p>' for n in notes]
    return B + ''.join(out) + E


n = 0
for doc in WANT:
    for L in ('sl', 'en'):
        p = os.path.join(SRC, f'{doc}-{L}', 'contacts.html')
        s = open(p, encoding='utf-8').read()
        blk = table(doc, L)
        if B in s:
            s2 = re.sub(re.escape(B) + '.*?' + re.escape(E), lambda m: blk, s, flags=re.S)
        else:  # first run: replace the hand-written table (and the NLB note in card docs) after the s-banks intro
            m = re.search(r'(<h2 id="s-banks">.*?</p>\n)(<table>.*?</table>(?:\n<p>[^\n]*NLB Skopje[^\n]*</p>)?)', s, flags=re.S)
            assert m, p
            s2 = s[:m.start(2)] + blk + s[m.end(2):]
        if s2 != s:
            open(p, 'w', encoding='utf-8').write(s2); n += 1

# home page data
js = json.dumps([{'k': b[0], 'n': b[1], 'i': b[2], 'r': b[3], 'm': b[4], 'o': b[5].split(), 'u': logo_url(b), 'note': b[7]}
                 for b in BANKS], ensure_ascii=False)
ap = os.path.join(ROOT, 'site', 'assets', 'app.js')
a = open(ap, encoding='utf-8').read()
a2 = re.sub(r'/\*BANKS\*/.*?/\*/BANKS\*/', lambda m: f'/*BANKS*/const BANKS = {js};/*/BANKS*/', a, flags=re.S)
assert '/*BANKS*/' in a2, 'BANKS marker missing in app.js'
if a2 != a:
    open(ap, 'w', encoding='utf-8').write(a2); n += 1
# Vodnik »Moja integracija« (optional module – skipped if site/assets/vodnik.js is removed)
vp = os.path.join(ROOT, 'site', 'assets', 'vodnik.js')
if os.path.exists(vp):
    v = open(vp, encoding='utf-8').read()
    v2 = re.sub(r'/\*VBANKS\*/.*?/\*/VBANKS\*/', lambda m: f'/*VBANKS*/{js}/*/VBANKS*/', v, flags=re.S)
    if v2 != v:
        open(vp, 'w', encoding='utf-8').write(v2); n += 1
print('banks: updated', n, 'files')
