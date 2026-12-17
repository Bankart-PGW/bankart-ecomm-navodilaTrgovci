/* ==========================================================================
   Vodnik »Moja integracija« – merchant picks their bank and what is in their
   contract, and gets the steps, API calls, tests and notes that apply to them.

   Self-contained module. To remove it completely:
     1. delete site/assets/vodnik.js and site/assets/vodnik.css,
     2. remove the two lines that load them from site/index.html,
     3. (optional) remove the VBANKS block from tools/banks.py.
   Bank data between the VBANKS markers is written by tools/banks.py.
   ========================================================================== */
(function(){
const VB = /*VBANKS*/[{"k": "nlb", "n": "NLB Ljubljana", "i": "NLB", "r": "si", "m": "prodajna.mesta@nlb.si", "o": ["mv", "xpay", "p2em", "fc"], "u": "https://www.nlb.si/etc.clientlibs/nlb/clientlibs/clientlib-site/resources/images/favicon/NLB-og-1200x630.jpg", "note": ""}, {"k": "otp", "n": "OTP banka d.d.", "i": "OTP", "r": "si", "m": "obracunski.center@otpbanka.si", "o": ["mv", "xpay", "p2em", "fc"], "u": "https://www.otpbanka.si/images/mobile_horizontal_logo_color.png?master=1", "note": ""}, {"k": "spk", "n": "Sparkasse Pay", "i": "SP", "r": "si", "m": "prodajna.mesta@sparkassepay.si", "o": ["dd"], "u": "https://accie.eu/images/img-members-Sparkasse-Pay_Logo.png", "note": "spk"}, {"k": "lon", "n": "Hranilnica LON", "i": "LON", "r": "si", "m": "info@lon.si", "o": ["p2em", "fc"], "u": "assets/banks/lon.png", "note": ""}, {"k": "dh", "n": "Delavska hranilnica", "i": "DH", "r": "si", "m": "flik-ecomm@dh.si", "o": ["p2em"], "u": "assets/banks/dh.png", "note": ""}, {"k": "dbs", "n": "Deželna banka Slovenije", "i": "DBS", "r": "si", "m": "flikpos@dbs.si", "o": ["p2em"], "u": "https://www.jzs.si/wp-content/uploads/2025/05/DBS-logo-1x.png", "note": ""}, {"k": "gb", "n": "Gorenjska banka", "i": "GB", "r": "si", "m": "flik@gbkr.si", "o": ["p2em"], "u": "https://d2r8vflesq2l65.cloudfront.net/fileadmin/_processed_/1/4/csm_Gorenjska-Banka-Logo-2026_d120d26340.png", "note": ""}, {"k": "phv", "n": "Primorska hranilnica Vipava", "i": "PHV", "r": "si", "m": "info@phv.si", "o": ["p2em"], "u": "https://podpora.rekono.si/wp-content/uploads/2025/05/logo-primorska-hranilnica.png", "note": ""}, {"k": "isp", "n": "Intesa Sanpaolo", "i": "ISP", "r": "si", "m": "info@intesasanpaolobank.si", "o": ["p2em"], "u": "assets/banks/isp.png", "note": ""}, {"k": "uc", "n": "UniCredit", "i": "UC", "r": "si", "m": "", "o": ["fc"], "u": "https://www.unicreditbank.si/etc/designs/cee2020-pws/img/side_menu/unicredit-logo.svg", "note": ""}, {"k": "nlbsk", "n": "NLB Skopje", "i": "NLB", "r": "ex", "m": "ecommerce@nlb.mk", "o": ["mv", "dd"], "u": "https://amcham.mk/wp-content/uploads/2022/10/nlb-banka-logo.jpg", "note": ""}, {"k": "nlbsa", "n": "NLB Sarajevo", "i": "NLB", "r": "ex", "m": "digitalsales@nlb.ba", "o": ["mv"], "u": "https://www.visasoutheasteurope.com/dam/VCOM/regional/cemea/genericsee/home-page/images/nlb-banka-800x450.jpg", "note": ""}, {"k": "nlbbl", "n": "NLB Banja Luka", "i": "NLB", "r": "ex", "m": "ecommerce@nlb-rs.ba", "o": ["mv"], "u": "https://abrs.ba/wp-content/uploads/2023/10/nlb_logo.jpg", "note": ""}, {"k": "nlbpg", "n": "NLB Podgorica", "i": "NLB", "r": "ex", "m": "ecommerce@nlb.me", "o": ["mv", "xpay"], "u": "https://www.nlb.si/etc.clientlibs/nlb/clientlibs/clientlib-site/resources/images/favicon/NLB-og-1200x630.jpg", "note": ""}, {"k": "nlbpr", "n": "NLB Priština", "i": "NLB", "r": "ex", "m": "UTMS_POS@nlb-kos.com", "o": ["mv"], "u": "https://cdn.brandfetch.io/idCnGqQpi8/w/400/h/400/theme/dark/icon.png?c=1bxid64Mup7aczewSAYMX&t=1711372359621", "note": ""}, {"k": "kbb", "n": "NLB Komercijalna banka Beograd", "i": "KBB", "r": "ex", "m": "ecommerce@nlbkb.rs", "o": ["mv", "dina"], "u": "https://www.sinpeks.com/rs/wp-content/uploads/2024/10/logo-nlb-komercijalna-banka.jpg", "note": ""}]/*/VBANKS*/;
const DOCS = window.BKDOCS || {};
const PID = 'vodnik';
const LS = 'bk-vodnik';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GW = 'https://gateway.bankart.si/api/v3/transaction/{apiKey}/';
const FC = 'https://api.bankart.si/psd2/hub/v1/fc/';

/* ---------- texts ---------- */
const T = {
  sl: {
    title: 'Moja integracija',
    lead: 'Izberite svojo banko in storitve, ki jih imate v pogodbi z banko. Pokazali vam bomo korake, API klice, teste in opozorila, ki veljajo za vas. Vodnik je izhodišče: za podrobnosti, kot so testne kartice, prehod v produkcijo in pregled spletnega vmesnika (GUI), so vam na voljo ostala poglavja navodil.',
    s1: '1. Izberite banko', si: 'Banke v Sloveniji', ex: 'Banke izven Slovenije',
    s2: '2. Kaj imate v pogodbi z banko',
    warn: '<strong>Izberite samo storitve, ki so zapisane v vaši pogodbi z banko.</strong> Na voljo so le storitve, ki jih izbrana banka ponuja. Če niste prepričani, kaj vsebuje vaša pogodba, preverite pri banki',
    gPay: 'Plačilni instrumenti', gTrx: 'Kartični terminal (kartice, Apple Pay, Google Pay) – transakcije, ki jih boste uporabljali', gFc: 'Flik Connect – dodatne možnosti',
    s3: '3. Vaša integracija', none: 'Izberite vsaj eno storitev, da vidite svojo integracijo.',
    share: 'Kopiraj povezavo do moje izbire', shared: 'Povezava je kopirana', print: 'Natisni / PDF', reset: 'Začni znova',
    hSteps: 'Koraki do začetka', hCalls: 'API klici, ki jih potrebujete', hTest: 'Testiranje', hProd: 'Prehod v produkcijo', hNotes: 'Pomembno za vas',
    callsLead: 'Za vsak klic so navedeni pot, namen in primer kode. Vsi primeri imajo zavihek »Endpoint« s produkcijsko in testno potjo.',
    showCode: 'Prikaži primer kode', noSample: 'Pot je enaka kot pri ostalih klicih, telo zahteve pa vsebuje referenco na prvotno transakcijo – podrobnosti v poglavju',
    more: 'Več v poglavju', bankC: 'Kontakt banke', chosen: 'Izbrali ste',
    o: { mv: 'Kartice Mastercard in Visa', dd: 'Kartice Diners in Discover', dina: 'DinaCard', xpay: 'Apple Pay in Google Pay', inst: 'Plačilo na obroke', p2em: 'Flik – plačila prek Payment Gatewaya (P2eM)', fc: 'Flik Connect' },
    od: { inst: 'Na voljo pri bankah NLB.', xpay: 'Kupec izbere Apple Pay ali Google Pay na Bankartovi plačilni strani.', p2em: 'Flik plačila prek istega Payment Gatewaya kot kartice.', fc: 'Flik plačila prek ločenega API vmesnika (API Hub).' },
    f: { debit: 'Enkratno plačilo (DEBIT)', pre: 'Predavtorizacija in kasnejši zajem (PREAUTHORIZE + CAPTURE / VOID)', refund: 'Vračila (REFUND)', cof: 'Plačilo s shranjeno kartico, ki ga sproži kupec (CoF)', mit: 'Bremenitve, ki jih sproži trgovec, z različnimi zneski (MIT)', rec: 'Naročnine – ponavljajoča plačila (Recurring)', pbl: 'Pay by Link – povezava za plačilo', fcref: 'Vračila in izplačila (Refund / Payout)', fcexp: 'Soglasja za samodejna plačila (Flik Express)' },
    fd: { debit: 'Za digitalno blago, vstopnice ipd. – znesek se bremeni takoj.', refund: 'Delno ali celotno vračilo zneska kupcu.', pre: 'Za fizično blago – znesek se najprej rezervira, bremeni ob odpremi.', cof: 'Kupec ob nakupu shrani kartico in pri naslednjih nakupih ne vnaša podatkov znova.', mit: 'Npr. plačila po porabi; trgovec bremeni kartico brez prisotnosti kupca.', rec: 'Npr. mesečna naročnina; serija plačil z dogovorjeno frekvenco.', pbl: 'Kupcu pošljete povezavo za plačilo (prek portala ali API klica).', fcref: 'Vračilo kupnine in izplačila kupcem.', fcexp: 'Kupec da soglasje, nadaljnja plačila potekajo brez potrjevanja.' },
    st: {
      contract: b => `Pogodba z banko <b>${esc(b.n)}</b> je podlaga – implementirajte in testirajte samo storitve iz pogodbe.`,
      access: 'Pridobite dostop do portala in podatke za povezavo (API Key, Shared Secret, uporabniško ime in geslo za API).',
      accessFc: 'Za Flik Connect ustvarite račun in aplikacijo na portalu API Hub, se naročite na API in generirajte Hash Key.',
      integ: 'Implementirajte API klice iz spodnjega seznama in podpisovanje zahtevkov.',
      cb: 'Sprejmite rezultat transakcije na svojem <code>callbackUrl</code> in ga potrdite.',
      test: 'Izvedite teste iz razdelka »Testiranje« v testnem okolju.',
      prod: 'Za prehod v produkcijo se dogovorite z banko in Bankartom.',
      mon: 'Transakcije spremljate v grafičnem vmesniku (portalu).'
    },
    c: {
      debit: ['Plačilo (DEBIT)', 'Osnovni klic za spletno plačilo s kartico.'],
      pre: ['Predavtorizacija (PREAUTHORIZE)', 'Rezervacija zneska na kartici kupca.'],
      cap: ['Zajem (CAPTURE)', 'Bremenitev predhodno rezerviranega zneska – v roku enega tedna.'],
      void: ['Preklic (VOID)', 'Sprostitev rezervacije ali preostanka po delnem zajemu.'],
      refund: ['Vračilo (REFUND)', 'Vračilo celotnega ali delnega zneska uspešnega nakupa oz. zajema.'],
      cofReg: ['CoF – shranitev kartice brez nakupa (REGISTER)', 'Neobvezno: kartica se shrani z zneskom 0.'],
      cofI: ['CoF – prvi nakup s shranitvijo kartice', 'Kupec vnese kartico, transakcija <code>SINGLE</code> z <code>withRegister</code> = true.'],
      cofS: ['CoF – nakup s shranjeno kartico', 'Transakcija <code>CARDONFILE</code> z UUID-jem prve transakcije.'],
      mitI: ['MIT – prva transakcija v seriji', 'Kupec vnese kartico, <code>INITIAL</code> z močno avtentikacijo.'],
      mitS: ['MIT – bremenitev, ki jo sproži trgovec', '<code>CARDONFILE-MERCHANT-INITIATED</code> z UUID-jem prve transakcije.'],
      recI: ['Recurring – prva transakcija v seriji', 'Kupec vnese kartico, <code>INITIAL</code> z <code>recurringFrequency</code>.'],
      recS: ['Recurring – naslednje plačilo v seriji', '<code>RECURRING</code> z UUID-jem prve transakcije.'],
      inst: ['Plačilo na obroke', 'Število obrokov pošljete v <code>extraData.userField1</code> – samo pri transakcijah z obroki.'],
      pbl: ['Pay by Link (API)', 'DEBIT klic s poljem <code>payByLink</code>; povezavo lahko ustvarite tudi v portalu brez razvoja.'],
      flik: ['Flik plačilo (DEBIT)', 'Klic na Payment Gateway z aliasom kupca v <code>extraData</code> ali brez njega.'],
      rtp: ['Flik Connect – zahtevek za plačilo', 'Inicialni klic za Flik plačilo.'],
      status: ['Flik Connect – preverjanje statusa', 'Kadar callbacka ne prejmete pravočasno.'],
      fref: ['Flik Connect – vračilo kupnine', 'Vračilo plačila kupcu.'],
      fpay: ['Flik Connect – izplačilo', 'Izplačilo kupcu.'],
      cons: ['Flik Connect – soglasja (Flik Express)', 'Vzpostavitev in ukinitev soglasja ter plačila na podlagi soglasja.']
    },
    n: {
      xpay: 'Za Apple Pay in Google Pay potrebujete <b>ločen terminal</b> z lastnim API Key, Shared Secret in Public Integration Key.',
      inst: 'Polje <code>userField1</code> pošljite <b>samo pri transakcijah z obroki</b>; pri ostalih transakcijah ga ne pošiljajte.',
      cof: 'Prva transakcija (CoF, MIT, Recurring) zahteva močno avtentikacijo kupca – v <code>threeDSecureData</code> pošljite <code>challengeIndicator</code> 04.',
      pre: 'Zajem izvedite v enem tednu; po delnem zajemu za preostanek izvedite VOID.',
      pbl: 'Pay by Link lahko uporabljate tudi samo prek portala – brez razvoja.',
      fc: 'Flik Connect uporablja ločen API (API Hub) s svojimi poverilnicami in podpisovanjem zahtevkov.',
      both: 'Flik P2eM in Flik Connect sta dva različna načina integracije Flika – običajno potrebujete samo enega.'
    }
  },
  en: {
    title: 'My integration',
    lead: 'Choose your bank and the services in your contract with the bank. We will show you the steps, API calls, tests and notes that apply to you. The guide is a starting point: for details such as test cards, going live and an overview of the web interface (GUI), see the other chapters of the documentation.',
    s1: '1. Choose your bank', si: 'Banks in Slovenia', ex: 'Banks outside Slovenia',
    s2: '2. What is in your contract with the bank',
    warn: '<strong>Select only the services written in your contract with the bank.</strong> Only services offered by the selected bank are available. If you are not sure what your contract includes, check with your bank',
    gPay: 'Payment instruments', gTrx: 'Card terminal (cards, Apple Pay, Google Pay) – transactions you will use', gFc: 'Flik Connect – additional options',
    s3: '3. Your integration', none: 'Select at least one service to see your integration.',
    share: 'Copy a link to my selection', shared: 'Link copied', print: 'Print / PDF', reset: 'Start over',
    hSteps: 'Steps to get started', hCalls: 'API calls you need', hTest: 'Testing', hProd: 'Going live', hNotes: 'Important for you',
    callsLead: 'Each call lists its endpoint, purpose and a code example. All examples have an »Endpoint« tab with the production and test path.',
    showCode: 'Show code example', noSample: 'The endpoint follows the same pattern as the other calls, and the request body references the original transaction – details in chapter',
    more: 'More in chapter', bankC: 'Bank contact', chosen: 'You selected',
    o: { mv: 'Mastercard and Visa cards', dd: 'Diners and Discover cards', dina: 'DinaCard', xpay: 'Apple Pay and Google Pay', inst: 'Instalment payments', p2em: 'Flik – payments via the Payment Gateway (P2eM)', fc: 'Flik Connect' },
    od: { inst: 'Available at NLB banks.', xpay: 'The customer chooses Apple Pay or Google Pay on Bankart’s payment page.', p2em: 'Flik payments via the same Payment Gateway as cards.', fc: 'Flik payments via a separate API (API Hub).' },
    f: { debit: 'One-off payment (DEBIT)', pre: 'Pre-authorization and later capture (PREAUTHORIZE + CAPTURE / VOID)', refund: 'Refunds (REFUND)', cof: 'Payment with a stored card, initiated by the customer (CoF)', mit: 'Merchant-initiated charges with varying amounts (MIT)', rec: 'Subscriptions – recurring payments (Recurring)', pbl: 'Pay by Link – payment link', fcref: 'Refunds and payouts (Refund / Payout)', fcexp: 'Consents for automatic payments (Flik Express)' },
    fd: { debit: 'For digital goods, tickets etc. – the amount is charged immediately.', refund: 'A partial or full refund to the customer.', pre: 'For physical goods – the amount is reserved first and charged on dispatch.', cof: 'The customer stores the card and does not enter it again on later purchases.', mit: 'E.g. usage-based payments; the merchant charges the card without the customer present.', rec: 'E.g. a monthly subscription; a series of payments at an agreed frequency.', pbl: 'You send the customer a payment link (via the portal or an API call).', fcref: 'Refunds of purchases and payouts to customers.', fcexp: 'The customer gives consent; later payments need no confirmation.' },
    st: {
      contract: b => `Your contract with <b>${esc(b.n)}</b> is the basis – implement and test only the services in the contract.`,
      access: 'Get access to the portal and the connection data (API Key, Shared Secret, API username and password).',
      accessFc: 'For Flik Connect, create an account and an application on the API Hub portal, subscribe to the API and generate the Hash Key.',
      integ: 'Implement the API calls listed below and request signing.',
      cb: 'Receive the transaction result on your <code>callbackUrl</code> and acknowledge it.',
      test: 'Run the tests from the »Testing« section in the test environment.',
      prod: 'Arrange the move to production with your bank and Bankart.',
      mon: 'Monitor transactions in the graphical interface (portal).'
    },
    c: {
      debit: ['Payment (DEBIT)', 'The basic call for an online card payment.'],
      pre: ['Pre-authorization (PREAUTHORIZE)', 'Reserves the amount on the customer’s card.'],
      cap: ['Capture (CAPTURE)', 'Charges the previously reserved amount – within one week.'],
      void: ['Void (VOID)', 'Releases the reservation or the remainder after a partial capture.'],
      refund: ['Refund (REFUND)', 'Returns all or part of a successful purchase or capture.'],
      cofReg: ['CoF – storing the card without a purchase (REGISTER)', 'Optional: the card is stored with amount 0.'],
      cofI: ['CoF – first purchase with card storage', 'The customer enters the card, <code>SINGLE</code> transaction with <code>withRegister</code> = true.'],
      cofS: ['CoF – purchase with a stored card', '<code>CARDONFILE</code> transaction with the UUID of the first transaction.'],
      mitI: ['MIT – first transaction in the series', 'The customer enters the card, <code>INITIAL</code> with strong authentication.'],
      mitS: ['MIT – merchant-initiated charge', '<code>CARDONFILE-MERCHANT-INITIATED</code> with the UUID of the first transaction.'],
      recI: ['Recurring – first transaction in the series', 'The customer enters the card, <code>INITIAL</code> with <code>recurringFrequency</code>.'],
      recS: ['Recurring – next payment in the series', '<code>RECURRING</code> with the UUID of the first transaction.'],
      inst: ['Instalment payment', 'Send the number of instalments in <code>extraData.userField1</code> – only for instalment transactions.'],
      pbl: ['Pay by Link (API)', 'DEBIT call with the <code>payByLink</code> field; links can also be created in the portal without development.'],
      flik: ['Flik payment (DEBIT)', 'A Payment Gateway call with or without the customer’s alias in <code>extraData</code>.'],
      rtp: ['Flik Connect – request to pay', 'The initial call for a Flik payment.'],
      status: ['Flik Connect – status check', 'When you do not receive the callback in time.'],
      fref: ['Flik Connect – refund', 'Refunds a payment to the customer.'],
      fpay: ['Flik Connect – payout', 'Pays out to the customer.'],
      cons: ['Flik Connect – consents (Flik Express)', 'Establishing and cancelling a consent and payments based on it.']
    },
    n: {
      xpay: 'Apple Pay and Google Pay require a <b>separate terminal</b> with its own API Key, Shared Secret and Public Integration Key.',
      inst: 'Send <code>userField1</code> <b>only with instalment transactions</b>; do not send it with other transactions.',
      cof: 'The first transaction (CoF, MIT, Recurring) requires strong customer authentication – send <code>challengeIndicator</code> 04 in <code>threeDSecureData</code>.',
      pre: 'Capture within one week; after a partial capture, VOID the remainder.',
      pbl: 'Pay by Link can also be used via the portal only – no development needed.',
      fc: 'Flik Connect uses a separate API (API Hub) with its own credentials and request signing.',
      both: 'Flik P2eM and Flik Connect are two different ways to integrate Flik – usually you need only one.'
    }
  }
};

/* ---------- Apple/Google Pay display, Pay by Link mode and transaction type ---------- */
Object.assign(T.sl.o, { pbl: 'Pay by Link' });
Object.assign(T.sl.od, { pbl: 'Kupcu pošljete povezavo za plačilo (prek portala ali API klica).' });
Object.assign(T.en.o, { pbl: 'Pay by Link' });
Object.assign(T.en.od, { pbl: 'You send the customer a payment link (via the portal or an API call).' });
Object.assign(T.sl, {
  gX: 'Apple Pay in Google Pay – kako ju boste ponudili',
  x: { xb: ['Gumba na kartičnem terminalu', 'Gumba Apple Pay in Google Pay sta na Bankartovi plačilni strani (HPP) skupaj s kartičnim plačilom.'],
       xs: ['Ločen terminal za vsako plačilno metodo', 'Apple Pay in Google Pay imata vsak svoj terminal in ju na blagajni prikažete kot ločena načina plačila.'] },
  gP: 'Pay by Link – način uporabe',
  p: { only: ['Samo Pay by Link', 'Povezave za plačilo ustvarjate samo v portalu – brez API klicev in razvoja.'],
       plus: ['Pay by Link poleg kartičnega terminala', 'Imate kartični terminal za spletno trgovino in dodatno terminal za Pay by Link.'] },
  gT: 'Terminal Pay by Link – tip transakcij (ločen šifrant, kot je dogovorjeno z banko)',
  pt: { 1: ['Debit', 'Takojšnja bremenitev.'], 2: ['Debit in vračilo (REFUND)', 'Debit; kasneje vračilo ali delno vračilo.'],
        9: ['Predavtorizacija in kasnejši zajem (PREAUTHORIZE + CAPTURE / VOID)', 'Rezervacija zneska; kasneje zajem ali delni zajem oziroma storno.'], 4: ['Predavtorizacija in zajem/storno (CAPTURE/VOID) + vračilo (REFUND)', 'Rezervacija; kasneje zajem, delni zajem ali storno, po zajemu tudi vračilo ali delno vračilo.'] },
  cx: {
    pbl: ['Pay by Link – debit (API)', 'DEBIT klic s poljem <code>payByLink</code>; povezavo lahko ustvarite tudi v portalu brez razvoja.'],
    pblPre: ['Pay by Link – predavtorizacija (API)', 'Enak klic kot pri debitu (polje <code>payByLink</code>), le na poti <code>preauthorize</code>; povezavo lahko ustvarite tudi v portalu.'],
    capP: ['Zajem (CAPTURE)', 'Bremenitev rezerviranega zneska – celotnega ali delnega.']
  },
  nx: {
    xb: 'Apple Pay in Google Pay se prikažeta kot gumba na Bankartovi plačilni strani (HPP) kartičnega terminala. Registracijo in certifikate uredita banka in Bankart; vi na blagajni prikažete možnost »Kartično plačilo / Google Pay / Apple Pay« in prilagodite statusne strani.',
    xs: 'Za vsako plačilno metodo (Apple Pay, Google Pay) potrebujete <b>ločen terminal</b> z lastnimi podatki za povezavo (API Key, Shared Secret …). Na blagajni ju prikažete kot ločena načina plačila; za prilagojeno plačilno stran pišite na <a href="mailto:customer.support@bankart.si">customer.support@bankart.si</a>.',
    s2s: 'Google Pay in Apple Pay <b>še nista na voljo v povezavi server-to-server prek integratorjev</b>. Razvoj te možnosti poteka – ko bo na voljo, vas bomo obvestili.',
    xpbl: 'Apple Pay in Google Pay sta na voljo tudi na plačilni strani Pay by Link.',
    xonly: 'Pri načinu »Samo Pay by Link« se Apple Pay in Google Pay prikažeta kot gumba na plačilni strani Pay by Link; ločena terminala za Apple Pay in Google Pay tu nista mogoča.',
    nocalls: 'Pay by Link uporabljate samo prek portala, zato zanj API klici niso potrebni.',
    only: 'Pri načinu »Samo Pay by Link« so na voljo samo tipi transakcij Pay by Link (spodaj); shranjevanje kartice, MIT in ponavljajoča plačila niso na voljo.',
    pt: 'Tip transakcij Pay by Link je omejen na dogovorjenega z banko; ostali tipi (shranjevanje kartice, ponavljajoča plačila, MIT …) pri Pay by Link niso na voljo.',
    portal: 'Pay by Link lahko uporabljate tudi samo prek portala – brez razvoja.'
  }
});
Object.assign(T.en, {
  gX: 'Apple Pay and Google Pay – how you will offer them',
  x: { xb: ['Buttons on the card terminal', 'The Apple Pay and Google Pay buttons are on Bankart’s payment page (HPP) together with card payment.'],
       xs: ['A separate terminal for each payment method', 'Apple Pay and Google Pay each have their own terminal and are shown at checkout as separate payment options.'] },
  gP: 'Pay by Link – way of use',
  p: { only: ['Pay by Link only', 'You create payment links in the portal only – no API calls or development.'],
       plus: ['Pay by Link alongside the card terminal', 'You have a card terminal for the web store and an additional Pay by Link terminal.'] },
  gT: 'Pay by Link terminal – transaction type (separate set, as agreed with the bank)',
  pt: { 1: ['Debit', 'Immediate charge.'], 2: ['Debit and refund (REFUND)', 'Debit; later a refund or partial refund.'],
        9: ['Pre-authorization and later capture (PREAUTHORIZE + CAPTURE / VOID)', 'Amount reserved; later a capture or partial capture, or a void.'], 4: ['Pre-authorization and capture/void (CAPTURE/VOID) + refund (REFUND)', 'Reservation; later a capture, partial capture or void, and after capture a refund or partial refund.'] },
  cx: {
    pbl: ['Pay by Link – debit (API)', 'DEBIT call with the <code>payByLink</code> field; links can also be created in the portal without development.'],
    pblPre: ['Pay by Link – pre-authorization (API)', 'The same call as for debit (<code>payByLink</code> field), on the <code>preauthorize</code> path; links can also be created in the portal.'],
    capP: ['Capture (CAPTURE)', 'Charges the reserved amount – in full or in part.']
  },
  nx: {
    xb: 'Apple Pay and Google Pay are shown as buttons on Bankart’s payment page (HPP) of the card terminal. Registration and certificates are handled by the bank and Bankart; at checkout you show the option »Card payment / Google Pay / Apple Pay« and adapt your status pages.',
    xs: 'Each payment method (Apple Pay, Google Pay) needs a <b>separate terminal</b> with its own connection data (API Key, Shared Secret …). Show them at checkout as separate payment options; for the customised payment page write to <a href="mailto:customer.support@bankart.si">customer.support@bankart.si</a>.',
    s2s: 'Google Pay and Apple Pay are <b>not yet available in a server-to-server connection via integrators</b>. This option is being developed – we will let you know when it becomes available.',
    xpbl: 'Apple Pay and Google Pay are also available on the Pay by Link payment page.',
    xonly: 'With »Pay by Link only«, Apple Pay and Google Pay are shown as buttons on the Pay by Link payment page; separate Apple Pay and Google Pay terminals are not possible here.',
    nocalls: 'You use Pay by Link via the portal only, so no API calls are needed for it.',
    only: 'With »Pay by Link only«, only the Pay by Link transaction types (below) are available; card storage, MIT and recurring payments are not.',
    pt: 'The Pay by Link transaction type is limited to the one agreed with the bank; other types (card storage, recurring payments, MIT …) are not available with Pay by Link.',
    portal: 'Pay by Link can also be used via the portal only – no development needed.'
  }
});

/* ---------- more Flik calls ---------- */
Object.assign(T.sl.cx, {
  flikCb: ['Flik – rezultat plačila (callback)', 'Bankart vam rezultat plačila pošlje na <code>callbackUrl</code>; prejem potrdite z odgovorom »OK«.'],
  flikRefS: ['Flik – strukturirana referenca plačila (neobvezno)', 'Debit klic s strukturirano referenco (npr. SI00) v <code>extraData</code>.'],
  flikRefU: ['Flik – nestrukturirana referenca plačila (neobvezno)', 'Debit klic s prostim besedilom reference v <code>extraData</code>.'],
  fcCb: ['Flik Connect – rezultat plačila (callback)', 'Rezultat zahtevka za plačilo prejmete na svoj callback naslov.'],
  consI: ['Flik Express – vzpostavitev soglasja', 'Kupec potrdi soglasje za nadaljnja plačila brez potrjevanja.'],
  consPay: ['Flik Express – plačilo na podlagi soglasja', 'Zahtevek za plačilo z ID-jem soglasja; kupcu plačila ni treba potrditi.'],
  consCan: ['Flik Express – ukinitev soglasja', 'Prekliče obstoječe soglasje.']
});
Object.assign(T.en.cx, {
  flikCb: ['Flik – payment result (callback)', 'Bankart sends the payment result to your <code>callbackUrl</code>; acknowledge it with »OK«.'],
  flikRefS: ['Flik – structured payment reference (optional)', 'Debit call with a structured reference (e.g. SI00) in <code>extraData</code>.'],
  flikRefU: ['Flik – unstructured payment reference (optional)', 'Debit call with free-text reference in <code>extraData</code>.'],
  fcCb: ['Flik Connect – payment result (callback)', 'You receive the result of the request to pay at your callback address.'],
  consI: ['Flik Express – establishing a consent', 'The customer confirms a consent for later payments without confirmation.'],
  consPay: ['Flik Express – payment based on a consent', 'A request to pay with the consent ID; the customer does not need to confirm it.'],
  consCan: ['Flik Express – cancelling a consent', 'Cancels an existing consent.']
});

/* ---------- add the page to every document (right after »Hiter začetek«) ---------- */
Object.keys(DOCS).forEach(k => {
  const m = /^(card|flikc|flik)-(sl|en)$/.exec(k); if (!m) return;
  const d = DOCS[k], L = m[2], chs = d?.meta?.chapters; if (!chs || chs.some(c => c.pages.some(p => p.id === PID))) return;
  const qi = chs.findIndex(c => c.pages.some(p => p.id === 'quickstart'));
  chs.splice(qi + 1, 0, { num: '', title: T[L].title, pages: [{ id: PID, num: '', title: T[L].title, aud: 'all' }] });
  d.pages = d.pages || {};
  d.pages[PID] = `<div class="vd" id="vd-root"><p>${esc(T[L].lead)}</p></div>`;
});

/* ---------- selection state (localStorage + shareable ?v=bank~offers~features) ---------- */
const CARD = ['mv', 'dd', 'dina'];
const FEAT = ['debit', 'pre', 'refund', 'cof', 'mit', 'rec'];
const FCF = ['fcref', 'fcexp'];
const DEF = () => ({ b: '', o: [], f: ['debit'], x: 'xb', p: 'plus', t: '1' });
let sel = DEF();
function load(){
  const q = new URLSearchParams(location.search).get('v');
  const raw = q || (() => { try { return localStorage.getItem(LS); } catch(e) { return null; } })();
  if (!raw) return;
  const [b, o, f, m] = raw.split('~');
  const [x, p, t] = (m || '').split('.');
  sel = Object.assign(DEF(), { b: b || '', o: (o || '').split('.').filter(Boolean), f: (f || '').split('.').filter(Boolean) });
  if (['xb', 'xs'].includes(x)) sel.x = x; if (['only', 'plus'].includes(p)) sel.p = p; if (['1', '2', '9', '4'].includes(t)) sel.t = t;
  const j = sel.f.indexOf('pbl'); if (j >= 0) { sel.f.splice(j, 1); if (!sel.o.includes('pbl')) sel.o.push('pbl'); } // older links
}
function save(){ try { localStorage.setItem(LS, code()); } catch(e) {} }
const code = () => [sel.b, sel.o.join('.'), sel.f.join('.'), [sel.x, sel.p, sel.t].join('.')].join('~');
load();

/* ---------- helpers ---------- */
const bank = () => VB.find(b => b.k === sel.b);
const isNlb = b => /\bNLB\b/.test(b.n);
const NO_PBL = ['spk'];   // banks that do not offer Pay by Link (Sparkasse Pay)
function offers(b){ // what the bank offers (table on the home page) + instalments at NLB banks
  if (!b) return [];
  const o = [...b.o], cards = o.some(x => CARD.includes(x));
  if (isNlb(b) && cards && !pblOnly()) o.splice(o.indexOf('xpay') >= 0 ? o.indexOf('xpay') + 1 : o.length, 0, 'inst');
  if (cards && !NO_PBL.includes(b.k)) o.splice(o.findIndex(x => !CARD.includes(x) && !['xpay', 'inst'].includes(x)) >= 0 ? o.findIndex(x => !CARD.includes(x) && !['xpay', 'inst'].includes(x)) : o.length, 0, 'pbl');
  return o;
}
function clean(){ // keep only what is still possible
  const av = offers(bank()); sel.o = sel.o.filter(x => av.includes(x));
}  // feature choices are kept; they only show (and count) when cards / Flik Connect are selected
const has = x => sel.o.includes(x) || (sel.f.includes(x) && (FEAT.includes(x) ? cardTerm() : sel.o.includes('fc')));
const hasCard = () => sel.o.some(x => CARD.includes(x) || x === 'xpay' || x === 'inst' || x === 'pbl');   // card documentation applies
const pblOnly = () => sel.o.includes('pbl') && sel.p === 'only';
const cardTerm = () => sel.o.some(x => CARD.includes(x) || x === 'xpay' || x === 'inst') && !pblOnly();  // with »Pay by Link only« there is no card terminal: cards and Apple/Google Pay use the PBL transaction set  // card terminal (cards, Apple/Google Pay, instalments) – its own transaction set
function meta(doc, L, id){
  const d = DOCS[doc + '-' + L]; let r = null;
  (d?.meta?.chapters || []).forEach(ch => ch.pages.forEach(p => { if (p.id === id) r = p; }));
  return r;
}
function link(doc, L, id){
  const p = meta(doc, L, id); if (!p) return '';
  const pre = doc === 'card' ? '' : (doc === 'flik' ? 'Flik P2eM ' : 'Flik Connect ');
  return `<a href="#${doc}-${L}-${esc(id)}">${esc(pre)}${p.num ? esc(p.num) + ' ' : ''}${esc(p.title)}</a>`;
}
const links = (L, arr) => arr.map(([d, id]) => link(d, L, id)).filter(Boolean).join(', ');
const parsed = {};
function sample(doc, L, page, titles){ // copy a code example from the instructions (by its title)
  const key = doc + '-' + L + '-' + page;
  if (!parsed[key]) { const box = document.createElement('div'); box.innerHTML = DOCS[doc + '-' + L]?.pages?.[page] || ''; parsed[key] = box; }
  const want = titles[L === 'sl' ? 0 : 1];
  const el = [...parsed[key].querySelectorAll('.code-sample')].find(x => x.dataset.title === want);
  return el ? el.outerHTML : '';
}

/* ---------- logos ---------- */
// same logo files and proportions as the brand row on the home page (dark-mode variants come from app.css)
const LOGO = { mv: [['mastercard', 'Mastercard', 27], ['visa', 'Visa', 16]], dd: [['diners', 'Diners Club International', 21], ['discover', 'Discover', 15]], dina: [['dinacard', 'DinaCard', 29]], xpay: [['applepay', 'Apple Pay', 24], ['googlepay', 'Google Pay', 24]] };
function logos(k){
  if (k === 'p2em' || k === 'fc') return '<span class="vd-logos brandrow"><img class="flik-logo" src="assets/flik-logo.png" alt="Flik" width="28" height="28"></span>';
  const l = LOGO[k]; if (!l) return '';
  return `<span class="vd-logos brandrow">${l.map(([f, alt, ht]) => `<img class="brand ${f}" src="assets/brands/${f}.png" alt="${esc(alt)}" height="${ht}" style="height:${ht}px">`).join('')}</span>`;
}
const bankLogo = b => b.u ? `<img class="bk-logo" src="${esc(b.u)}" alt="" width="96" height="34" loading="lazy" referrerpolicy="no-referrer" data-ini="${esc(b.i)}">` : `<span class="bk-logo bk-ini" aria-hidden="true">${esc(b.i)}</span>`;

/* ---------- rendering ---------- */
function build(root){
  const BK = window.BK; if (!BK) return;
  const L = BK.state.lang, t = T[L];
  clean(); save();
  const b = bank();
  const chk = (key, label, desc, on) => `<label class="vd-opt${on ? ' on' : ''}"><input type="checkbox" data-k="${key}"${on ? ' checked' : ''}><span><b>${esc(label)}</b>${logos(key)}${desc ? `<small>${esc(desc)}</small>` : ''}</span></label>`;
  let h = `<p class="vd-lead">${esc(t.lead)}</p>`;

  // 1 – bank
  h += `<h2 id="vd-banka">${esc(t.s1)}</h2><div class="vd-banks">` + ['si', 'ex'].map(r =>
    `<fieldset><legend>${esc(t[r])}</legend><div class="vd-bl">${VB.filter(x => x.r === r).map(x =>
      `<label class="vd-bank${x.k === sel.b ? ' on' : ''}"><input type="radio" name="vd-b" value="${esc(x.k)}"${x.k === sel.b ? ' checked' : ''}>${bankLogo(x)}<span>${esc(x.n)}</span></label>`).join('')}</div></fieldset>`).join('') + `</div>`;

  if (b) {
    // 2 – contract
    const av = offers(b);
    h += `<h2 id="vd-pogodba">${esc(t.s2)}</h2>`;
    h += `<div class="callout warn"><p>${t.warn}${b.m ? `: <a href="mailto:${esc(b.m)}">${esc(b.m)}</a>` : ''}.</p>${b.note ? `<p>${esc(b.note)}</p>` : ''}</div>`;
    h += `<fieldset class="vd-grp"><legend>${esc(t.gPay)}</legend>${av.map(x => chk(x, t.o[x], t.od[x], sel.o.includes(x))).join('')}</fieldset>`;
    const rad = (name, val, cur, [label, desc]) => `<label class="vd-opt${val === cur ? ' on' : ''}"><input type="radio" name="${name}" value="${val}"${val === cur ? ' checked' : ''}><span><b>${esc(label)}</b><small>${esc(desc)}</small></span></label>`;
    if (sel.o.includes('xpay') && cardTerm() && !pblOnly()) h += `<fieldset class="vd-grp vd-sub"><legend>${esc(t.gX)}</legend>${['xb', 'xs'].map(v => rad('vd-x', v, sel.x, t.x[v])).join('')}</fieldset>`;
    if (cardTerm()) h += `<fieldset class="vd-grp"><legend>${esc(t.gTrx)}</legend>${FEAT.map(x => chk(x, t.f[x], t.fd[x], sel.f.includes(x))).join('')}</fieldset>`;
    if (sel.o.includes('pbl')) {
      h += `<fieldset class="vd-grp vd-sub"><legend>${esc(t.gP)}</legend>${['plus', 'only'].map(v => rad('vd-p', v, sel.p, t.p[v])).join('')}</fieldset>`;
      h += `<fieldset class="vd-grp vd-sub"><legend>${esc(t.gT)}</legend>${['1', '2', '9', '4'].map(v => rad('vd-t', v, sel.t, t.pt[v])).join('')}</fieldset>`;
    }
    if (sel.o.includes('fc')) h += `<fieldset class="vd-grp"><legend>${esc(t.gFc)}</legend>${FCF.map(x => chk(x, t.f[x], t.fd[x], sel.f.includes(x))).join('')}</fieldset>`;

    // 3 – result
    h += `<h2 id="vd-rezultat">${esc(t.s3)}</h2>`;
    if (!sel.o.length) h += `<p class="vd-none">${esc(t.none)}</p>`;
    else h += result(L, t, b);
  }
  root.innerHTML = h;
  root.dataset.built = L;
  BK.enhance?.(document.getElementById('content'));
  // guide: code stays folded in the page, so no copies in the right column
  document.querySelectorAll('#rail .cs, #rail .h2').forEach(x => x.remove());
  root.querySelectorAll('.vd-code .cs-ref').forEach(x => x.remove());
}

function result(L, t, b){
  const card = hasCard(), term = cardTerm(), pbl = sel.o.includes('pbl'), p2em = sel.o.includes('p2em'), fc = sel.o.includes('fc');
  let h = `<div class="vd-sum"><span class="vd-lbl">${esc(t.chosen)}:</span> <span class="vd-chip">${esc(b.n)}</span>${sel.o.map(x => `<span class="vd-chip">${esc(t.o[x])}</span>`).join('')}${sel.o.includes('xpay') && term && !pblOnly() ? `<span class="vd-chip soft">${esc(t.x[sel.x][0])}</span>` : ''}${pbl ? `<span class="vd-chip soft">${esc(t.p[sel.p][0])}</span><span class="vd-chip soft">PBL: ${esc(t.pt[sel.t][0])}</span>` : ''}${sel.f.filter(has).map(x => `<span class="vd-chip soft">${esc(t.f[x])}</span>`).join('')}</div>`;
  h += `<div class="vd-act"><button type="button" class="vd-btn" data-act="share">${esc(t.share)}</button><button type="button" class="vd-btn" data-act="print">${esc(t.print)}</button><button type="button" class="vd-btn ghost" data-act="reset">${esc(t.reset)}</button><span class="vd-msg" aria-live="polite"></span></div>`;

  // steps
  const gw = card || p2em;
  const st = [];
  st.push(`${t.st.contract(b)}${b.m ? ` ${esc(t.bankC)}: <a href="mailto:${esc(b.m)}">${esc(b.m)}</a>.` : ''}`);
  if (gw) st.push(`${t.st.access} <span class="vd-ln">${esc(t.more)} ${links(L, [...(card ? [['card', '5-1'], ['card', '4-2']] : []), ...(p2em ? [['flik', 'ui-access'], ['flik', 'test-credentials']] : [])])}.</span>`);
  if (fc) st.push(`${t.st.accessFc} <span class="vd-ln">${esc(t.more)} ${links(L, [['flikc', '3-1'], ['flikc', '3-2'], ['flikc', '3-3'], ['flikc', '3-4']])}.</span>`);
  st.push(`${t.st.integ} <span class="vd-ln">${esc(t.more)} ${links(L, [...(card ? [['card', '3-2'], ['card', '3-3'], ['card', '3-4']] : []), ...(p2em ? [['flik', 'api-calls']] : []), ...(fc ? [['flikc', '4-1'], ['flikc', '4-2']] : [])])}.</span>`);
  st.push(`${t.st.cb} <span class="vd-ln">${esc(t.more)} ${links(L, [...(card ? [['card', 'statuses'], ['card', '4-7']] : []), ...(p2em ? [['flik', 'statuses'], ['flik', 'errors']] : []), ...(fc ? [['flikc', '6-4'], ['flikc', 'errors']] : [])])}.</span>`);
  st.push(`${t.st.test}`);
  st.push(`${t.st.prod} <span class="vd-ln">${esc(t.more)} ${links(L, [...(gw && card ? [['card', '4-6']] : []), ...(p2em ? [['flik', 'production']] : []), ...(fc ? [['flikc', 'production']] : [])])}.</span>`);
  st.push(`${t.st.mon} <span class="vd-ln">${esc(t.more)} ${links(L, [...(card ? [['card', '5-2']] : []), ...(p2em ? [['flik', 'ui-overview']] : []), ...(fc ? [['flikc', 'monitoring']] : [])])}.</span>`);
  h += `<h3 id="vd-koraki">${esc(t.hSteps)}</h3><ol class="vd-steps">${st.map(x => `<li>${x}</li>`).join('')}</ol>`;

  // calls
  const C = [];
  const add = (k, ep, doc, page, titles) => { if (!C.some(c => c.k === k)) C.push({ k, ep, doc, page, titles }); };
  if (term) {
    if (has('debit') || !sel.f.some(x => FEAT.includes(x))) add('debit', 'POST ' + GW + 'debit', 'card', '3-2', ['Primer klica: debit', 'Example call: debit']);
    if (has('pre')) { add('pre', 'POST ' + GW + 'preauthorize', 'card', '3-5', ['PREAUTHORIZE – predavtorizacija', 'PREAUTHORIZE – pre-authorization']); add('cap', 'POST ' + GW + 'capture', 'card', '3-5', ['CAPTURE – zajem', 'CAPTURE – capture']); add('void', 'POST ' + GW + 'void', 'card', '3-5', ['VOID – preklic', 'VOID – void']); }
    if (has('refund')) add('refund', 'POST ' + GW + 'refund', 'card', '3-5', ['REFUND – vračilo', 'REFUND – refund']);
    if (has('cof')) { add('cofReg', 'POST ' + GW + 'register', 'card', '3-5', ['CoF – INITIAL z zneskom 0 (REGISTER)', 'CoF – INITIAL – REGISTER']); add('cofI', 'POST ' + GW + 'debit', 'card', '3-5', ['CoF – INITIAL (prva) transakcija', 'CoF – INITIAL']); add('cofS', 'POST ' + GW + 'debit', 'card', '3-5', ['CoF – SUBSEQUENT (naslednja) transakcija', 'CoF – SUBSEQUENT']); }
    if (has('mit')) { add('mitI', 'POST ' + GW + 'debit', 'card', '3-5', ['MIT – INITIAL (prva) transakcija', 'MIT – INITIAL']); add('mitS', 'POST ' + GW + 'debit', 'card', '3-5', ['MIT – SUBSEQUENT (naslednja) transakcija', 'MIT – SUBSEQUENT']); }
    if (has('rec')) { add('recI', 'POST ' + GW + 'debit', 'card', '3-5', ['Recurring – INITIAL (prva) transakcija', 'Recurring – INITIAL']); add('recS', 'POST ' + GW + 'debit', 'card', '3-5', ['Recurring – SUBSEQUENT (naslednja) transakcija', 'Recurring – SUBSEQUENT']); }
    if (has('inst')) add('inst', 'POST ' + GW + 'debit', 'card', '3-7', ['Plačilo na obroke – število obrokov v userField1', 'Instalments – number of instalments in userField1']);
  }
  if (pbl && !pblOnly()) {
    const PT = ['Primer klica: Pay by Link', 'Example call: Pay by Link'];
    if (sel.t === '1' || sel.t === '2') add('pbl', 'POST ' + GW + 'debit', 'card', '7-1', PT);
    else { add('pblPre', 'POST ' + GW + 'preauthorize', 'card', '7-1', ['Pay by Link – API klic (preauthorize s payByLink)', 'PBL API call – request (preauthorize)']); add(C.some(c => c.k === 'cap') ? 'cap' : 'capP', 'POST ' + GW + 'capture', 'card', '3-5', ['CAPTURE – zajem', 'CAPTURE – capture']); }
    if (sel.t === '9' || sel.t === '4') add('void', 'POST ' + GW + 'void', 'card', '3-5', ['VOID – preklic', 'VOID – void']);
    if (sel.t === '2' || sel.t === '4') add('refund', 'POST ' + GW + 'refund', 'card', '3-5', ['REFUND – vračilo', 'REFUND – refund']);
  }
  if (p2em) {
    add('flik', 'POST ' + GW + 'debit', 'flik', 'api-calls', ['Primer klica: debit (Flik)', 'Example call: debit (Flik)']);
    add('flikCb', 'POST {callbackUrl}  (Bankart → ' + (L === 'sl' ? 'trgovec' : 'merchant') + ')', 'flik', 'api-calls', ['Rezultat plačila (callback)', 'Payment result – callback']);
    add('flikRefS', 'POST ' + GW + 'debit', 'flik', 'api-calls', ['Strukturirana referenca – inicialni API klic', 'Structured payment reference – initial API call']);
    add('flikRefU', 'POST ' + GW + 'debit', 'flik', 'api-calls', ['Nestrukturirana referenca – inicialni API klic', 'Unstructured payment reference – initial API call']);
  }
  if (fc) {
    add('rtp', 'POST ' + FC + 'requests-for-payments/rtp', 'flikc', '6-1', ['Primer klica: requests-for-payments/rtp', 'Example call: requests-for-payments/rtp']);
    add('status', 'GET ' + FC + 'requests-for-payments/rtp/by-transaction-id/{transactionId}', 'flikc', '6-5', ['Primer klica: rtp/by-transaction-id', 'Example call: rtp/by-transaction-id']);
    add('fcCb', 'POST {callbackUrl}  (Bankart → ' + (L === 'sl' ? 'trgovec' : 'merchant') + ')', 'flikc', '6-4', ['Rezultat plačila (callback)', 'Payment result (callback)']);
    if (has('fcref')) { add('fref', 'POST ' + FC + 'requests-for-payments/payout', 'flikc', '7-1', ['Primer klica: Refund', 'Example call: Refund']); add('fpay', 'POST ' + FC + 'requests-for-payments/payout', 'flikc', '7-2', ['Primer klica: Payout', 'Example call: Payout']); }
    if (has('fcexp')) {
      add('consI', 'POST ' + FC + 'consents', 'flikc', '9-3', ['Vzpostavitev soglasja – inicialni API klic', 'Establishing the consent – initial API call']);
      add('consPay', 'POST ' + FC + 'requests-for-payments/rtp', 'flikc', '9-3', ['Flik Express plačilo – inicialni API klic', 'Flik Express payment – initial API call']);
      add('consCan', 'POST ' + FC + 'consents', 'flikc', '9-3', ['Ukinitev soglasja – inicialni API klic', 'Cancelling the consent – initial API call']);
    }
  }
  h += `<h3 id="vd-klici">${esc(t.hCalls)}</h3>${C.length ? `<p>${esc(t.callsLead)}</p>` : ''}`;
  if (pblOnly()) h += `<p class="vd-none">${esc(t.nx.nocalls)} <span class="vd-ln">${esc(t.more)} ${link('card', L, '6-4')}.</span></p>`;
  h += C.map(c => {
    const [name, why] = t.cx[c.k] || t.c[c.k];
    const s = c.titles ? sample(c.doc, L, c.page, c.titles) : '';
    return `<div class="vd-call"><div class="vd-call-h"><b>${esc(name)}</b><code>${esc(c.ep)}</code></div><p>${why} <span class="vd-ln">${s ? esc(t.more) : esc(t.noSample)} ${link(c.doc, L, c.page)}.</span></p>${s ? `<details class="vd-code"><summary>${esc(t.showCode)}</summary>${s}</details>` : ''}</div>`;
  }).join('');

  // tests
  const te = [];
  if (card) te.push(links(L, [['card', '4-1'], ['card', '4-3'], ['card', '4-4'], ...(has('xpay') ? [['card', '4-5']] : []), ['card', 'test-scenarios']]));
  if (p2em) te.push(links(L, [['flik', 'test-basic-info'], ['flik', 'test-simulator'], ['flik', 'test-scenarios']]));
  if (fc) te.push(links(L, [['flikc', '8-1'], ['flikc', '8-2'], ['flikc', 'test-scenarios']]));
  h += `<h3 id="vd-test">${esc(t.hTest)}</h3><ul class="vd-list">${te.map(x => `<li>${x}</li>`).join('')}</ul>`;

  // going live
  const pr = [];
  if (card) pr.push(links(L, [['card', '4-6']]));
  if (p2em) pr.push(links(L, [['flik', 'production']]));
  if (fc) pr.push(links(L, [['flikc', 'production']]));
  if (pr.some(Boolean)) h += `<h3 id="vd-prod">${esc(t.hProd)}</h3><ul class="vd-list">${pr.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>`;

  // notes
  const no = [];
  if (has('xpay')) {
    if (pblOnly()) no.push(t.nx.xonly);
    else if (term) no.push(`${t.nx[sel.x]} <span class="vd-ln">${esc(t.more)} ${link('card', L, '3-6')}.</span>`);
    if (pbl && !pblOnly()) no.push(t.nx.xpbl);
    no.push(t.nx.s2s);
  }
  if (has('inst') && !pblOnly()) no.push(`${t.n.inst} <span class="vd-ln">${esc(t.more)} ${link('card', L, '3-7')}.</span>`);
  if (has('cof') || has('mit') || has('rec')) no.push(`${t.n.cof} <span class="vd-ln">${esc(t.more)} ${link('card', L, '3-5')}.</span>`);
  if (has('pre')) no.push(t.n.pre);
  if (pbl) {
    no.push(`${t.nx.pt} <span class="vd-ln">${esc(t.more)} ${link('card', L, '6-1')}.</span>`);
    if (!pblOnly()) no.push(`${t.nx.portal} <span class="vd-ln">${esc(t.more)} ${links(L, [['card', '6-4'], ['card', '7-1']])}.</span>`);
  }
  if (fc) no.push(t.n.fc);
  if (p2em && fc) no.push(t.n.both);
  if (no.length) h += `<h3 id="vd-opombe">${esc(t.hNotes)}</h3><ul class="vd-list">${no.map(x => `<li>${x}</li>`).join('')}</ul>`;
  return h;
}

/* ---------- events ---------- */
document.addEventListener('change', e => {
  const root = e.target.closest?.('#vd-root'); if (!root) return;
  const i = e.target;
  if (i.name === 'vd-b') { sel = Object.assign(DEF(), { b: i.value }); }
  else if (i.name === 'vd-x') sel.x = i.value;
  else if (i.name === 'vd-p') sel.p = i.value;
  else if (i.name === 'vd-t') sel.t = i.value;
  else if (i.dataset.k) {
    const k = i.dataset.k, arr = FEAT.includes(k) || FCF.includes(k) ? sel.f : sel.o;
    const j = arr.indexOf(k); if (i.checked && j < 0) arr.push(k); if (!i.checked && j >= 0) arr.splice(j, 1);
  } else return;
  const focus = i.name ? `input[name="${i.name}"][value="${i.value}"]` : `input[data-k="${i.dataset.k}"]`;
  build(root);
  root.querySelector(focus)?.focus({ preventScroll: true });
});
document.addEventListener('click', e => {
  const btn = e.target.closest?.('#vd-root [data-act]'); if (!btn) return;
  const root = btn.closest('#vd-root'), t = T[window.BK.state.lang], msg = root.querySelector('.vd-msg');
  if (btn.dataset.act === 'print') window.print();
  if (btn.dataset.act === 'reset') { sel = DEF(); build(root); root.scrollIntoView(); }
  if (btn.dataset.act === 'share') {
    const url = location.origin + location.pathname + '?v=' + encodeURIComponent(code()) + location.hash;
    const ok = () => { if (msg) msg.textContent = t.shared; };
    navigator.clipboard?.writeText(url).then(ok, () => prompt('', url)) || prompt('', url);
  }
});

/* ---------- build the page whenever the app shows it ---------- */
function check(){
  const root = document.getElementById('vd-root');
  if (root && root.dataset.built !== window.BK?.state?.lang) build(root);
}
const start = () => { const c = document.getElementById('content'); if (c) new MutationObserver(check).observe(c, { childList: true }); check(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
