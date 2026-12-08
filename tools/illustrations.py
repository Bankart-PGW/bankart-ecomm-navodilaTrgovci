"""Contextual illustrations (HTML/SVG) for pages without pictures.
Run before build.py; it is idempotent (replaces the block between the markers)."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'content-src')
B, E = '<!--illo-->', '<!--/illo-->'

P = {
 'doc': '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
 'bank': '<path d="M3 10h18L12 4z"/><path d="M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3 20.5h18"/>',
 'db': '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
 'phone': '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
 'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 7 8.5-7"/>',
 'code': '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
 'check': '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 'shield': '<path d="M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
 'flag': '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
 'key': '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M14 9l2 2"/>',
 'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 'card': '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9.5h19M6 15h4"/>',
 'link': '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 'copy': '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
 'chat': '<path d="M4 5h16v11H9l-5 4z"/>',
 'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
 'store': '<path d="M4 9h16l-1.5-5h-13zM5 9v11h14V9M9.5 20v-6h5v6"/>',
 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9"/>',
 'screen': '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 'undo': '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
 'retry': '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',
 'ban': '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
 'x': '<path d="M6 6l12 12M18 6 6 18"/>',
 'edit': '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 'cal': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 'book': '<path d="M4 19V5a2 2 0 0 1 2-2h14v14H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/>',
 'plug': '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
 'bell': '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
 'coins': '<circle cx="9" cy="9" r="5.5"/><path d="M14.6 5.6A5.5 5.5 0 1 1 12 15.9"/>',
 'tag': '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
 'eye': '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 'bolt': '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 'sim': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h4M7 13h10M7 16h6"/><circle cx="16" cy="9" r="1.5"/>',
}
def ic(name, cls=''):
    return f'<span class="ic{(" " + cls) if cls else ""}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{P[name]}</svg></span>'
AR = '<span class="ar" aria-hidden="true"></span>'
def fig(kind, inner, cap, label=None):
    lab = f' aria-label="{label}"' if label else ''
    return f'{B}<figure class="illo illo-{kind}"{lab}>{inner}<figcaption>{cap}</figcaption></figure>{E}\n'
def flow(nodes):
    out = []
    for n in nodes:
        icon, title, sub, *cls = n
        out.append(f'<div class="n{(" " + cls[0]) if cls else ""}">{ic(icon)}<b>{title}</b>{f"<small>{sub}</small>" if sub else ""}</div>')
    return '<div class="flow">' + AR.join(out) + '</div>'
def tiles(ts, cols=''):
    out = []
    for t in ts:
        icon, title, body, *cls = t
        out.append(f'<div class="t{(" " + cls[0]) if cls else ""}">{ic(icon)}<b>{title}</b><div class="tb">{body}</div></div>')
    return f'<div class="tiles{(" " + cols) if cols else ""}">' + ''.join(out) + '</div>'
def chips(cs):
    return '<div class="chips">' + ''.join(f'<span class="chip{(" " + c[1]) if isinstance(c, tuple) else ""}">{c[0] if isinstance(c, tuple) else c}</span>' for c in cs) + '</div>'
def seq(left, right, msgs):
    m = ''.join(f'<div class="msg{" back" if back else ""}"><span>{t}</span></div>' for t, back in msgs)
    return f'<div class="seq"><div class="n">{ic(left[0])}<b>{left[1]}</b></div><div class="msgs">{m}</div><div class="n">{ic(right[0])}<b>{right[1]}</b></div></div>'

# ---------------------------------------------------------------- content
ILL = {}

# 3.1 main steps
WHO = {'sl': {'m': 'Trgovec', 'b': 'Banka', 'k': 'Bankart'}, 'en': {'m': 'Merchant', 'b': 'Bank', 'k': 'Bankart'}}
STEPS = {
 'sl': [('doc','m','Pogodba z banko','podpis pogodbe med trgovcem in banko'),
        ('bank','b','Podatki Bankartu','vnos trgovca v sistem podpore spletnemu poslovanju'),
        ('shield','b','EMV 3D Secure','samodejno prek ACQ ID banke (Visa in Mastercard)'),
        ('phone','k','Dostopni podatki','gesla za portal in API/WEB uporabnika na vaš telefon in e-mail'),
        ('code','m','Integracija','vaši razvijalci povežejo trgovino s Payment Gateway-em'),
        ('check','m','Testi','avtorizacija, zajem, storno, obroki, prikaz obvestil'),
        ('eye','k','Preverjanje','obvestite Bankart, ki preveri rezultate testov'),
        ('flag','k','Produkcija','prejmete podatke za produkcijsko okolje')],
 'en': [('doc','m','Contract with the bank','the merchant and the bank sign the contract'),
        ('bank','b','Data to Bankart','the merchant is entered into the online business support system'),
        ('shield','b','EMV 3D Secure','automatic via the bank\'s ACQ ID (Visa and Mastercard)'),
        ('phone','k','Access data','passwords for the portal and the API/WEB user to your phone and e-mail'),
        ('code','m','Integration','your developers connect the store to the Payment Gateway'),
        ('check','m','Tests','authorisation, capture, void, instalments, notifications'),
        ('eye','k','Verification','you inform Bankart, which checks the test results'),
        ('flag','k','Production','you receive the data for the production environment')]}
def steps(L, STEPS=STEPS):
    li = ''.join(f'<li class="a-{w}{" goal" if i == len(STEPS[L]) - 1 else ""}">{ic(icon)}<b>{t}</b><small>{s}</small><span class="who">{WHO[L][w]}</span></li>' for i, (icon, w, t, s) in enumerate(STEPS[L]))
    leg = ''.join(f'<span class="lg a-{k}"><i></i>{v}</span>' for k, v in WHO[L].items())
    return f'<div class="legend">{leg}</div><ol class="steps">{li}</ol>'
ILL[('card', '3-1')] = {
 'sl': ('top', fig('steps', steps('sl'), 'Pot od podpisa pogodbe do produkcije v osmih korakih – barva pove, kdo izvede korak.')),
 'en': ('top', fig('steps', steps('en'), 'From signing the contract to production in eight steps – the colour shows who carries out each step.'))}

FLIK_STEPS = {L: [x for x in STEPS[L] if x[0] != 'shield'] for L in STEPS}
FLIK_STEPS['sl'] = [x if x[0] != 'check' else ('check','m','Testi','nakup in vračilo, prikaz časovnika, prejem rezultata') for x in FLIK_STEPS['sl']]
FLIK_STEPS['en'] = [x if x[0] != 'check' else ('check','m','Tests','purchase and refund, timer display, receiving the result') for x in FLIK_STEPS['en']]
ILL[('flik', 'main-steps')] = {
 'sl': ('top', fig('steps', steps('sl', FLIK_STEPS), 'Pot od podpisa pogodbe do produkcije v sedmih korakih – barva pove, kdo izvede korak.')),
 'en': ('top', fig('steps', steps('en', FLIK_STEPS), 'From signing the contract to production in seven steps – the colour shows who carries out each step.'))}

# 3.2 documentation & requirements
ILL[('card', '3-2')] = {
 'sl': ('top', fig('seq', seq(('store','Vaša trgovina'), ('screen','Bankart Payment Gateway'),
     [('API klic v JSON + podpis (Shared Secret)', False), ('rezultat na <code>callbackURL</code> – prav tako podpisan', True)])
     + chips(['Podpis preverite tudi pri callbacku', 'Neobvezna polja se lahko spremenijo', 'Vzorčna koda: PHP, Java, C#', 'Vtičniki: WooCommerce, PrestaShop, Magento, OpenCart']),
     'Vsak API klic in vsak povratni klic je podpisan z deljeno skrivnostjo – tako obe strani preverita verodostojnost vsebine.')),
 'en': ('top', fig('seq', seq(('store','Your store'), ('screen','Bankart Payment Gateway'),
     [('API call in JSON + signature (Shared Secret)', False), ('result to <code>callbackURL</code> – also signed', True)])
     + chips(['Verify the signature of the callback too', 'Optional fields may change', 'Sample code: PHP, Java, C#', 'Plugins: WooCommerce, PrestaShop, Magento, OpenCart']),
     'Every API call and every callback is signed with the shared secret, so both sides can verify that the content is authentic.'))}

# 3.3 processing support on the merchant side
ILL[('card', '3-3')] = {
 'sl': ('top', fig('flow', flow([('lock','Veljaven SSL certifikat','splošno podprt, zamenjan pred potekom'),
     ('edit','Sprememba na vaši strani',''),('eye','Spremljanje produkcije','so rezultati enaki kot prej?'),
     ('undo','Če niso: povrnite stanje','in obvestite customer.support@bankart.si','warn')]),
     'Brez veljavnega certifikata povezava s Payment Gateway-em ne deluje; po vsaki spremembi spremljajte produkcijo.')),
 'en': ('top', fig('flow', flow([('lock','Valid SSL certificate','widely supported, renewed before expiry'),
     ('edit','Change on your side',''),('eye','Monitor production','are the results the same as before?'),
     ('undo','If not: roll back','and inform customer.support@bankart.si','warn')]),
     'Without a valid certificate the connection to the Payment Gateway does not work; monitor production after every change.'))}

# 3.4 obtaining card data
def mock(url, hl=False, token=False):
    inner = ('<span class="mf tok">token</span>' if token else
             f'<span class="mf{" hl" if hl else ""}"></span><span class="mf{" hl" if hl else ""} s"></span><span class="mbtn"></span>')
    return f'<div class="mock-b" aria-hidden="true"><div class="mb-bar"><i></i><i></i><i></i><span>{url}</span></div><div class="mb-in">{inner}</div></div>'
ILL[('card', '3-4')] = {
 'sl': ('top', fig('compare', tiles([
     ('globe','Plačilna stran z vnosno masko (HPP)', mock('gateway.bankart.si') + '<p>Kupca preusmerite na Bankartovo plačilno stran; dodate lahko svoj logotip, na voljo je 19 jezikov.</p>'),
     ('code','Plačilna stran po meri (payment.js)', mock('vasa-trgovina.si', hl=True) + '<p>Kartična polja so vključena v vašo stran; podatke še vedno obdela Payment Gateway.</p>'),
     ('key','Shranjevanje kartice', mock('vasa-trgovina.si', token=True) + '<p>Občutljivi podatki ostanejo v Payment Gateway-u, vi hranite le <code>token</code>.</p>')], 'c3'),
     'Trije načini pridobivanja kartičnih podatkov. Podrobnosti so v 4.2.1, 4.2.2 in 4.3.')),
 'en': ('top', fig('compare', tiles([
     ('globe','Payment page with entry mask (HPP)', mock('gateway.bankart.si') + '<p>You redirect the customer to Bankart\'s payment page; you can add your logo, 19 languages are available.</p>'),
     ('code','Custom payment page (payment.js)', mock('your-store.com', hl=True) + '<p>The card fields are embedded in your page; the data is still processed by the Payment Gateway.</p>'),
     ('key','Card storage', mock('your-store.com', token=True) + '<p>Sensitive data stays in the Payment Gateway; you keep only the <code>token</code>.</p>')], 'c3'),
     'Three ways of obtaining card data. Details are in 4.2.1, 4.2.2 and 4.3.'))}

# 3.7 instalments
ILL[('card', '3-7')] = {
 'sl': ('top', fig('flow', flow([('doc','Dogovor z banko','o plačevanju na obroke'),('bank','Banka sporoči šifro trgovca','Bankartu'),
     ('db','Avtorizacijski sistem','omogoči obroke za trgovca'),('code','API klic','<code>userField1</code> = število obrokov'),
     ('card','Avtorizacija','na celoten znesek nakupa','goal')])
     + chips(['0 ali 1 = brez obrokov', 'samo številke – sicer zavrnitev', ('brez dovoljenja se polje prezre', 'warn')]),
     'Uvedba plačevanja na obroke in kontrole, ki jih izvede avtorizacijski sistem.')),
 'en': ('top', fig('flow', flow([('doc','Agreement with the bank','on payment in instalments'),('bank','The bank sends the merchant code','to Bankart'),
     ('db','Authorisation system','enables instalments for the merchant'),('code','API call','<code>userField1</code> = number of instalments'),
     ('card','Authorisation','for the full purchase amount','goal')])
     + chips(['0 or 1 = no instalments', 'digits only – otherwise declined', ('without permission the field is ignored', 'warn')]),
     'Introducing payment in instalments and the checks carried out by the authorisation system.'))}

# 4.1 basic info (credentials)
def creds(L):
    api = ['API username', 'API password', 'API Key', 'Shared Secret', 'Public Integration Key'] if L == 'en' else ['API uporabniško ime', 'API geslo', 'API ključ', 'Shared Secret', 'Public Integration Key']
    web = ['URL', 'Username', 'Password'] if L == 'en' else ['URL', 'Uporabniško ime', 'Geslo']
    k = lambda xs: ''.join(f'<span class="kc">{ic("key")}{x}</span>' for x in xs)
    t1, t2 = (('Za razvijalca – API', 'Za pregled transakcij – portal') if L == 'sl' else ('For the developer – API', 'For viewing transactions – portal'))
    note = 'geslo zamenjate ob prvi prijavi' if L == 'sl' else 'change the password at first login'
    return (f'<div class="kgrp"><div class="kbox">{ic("code")}<b>{t1}</b><div class="kl">{k(api)}</div></div>'
            f'<div class="kbox">{ic("screen")}<b>{t2}</b><div class="kl">{k(web)}</div><small>{note}</small></div></div>')
ILL[('card', '4-1')] = {
 'sl': ('top', fig('keys', creds('sl'), 'Podatke za testiranje posreduje Bankartova podpora (customer.support@bankart.si). Shared Secret in gesla hranite varno.')),
 'en': ('top', fig('keys', creds('en'), 'The test data is sent by Bankart support (customer.support@bankart.si). Keep the Shared Secret and passwords safe.'))}
ILL[('flik', 'test-basic-info')] = {
 'sl': ('top', fig('flow', '<div class="fork">' + flow([('store','Zahtevek za plačilo','iz vaše trgovine')]) + '<div class="br">'
     + flow([('phone','S preusmeritvijo','kupec vidi odštevalnik'), ('sim','Simulator','izberete izid plačila', 'goal')])
     + flow([('user','Brez preusmeritve','plačilo na alias'), ('tag','Dodeljeni testni aliasi','vsak za svoj scenarij', 'goal')]) + '</div></div>',
     'Dva načina testiranja Flik plačil – s preusmeritvijo (simulator) ali brez nje (testni aliasi).')),
 'en': ('top', fig('flow', '<div class="fork">' + flow([('store','Payment request','from your store')]) + '<div class="br">'
     + flow([('phone','With redirection','the customer sees a countdown'), ('sim','Simulator','you choose the payment outcome', 'goal')])
     + flow([('user','Without redirection','payment to an alias'), ('tag','Assigned test aliases','one for each scenario', 'goal')]) + '</div></div>',
     'Two ways of testing Flik payments – with redirection (simulator) or without it (test aliases).'))}

# 4.3 test cards
LOGO = {
 'vi': '<img class="sl" src="assets/brands/visa-white.png" alt="Visa" width="62" height="20">',
 'mc': '<img class="sl" src="assets/brands/mastercard-mark.png" alt="Mastercard" width="45" height="28">',
 'dn': '<img class="sl" src="assets/brands/diners-white.png" alt="Diners Club International" width="104" height="27">'}
def cards(L):
    ok, no = ('Uspešno', 'Zavrnjeno') if L == 'sl' else ('Success', 'Declined')
    cs = [('vi','Visa','4111 1111 1111 1111',1),('vi','Visa','4242 4242 4242 4242',0),
          ('mc','Mastercard','5555 5555 5555 4444',1),('mc','Mastercard','5105 1051 0510 5100',0),
          ('dn','Diners','3800 0000 0000 06',1),('dn','Diners','3614 8900 6479 13',0)]
    return '<div class="ccards">' + ''.join(
        f'<div class="cc {c}"><span class="res{"" if r else " no"}">{ok if r else no}</span><span class="emv" aria-hidden="true"></span>'
        f'<span class="num">{n}</span><span class="row"><span>CVC ***<br>MM/YY</span>{LOGO[c]}</span></div>' for c, b, n, r in cs) + '</div>'
ILL[('card', '4-3')] = {
 'sl': ('top', fig('cards', cards('sl') + chips(['CVC: poljubne 3 številke', 'Datum: poljuben veljaven', ('Nikoli v produkciji', 'warn')]),
     'Testne kartice za Visa, Mastercard in Diners; izid je odvisen od izbrane številke kartice.')),
 'en': ('top', fig('cards', cards('en') + chips(['CVC: any 3 digits', 'Date: any valid date', ('Never in production', 'warn')]),
     'Test cards for Visa, Mastercard and Diners; the outcome depends on the card number you choose.'))}

# 4.6 go-live
ILL[('card', '4-6')] = {
 'sl': ('top', fig('flow', flow([('sim','Testi na simulacijskem konektorju',''),('eye','Podpora preveri loge','so plačila pravilno izvedena?'),
     ('plug','Ročni vklop','produkcijskega terminala'),('flag','Produkcija','ista konfiguracija kot v testu','goal')])
     + chips(['Podpora: delavniki 8:00–15:00', ('Ne testirajte v produkciji', 'warn')]),
     'Pot iz testnega v produkcijsko okolje.')),
 'en': ('top', fig('flow', flow([('sim','Tests on the simulation connector',''),('eye','Support checks the logs','were payments processed correctly?'),
     ('plug','Manual activation','of the production terminal'),('flag','Production','same configuration as in the test','goal')])
     + chips(['Support: working days 8:00–15:00', ('Do not test in production', 'warn')]),
     'The path from the test environment to production.'))}

# 4.7 decline categories
ILL[('card', '4-7')] = {
 'sl': ('top', fig('codes', tiles([
     ('edit','<code>respCdeCat: 1</code>','Napačni podatki – kupec naj jih vnese ponovno.','ok'),
     ('clock','<code>respCdeCat: 2</code>','Trenutno ne – poskusite kasneje. Kdaj, povesta <code>retryTim</code> (0–99) in <code>retryPrd</code> (0 min · 1 h · 2 dni).','mid'),
     ('ban','<code>respCdeCat: 3</code>','Nikoli – kartica je blokirana pri kartični shemi. Ne poskušajte znova.','bad')], 'c3'),
     'Tri kategorije zavrnitev in kaj naj na statusni strani sporočite kupcu (samo pri karticah tujih bank).')),
 'en': ('top', fig('codes', tiles([
     ('edit','<code>respCdeCat: 1</code>','Incorrect data – the customer should enter it again.','ok'),
     ('clock','<code>respCdeCat: 2</code>','Not now – try again later. <code>retryTim</code> (0–99) and <code>retryPrd</code> (0 min · 1 h · 2 days) say when.','mid'),
     ('ban','<code>respCdeCat: 3</code>','Never – the card is blocked by the card scheme. Do not try again.','bad')], 'c3'),
     'Three decline categories and what to tell the customer on your status page (only for cards of foreign banks).'))}

# 6.1 / 6.2 / 7.4 Pay by Link
ILL[('card', '6-1')] = {
 'sl': ('top', fig('flow', flow([('screen','Ustvarite povezavo','v uporabniškem vmesniku'),('copy','Kopirate','s klikom na gumb'),
     ('chat','Pošljete kupcu','e-pošta, SMS, klepet, družbena omrežja'),('lock','Kupec plača','na varni plačilni strani','goal')]),
     'Pay by Link v štirih korakih – brez lastne spletne trgovine.')),
 'en': ('top', fig('flow', flow([('screen','Create the link','in the user interface'),('copy','Copy it','with one click'),
     ('chat','Send it to the customer','e-mail, SMS, chat, social networks'),('lock','The customer pays','on a secure payment page','goal')]),
     'Pay by Link in four steps – no web store needed.'))}
ILL[('card', '6-2')] = {
 'sl': ('top', fig('tiles', tiles([('bolt','Takoj pripravljeno','brez tehničnega predznanja in implementacije'),
     ('store','Brez spletne trgovine','zadošča povezava, ki jo pošljete kupcu'),
     ('chat','Prodaja prek pogovora','družbena omrežja, telefon – npr. vplivneži, oddajalci apartmajev')]),
     'Komu je Pay by Link namenjen.')),
 'en': ('top', fig('tiles', tiles([('bolt','Ready at once','no technical knowledge or implementation'),
     ('store','No web store','a link you send to the customer is enough'),
     ('chat','Selling through conversation','social networks, phone – e.g. influencers, holiday apartment owners')]),
     'Who Pay by Link is for.'))}
def hub(L):
    ch = (['E-pošta','Družbena omrežja','Vaša spletna stran','Poljuben kanal'] if L == 'sl' else ['E-mail','Social networks','Your website','Any channel'])
    icons = ['mail','chat','globe','phone']
    a, z = (('Povezava','kopirana iz portala'), ('Varna plačilna stran','kupec vnese kartične podatke')) if L == 'sl' else (('The link','copied from the portal'), ('Secure payment page','the customer enters the card data'))
    mid = ''.join(f'<span class="hc">{ic(i)}{t}</span>' for i, t in zip(icons, ch))
    return f'<div class="flow"><div class="n">{ic("link")}<b>{a[0]}</b><small>{a[1]}</small></div>{AR}<div class="n hubn">{mid}</div>{AR}<div class="n goal">{ic("lock")}<b>{z[0]}</b><small>{z[1]}</small></div></div>'
ILL[('card', '7-4')] = {
 'sl': ('top', fig('flow', hub('sl'), 'Povezavo pošljete sami, po kanalu, ki ga uporabljate s kupcem.')),
 'en': ('top', fig('flow', hub('en'), 'You send the link yourself, through the channel you use with the customer.'))}
ILL[('card', '7-3')] = {
 'sl': ('top', fig('flow', flow([('link','Povezava ustvarjena',''),('clock','Veljavna do <code>expiresAt</code>','največ 4320 min (3 dni)'),
     ('x','Preklic prek <code>cancelUrl</code>','pred potekom veljavnosti','warn')])
     + chips([('Če je kupec povezavo že odprl, lahko plačilo kljub preklicu zaključi', 'warn')]),
     'Življenjska doba povezave Pay by Link.')),
 'en': ('top', fig('flow', flow([('link','Link created',''),('clock','Valid until <code>expiresAt</code>','at most 4320 min (3 days)'),
     ('x','Cancel via <code>cancelUrl</code>','before it expires','warn')])
     + chips([('If the customer has already opened the link, they may still complete the payment', 'warn')]),
     'The lifetime of a Pay by Link link.'))}
ILL[('card', '7-5')] = {
 'sl': ('top', fig('codes', tiles([('check','<code>successUrl</code>','Plačilo uspešno – prikažite uspešno statusno stran.','ok'),
     ('x','<code>errorUrl</code>','Tehnična napaka – prikažite neuspešno statusno stran.','bad'),
     ('undo','<code>cancelUrl</code>','Kupec je preklical – prikažite stran za preklic.','mid')], 'c3')
     + chips(['Brez jezika ali nepodprt jezik → angleščina']),
     'Kam Payment Gateway preusmeri kupca glede na izid plačila.')),
 'en': ('top', fig('codes', tiles([('check','<code>successUrl</code>','Payment successful – show the success status page.','ok'),
     ('x','<code>errorUrl</code>','Technical error – show the failure status page.','bad'),
     ('undo','<code>cancelUrl</code>','The customer cancelled – show the cancellation page.','mid')], 'c3')
     + chips(['No language or unsupported language → English']),
     'Where the Payment Gateway redirects the customer depending on the payment outcome.'))}
ILL[('card', '7-6')] = {
 'sl': ('top', fig('seq', seq(('screen','Bankart Payment Gateway'), ('store','Vaš strežnik'),
     [('obvestilo o statusu na <code>callbackUrl</code>', False), ('posodobite status naročila', True)]),
     'Status plačila (uspešno, neuspešno …) prejmete na naslov, ki ga pošljete v API klicu.')),
 'en': ('top', fig('seq', seq(('screen','Bankart Payment Gateway'), ('store','Your server'),
     [('status notification to <code>callbackUrl</code>', False), ('you update the order status', True)]),
     'You receive the payment status (successful, failed …) at the address you send in the API call.'))}

# Flik: what is Flik
def flik(L):
    s = L == 'sl'
    p = tiles([('store','E-Commerce P2eM', f'<span class="big">5 min</span>{"za potrditev v aplikaciji" if s else "to confirm in the app"}'),
               ('card','In-Person P2eM', f'<span class="big">90 s</span>{"kartica zvestobe na blagajni" if s else "loyalty card at the till"}'),
               ('cal','Out-of-Band P2eM', f'<span class="big">72 h</span>{"računi, naročnine, polnjenje denarnic" if s else "bills, subscriptions, wallet top-ups"}')], 'c3')
    b = tiles([('undo','Refund B2P', 'vračilo do zneska nakupa, z referenco na nakup' if s else 'refund up to the purchase amount, with a reference to the purchase'),
               ('coins','Payout B2P', 'takojšnje izplačilo na alias, brez reference' if s else 'instant payout to an alias, no reference')], 'c2')
    h1, h2 = (('Kupec plača vam (P2eM)', 'Vi plačate kupcu (B2P)') if s else ('The customer pays you (P2eM)', 'You pay the customer (B2P)'))
    return f'<p class="ill-h">{h1}</p>{p}<p class="ill-h">{h2}</p>{b}'
def intro(L):
    pts = (['SEPA takojšnje plačilo', 'denar na računu v nekaj sekundah', '24 ur, 7 dni v tednu, 365 dni v letu', 'alias: telefonska številka ali e-naslov', 'za komitente vseh bank v Sloveniji']
           if L == 'sl' else ['SEPA instant payment', 'money in the account within seconds', '24 hours a day, 7 days a week, 365 days a year', 'alias: phone number or e-mail address', 'for clients of all banks in Slovenia'])
    return ('<div class="fi"><img class="flik-logo" src="assets/flik-logo.png" alt="Flik" width="132" height="132">'
            '<ul>' + ''.join(f'<li>{ic("check")}{x}</li>' for x in pts) + '</ul></div>')
ILL_INTRO = {
 'sl': fig('intro', intro('sl'), 'Flik na kratko.'),
 'en': fig('intro', intro('en'), 'Flik at a glance.')}
ILL[('flik', 'what-is-flik')] = {
 'sl': ('before:<p>Pojmi, ki se uporabljajo v teh navodilih', fig('tiles', flik('sl'), 'Tipi Flik plačil na spletu in čas, ki ga ima plačnik za potrditev zahtevka. Denar je na računu v nekaj sekundah, 24/7.')),
 'en': ('before:<p>The terms used in these instructions', fig('tiles', flik('en'), 'Types of Flik payments online and the time the payer has to confirm the request. The money arrives within seconds, 24/7.'))}

# ---------------------------------------------------------------- brand logos in the text
LB, LE = '<!--logo-->', '<!--/logo-->'
def brandrow(*logos):
    return LB + '<div class="brandrow">' + ''.join(f'<img class="brand {c}" src="assets/brands/{c}.png" alt="{a}" style="height:{h}px">' for c, a, h in logos) + '</div>' + LE
C2P = brandrow(('clicktopay', 'Click to Pay', 32))
XP = brandrow(('googlepay', 'Google Pay', 40), ('applepay', 'Apple Pay', 40), ('clicktopay', 'Click to Pay', 30))
GP = brandrow(('googlepay', 'Google Pay', 36), ('applepay', 'Apple Pay', 36))
LOGOS = {  # (doc-lang, page): [(after-this-text, html)]
 ('card-sl', '3-6'): [('', XP), ('<h2 id="s-3-6-3">4.4.3 Click to Pay (C2P) integracija in uporabniška izkušnja</h2>', C2P)],
 ('card-en', '3-6'): [('', XP), (None, C2P)],
 ('card-sl', '3-3'): [('splošno podprt.</p>', LB + '<div class="callout note"><p><strong>Preverjanje certifikata:</strong> pravilnost strežniškega certifikata in celotne verige certifikatov lahko preverite z orodjem <a href="https://www.ssllabs.com/ssltest/" target="_blank" rel="noopener">SSL Labs – SSL Server Test</a>, ki ga uporabljamo tudi v Bankartu. Vsi certifikati v verigi morajo biti označeni kot <em>Sent by server</em> ali <em>In trust store</em>, ne pa kot <em>Extra download</em>.</p></div>' + LE)],
 ('card-en', '3-3'): [('on their side.</p>', LB + '<div class="callout note"><p><strong>Checking the certificate:</strong> you can check your server certificate and the whole certificate chain with the <a href="https://www.ssllabs.com/ssltest/" target="_blank" rel="noopener">SSL Labs – SSL Server Test</a> tool, which Bankart also uses. All certificates in the chain must be marked <em>Sent by server</em> or <em>In trust store</em>, not <em>Extra download</em>.</p></div>' + LE)],
 ('card-sl', '4-5'): [('<h2 id="s-4-5-1">6.4.1 Testiranje Google Pay in Apple Pay</h2>', GP)],
 ('card-en', '4-5'): [('<h2 id="s-4-5-1">6.4.1 Testing Google Pay and Apple Pay</h2>', GP)],
 ('card-en', '4-3'): [('<h3>Testing with Dina cards</h3>', brandrow(("dinacard", "DinaCard", 64)))],
}
# ---------------------------------------------------------------- insert
EXTRA = {('flik', 'what-is-flik'): ILL_INTRO}

# 1 Glossary: the four terms on the path of one purchase + authentication vs authorization
GLOSS = {
 'sl': fig('flow', flow([('card','Kupec plača','vnese podatke kartice'),
     ('screen','Payment Gateway','poveže trgovino, banke in sheme'),
     ('shield','Avtentikacija (3DS)','ACS banke izdajateljice preveri kupca'),
     ('bank','Avtorizacija','preverba kartice, limita in sredstev'),
     ('check','Rezultat','odobreno ali zavrnjeno','goal')]),
     'Vsi štirje pojmi iz slovarja na poti enega spletnega nakupa.'),
 'en': fig('flow', flow([('card','Customer pays','enters the card data'),
     ('screen','Payment Gateway','connects store, banks and schemes'),
     ('shield','Authentication (3DS)','the issuer\'s ACS verifies the customer'),
     ('bank','Authorization','checks card, limit and funds'),
     ('check','Result','approved or declined','goal')]),
     'All four glossary terms on the path of a single online purchase.')}
EXTRA[('card', '1')] = GLOSS
ILL[('card', '1')] = {
 'sl': ('before:<p><strong>Payment Gateway:</strong>', fig('tiles', tiles([
     ('user','Avtentikacija = <em>kdo</em> plačuje?','Preveri identiteto imetnika kartice – s potisnim obvestilom v aplikaciji banke ali z enkratnim geslom (OTP). Izvede jo ACS banke izdajateljice.'),
     ('coins','Avtorizacija = <em>ali</em> lahko plača?','Preveri kartico, limite in razpoložljiva sredstva. Nakup odobri ali zavrne banka izdajateljica.')], 'c2'),
     'Pojma se pogosto zamenjujeta: avtentikacija preveri osebo, avtorizacija pa plačilo.')),
 'en': ('before:<p><strong>Payment Gateway:</strong>', fig('tiles', tiles([
     ('user','Authentication = <em>who</em> is paying?','Verifies the cardholder\'s identity – with a push notification in the bank\'s app or a one-time password (OTP). Performed by the issuing bank\'s ACS.'),
     ('coins','Authorization = <em>can</em> they pay?','Checks the card, limits and available funds. The issuing bank approves or declines the purchase.')], 'c2'),
     'The two terms are often confused: authentication verifies the person, authorization verifies the payment.'))}

# ---------------------------------------------------------------- Flik Connect
EXTRA[('flikc', '1-1')] = ILL_INTRO
ILL[('flikc', '1-1')] = {
 'sl': ('before:<h2 id="s-p2em"', fig('tiles', flik('sl'), 'Kaj omogoča Flik Connect: plačila kupca trgovcu (P2eM) s časom za potrditev zahtevka in izplačila trgovca kupcu (B2P).')),
 'en': ('before:<h2 id="s-p2em"', fig('tiles', flik('en'), 'What Flik Connect offers: customer-to-merchant payments (P2eM) with the time to confirm the request, and merchant-to-customer payouts (B2P).'))}
ILL[('flikc', '2')] = {
 'sl': ('top', fig('flow', flow([('user','Račun','na Developer portalu'),
     ('key','Aplikacija','<code>ClientID</code> in <code>ClientSecret</code>'),
     ('plug','Naročnina na API','sandbox ali produkcija'),
     ('lock','Hash Key','za podpisovanje zahtevkov'),
     ('bell','Callback endpoint','prejem rezultata plačila','goal')]),
     'Pet stvari, ki jih potrebujete pred začetkom integracije – vse uredite sami na Bankartovem Developer portalu, razen callback naslova na vašem strežniku.')),
 'en': ('top', fig('flow', flow([('user','Account','on the Developer portal'),
     ('key','Application','<code>ClientID</code> and <code>ClientSecret</code>'),
     ('plug','API subscription','sandbox or production'),
     ('lock','Hash Key','for signing requests'),
     ('bell','Callback endpoint','receiving the payment result','goal')]),
     'Five things you need before starting the integration – all set up by you on Bankart’s Developer portal, except the callback address on your server.'))}
ILL[('flikc', '4-1')] = {
 'sl': ('top', fig('seq', seq(('store','Vaš strežnik'), ('screen','Flik Connect API'),
     [('zahtevek v JSON + podpis (Hash Key)', False), ('rezultat na <code>callbackUrl</code> – prav tako podpisan', True)])
     + chips(['OpenAPI v3 specifikacija', '<code>ClientID</code> in <code>ClientSecret</code> v glavah klica', 'Podpis preverite tudi pri callbacku']),
     'Vsak zahtevek je podpisan s Hash Key, podpisani so tudi povratni klici – tako obe strani preverita pristnost vsebine.')),
 'en': ('top', fig('seq', seq(('store','Your server'), ('screen','Flik Connect API'),
     [('request in JSON + signature (Hash Key)', False), ('result to <code>callbackUrl</code> – also signed', True)])
     + chips(['OpenAPI v3 specification', '<code>ClientID</code> and <code>ClientSecret</code> in the call headers', 'Verify the signature of the callback too']),
     'Every request is signed with the Hash Key and the callbacks are signed too, so both sides can verify that the content is authentic.'))}
ILL[('flikc', '4-3')] = {
 'sl': ('top', fig('flow', flow([('chat','RQST','zahtevek ustvarjen – čaka na potrditev plačnika'),
     ('phone','Plačnik v Flik aplikaciji','potrdi ali zavrne zahtevek'),
     ('check','ACCP','potrjeno – praviloma v končnem callbacku','goal')])
     + chips([('RJCT – zahtevek je zavrnil uporabnik','warn'), ('ERRR – napaka v plačilnem sistemu','warn'), 'SENT – zahtevek za vračilo ali izplačilo poslan v obdelavo']),
     'Pot plačilnega zahtevka skozi statuse.')),
 'en': ('top', fig('flow', flow([('chat','RQST','request created – waiting for the payer to confirm'),
     ('phone','Payer in the Flik app','confirms or rejects the request'),
     ('check','ACCP','confirmed – usually in the final callback','goal')])
     + chips([('RJCT – the request was rejected by the user','warn'), ('ERRR – error in the payment system','warn'), 'SENT – refund or payout request sent for processing']),
     'The path of a payment request through the statuses.'))}
def b2p(L):
    s = L == 'sl'
    return tiles([('undo','Vračilo kupnine (Refund)' if s else 'Refund', ('referenca na nakup (<code>endToEndId</code>) je obvezna; znesek največ do zneska nakupa' if s else 'a reference to the purchase (<code>endToEndId</code>) is required; at most the purchase amount'), 'mid'),
                  ('coins','Izplačilo (Payout)' if s else 'Payout', ('takojšnje izplačilo na alias stranke; brez reference in brez zgornje omejitve zneska' if s else 'instant payout to the customer’s alias; no reference and no upper amount limit'), 'ok')], 'c2')
ILL[('flikc', '5-3')] = {
 'sl': ('top', fig('tiles', b2p('sl'), 'Dva tipa izplačil (B2P). Oba potrebujeta alias prejemnika, ki prejme potisno obvestilo.')),
 'en': ('top', fig('tiles', b2p('en'), 'Two types of payouts (B2P). Both need the recipient’s alias; the recipient receives a push notification.'))}
ILL[('flikc', '8-1')] = {
 'sl': ('top', fig('seq', seq(('code','Vaš testni klic'), ('sim','Sandbox Flik Connect'),
     [('glava <code>X-State</code>: <code>success</code> · <code>cancel</code> · <code>error</code>', False), ('izbrani izid + preusmeritev na ustrezni URL', True)]),
     'V sandbox okolju izid zahtevka izberete sami z glavo <code>X-State</code> – zahtevki se le shranijo, v plačilni sistem ne gredo.')),
 'en': ('top', fig('seq', seq(('code','Your test call'), ('sim','Flik Connect sandbox'),
     [('<code>X-State</code> header: <code>success</code> · <code>cancel</code> · <code>error</code>', False), ('the chosen outcome + redirect to the matching URL', True)]),
     'In the sandbox you choose the outcome of a request yourself with the <code>X-State</code> header – requests are only stored and never reach the payment system.'))}
ILL[('flikc', '9-1')] = {
 'sl': ('top', fig('flow', flow([('user','Soglasje','kupec poveže alias s trgovcem in ga potrdi v Flik aplikaciji'),
     ('bolt','Flik Express plačila','samodejno, brez potrjevanja vsake transakcije','goal'),
     ('ban','Prekinitev','pri trgovcu ali v Flik aplikaciji')])
     + tiles([('coins','Izjeme male vrednosti','posamezno plačilo do 30 oz. 50 EUR; skupaj do 100 oz. 150 EUR ali največ 5 zaporednih plačil'),
              ('cal','Ponavljajoča se plačila','prvo plačilo kupec avtenticira in sprejme pogoje; nato brez zgornje omejitve zneska')], 'c2'),
     'Izjeme na kratko: po enkratnem soglasju se plačila izvajajo samodejno, dokler soglasje ni prekinjeno.')),
 'en': ('top', fig('flow', flow([('user','Consent','the customer links their alias with the merchant and confirms it in the Flik app'),
     ('bolt','Flik Express payments','automatic, without confirming each transaction','goal'),
     ('ban','Termination','at the merchant or in the Flik app')])
     + tiles([('coins','Low-value exceptions','single payment up to EUR 30 or 50; in total up to EUR 100 or 150 or at most 5 consecutive payments'),
              ('cal','Recurring payments','the customer authenticates the first payment and accepts the terms; then no upper amount limit')], 'c2'),
     'Exceptions at a glance: after a one-time consent, payments are made automatically until the consent is terminated.'))}

def seq3(parties, msgs):
    """Diagram poteka s tremi udeleženci. msgs: (od, do, besedilo) – od == do pomeni dejanje udeleženca."""
    head = ''.join(f'<div class="n p{i}">{ic(icn)}<b>{t}</b></div>' for i, (icn, t) in enumerate(parties))
    rows = []
    for k, (a, b, t) in enumerate(msgs, 1):
        num = f'<i class="no">{k}</i>'
        if a == b:
            rows.append(f'<div class="m self" style="grid-row:{k};grid-column:{2*a+1}/{2*a+3}">{num}<span>{t}</span></div>')
        else:
            lo, hi = sorted((a, b))
            rows.append(f'<div class="m{" back" if b < a else ""}" style="grid-row:{k};grid-column:{2*lo+2}/{2*hi+2}">{num}<span>{t}</span></div>')
    return f'<div class="seq3"><div class="sh">{head}</div><div class="sb">{"".join(rows)}</div></div>'

ILL[('flik', 'basic-info')] = {
 'sl': ('before:<!--flikseq-->', fig('seq3', seq3([('user','Kupec'), ('store','Trgovec'), ('screen','Bankart Payment Gateway')], [
     (0, 1, 'Nakup – na blagajni izbere <b>Flik</b>'),
     (1, 2, 'Proženje transakcije – <b>API klic</b> z aliasom'),
     (2, 1, 'Odgovor z <code>redirectUrl</code> nalagalne strani'),
     (0, 2, 'Preusmeritev na <b>čakalno stran</b> s časovnikom'),
     (0, 0, 'Potrdi plačilo v <b>Flik aplikaciji</b>'),
     (2, 1, '<b>Postback</b> – rezultat na <code>callbackUrl</code>'),
     (1, 2, 'OK – potrditev prejema'),
     (2, 0, 'Preusmeritev nazaj na <b>success / error URL</b>')]),
     'Potek Flik P2eM transakcije. Transakcija je asinhrona: med korakoma 4 in 6 se čaka na potrditev kupca (dokler RTP velja).')),
 'en': ('before:<!--flikseq-->', fig('seq3', seq3([('user','Customer'), ('store','Merchant'), ('screen','Bankart Payment Gateway')], [
     (0, 1, 'Purchase – chooses <b>Flik</b> at checkout'),
     (1, 2, 'Transaction initiation – <b>API call</b> with alias'),
     (2, 1, 'Response with the loading page <code>redirectUrl</code>'),
     (0, 2, 'Redirect to the <b>waiting page</b> with timer'),
     (0, 0, 'Confirms the payment in the <b>Flik app</b>'),
     (2, 1, '<b>Postback</b> – result to <code>callbackUrl</code>'),
     (1, 2, 'OK – receipt confirmed'),
     (2, 0, 'Redirect back to the <b>success / error URL</b>')]),
     'Flik P2eM transaction flow. The transaction is asynchronous: between steps 4 and 6 the system waits for the customer to confirm (while the RTP is valid).'))}

n = 0
for (doc, page), langs in ILL.items():
    for L, (pos, html) in langs.items():
        f = os.path.join(SRC, f'{doc}-{L}', f'{page}.html')
        s = open(f, encoding='utf-8').read()
        s = re.sub(re.escape(B) + '.*?' + re.escape(E) + r'\n?', '', s, flags=re.S)
        if (doc, page) in EXTRA:
            s = EXTRA[(doc, page)][L] + s
        if pos == 'top':
            s = html + s
        else:
            mark = pos.split(':', 1)[1]
            if mark not in s:
                m = re.search(r'<h[23] id="s-mini-dictionary"', s)
                assert m, (f, mark)
                mark = m.group(0)
            s = s.replace(mark, html + mark, 1)
        open(f, 'w', encoding='utf-8').write(s); n += 1
for (key, page), items in LOGOS.items():
    f = os.path.join(SRC, key, f'{page}.html'); s = open(f, encoding='utf-8').read()
    s = re.sub(re.escape(LB) + '.*?' + re.escape(LE), '', s, flags=re.S)
    for mark, html in items:
        if mark is None:
            m = re.search(r'<h2 id="s-3-6-3">.*?</h2>', s); mark = m.group(0)
        if mark == '':
            s = html + s; continue
        assert mark in s, (f, mark)
        s = s.replace(mark, mark + html, 1)
    open(f, 'w', encoding='utf-8').write(s); n += 1
print('illustrations:', n)
