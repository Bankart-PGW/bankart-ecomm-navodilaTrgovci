"""Developer kit, generated from data that already appears in the instructions. Idempotent; run before build.py.

  * Quick start page (first chapter) for card / flik / flikc
  * API cards (<!--api--> block at the top of the API pages) with code in cURL, PHP, Node.js, Java and C#
  * Test scenarios page in chapter 6
  * Checklists (class "checklist" – ticked off in the browser)
  * Page tags in meta.json: audience (dev / biz) and environment (test / prod)
"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'content-src')
B, E = '<!--api-->', '<!--/api-->'
CB, CE = '<!--ck-->', '<!--/ck-->'
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
def rd(doc, L, page): return open(os.path.join(SRC, f'{doc}-{L}', page + '.html'), encoding='utf-8').read()
def wr(doc, L, page, s):
    if L == 'en': s = s.replace('"Testni naslov 1"', '"Test address 1"')
    open(os.path.join(SRC, f'{doc}-{L}', page + '.html'), 'w', encoding='utf-8').write(s)
def strip(s, b, e): return re.sub(r'\n?' + re.escape(b) + '.*?' + re.escape(e) + r'\n?', '\n', s, flags=re.S).lstrip('\n')

# ======================================================================= code generator
PG = 'https://gateway.bankart.si/api/v3/transaction/{apiKey}/debit'
FC = 'https://api.bankart.si/psd2/hub/v1/fc/'
VARS = {'apiKey': 'apiKey', 'transactionId': 'transactionId'}
NOTE = {
 'pg': {'sl': 'Podpis klica (glavi Date in X-Signature) izračunajte s Shared Secret po dokumentaciji API v3 – glej 2.2.',
        'en': 'Compute the call signature (Date and X-Signature headers) with the Shared Secret as described in the API v3 documentation – see 2.2.'},
 'fc': {'sl': 'Zahtevek podpišite s Hash Key po specifikaciji Flik Connect API – glej 4.1. X-State uporabite samo v sandboxu.',
        'en': 'Sign the request with the Hash Key as described in the Flik Connect API specification – see 4.1. Use X-State in the sandbox only.'},
}
def spec_pg(body):
    return dict(method='POST', url=PG, auth=True, headers=[], body=body, note='pg')
def spec_fc(method, path, body=None, state=True):
    h = [('X-Request-ID', 'uuid'), ('X-IBM-Client-Id', 'var:clientId'), ('X-IBM-Client-Secret', 'var:clientSecret')]
    if state: h.append(('X-State', 'lit:success'))
    return dict(method=method, url=FC + path, auth=False, headers=h, body=body, note='fc')

def url_in(lang, url):
    parts = re.split(r'\{(\w+)\}', url)
    if lang == 'curl': return url
    if lang == 'php': return '"' + ''.join(p if i % 2 == 0 else '{$' + p + '}' for i, p in enumerate(parts)) + '"'
    if lang == 'js': return '`' + ''.join(p if i % 2 == 0 else '${' + p + '}' for i, p in enumerate(parts)) + '`'
    if lang == 'java': return ' + '.join(('"' + p + '"') if i % 2 == 0 else p for i, p in enumerate(parts) if p)
    if lang == 'cs': return '$"' + ''.join(p if i % 2 == 0 else '{' + p + '}' for i, p in enumerate(parts)) + '"'
def hval(lang, kind):
    k, _, v = kind.partition(':')
    if k == 'lit': return {'curl': v, 'php': f"'{v}'", 'js': f"'{v}'", 'java': f'"{v}"', 'cs': f'"{v}"'}[lang]
    if k == 'var': return {'curl': '{' + v + '}', 'php': '$' + v, 'js': v, 'java': v, 'cs': v}[lang]
    return {'curl': '$(uuidgen)', 'php': "bin2hex(random_bytes(16))", 'js': 'crypto.randomUUID()', 'java': 'UUID.randomUUID().toString()', 'cs': 'Guid.NewGuid().ToString()'}[lang]
def ind(s, n): return '\n'.join((' ' * n + l) if l else l for l in s.split('\n'))

def code(spec, L):
    m, url, body, note = spec['method'], spec['url'], spec['body'], NOTE[spec['note']][L]
    H = spec['headers']; post = body is not None
    out = []
    # cURL
    c = [f'# {note}', f'curl -X {m} "{url}" \\']
    if spec['auth']: c.append('  -u "{apiUsername}:{apiPassword}" \\')
    for k, v in H: c.append(f'  -H "{k}: {hval("curl", v)}" \\')
    if post: c += ['  -H "Content-Type: application/json" \\', "  -d '" + body + "'"]
    else: c[-1] = c[-1][:-2]
    out.append(('cURL', 'bash', '\n'.join(c)))
    # PHP
    hs = (["'Content-Type: application/json'"] if post else []) + [f"'{k}: ' . {hval('php', v)}" for k, v in H]
    p = ['<?php', f'// {note}']
    if post: p += ["$body = <<<'JSON'", body, 'JSON;']
    p += [f'$ch = curl_init({url_in("php", url)});', 'curl_setopt_array($ch, [', f"  CURLOPT_CUSTOMREQUEST => '{m}',", '  CURLOPT_RETURNTRANSFER => true,']
    if spec['auth']: p.append("  CURLOPT_USERPWD => $apiUsername . ':' . $apiPassword,")
    p.append('  CURLOPT_HTTPHEADER => [\n' + ',\n'.join('    ' + h for h in hs) + ',\n  ],')
    if post: p.append('  CURLOPT_POSTFIELDS => $body,')
    p += [']);', '$response = json_decode(curl_exec($ch), true);', 'curl_close($ch);']
    out.append(('PHP', 'php', '\n'.join(p)))
    # Node.js
    hs = (["'Content-Type': 'application/json'"] if post else [])
    if spec['auth']: hs.append("Authorization: 'Basic ' + Buffer.from(`${apiUsername}:${apiPassword}`).toString('base64')")
    hs += [f"'{k}': {hval('js', v)}" for k, v in H]
    j = [f'// {note}']
    if post: j.append('const body = ' + body + ';')
    j += [f'const res = await fetch({url_in("js", url)}, {{', f"  method: '{m}',", '  headers: {\n' + ',\n'.join('    ' + h for h in hs) + ',\n  },']
    if post: j.append('  body: JSON.stringify(body),')
    j += ['});', 'const data = await res.json();']
    out.append(('Node.js', 'js', '\n'.join(j)))
    # Java 17+
    jv = [f'// {note}']
    if post: jv += ['String body = """', ind(body, 2), '  """;']
    jv.append(f'HttpRequest request = HttpRequest.newBuilder(URI.create({url_in("java", url)}))')
    if post: jv.append('    .header("Content-Type", "application/json")')
    if spec['auth']: jv.append('    .header("Authorization", "Basic " + Base64.getEncoder()\n        .encodeToString((apiUsername + ":" + apiPassword).getBytes(StandardCharsets.UTF_8)))')
    jv += [f'    .header("{k}", {hval("java", v)})' for k, v in H]
    jv.append('    .POST(HttpRequest.BodyPublishers.ofString(body))' if post else '    .GET()')
    jv += ['    .build();', 'HttpResponse<String> response = HttpClient.newHttpClient()', '    .send(request, HttpResponse.BodyHandlers.ofString());']
    out.append(('Java', 'java', '\n'.join(jv)))
    # C# 11+
    cs = [f'// {note}', 'using var http = new HttpClient();', f'var request = new HttpRequestMessage(HttpMethod.{m.title()}, {url_in("cs", url)});']
    if spec['auth']: cs.append('request.Headers.Authorization = new AuthenticationHeaderValue("Basic",\n    Convert.ToBase64String(Encoding.UTF8.GetBytes($"{apiUsername}:{apiPassword}")));')
    cs += [f'request.Headers.Add("{k}", {hval("cs", v)});' for k, v in H]
    if post: cs += ['var body = """', body, '""";', 'request.Content = new StringContent(body, Encoding.UTF8, "application/json");']
    cs += ['var response = await http.SendAsync(request);', 'var json = await response.Content.ReadAsStringAsync();']
    out.append(('C#', 'csharp', '\n'.join(cs)))
    return out

def sample(title, tabs):
    return f'<div class="code-sample" data-title="{esc(title)}">' + ''.join(
        f'<pre data-label="{esc(l)}" data-lang="{lang}">{esc(c)}</pre>' for l, lang, c in tabs) + '</div>'

# ======================================================================= request bodies (from the instructions)
CUST = '''  "customer": {
    "firstName": "Janez",
    "lastName": "Novak",
    "billingAddress1": "Testni naslov 1",
    "billingCity": "Ljubljana",
    "billingPostcode": "1000",
    "billingCountry": "SI",
    "email": "janez.novak@kupec.si",
    "ipAddress": "91.208.168.48"
  },'''
URLS_PG = '''  "successUrl": "https://primer.si/finalize/SUCCESS=1",
  "cancelUrl": "https://primer.si/finalize/CANCEL=1",
  "errorUrl": "https://primer.si/finalize/ERROR=1",
  "callbackUrl": "https://primer.si/finalize/postback",'''
CARD_DEBIT = '{\n  "merchantTransactionId": "test-0001",\n  "amount": "9.99",\n  "currency": "EUR",\n' + URLS_PG + '\n' + CUST + '\n  "language": "sl"\n}'
CARD_PBL = '{\n  "merchantTransactionId": "pbl-0001",\n  "amount": "9.99",\n  "currency": "EUR",\n' + URLS_PG + '\n' + CUST + '\n  "language": "sl",\n  "payByLink": {\n    "sendByEmail": false,\n    "expirationInMinute": 120\n  }\n}'
FLIK_DEBIT = '{\n  "merchantTransactionId": "flik-0001",\n  "amount": "11.11",\n  "currency": "EUR",\n' + URLS_PG + '\n  "description": "sporočilo kupcu",\n  "extraData": {\n    "alias": "success.debit@bankart.flik"\n  },\n  "customer": {\n    "ipAddress": "46.123.232.123"\n  },\n  "language": "sl"\n}'
CBD = '''  "callbackData": {
    "successUrl": "https://example.com/redirect/success",
    "errorUrl": "https://example.com/redirect/error",
    "cancelUrl": "https://example.com/redirect/cancel",
    "callbackUrl": "https://example.com/redirect/callback"
  }'''
FC_RTP = '{\n  "merchantTransactionId": "flik-0001",\n  "paymentIdentification": {\n    "instructionId": "my-instruction-0001"\n  },\n  "amount": 10,\n  "currency": "EUR",\n  "purposeCode": "OTHR",\n  "description": "Ref Number Merchant 1",\n  "alias": "0038630717166",\n  "customField": { },\n' + CBD + '\n}'
FC_REFUND = '{\n  "merchantTransactionId": "flik-0002",\n  "paymentIdentification": {\n    "instructionId": "my-instruction-0002",\n    "endToEndId": "{endToEndId originalnega nakupa}"\n  },\n  "amount": 10,\n  "currency": "EUR",\n  "purposeCode": "OTHR",\n  "description": "Vračilo kupnine",\n  "alias": "0038630717166",\n  "customField": { },\n' + CBD + '\n}'
FC_PAYOUT = '{\n  "merchantTransactionId": "flik-0003",\n  "paymentIdentification": {\n    "instructionId": "my-instruction-0003"\n  },\n  "amount": 12.00,\n  "currency": "EUR",\n  "purposeCode": "OTHR",\n  "description": "Izplačilo",\n  "alias": "0038630717166",\n  "customField": { },\n' + CBD + '\n}'
FC_CONSENT = '{\n  "merchantTransactionId": "flik-0004",\n  "instructionId": "my-instruction-0004",\n  "description": "Soglasje za Flik Express",\n  "alias": "0038630717166",\n  "customField": {\n    "loyaltyId": "100"\n  },\n' + CBD + '\n}'
def en_body(b): return b.replace('Testni naslov 1', 'Test address 1').replace('sporočilo kupcu', 'message to the customer').replace('Vračilo kupnine', 'Refund').replace('Izplačilo', 'Payout').replace('Soglasje za Flik Express', 'Consent for Flik Express').replace('{endToEndId originalnega nakupa}', '{endToEndId of the original purchase}')

# ======================================================================= API cards
T = {'sl': dict(auth='Avtentikacija', sign='Podpis', fmt='Format', env='Okolje', resp='Odgovori in rezultat', flow='Potek statusov', copy='Kopiraj',
                ex='Primer klica', basic='API uporabniško ime in geslo (Basic)', idsec='ClientID in ClientSecret', ss='Shared Secret', hk='Hash Key',
                pgenv='simulacijski in produkcijski konektor', fcenv='sandbox in produkcija', or_='ali', cb='rezultat na callbackUrl'),
     'en': dict(auth='Authentication', sign='Signature', fmt='Format', env='Environment', resp='Responses and result', flow='Status flow', copy='Copy',
                ex='Example call', basic='API username and password (Basic)', idsec='ClientID and ClientSecret', ss='Shared Secret', hk='Hash Key',
                pgenv='simulation and production connector', fcenv='sandbox and production', or_='or', cb='result on callbackUrl')}
def card_block(L, title, desc, spec, resp, flow=None):
    t = T[L]; pg = spec['note'] == 'pg'
    m = spec['method']
    url = spec['url']
    facts = [(t['auth'], t['basic'] if pg else t['idsec']), (t['sign'], t['ss'] if pg else t['hk']), (t['fmt'], 'JSON'), (t['env'], t['pgenv'] if pg else t['fcenv'])]
    h = [f'<div class="apicard"><p class="api-desc">{desc}</p>',
         f'<div class="ep"><span class="m {m.lower()}">{m}</span><code>{esc(url)}</code><button type="button" class="cp" data-copy="{esc(url)}">{t["copy"]}</button></div>',
         '<div class="facts">' + ''.join(f'<span>{a}: <b>{b}</b></span>' for a, b in facts) + '</div>',
         f'<p class="api-h">{t["resp"]}</p><div class="resp">' + ''.join(
             f'<div><span class="code {c}">{esc(k)}</span><span>{v}</span></div>' for k, c, v in resp) + '</div>']
    if flow:
        h.append(f'<p class="api-h">{t["flow"]}</p><div class="sflow">' + flow + f'<i>· {t["cb"]}</i></div>')
    h.append(sample(f'{t["ex"]}: {title}', code(spec, L)))
    h.append('</div>')
    return B + ''.join(h) + E + '\n'
def fl(L, *items):
    o = T[L]['or_']
    out = []
    for it in items:
        if it == '→': out.append('<i>→</i>')
        elif it == '|': out.append(f'<i>{o}</i>')
        else:
            k, c = it if isinstance(it, tuple) else (it, '')
            out.append(f'<span class="{c}">{k}</span>')
    return ''.join(out)
def a(to, txt, anchor=None): return f'<a data-to="{to}"' + (f' data-anchor="{anchor}"' if anchor else '') + f'>{txt}</a>'

API = {}
for L in ('sl', 'en'):
    sl = L == 'sl'
    eb = (lambda b: b) if sl else en_body
    API[('card', L, '3-2')] = card_block(L, 'debit', 'Plačilo s preusmeritvijo kupca na Bankartovo plačilno stran. Isti endpoint uporabljajo tudi drugi tipi transakcij (glej ' + a('3-5', '4.3') + ').' if sl else
        'Payment with the customer redirected to Bankart’s payment page. Other transaction types use the same endpoint pattern (see ' + a('3-5', '4.3') + ').',
        spec_pg(CARD_DEBIT), [
        ('REDIRECT', 'c2', ('Preusmerite kupca na prejeti <code>redirectUrl</code>, kjer vnese podatke kartice – ' if sl else 'Redirect the customer to the received <code>redirectUrl</code>, where they enter the card data – ') + a('3-4', '4.2.1', 's-3-4-1')),
        ('callback', 'c2', ('Končni rezultat prejmete na <code>callbackUrl</code> – ' if sl else 'You receive the final result on the <code>callbackUrl</code> – ') + a('statuses', '5.1')),
        ('success: false', 'c4', ('Napaka v zahtevku ali zavrnjena transakcija – ' if sl else 'Error in the request or declined transaction – ') + a('4-7', '5.2'))])
    API[('card', L, '7-1')] = card_block(L, 'Pay by Link', 'Ustvari plačilno povezavo, ki jo pošljete kupcu. Debit klic dopolnite z objektom <code>payByLink</code>.' if sl else
        'Creates a payment link that you send to the customer. Add the <code>payByLink</code> object to the debit call.',
        spec_pg(eb(CARD_PBL)), [
        ('payByLinkData', 'c2', ('Odgovor s povezavo in rokom veljavnosti – ' if sl else 'Response with the link and its expiry – ') + a('7-3', '10.3')),
        ('callback', 'c2', ('Status plačila prejmete na <code>callbackUrl</code> – ' if sl else 'You receive the payment status on the <code>callbackUrl</code> – ') + a('7-6', '10.6')),
        ('status', 'c2', ('Uspešne, neuspešne in preklicane transakcije – ' if sl else 'Successful, failed and cancelled transactions – ') + a('7-5', '10.5'))])
    API[('flik', L, 'api-calls')] = card_block(L, 'debit (Flik)', 'Ustvari Flik plačilo. Z aliasom v <code>extraData</code> kupec prejme potisno obvestilo, brez njega ga preusmerite na stran za vnos aliasa.' if sl else
        'Creates a Flik payment. With an alias in <code>extraData</code> the customer receives a push notification; without it you redirect them to the alias entry page.',
        spec_pg(eb(FLIK_DEBIT)), [
        ('REDIRECT', 'c2', ('Preusmerite kupca na <code>redirectUrl</code> – ' if sl else 'Redirect the customer to the <code>redirectUrl</code> – ') + a('api-calls', '4.1.2', 's-redirect-response')),
        ('PENDING', 'c2', ('Zahtevek je poslan na alias, kupec ga potrdi v aplikaciji – ' if sl else 'The request was sent to the alias; the customer confirms it in the app – ') + a('api-calls', '4.1.3', 's-no-redirect-response')),
        ('callback', 'c2', ('Rezultat plačila na <code>callbackUrl</code> – ' if sl else 'Payment result on the <code>callbackUrl</code> – ') + a('api-calls', '4.1.4', 's-payment-result'))])
    flow_p = fl(L, 'RQST', '→', ('ACCP', 'ok'), '|', ('RJCT', 'bad'), '|', ('ERRR', 'bad'))
    flow_b = fl(L, 'SENT', '→', ('ACCP', 'ok'), '|', ('ERRR', 'bad'))
    API[('flikc', L, '6-1')] = card_block(L, 'requests-for-payments/rtp', 'Ustvari zahtevek za Flik plačilo (P2eM). Če pošljete <code>alias</code>, kupec prejme potisno obvestilo; sicer v odgovoru prejmete <code>redirectUrl</code>.' if sl else
        'Creates a Flik payment request (P2eM). If you send an <code>alias</code>, the customer receives a push notification; otherwise the response contains a <code>redirectUrl</code>.',
        spec_fc('POST', 'requests-for-payments/rtp', eb(FC_RTP)), [
        ('200', 'c2', ('S preusmeritvijo – <code>redirectUrl</code> za kupca – ' if sl else 'With redirection – <code>redirectUrl</code> for the customer – ') + a('6-2', '4.6')),
        ('200', 'c2', ('Brez preusmeritve – zahtevek poslan na alias – ' if sl else 'Without redirection – request sent to the alias – ') + a('6-3', '4.7')),
        ('4xx', 'c4', ('Napaka v zahtevku – ' if sl else 'Error in the request – ') + a('errors', '5.3'))], flow_p)
    API[('flikc', L, '6-5')] = card_block(L, 'rtp/by-transaction-id', 'Preveri status plačila, če rezultat na <code>callbackUrl</code> ni prispel. Namesto <code>by-transaction-id/{transactionId}</code> lahko uporabite tudi <code>by-payment-id/{paymentId}</code>.' if sl else
        'Checks the payment status if the result did not arrive on the <code>callbackUrl</code>. Instead of <code>by-transaction-id/{transactionId}</code> you can also use <code>by-payment-id/{paymentId}</code>.',
        spec_fc('GET', 'requests-for-payments/rtp/by-transaction-id/{transactionId}', None, state=False), [
        ('200', 'c2', ('Trenutni status plačila – ' if sl else 'Current payment status – ') + a('4-3', '5.1'))], flow_p)
    API[('flikc', L, '7-1')] = card_block(L, 'Refund', 'Vračilo kupnine na podlagi prvotnega nakupa: v <code>paymentIdentification</code> pošljete <code>endToEndId</code> nakupa, znesek ne sme preseči zneska nakupa.' if sl else
        'Refund based on the original purchase: send the purchase <code>endToEndId</code> in <code>paymentIdentification</code>; the amount must not exceed the purchase amount.',
        spec_fc('POST', 'requests-for-payments/payout', eb(FC_REFUND)), [
        ('SENT', 'c2', ('Zahtevek za vračilo je poslan v obdelavo – ' if sl else 'The refund request was sent for processing – ') + a('4-3', '5.1')),
        ('callback', 'c2', ('Končni status na <code>callbackUrl</code> – ' if sl else 'Final status on the <code>callbackUrl</code> – ') + a('6-4', '5.2'))], flow_b)
    API[('flikc', L, '7-2')] = card_block(L, 'Payout', 'Takojšnje izplačilo na alias stranke, brez reference na nakup.' if sl else 'Instant payout to the customer’s alias, with no reference to a purchase.',
        spec_fc('POST', 'requests-for-payments/payout', eb(FC_PAYOUT)), [
        ('SENT', 'c2', ('Zahtevek za izplačilo je poslan v obdelavo – ' if sl else 'The payout request was sent for processing – ') + a('4-3', '5.1')),
        ('callback', 'c2', ('Končni status na <code>callbackUrl</code> – ' if sl else 'Final status on the <code>callbackUrl</code> – ') + a('6-4', '5.2'))], flow_b)
    API[('flikc', L, '9-3')] = card_block(L, 'consents', 'Ustvari soglasje za samodejna plačila (npr. Flik Express s kartico zvestobe). Po potrditvi kupca z <code>consentId</code> v <code>customField</code> izvajate plačila brez potrjevanja.' if sl else
        'Creates a consent for automatic payments (e.g. Flik Express with a loyalty card). After the customer confirms it, you make payments without confirmation using the <code>consentId</code> in <code>customField</code>.',
        spec_fc('POST', 'consents', eb(FC_CONSENT)), [
        ('RQST', 'c2', ('Soglasje čaka na potrditev kupca – ' if sl else 'The consent is waiting for the customer’s confirmation – ') + a('4-3', '5.1')),
        ('callback', 'c2', ('Rezultat in <code>consentId</code> na <code>callbackUrl</code> – ' if sl else 'Result and <code>consentId</code> on the <code>callbackUrl</code> – ') + a('6-4', '5.2'))], flow_p)

# ======================================================================= quick start
Q = {'sl': dict(title='Hiter začetek', dev='Za razvijalce', test='Testno okolje', time='ok. 15 minut', need='Kaj potrebujete', steps='Koraki',
                done='<b>Uspelo?</b> Osnovni potek plačila deluje. Nadaljujte z naslednjimi poglavji:', ex='Prvo testno plačilo'),
     'en': dict(title='Quick start', dev='For developers', test='Test environment', time='approx. 15 minutes', need='What you need', steps='Steps',
                done='<b>Done?</b> The basic payment flow works. Continue with the next chapters:', ex='First test payment')}
def quick(L, lead, needs, steps, nxt, spec, extra=''):
    q = Q[L]
    h = [f'<p>{lead}</p>', f'<h2 id="qs-need">{q["need"]}</h2><div class="need">' + ''.join(f'<div><b>{a_}</b><span>{b}</span></div>' for a_, b in needs) + '</div>',
         f'<h2 id="qs-steps">{q["steps"]}</h2><ol class="steps">']
    for title, text, more in steps:
        h.append(f'<li><h3>{title}</h3><p>{text}</p>' + (f'<p class="more">→ {more}</p>' if more else '') + '</li>')
    h.append('</ol>' + extra)
    h.append(f'<div class="done"><p>{q["done"]}</p></div><div class="next">' + ''.join(f'<a data-to="{to}"><b>{t}</b><span>{s}</span></a>' for to, t, s in nxt) + '</div>')
    h.append(sample(q['ex'], code(spec, L)))
    return '\n'.join(h) + '\n'
QS = {}
QS[('card', 'sl')] = quick('sl', 'Od prejetih podatkov za povezavo do prvega uspešnega testnega plačila s kartico v petih korakih (ok. 15 minut). Podrobnosti so v povezanih poglavjih.',
    [('API uporabniško ime in geslo', 'dostop do API vmesnika'), ('API Key', 'ključ simulacijskega konektorja'), ('Shared Secret', 'za podpis klicev'), ('Callback URL', 'naslov na vašem strežniku')],
    [('Prevzemite podatke za povezavo', 'V Payment Gateway portalu pod »Connectors« prevzemite API Key in Shared Secret simulacijskega konektorja (oznaka »Sim«), pod »Users« pa API uporabniško ime in geslo.', a('4-2', '3.2 Prevzem podatkov za povezavo')),
     ('Pošljite prvi klic transakcije', 'Pošljite zahtevek z zneskom, preusmeritvenimi naslovi, <code>callbackUrl</code> in podatki kupca (ti so potrebni za 3-D Secure). Primer na desni prikazuje klic <b>debit</b> (takojšnja bremenitev).</p><p>Kateri tip transakcije uporabite (npr. <b>debit</b> ali <b>preauthorize</b> s kasnejšim <b>capture</b>), je odvisno od <b>tipov transakcij, dogovorjenih v pogodbi z banko</b>. Zahtevek je za vse tipe enak, razlikuje se le končnica naslova (<code>/debit</code>, <code>/preauthorize</code> …).', a('3-2', '2.2 Tehnična dokumentacija in zahteve') + ' · ' + a('3-5', '4.3 Tipi transakcij') + ' · ' + a('3-4', '4.2 Podatki kupca', 'zakaj-podatki-kupca')),
     ('Preusmerite kupca in plačajte s testno kartico', 'Kupca preusmerite na prejeti <code>redirectUrl</code> in vnesite testno kartico, npr. <code>4111 1111 1111 1111</code> (uspešno) ali <code>4242 4242 4242 4242</code> (neuspešno).', a('4-3', '6.2 Testne kartice')),
     ('Obdelajte rezultat', 'Končni rezultat prejmete na <code>callbackUrl</code>, kupec pa se vrne na <code>successUrl</code>, <code>errorUrl</code> ali <code>cancelUrl</code>.', a('statuses', '5.1 Statusi transakcij in obvestila')),
     ('Preverite transakcijo v portalu', 'Transakcijo poiščite v portalu po <code>merchantTransactionId</code> in preverite njen status.', a('5-2', '8.1.1 Pregled podrobnosti transakcije', 's-5-2-1'))],
    [('3-5', 'Tipi transakcij', '4.3 – preauthorize, capture, refund …'), ('test-scenarios', 'Testni scenariji', '6.5 – vsi primeri za testiranje'), ('4-6', 'Prehod v produkcijo', '7 – kontrolni seznam')],
    spec_pg(CARD_DEBIT))
QS[('card', 'en')] = quick('en', 'From the connection data you received to the first successful test card payment in five steps. Details are in the linked chapters.',
    [('API username and password', 'access to the API'), ('API Key', 'key of the simulation connector'), ('Shared Secret', 'for signing calls'), ('Callback URL', 'address on your server')],
    [('Get the connection data', 'In the Payment Gateway portal, take the API Key and Shared Secret of the simulation connector (marked “Sim”) under “Connectors”, and the API username and password under “Users”.', a('4-2', '3.2')),
     ('Send your first transaction call', 'Send a request with the amount, redirect addresses, <code>callbackUrl</code> and the customer data (needed for 3-D Secure). The example on the right shows a <b>debit</b> call (immediate charge).</p><p>Which transaction type you use (e.g. <b>debit</b>, or <b>preauthorize</b> with a later <b>capture</b>) depends on the <b>transaction types agreed in your contract with the bank</b>. The request is the same for all types; only the end of the URL differs (<code>/debit</code>, <code>/preauthorize</code> …).', a('3-2', '2.2') + ' · ' + a('3-5', '4.3 Transaction types') + ' · ' + a('3-4', '4.2', 'zakaj-podatki-kupca')),
     ('Redirect the customer and pay with a test card', 'Redirect the customer to the received <code>redirectUrl</code> and enter a test card, e.g. <code>4111 1111 1111 1111</code> (success) or <code>4242 4242 4242 4242</code> (failure).', a('4-3', '6.2 Test cards')),
     ('Process the result', 'You receive the final result on the <code>callbackUrl</code>, and the customer returns to the <code>successUrl</code>, <code>errorUrl</code> or <code>cancelUrl</code>.', a('statuses', '5.1')),
     ('Check the transaction in the portal', 'Find the transaction in the portal by <code>merchantTransactionId</code> and check its status.', a('5-2', '8.1.1', 's-5-2-1'))],
    [('3-5', 'Transaction types', '4.3 – preauthorize, capture, refund …'), ('test-scenarios', 'Test scenarios', '6.5 – all test cases'), ('4-6', 'Moving to production', '7 – checklist')],
    spec_pg(CARD_DEBIT))
QS[('flik', 'sl')] = quick('sl', 'Od prejetih podatkov za povezavo do prvega Flik testnega plačila na simulatorju v petih korakih.',
    [('API uporabniško ime in geslo', 'dostop do API vmesnika'), ('API Key', 'ključ Flik simulacijskega konektorja'), ('Shared Secret', 'za podpis klicev'), ('Callback URL', 'naslov na vašem strežniku')],
    [('Prevzemite podatke za povezavo', 'V Payment Gateway portalu pod »Connectors« prevzemite API Key in Shared Secret Flik simulacijskega konektorja, pod »Users« pa API uporabniško ime in geslo.', a('test-credentials', '3.2 Prevzem podatkov za povezavo')),
     ('Pošljite debit klic s testnim aliasom', 'V <code>extraData</code> pošljite alias <code>success.debit@bankart.flik</code>. V odgovoru prejmete <code>returnType</code> <code>PENDING</code>.', a('api-calls', '4.1.3 Odgovor brez preusmeritve', 's-no-redirect-response')),
     ('Prejmite rezultat na callbackUrl', 'Simulator potrdi plačilo, rezultat pa prejmete na <code>callbackUrl</code>.', a('api-calls', '4.1.4 Rezultat plačila', 's-payment-result')),
     ('Preizkusite še preusmeritev', 'Pošljite klic z aliasom <code>redirect@bankart.flik</code> (ali brez aliasa), kupca preusmerite na <code>redirectUrl</code> in na simulatorju izberite scenarij.', a('test-simulator', '6.2 Testiranje s simulatorjem')),
     ('Preverite transakcijo v portalu', 'Transakcijo poiščite v portalu po <code>merchantTransactionId</code>.', a('ui-overview', '8.1.1 Pregled podrobnosti transakcij', 's-transaction-logs'))],
    [('test-scenarios', 'Testni scenariji', '6.3 – vsi testni aliasi'), ('errors', 'Napake in ukrepanje', '5.2'), ('production', 'Prehod v produkcijo', '7 – kontrolni seznam')],
    spec_pg(FLIK_DEBIT))
QS[('flik', 'en')] = quick('en', 'From the connection data you received to the first Flik test payment on the simulator in five steps.',
    [('API username and password', 'access to the API'), ('API Key', 'key of the Flik simulation connector'), ('Shared Secret', 'for signing calls'), ('Callback URL', 'address on your server')],
    [('Get the connection data', 'In the Payment Gateway portal, take the API Key and Shared Secret of the Flik simulation connector under “Connectors”, and the API username and password under “Users”.', a('test-credentials', '3.2')),
     ('Send a debit call with a test alias', 'Send the alias <code>success.debit@bankart.flik</code> in <code>extraData</code>. The response has <code>returnType</code> <code>PENDING</code>.', a('api-calls', '4.1.3', 's-no-redirect-response')),
     ('Receive the result on the callbackUrl', 'The simulator confirms the payment and you receive the result on the <code>callbackUrl</code>.', a('api-calls', '4.1.4', 's-payment-result')),
     ('Try the redirection too', 'Send a call with the alias <code>redirect@bankart.flik</code> (or without an alias), redirect the customer to the <code>redirectUrl</code> and choose a scenario on the simulator.', a('test-simulator', '6.2')),
     ('Check the transaction in the portal', 'Find the transaction in the portal by <code>merchantTransactionId</code>.', a('ui-overview', '8.1.1', 's-transaction-logs'))],
    [('test-scenarios', 'Test scenarios', '6.3 – all test aliases'), ('errors', 'Errors and what to do', '5.2'), ('production', 'Moving to production', '7 – checklist')],
    spec_pg(en_body(FLIK_DEBIT)))
QS[('flikc', 'sl')] = quick('sl', 'Od računa na Developer portalu do prvega Flik Connect plačila v sandbox okolju v petih korakih.',
    [('Račun in aplikacija', 'na Developer portalu'), ('ClientID in ClientSecret', 'iz aplikacije'), ('Hash Key', 'za podpis zahtevkov'), ('Callback URL', 'naslov na vašem strežniku')],
    [('Ustvarite račun in aplikacijo', 'Na developer.bankart.si ustvarite račun in aplikacijo; dobite <code>ClientID</code> in <code>ClientSecret</code>.', a('3-1', '3.1') + ' · ' + a('3-2', '3.2')),
     ('Naročite se na sandbox API in generirajte Hash Key', 'Aplikacijo naročite na »Flik Connect API Sandbox« in generirajte Hash Key za podpisovanje.', a('3-3', '3.3') + ' · ' + a('3-4', '3.4')),
     ('Pošljite zahtevek za plačilo', 'Pošljite podpisan zahtevek z glavo <code>X-State: success</code>. Primer klica je na desni.', a('6-1', '4.5 Inicialni API klic') + ' · ' + a('8-1', '6.1 Testni klic')),
     ('Prejmite rezultat na callbackUrl', 'Rezultat je podpisan – preverite podpis in posodobite stanje naročila.', a('6-4', '5.2 Rezultat plačila') + ' · ' + a('4-1', '4.1 Podpisovanje')),
     ('Preverite status plačila', 'S klicem GET preverite status po <code>transactionId</code> ali <code>paymentId</code>.', a('6-5', '4.8 Preverjanje statusa plačila'))],
    [('test-scenarios', 'Testni scenariji', '6.3 – vrednosti X-State'), ('7-1', 'Vračila in izplačila', '4.10 in 4.11'), ('production', 'Prehod v produkcijo', '7 – kontrolni seznam')],
    spec_fc('POST', 'requests-for-payments/rtp', FC_RTP))
QS[('flikc', 'en')] = quick('en', 'From a Developer portal account to the first Flik Connect payment in the sandbox in five steps.',
    [('Account and application', 'on the Developer portal'), ('ClientID and ClientSecret', 'from the application'), ('Hash Key', 'for signing requests'), ('Callback URL', 'address on your server')],
    [('Create an account and an application', 'Create an account and an application on developer.bankart.si; you get a <code>ClientID</code> and <code>ClientSecret</code>.', a('3-1', '3.1') + ' · ' + a('3-2', '3.2')),
     ('Subscribe to the sandbox API and generate a Hash Key', 'Subscribe the application to “Flik Connect API Sandbox” and generate the Hash Key for signing.', a('3-3', '3.3') + ' · ' + a('3-4', '3.4')),
     ('Send a payment request', 'Send a signed request with the header <code>X-State: success</code>. The example call is on the right.', a('6-1', '4.5') + ' · ' + a('8-1', '6.1')),
     ('Receive the result on the callbackUrl', 'The result is signed – verify the signature and update the order.', a('6-4', '5.2') + ' · ' + a('4-1', '4.1')),
     ('Check the payment status', 'Use the GET call to check the status by <code>transactionId</code> or <code>paymentId</code>.', a('6-5', '4.8'))],
    [('test-scenarios', 'Test scenarios', '6.3 – X-State values'), ('7-1', 'Refunds and payouts', '4.10 and 4.11'), ('production', 'Moving to production', '7 – checklist')],
    spec_fc('POST', 'requests-for-payments/rtp', FC_RTP))

# ======================================================================= test scenarios
def cp(v, label=None): return f'<span class="cpw"><code>{esc(label or v)}</code><button type="button" class="cp sm" data-copy="{esc(v)}" aria-label="copy">⧉</button></span>'
TS = {}
TS[('card', 'sl')] = ('<p>Vsi testni primeri za kartična plačila na enem mestu. Pri vseh kartah vpišete poljubno trimestno kodo CVC in poljuben veljaven datum.</p>'
    '<table><thead><tr><th>Scenarij</th><th>Kartica</th><th>Pričakovan rezultat</th></tr></thead><tbody>'
    f'<tr><td>Uspešno plačilo – Visa</td><td>{cp("4111111111111111", "4111 1111 1111 1111")}</td><td>Transakcija odobrena, kupec na <code>successUrl</code>.</td></tr>'
    f'<tr><td>Neuspešno plačilo – Visa</td><td>{cp("4242424242424242", "4242 4242 4242 4242")}</td><td>Transakcija zavrnjena, kupec na <code>errorUrl</code>.</td></tr>'
    f'<tr><td>Uspešno plačilo – Mastercard</td><td>{cp("5555555555554444", "5555 5555 5555 4444")}</td><td>Transakcija odobrena.</td></tr>'
    f'<tr><td>Neuspešno plačilo – Mastercard</td><td>{cp("5105105105105100", "5105 1051 0510 5100")}</td><td>Transakcija zavrnjena.</td></tr>'
    f'<tr><td>Uspešno plačilo – Diners*</td><td>{cp("38000000000006", "3800 0000 0000 06")}</td><td>Transakcija odobrena.</td></tr>'
    f'<tr><td>Neuspešno plačilo – Diners*</td><td>{cp("36148900647913", "3614 8900 6479 13")}</td><td>Transakcija zavrnjena.</td></tr>'
    '</tbody></table><p class="small">* Samo če imate pogodbo z Diners oziroma Sparkasse Pay Slovenija. Vir: ' + a('4-3', '6.2 Testne kartice') + '.</p>'
    '<h2 id="s-ts-more">Kaj še preizkusiti</h2><ul class="checklist"><li>Prejem rezultata na <code>callbackUrl</code> in preverjanje podpisa (' + a('statuses', '5.1') + ').</li>'
    '<li>Prikaz obvestila kupcu ob odobreni in zavrnjeni transakciji.</li><li>Tipi transakcij, ki jih boste uporabljali – avtorizacija, zajem, storno, vračilo (' + a('3-5', '4.3') + ').</li>'
    '<li>Plačila na obroke, če jih uporabljate (' + a('3-7', '4.5') + ').</li><li>Google Pay, Apple Pay in Click to Pay, če jih uporabljate (' + a('4-5', '6.4') + ').</li></ul>\n')
TS[('card', 'en')] = ('<p>All test cases for card payments in one place. For all cards, enter any three-digit CVC and any valid expiry date.</p>'
    '<table><thead><tr><th>Scenario</th><th>Card</th><th>Expected result</th></tr></thead><tbody>'
    f'<tr><td>Successful payment – Visa</td><td>{cp("4111111111111111", "4111 1111 1111 1111")}</td><td>Transaction approved, customer on the <code>successUrl</code>.</td></tr>'
    f'<tr><td>Failed payment – Visa</td><td>{cp("4242424242424242", "4242 4242 4242 4242")}</td><td>Transaction declined, customer on the <code>errorUrl</code>.</td></tr>'
    f'<tr><td>Successful payment – Mastercard</td><td>{cp("5555555555554444", "5555 5555 5555 4444")}</td><td>Transaction approved.</td></tr>'
    f'<tr><td>Failed payment – Mastercard</td><td>{cp("5105105105105100", "5105 1051 0510 5100")}</td><td>Transaction declined.</td></tr>'
    f'<tr><td>Successful payment – Diners*</td><td>{cp("38000000000006", "3800 0000 0000 06")}</td><td>Transaction approved.</td></tr>'
    f'<tr><td>Failed payment – Diners*</td><td>{cp("36148900647913", "3614 8900 6479 13")}</td><td>Transaction declined.</td></tr>'
    '</tbody></table><p class="small">* Only if you have a contract with Diners or Sparkasse Pay Slovenia. Source: ' + a('4-3', '6.2') + '.</p>'
    '<h2 id="s-ts-more">What else to test</h2><ul class="checklist"><li>Receiving the result on the <code>callbackUrl</code> and verifying the signature (' + a('statuses', '5.1') + ').</li>'
    '<li>The message shown to the customer for approved and declined transactions.</li><li>The transaction types you will use – authorization, capture, void, refund (' + a('3-5', '4.3') + ').</li>'
    '<li>Instalments, if you use them (' + a('3-7', '4.5') + ').</li><li>Google Pay, Apple Pay and Click to Pay, if you use them (' + a('4-5', '6.4') + ').</li></ul>\n')
FA = [('success.debit@bankart.flik', '0038670999000', 'Uspešno plačilo', 'Successful payment'),
      ('cancel.debit@bankart.flik', '0038670999111', 'Preklicano plačilo (kupec zavrne)', 'Cancelled payment (the customer declines)'),
      ('error.debit@bankart.flik', '0038670999222', 'Neuspešno plačilo (tehnična napaka)', 'Failed payment (technical error)'),
      ('success.debit_success.refund@bankart.flik', '0038670999333', 'Uspešno plačilo, nato uspešno vračilo', 'Successful payment, then successful refund'),
      ('success.debit_error.refund@bankart.flik', '0038670999444', 'Uspešno plačilo, nato neuspešno vračilo', 'Successful payment, then failed refund'),
      ('success.payout@bankart.flik', '0038670999555', 'Uspešno izplačilo', 'Successful payout'),
      ('error.payout@bankart.flik', '0038670999666', 'Neuspešno izplačilo', 'Failed payout')]
for L in ('sl', 'en'):
    sl = L == 'sl'
    rows = ''.join(f'<tr><td>{s if sl else e}</td><td class="al">{cp(m)}<br>{cp(p)}</td></tr>' for m, p, s, e in FA)
    TS[('flik', L)] = ((f'<p>Testni aliasi za simulator Flik plačil. Alias pošljete v <code>extraData.alias</code>; rezultat prejmete na <code>callbackUrl</code>. Za vračila pričakujte asinhroni odgovor v roku dveh minut.</p>'
        '<h2 id="s-ts-redirect">S preusmeritvijo</h2>'
        f'<table><thead><tr><th>Scenarij</th><th>Alias (e-pošta / telefon)</th><th>Odgovor</th></tr></thead><tbody><tr><td>Scenarij izberete na simulatorju</td><td class="al">{cp("redirect@bankart.flik")}<br>{cp("0038670999999")}</td><td><code>REDIRECT</code></td></tr></tbody></table>'
        '<h2 id="s-ts-direct">Brez preusmeritve</h2><p>Odgovor na klic je <code>PENDING</code>, izid scenarija prejmete na <code>callbackUrl</code>.</p>'
        f'<table><thead><tr><th>Scenarij</th><th>Alias (e-pošta / telefon)</th></tr></thead><tbody>{rows}</tbody></table>'
        '<p class="small">Vir: ' + a('test-simulator', '6.2 Testiranje plačil s simulatorjem') + '.</p>') if sl else
        (f'<p>Test aliases for the Flik payment simulator. Send the alias in <code>extraData.alias</code>; you receive the result on the <code>callbackUrl</code>. For refunds, expect the asynchronous response within two minutes.</p>'
        '<h2 id="s-ts-redirect">With redirection</h2>'
        f'<table><thead><tr><th>Scenario</th><th>Alias (e-mail / phone)</th><th>Response</th></tr></thead><tbody><tr><td>You choose the scenario on the simulator</td><td class="al">{cp("redirect@bankart.flik")}<br>{cp("0038670999999")}</td><td><code>REDIRECT</code></td></tr></tbody></table>'
        '<h2 id="s-ts-direct">Without redirection</h2><p>The response to the call is <code>PENDING</code>; you receive the outcome of the scenario on the <code>callbackUrl</code>.</p>'
        f'<table><thead><tr><th>Scenario</th><th>Alias (e-mail / phone)</th></tr></thead><tbody>{rows}</tbody></table>'
        '<p class="small">Source: ' + a('test-simulator', '6.2') + '.</p>')) + '\n'
    TS[('flikc', L)] = ((f'<p>V sandbox okolju izid zahtevka določite z glavo <code>X-State</code>. Zahtevki se le shranijo in ne gredo v plačilni sistem.</p>'
        '<table><thead><tr><th>Scenarij</th><th>Glava</th><th>Pričakovan rezultat</th></tr></thead><tbody>'
        f'<tr><td>Uspešno plačilo</td><td>{cp("X-State: success")}</td><td>Zahtevek je uspešen, preusmeritev na <code>successUrl</code>.</td></tr>'
        f'<tr><td>Zavrnjeno plačilo</td><td>{cp("X-State: cancel")}</td><td>Zahtevek je zavrnjen, preusmeritev na <code>cancelUrl</code>.</td></tr>'
        f'<tr><td>Napaka</td><td>{cp("X-State: error")}</td><td>Pri zahtevku pride do napake, preusmeritev na <code>errorUrl</code>.</td></tr>'
        '</tbody></table><p class="small">Vir: ' + a('8-1', '6.1 Testni klic') + '. Glavo <code>X-State</code> pred prehodom v produkcijo odstranite (' + a('production', '7') + ').</p>'
        '<h2 id="s-ts-more">Kaj še preizkusiti</h2><ul class="checklist"><li>Plačilo z aliasom in brez njega (' + a('5-1', '4.3') + ', ' + a('5-2', '4.4') + ').</li><li>Prejem in preverjanje podpisa callbacka (' + a('6-4', '5.2') + ').</li>'
        '<li>Preverjanje statusa, ko callback ne prispe (' + a('6-5', '4.8') + ').</li><li>Vračilo kupnine in izplačilo, če ju uporabljate (' + a('7-1', '4.10') + ', ' + a('7-2', '4.11') + ').</li></ul>') if sl else
        (f'<p>In the sandbox, you set the outcome of a request with the <code>X-State</code> header. Requests are only stored and never reach the payment system.</p>'
        '<table><thead><tr><th>Scenario</th><th>Header</th><th>Expected result</th></tr></thead><tbody>'
        f'<tr><td>Successful payment</td><td>{cp("X-State: success")}</td><td>The request succeeds, redirect to the <code>successUrl</code>.</td></tr>'
        f'<tr><td>Rejected payment</td><td>{cp("X-State: cancel")}</td><td>The request is rejected, redirect to the <code>cancelUrl</code>.</td></tr>'
        f'<tr><td>Error</td><td>{cp("X-State: error")}</td><td>The request fails with an error, redirect to the <code>errorUrl</code>.</td></tr>'
        '</tbody></table><p class="small">Source: ' + a('8-1', '6.1') + '. Remove the <code>X-State</code> header before moving to production (' + a('production', '7') + ').</p>'
        '<h2 id="s-ts-more">What else to test</h2><ul class="checklist"><li>Payment with and without an alias (' + a('5-1', '4.3') + ', ' + a('5-2', '4.4') + ').</li><li>Receiving the callback and verifying its signature (' + a('6-4', '5.2') + ').</li>'
        '<li>Checking the status when the callback does not arrive (' + a('6-5', '4.8') + ').</li><li>Refund and payout, if you use them (' + a('7-1', '4.10') + ', ' + a('7-2', '4.11') + ').</li></ul>')) + '\n'

# ======================================================================= checklists for going live (card, flik)
CK = {
 ('card', 'sl'): ('Kontrolni seznam', ['Testi na simulacijskem konektorju pokrivajo dogovorjen obseg (avtorizacija, zajem, storno, obroki …) – ' + a('test-scenarios', '6.5') + '.',
     'Kupcu se pravilno prikaže obvestilo ob odobreni in zavrnjeni transakciji.', 'Rezultat na <code>callbackUrl</code> se obdela in podpis preveri – ' + a('statuses', '5.1') + '.',
     'V klicih pošiljate podatke kupca (naslov za račun, e-pošta) – ' + a('3-4', '4.2', 'zakaj-podatki-kupca') + '.', 'Bankart ste obvestili o uspešno izvedenih testih.',
     'Po vklopu produkcijskega terminala ste v sistem vnesli podatke produkcijskega konektorja – ' + a('4-2', '3.2') + '.', 'V produkcijskem okolju ne izvajate testov.']),
 ('card', 'en'): ('Checklist', ['The tests on the simulation connector cover the agreed scope (authorization, capture, void, instalments …) – ' + a('test-scenarios', '6.5') + '.',
     'The customer sees the correct message for approved and declined transactions.', 'The result on the <code>callbackUrl</code> is processed and its signature verified – ' + a('statuses', '5.1') + '.',
     'Your calls send the customer data (billing address, e-mail) – ' + a('3-4', '4.2', 'zakaj-podatki-kupca') + '.', 'You informed Bankart about the successful tests.',
     'After the production terminal was enabled, you entered the production connector data in your system – ' + a('4-2', '3.2') + '.', 'You do not run tests in the production environment.']),
 ('flik', 'sl'): ('Kontrolni seznam', ['Testi na simulatorju pokrivajo nakup, vračilo, prikaz odštevalnika in prejem rezultata – ' + a('test-scenarios', '6.3') + '.',
     'Vnos aliasa preverja format – ' + a('production', '7.1', 's-alias-validation') + '.', 'Zavrnitev zaradi neobstoječega aliasa je obravnavana – ' + a('production', '7.2', 's-declined-alias') + '.',
     'Rezultat na <code>callbackUrl</code> se obdela – ' + a('statuses', '5.1') + '.', 'Bankart ste obvestili o uspešno izvedenih testih.', 'V sistem ste vnesli podatke produkcijskega Flik konektorja.']),
 ('flik', 'en'): ('Checklist', ['The simulator tests cover purchase, refund, the countdown page and receiving the result – ' + a('test-scenarios', '6.3') + '.',
     'The alias input checks the format – ' + a('production', '7.1', 's-alias-validation') + '.', 'A decline because of a non-existent alias is handled – ' + a('production', '7.2', 's-declined-alias') + '.',
     'The result on the <code>callbackUrl</code> is processed – ' + a('statuses', '5.1') + '.', 'You informed Bankart about the successful tests.', 'You entered the production Flik connector data in your system.']),
}
CK_PAGE = {'card': '4-6', 'flik': 'production'}
# existing lists that become checklists: (doc, page) -> first list tag
CK_LIST = {('card', '3-1'): 'ol', ('flik', 'main-steps'): 'ol', ('flikc', '2'): 'ul'}

# ======================================================================= page tags
def tags(doc, ch, pid):
    if pid == 'quickstart': return 'dev', 'test'
    if not ch: return None, None
    n = int(ch)
    aud = {1: 'all', 2: 'all', 3: 'dev', 4: 'dev', 5: 'dev', 6: 'dev', 7: 'all', 8: 'biz'}.get(n, 'all')
    if doc == 'card' and n == 9: aud = 'biz'
    if doc == 'card' and n == 10: aud = 'dev'
    if doc == 'flikc' and n == 9: aud = 'dev' if pid == '9-3' else 'all'
    if doc in ('card', 'flik') and pid in ('5-1', 'ui-access'): aud = 'all'
    if doc == 'flikc' and n == 8: aud = 'all'
    env = 'test' if n == 6 else 'prod' if n == 7 else None
    return aud, env

# ======================================================================= apply
QT = {'sl': 'Hiter začetek', 'en': 'Quick start'}
TST = {'sl': 'Testni scenariji', 'en': 'Test scenarios'}
n = 0
for doc in ('card', 'flik', 'flikc'):
    for L in ('sl', 'en'):
        d = os.path.join(SRC, f'{doc}-{L}')
        mf = os.path.join(d, 'meta.json'); meta = json.load(open(mf, encoding='utf-8'))
        # quick start chapter first
        meta['chapters'] = [c for c in meta['chapters'] if not any(p['id'] == 'quickstart' for p in c['pages'])]
        meta['chapters'].insert(0, {'num': '', 'title': QT[L], 'pages': [{'id': 'quickstart', 'num': '', 'title': QT[L]}]})
        wr(doc, L, 'quickstart', QS[(doc, L)]); n += 1
        # test scenarios at the end of chapter 6
        c6 = next(c for c in meta['chapters'] if c['num'] == '6')
        c6['pages'] = [p for p in c6['pages'] if p['id'] != 'test-scenarios']
        c6['pages'].append({'id': 'test-scenarios', 'num': f'6.{len(c6["pages"]) + 1}', 'title': TST[L]})
        wr(doc, L, 'test-scenarios', TS[(doc, L)]); n += 1
        # page tags
        for c in meta['chapters']:
            for p in c['pages']:
                au, en = tags(doc, c['num'], p['id'])
                p.pop('aud', None); p.pop('env', None)
                if au: p['aud'] = au
                if en: p['env'] = en
        json.dump(meta, open(mf, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        # api cards
        for (dd, LL, page), html in API.items():
            if dd != doc or LL != L: continue
            s = strip(rd(doc, L, page), B, E)
            wr(doc, L, page, html + s); n += 1
        # go-live checklists
        if doc in CK_PAGE:
            h, items = CK[(doc, L)]
            s = strip(rd(doc, L, CK_PAGE[doc]), CB, CE)
            blk = CB + f'<div class="ckbox"><p class="api-h">{h}</p><ol class="checklist">' + ''.join(f'<li>{i}</li>' for i in items) + '</ol></div>' + CE + '\n'
            wr(doc, L, CK_PAGE[doc], blk + s); n += 1
        for (dd, page), tag in CK_LIST.items():
            if dd != doc: continue
            s = rd(doc, L, page)
            if f'<{tag} class="checklist">' not in s:
                s = s.replace(f'<{tag}>', f'<{tag} class="checklist">', 1); wr(doc, L, page, s)
print('devkit:', n)
