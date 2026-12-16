"""Extra code samples built only from fields/URLs that already appear in the instructions.
Idempotent: replaces the blocks between the markers. Run before build.py."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(ROOT, 'content-src')
B, E = '<!--sample-->', '<!--/sample-->'
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
def sample(title, tabs, note=None):
    pres = ''.join(f'<pre data-label="{l}" data-lang="{lang}">{esc(code)}</pre>' for l, lang, code in tabs)
    return f'{B}<div class="code-sample" data-title="{title}">{pres}</div>{E}\n'

EP = 'POST https://gateway.bankart.si/api/v3/transaction/{apiKey}/debit'
S = {}
# 3.2 – endpoint + callbackUrl
S[('card', '3-2')] = ('class="callout warn"',  {
 'sl': sample('Iniciacija transakcije – naslov in callbackUrl', [
   ('Endpoint', 'http', EP),
   ('Izsek zahteve', 'json', '{\n  "merchantTransactionId": "20250425123456",\n  "amount": "9.99",\n  "currency": "EUR",\n  "successUrl": "https://primer.si/en/finalize/SUCCESS=1",\n  "cancelUrl": "https://primer.si/en/finalize/CANCEL=1",\n  "errorUrl": "https://primer.si/en/finalize/ERROR=1",\n  "callbackUrl": "https://primer.si/en/finalize/postback"\n}')]),
 'en': sample('Initiating a transaction – address and callbackUrl', [
   ('Endpoint', 'http', EP),
   ('Request excerpt', 'json', '{\n  "merchantTransactionId": "20250425123456",\n  "amount": "9.99",\n  "currency": "EUR",\n  "successUrl": "https://primer.si/en/finalize/SUCCESS=1",\n  "cancelUrl": "https://primer.si/en/finalize/CANCEL=1",\n  "errorUrl": "https://primer.si/en/finalize/ERROR=1",\n  "callbackUrl": "https://primer.si/en/finalize/postback"\n}')])})
# 3.7 – instalments in userField1
INST = '{\n  "merchantTransactionId": "D-2022-04-07-624eb695e63d3",\n  "amount": "600.00",\n  "currency": "EUR",\n  "extraData": {\n    "userField1": "6"\n  }\n}'
S[('card', '3-7')] = ('userField1', {
 'sl': sample('Plačilo na obroke – število obrokov v userField1', [('Izsek zahteve', 'json', INST)]),
 'en': sample('Instalments – number of instalments in userField1', [('Request excerpt', 'json', INST)])})
# 7.2 – payByLink array and redirectUrl
PBL = '{\n  "customer": {\n    "email": "janez.novak@kupec.si"\n  },\n  "payByLink": {\n    "sendByEmail": false,\n    "expirationInMinute": 60\n  }\n}'
RED = '{\n  "redirectUrl": "https://gateway.bankart.si/3ds/challenge/1234a567bc89def0ghij"\n}'
S[('card', '7-2')] = ('sendByEmail', {
 'sl': sample('Pay by Link – polji payByLink in redirectUrl', [('Izsek zahteve', 'json', PBL), ('Izsek odgovora', 'json', RED)]),
 'en': sample('Pay by Link – payByLink fields and redirectUrl', [('Request excerpt', 'json', PBL), ('Response excerpt', 'json', RED)])})
# 7.5 – status URLs and language
URLS = '{\n  "successUrl": "https://primer.si/en/finalize/SUCCESS=1",\n  "cancelUrl": "https://primer.si/en/finalize/CANCEL=1",\n  "errorUrl": "https://primer.si/en/finalize/ERROR=1",\n  "language": "en"\n}'
S[('card', '7-5')] = (None, {
 'sl': sample('Pay by Link – URL-ji statusnih strani in jezik', [('Izsek zahteve', 'json', URLS)]),
 'en': sample('Pay by Link – status page URLs and language', [('Request excerpt', 'json', URLS)])})
# 7.6 – callbackUrl
CB = '{\n  "callbackUrl": "https://primer.si/en/finalize/postback"\n}'
S[('card', '7-6')] = (None, {
 'sl': sample('Pay by Link – callbackUrl', [('Izsek zahteve', 'json', CB)]),
 'en': sample('Pay by Link – callbackUrl', [('Request excerpt', 'json', CB)])})
# Flik 3.3 – test aliases in the initial call
FR = '{\n  "extraData": {\n    "alias": "redirect@bankart.flik"\n  }\n}'
FN = '{\n  "extraData": {\n    "alias": "success.debit@bankart.flik"\n  }\n}'
FNP = '{\n  "extraData": {\n    "alias": "0038670999000"\n  }\n}'
S[('flik', 'test-simulator')] = ('extraData', {
 'sl': sample('Testni alias v inicialnem klicu', [('S preusmeritvijo', 'json', FR), ('Brez preusmeritve (e-mail)', 'json', FN), ('Brez preusmeritve (telefon)', 'json', FNP)]),
 'en': sample('Test alias in the initial call', [('With redirection', 'json', FR), ('Without redirection (e-mail)', 'json', FN), ('Without redirection (phone)', 'json', FNP)])})

n = 0
for (doc, page), (kw, langs) in S.items():
    for L, html in langs.items():
        f = os.path.join(SRC, f'{doc}-{L}', f'{page}.html'); s = open(f, encoding='utf-8').read()
        s = re.sub(r'\n?' + re.escape(B) + '.*?' + re.escape(E) + r'\n?', '', s, flags=re.S)
        start = max(s.rfind('<!--/illo-->'), s.rfind('<!--/logo-->'), 0)
        if kw:
            i = s.find(kw, start); assert i >= 0, (f, kw); start = i
        m = re.compile(r'</p>|</table>|</li>').search(s, start); assert m, f
        if m.group(0) == '</li>':   # inside a list item: keep the sample in that item
            s = s[:m.start()] + html + s[m.start():]
        else:
            s = s[:m.end()] + '\n' + html + s[m.end():]
        open(f, 'w', encoding='utf-8').write(s); n += 1
print('samples:', n)
