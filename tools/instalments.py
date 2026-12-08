"""Section 4.5.1 – how the merchant implements the instalment choice on their checkout.
Idempotent: replaces the block between <!--impl--> and <!--/impl--> at the end of card-*/3-7.html.
Run before build.py (order with illustrations.py / samples.py does not matter)."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(ROOT, 'content-src')
B, E = '<!--impl-->', '<!--/impl-->'
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
def sample(title, tabs):
    pres = ''.join(f'<pre data-label="{l}" data-lang="{lang}">{esc(code)}</pre>' for l, lang, code in tabs)
    return f'<div class="code-sample" data-title="{title}">{pres}</div>'

T = {
 'sl': dict(
  h='4.5.1 Primer implementacije izbire obrokov na strani trgovca',
  intro='HPP vnosna maska izbire obrokov ne podpira, zato izbiro števila obrokov trgovec doda na svojo blagajno. Pri tem mora upoštevati <strong>največje število obrokov, ki je dogovorjeno v pogodbi z banko</strong> – kupcu ne sme ponuditi več obrokov, kot jih pogodba dovoljuje.',
  note='<strong>Opomba:</strong> ker izbiro obrokov izvede trgovec na svoji blagajni, lahko sam določi, koliko obrokov ponudi pri posameznem znesku nakupa – npr. pri nakupu za 100 € največ 3 obroke, pri višjih zneskih pa več (a nikoli več, kot dovoljuje pogodba z banko). Če bi bila izbira obrokov na voljo z gumbom na HPP vnosni maski, trgovec tega ne bi mogel nadzorovati.',
  code='Ko kupec izbere plačilo na obroke, se prikaže polje s številom obrokov; izbrano število trgovec pošlje v polju <code>userField1</code>. Primera kode za blagajno (HTML in JavaScript) in za strežnik (PHP, Java, C#, Python, Node.js) sta v stolpcu s primeri kode, skupaj z neobvezno omejitvijo števila obrokov glede na znesek nakupa; podpis in pošiljanje zahteve ostaneta enaka kot pri običajnem klicu.',
  # mock
  pm='Način plačila', card='Plačilo s kartico', inst='Plačilo na obroke', cnt='Število obrokov',
  sel='6 × 100,00 €', rng='2 – 12 obrokov · največ po pogodbi z banko', pay='Plačaj 600,00 €',
  c1='Največ obrokov = pogodba z banko', c2='Polje se pokaže le ob izbiri obrokov', c3='Strežnik pošlje <code>userField1: "6"</code>',
  cap='Polje s številom obrokov se pokaže šele, ko kupec izbere plačilo na obroke, in ponudi največ toliko obrokov, kot jih določa pogodba z banko.',
  t1='Blagajna – izbira števila obrokov', t2='Strežnik – pošiljanje v userField1',
  # code comments
  cm_show='prikaže se samo, ko kupec izbere obroke',
  cm_opt='NEOBVEZNO: največ obrokov glede na znesek nakupa (primer pravil)', cm_rule='do 100 € največ 3 obroke, do 300 € največ 6, sicer največ po pogodbi z banko (12)', cm_tot='znesek nakupa', cm_hideopt='skrije možnosti nad omejitvijo', cm_htmlopt='NEOBVEZNO: JavaScript skrije možnosti nad omejitvijo glede na znesek nakupa', cm_srvchk='NEOBVEZNO: enako omejitev preverite še na strežniku', err='Preveč obrokov za ta znesek', cm_opts='ponudite največ toliko obrokov, kot jih določa pogodba z banko (v primeru 12)', cm_uf='izbrano število obrokov, npr. "6"',
  cm_send='zahtevo podpišite in pošljite kot običajen debit klic', cm_more='successUrl, cancelUrl, errorUrl, callbackUrl …',
  ),
 'en': dict(
  h='4.5.1 Example implementation of the instalment choice on the merchant side',
  intro='The HPP card entry form does not support choosing instalments, so the merchant adds the choice of the number of instalments to their own checkout. The merchant must respect the <strong>maximum number of instalments agreed in the contract with the bank</strong> – the customer must not be offered more instalments than the contract allows.',
  note='<strong>Note:</strong> because the merchant implements the instalment choice on their own checkout, they can decide how many instalments to offer for a given purchase amount – e.g. at most 3 instalments for a €100 purchase and more for higher amounts (but never more than the bank contract allows). If the instalment choice were offered with a button on the HPP card entry form, the merchant could not control this.',
  code='When the customer chooses to pay in instalments, a field with the number of instalments appears; the merchant sends the selected number in the <code>userField1</code> field. The code samples for the checkout (HTML and JavaScript) and the server (PHP, Java, C#, Python, Node.js) are in the code samples column, together with an optional limit on the number of instalments by purchase amount; signing and sending the request stay the same as for a regular call.',
  pm='Payment method', card='Pay by card', inst='Pay in instalments', cnt='Number of instalments',
  sel='6 × €100.00', rng='2 – 12 instalments · maximum per bank contract', pay='Pay €600.00',
  c1='Maximum instalments = bank contract', c2='The field appears only when instalments are chosen', c3='The server sends <code>userField1: "6"</code>',
  cap='The field with the number of instalments appears only when the customer chooses to pay in instalments, and offers no more instalments than the bank contract allows.',
  t1='Checkout – choosing the number of instalments', t2='Server – sending in userField1',
  cm_show='shown only when the customer chooses instalments',
  cm_opt='OPTIONAL: maximum instalments by purchase amount (example rules)', cm_rule='up to €100 at most 3 instalments, up to €300 at most 6, otherwise the bank contract maximum (12)', cm_tot='purchase amount', cm_hideopt='hides the options above the limit', cm_htmlopt='OPTIONAL: JavaScript hides the options above the limit for the purchase amount', cm_srvchk='OPTIONAL: check the same limit on the server too', err='Too many instalments for this amount', cm_opts='offer no more instalments than the bank contract allows (12 in this example)', cm_uf='the selected number of instalments, e.g. "6"',
  cm_send='sign and send the request like a regular debit call', cm_more='successUrl, cancelUrl, errorUrl, callbackUrl …',
  )}

def codes(L):
    t = T[L]
    opts = '\n'.join(f'      <option value="{n}">{n}</option>' for n in range(2, 13))
    html = f'''<fieldset class="payment-method">
  <legend>{t['pm']}</legend>
  <label><input type="radio" name="payment" value="card" checked> {t['card']}</label>
  <label><input type="radio" name="payment" value="instalments"> {t['inst']}</label>

  <!-- {t['cm_show']} -->
  <div id="instalments-box" hidden>
    <label for="instalments">{t['cnt']}</label>
    <!-- {t['cm_opts']} -->
    <!-- {t['cm_htmlopt']} -->
    <select id="instalments" name="instalments">
{opts}
    </select>
  </div>
</fieldset>'''
    js = f'''// {t['cm_show']}
const box = document.getElementById('instalments-box');

document.querySelectorAll('input[name="payment"]').forEach(r =>
  r.addEventListener('change', () => {{
    box.hidden = !(r.value === 'instalments' && r.checked);
  }}));

// {t['cm_opt']}
// {t['cm_rule']}
const total = 100.00;  // {t['cm_tot']}
function maxInstalmentsFor(amount) {{
  if (amount <= 100) return 3;
  if (amount <= 300) return 6;
  return 12;
}}
// {t['cm_hideopt']}
for (const o of document.getElementById('instalments').options) {{
  o.hidden = o.disabled = Number(o.value) > maxInstalmentsFor(total);
}}'''
    php = f'''<?php
// {t['cm_opt']}
function maxInstalmentsFor(float $amount): int
{{
    if ($amount <= 100) return 3;
    if ($amount <= 300) return 6;
    return 12;
}}

$request = [
    'merchantTransactionId' => $orderId,
    'amount'   => '600.00',
    'currency' => 'EUR',
    // {t['cm_more']}
];
if (($_POST['payment'] ?? '') === 'instalments') {{
    // {t['cm_srvchk']}
    if ((int)$_POST['instalments'] > maxInstalmentsFor(600.00)) {{
        throw new InvalidArgumentException('{t['err']}');
    }}
    // {t['cm_uf']}
    $request['extraData']['userField1'] = (string)$_POST['instalments'];
}}
// {t['cm_send']}'''
    java = f'''// {t['cm_opt']}
static int maxInstalmentsFor(BigDecimal amount) {{
    if (amount.compareTo(new BigDecimal("100")) <= 0) return 3;
    if (amount.compareTo(new BigDecimal("300")) <= 0) return 6;
    return 12;
}}

Map<String, Object> buildDebit(CheckoutForm form, String orderId) {{
    Map<String, Object> req = new LinkedHashMap<>();
    req.put("merchantTransactionId", orderId);
    req.put("amount", "600.00");
    req.put("currency", "EUR");
    // {t['cm_more']}

    if ("instalments".equals(form.getPayment())) {{
        // {t['cm_srvchk']}
        if (Integer.parseInt(form.getInstalments()) > maxInstalmentsFor(new BigDecimal("600.00"))) {{
            throw new IllegalArgumentException("{t['err']}");
        }}
        // {t['cm_uf']}
        req.put("extraData", Map.of("userField1", form.getInstalments()));
    }}
    return req;  // {t['cm_send']}
}}'''
    cs = f'''// {t['cm_opt']}
static int MaxInstalmentsFor(decimal amount) =>
    amount <= 100m ? 3 : amount <= 300m ? 6 : 12;

var request = new Dictionary<string, object>
{{
    ["merchantTransactionId"] = orderId,
    ["amount"] = "600.00",
    ["currency"] = "EUR"
    // {t['cm_more']}
}};

if (form.Payment == "instalments")
{{
    // {t['cm_srvchk']}
    if (int.Parse(form.Instalments) > MaxInstalmentsFor(600.00m))
        return BadRequest("{t['err']}");

    // {t['cm_uf']}
    request["extraData"] = new Dictionary<string, string>
    {{
        ["userField1"] = form.Instalments
    }};
}}
// {t['cm_send']}'''
    py = f'''# {t['cm_opt']}
def max_instalments_for(amount):
    if amount <= 100:
        return 3
    if amount <= 300:
        return 6
    return 12


request = {{
    "merchantTransactionId": order_id,
    "amount": "600.00",
    "currency": "EUR",
    # {t['cm_more']}
}}
if form.get("payment") == "instalments":
    # {t['cm_srvchk']}
    if int(form["instalments"]) > max_instalments_for(600.00):
        raise ValueError("{t['err']}")
    # {t['cm_uf']}
    request["extraData"] = {{"userField1": str(form["instalments"])}}
# {t['cm_send']}'''
    node = f'''// {t['cm_opt']}
const maxInstalmentsFor = amount => (amount <= 100 ? 3 : amount <= 300 ? 6 : 12);

app.post('/checkout', (req, res) => {{
  const request = {{
    merchantTransactionId: orderId,
    amount: '600.00',
    currency: 'EUR',
    // {t['cm_more']}
  }};

  if (req.body.payment === 'instalments') {{
    // {t['cm_srvchk']}
    if (Number(req.body.instalments) > maxInstalmentsFor(600.00)) {{
      return res.status(400).send('{t['err']}');
    }}
    // {t['cm_uf']}
    request.extraData = {{ userField1: String(req.body.instalments) }};
  }}
  // {t['cm_send']}
}});'''
    return (sample(t['t1'], [('HTML', 'html', html), ('JavaScript', 'js', js)]) +
            sample(t['t2'], [('PHP', 'php', php), ('Java', 'java', java), ('C#', 'csharp', cs), ('Python', 'python', py), ('Node.js', 'js', node)]))

def mock(L):
    t = T[L]
    chk = (f'<div class="chk" aria-hidden="true"><div class="chk-h">{t["pm"]}</div>'
           f'<div class="opt"><span class="rd"></span><span>{t["card"]}</span></div>'
           f'<div class="opt on"><span class="rd"></span><span><b>{t["inst"]}</b></span>'
           f'<div class="sel"><span class="sl-l">{t["cnt"]}</span><span class="sl-b">{t["sel"]}<i></i></span><span class="sl-n">{t["rng"]}</span></div></div>'
           f'<div class="chk-btn">{t["pay"]}</div></div>')
    notes = ''.join(f'<li><span class="k">{i}</span>{c}</li>' for i, c in enumerate([t['c1'], t['c2'], t['c3']], 1))
    return (f'<figure class="illo illo-chk"><div class="chk-wrap">{chk}<ol class="chk-notes">{notes}</ol></div>'
            f'<figcaption>{t["cap"]}</figcaption></figure>')

def block(L):
    t = T[L]
    return (f'{B}\n<h2 id="s-3-7-1">{t["h"]}</h2>\n<p>{t["intro"]}</p>\n{mock(L)}\n<div class="callout note"><p>{t["note"]}</p></div>\n'
            f'<p>{t["code"]}</p>\n{codes(L)}\n{E}\n')

for L in ('sl', 'en'):
    f = os.path.join(SRC, f'card-{L}', '3-7.html'); s = open(f, encoding='utf-8').read()
    s = re.sub(re.escape(B) + '.*?' + re.escape(E) + r'\n?', '', s, flags=re.S).rstrip('\n') + '\n'
    open(f, 'w', encoding='utf-8').write(s + block(L))
print('instalments: 2')
