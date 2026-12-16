# Bankart Payment Gateway – navodila za trgovce

Spletna navodila za trgovce za kartična plačila in Flik (Flik P2eM na Payment Gatewayu in Flik Connect), v slovenščini
in angleščini, s pogostimi vprašanji. Stran: **https://bankart-pgw.github.io/bankart-ecomm-navodilaTrgovci/**

- **[Za sodelavce: kako urejam navodila](#za-sodelavce-kako-urejam-navodila)** – namestitev, urejanje, objava, težave
- **[Tehnični opis](#tehnični-opis)** – zgradba repozitorija, skripte, gradnja, SEO

---

# Za sodelavce: kako urejam navodila

Stran se ureja v mapi `content-src/` in objavi z dvoklikom na **`Objavi.bat`**. GitHub stran nato sam zgradi in
objavi v nekaj minutah. Programiranja ni treba znati, Pythona na računalniku ni treba imeti.

## 1. Enkratna namestitev

1. **GitHub račun z dovoljenjem za pisanje.** Skrbnik repozitorija vas doda v organizacijo *Bankart-PGW* oziroma v
   repozitorij `bankart-ecomm-navodilaTrgovci` z vlogo **Write**. Dokler tega nimate, lahko berete, objaviti pa ne.
2. **GitHub Desktop** – https://desktop.github.com. Prijavite se s svojim GitHub računom.
   V *File → Options → Git* preverite ime in e-pošto (z njima se podpisujejo vaše spremembe).
3. **Kloniranje repozitorija:** v GitHub Desktop *File → Clone repository* → `Bankart-PGW/bankart-ecomm-navodilaTrgovci`
   → izberite mapo na računalniku (npr. `Dokumenti\GitHub`) → *Clone*.
4. **Git for Windows** (priporočeno) – https://git-scm.com/download/win. Če ga nimate, ga `Objavi.bat` ob prvem
   zagonu ponudi namestiti sam. Ob prvem pošiljanju se odpre okno za prijavo v GitHub – prijavite se enkrat.
5. **Urejevalnik besedila:** priporočamo **Visual Studio Code** (https://code.visualstudio.com) ali Notepad++.
   Ne uporabljajte Worda ali Beležke – datoteke morajo ostati v kodiranju **UTF-8** (šumniki!).

> Mapo repozitorija lahko kasneje premaknete, a vedno **celo mapo** (skupaj s skrito podmapo `.git`).
> GitHub Desktop nato javi, da repozitorija ne najde – kliknite *Locate…* in izberite novo mesto.

## 2. Vsakič pred urejanjem: prenesite novosti

Drugi sodelavci in GitHub (dnevna osvežitev, gradnja) medtem spreminjajo repozitorij. Preden začnete:

- v GitHub Desktop kliknite **Fetch origin** in nato **Pull origin**, **ali**
- dvokliknite `Objavi.bat` – če nimate sprememb, samo prenese novosti in se zapre.

Tako urejate zadnjo različico in se izognete sporom.

## 3. Kje je besedilo, ki ga želim spremeniti

1. Na spletni strani odprite poglavje, ki ga želite urediti, in poglejte naslov v vrstici brskalnika, npr.
   `…/#card-sl-3-5`.
2. To pomeni: navodila `card`, jezik `sl`, stran `3-5` → datoteka **`content-src/card-sl/3-5.html`**.

| Začetek naslova | Navodila | Mapa |
|---|---|---|
| `#card-sl-…` / `#card-en-…` | Kartična plačila | `content-src/card-sl/`, `content-src/card-en/` |
| `#flik-sl-…` / `#flik-en-…` | Flik P2eM na Payment Gatewayu | `content-src/flik-sl/`, `content-src/flik-en/` |
| `#flikc-sl-…` / `#flikc-en-…` | Flik Connect | `content-src/flikc-sl/`, `content-src/flikc-en/` |
| `#faq-sl…` / `#faq-en…` | Pogosta vprašanja | `content-src/faq/faq-sl.json`, `faq-en.json` |

> Ime datoteke **ni nujno enako številki poglavja** (npr. poglavje 4.3 je datoteka `3-5.html`). Vedno se ravnajte
> po naslovu v brskalniku. Naslovi in vrstni red poglavij so v `meta.json` iste mape.

**Vsako spremembo naredite v obeh jezikih** (`-sl` in `-en`), razen če gre za popravek tipkarske napake.

## 4. Kako urejam

### Besedilo v poglavjih (`*.html`)
Datoteke so HTML. Spreminjajte besedilo med oznakami, oznak pa ne brišite. Najpogostejše:

| Oznaka | Pomen |
|---|---|
| `<p>…</p>` | odstavek |
| `<strong>…</strong>` | **krepko** (pomembni deli) |
| `<ul><li>…</li></ul>` | seznam z alinejami |
| `<h2 id="…">…</h2>`, `<h3 id="…">…</h3>` | podnaslov – `id` ne spreminjajte, nanj kažejo povezave |
| `<code>…</code>` | ime polja ali vrednost (npr. `<code>callbackUrl</code>`) |
| `<div class="callout warn"><p><strong>Pozor:</strong> …</p></div>` | opozorilo (pomembno) |
| `<div class="callout note"><p><strong>Nasvet:</strong> …</p></div>` | nasvet ali opomba |
| `<a data-to="4-3">4.3 Testne kartice</a>` | povezava na drugo poglavje istih navodil |
| `<a href="mailto:…">…</a>` | e-poštni naslov |

**Ne urejajte delov med samodejnimi oznakami** – ob objavi se prepišejo:
`<!--illo-->`, `<!--logo-->`, `<!--sample-->`, `<!--impl-->`, `<!--api-->`, `<!--contact-->`, `<!--ck-->`,
`<!--atab-->`, `<!--banks-->` (do pripadajoče zaključne oznake, npr. `<!--/illo-->`). Prav tako se samodejno
ustvarita strani **Hiter začetek** (`quickstart.html`) in **Testni scenariji** (`test-scenarios.html`).
Te dele spremenite v ustrezni skripti v `tools/` (glejte tehnični opis) ali prosite skrbnika.

### Pogosta vprašanja (`content-src/faq/faq-sl.json`, `faq-en.json`)
Vsako vprašanje je en zapis. Za novo vprašanje skopirajte obstoječega in spremenite vrednosti:

```json
{
 "id": "q-test-nov-primer",
 "cat": "testing",
 "q": "Besedilo vprašanja?",
 "a": "<p>Odgovor. Lahko vsebuje <strong>krepko</strong> in povezavo <a data-doc=\"card\" data-to=\"4-3\">6.2 Testne kartice</a>.</p>",
 "links": [{"doc": "card", "page": "4-3"}],
 "source": "support"
},
```

- `id` mora biti **enak v SL in EN** datoteki in se začeti s `q-`. Vprašanje mora obstajati v obeh jezikih.
- `cat` je ena od kategorij na vrhu datoteke (`categories`).
- Narekovaje v odgovoru pišite kot `\"`. Pazite na **vejice med zapisi** – za zadnjim zapisom vejice ni.
- Ob objavi skripta `check_faq.py` na GitHubu preveri vse povezave in prevode. Če kaj ni v redu, gradnja ne uspe
  (glejte poglavje 6).

### Banke, kontakti bank in logotipi
Seznam partnerskih bank (kaj ponujajo, e-pošta, logotip) je na enem mestu: **`tools/banks.py`** (seznam `BANKS`).
Iz njega se ustvarijo tabela na domači strani in tabele kontaktov v vseh navodilih. Logotip banke shranite v
`site/assets/banks/<ključ>.png` (ključi so v `site/assets/banks/README.txt`).

### Slike
Nove slike shranite v `img_raw/<mapa navodil>/` (npr. `img_raw/card-sl/`) in jih vstavite z
`<img src="img/card-sl/ime.png" alt="Opis slike">`.

## 5. Objava

1. Shranite datoteke v urejevalniku.
2. Dvokliknite **`Objavi.bat`** v korenski mapi repozitorija. Skripta:
   - pokaže seznam spremenjenih datotek,
   - vpraša za **kratek opis** (npr. »Popravek kontakta NLB Priština«) in **potrditev (D/N)**,
   - spremembe shrani (commit), prenese novosti drugih (pull) in jih pošlje na GitHub (push),
   - naredi varnostno kopijo v OneDrive oziroma Dokumente (mapa »Bankart navodila - varnostne kopije«),
   - spremlja gradnjo na GitHubu in ob uspehu odpre stran.
3. Spremembe so na strani vidne po **2–5 minutah**. Če jih ne vidite, osvežite stran s **Ctrl + F5**.

Brez Objavi.bat: v GitHub Desktop vpišite opis spremembe (*Summary*), kliknite **Commit to main** in **Push origin**.

## 6. Ko gre kaj narobe

| Težava | Rešitev |
|---|---|
| »Ta mapa ni git repozitorij« | Objavi.bat ni v mapi repozitorija ali je bila mapa kopirana brez `.git`. Klonirajte znova (1. korak). |
| »Trenutna veja je …« | V GitHub Desktop izberite *Current branch → main*. |
| **Spor (conflict)** pri usklajevanju | Nekdo je hkrati spremenil isti del iste datoteke. Vaše spremembe so shranjene. V GitHub Desktop kliknite **Pull origin**, za vsako označeno datoteko izberite pravo različico (ali uredite v VS Code), nato **Continue rebase/merge** in **Push origin**. |
| Pošiljanje (push) ni uspelo | Preverite, ali imate vlogo *Write*. Namestite Git for Windows ali v GitHub Desktop kliknite **Push origin**. |
| Gradnja na GitHubu ni uspela (rdeč ✗) | Odprite zavihek **Actions** v repozitoriju → zadnji zagon → korak »Zgradi stran« – izpis pove, katera datoteka in kaj (najpogosteje manjkajoča vejica ali narekovaj v `faq-*.json` ali neprevedeno vprašanje). Popravite in objavite znova. Dokler ne popravite, ostane objavljena prejšnja različica. |
| Šumniki se prikazujejo narobe | Datoteka ni shranjena v UTF-8. V VS Code: spodaj desno kodiranje → *Save with Encoding → UTF-8*. |
| Kaj sem pokvaril, kako nazaj? | V GitHub Desktop *History* → desni klik na commit → **Revert changes in commit** → **Push origin**. Lahko pa uporabite varnostno kopijo. |

## 7. Dobro je vedeti

- **Paketov zip** (npr. od skrbnika) ne razširjajte vsi – razširi in objavi ga en sodelavec, ostali dobijo
  spremembe s *Pull origin*.
- Datotek v `site/content/`, `site/img/`, `site/card/`, `site/flik/`, `site/flikc/`, `site/faq/`, `site/en/` in
  `site/sitemap.xml` **ne urejajte** – ustvarijo se ob vsaki gradnji.
- Datoteke `site/google59a7f5774ebdc525.html` **ne brišite** – z njo je potrjeno lastništvo v Google Search Console.
- Gesel, ključev in osebnih podatkov ne vpisujte v repozitorij.

---

# Tehnični opis

## Zgradba repozitorija

| Pot | Vsebina |
|---|---|
| `content-src/` | **izvorna vsebina** – tu se urejajo besedila |
| `content-src/<card\|flik\|flikc>-<sl\|en>/` | ena HTML datoteka na stran + `meta.json` (poglavja, naslovi, vrstni red) |
| `content-src/faq/faq-{sl,en}.json` | pogosta vprašanja (kategorije, vprašanja, odgovori, povezave v navodila) |
| `img_raw/` | izvorne slike (posnetki zaslonov, diagrami); v `site/img/` se kopirajo samo uporabljene |
| `tools/` | skripte za gradnjo (Python) |
| `site/` | **zgrajena stran**, ki se objavi (generirano – ne urejajte `site/content/` in `site/img/` ročno) |
| `site/assets/` | izgled in delovanje strani (`app.css`, `app.js`), logotipi, ikone |
| `site/data/applepay-cards.json` | Apple Pay testne kartice, ki jih GitHub vsak dan prebere z Applove strani |
| `.github/workflows/pages.yml` | GitHub Actions: gradnja, objava, dnevna osvežitev kartic |
| `docs/CONTENT-SPEC.md` | opis formata izvorne vsebine |

## Urejanje vsebine

1. Uredite datoteko v `content-src/` (npr. `content-src/card-sl/4-3.html` za poglavje 4.3 Testne kartice).
   Za novo stran dodajte HTML datoteko in jo vpišite v `meta.json` istega dokumenta.
2. Lokalno zgradite in preverite (neobvezno – GitHub zgradi stran tudi sam):
   ```bash
   pip install -r requirements.txt
   python3 tools/build_all.py
   python3 -m http.server -d site 8000
   ```
   in odprite http://localhost:8000.
3. Spremembo shranite (commit) in jo pošljite na vejo `main` (push). GitHub stran zgradi in objavi v nekaj minutah.

Bloki med oznakami `<!--illo-->`, `<!--logo-->`, `<!--sample-->` in `<!--impl-->` v `content-src/` se ustvarijo
samodejno (ilustracije, logotipi, primeri kode, poglavje 3.7.1). Ne urejajte jih ročno, ampak v ustrezni skripti:

| Skripta | Kaj ustvari |
|---|---|
| `tools/illustrations.py` | ilustracije in vrstice z logotipi |
| `tools/samples.py` | dodatni primeri kode (JSON) v desnem stolpcu |
| `tools/instalments.py` | poglavje 3.7.1 – izbira obrokov na blagajni in primeri kode (HTML, JS, PHP, Java, C#, Python, Node.js) |
| `tools/devkit.py` | strani Hiter začetek, Testni scenariji in kartice API klicev |
| `tools/contacts.py` | opombe »Kam se obrniti?« na koncu poglavij |
| `tools/banks.py` | partnerske banke: tabela na domači strani in tabele kontaktov bank (blok `<!--banks-->`) |
| `tools/check_faq.py` | kontrola pogostih vprašanj (prevodi, povezave, kategorije) |
| `tools/build.py` | zgradi `site/content/*.js` in prekopira slike |
| `tools/seo.py` | vstopne strani za iskalnike (`site/<doc>/<jezik>/<stran>/`, `site/faq/…`), `sitemap.xml`, `robots.txt`, oznake v `site/index.html` |
| `tools/build_all.py` | vse zgoraj, v pravem vrstnem redu |
| `tools/update_applepay_cards.py` | prebere Apple Pay testne kartice z Applove strani |

## Objava na GitHub Pages (enkratna nastavitev)

1. Ustvarite repozitorij (najbolje pod organizacijo Bankart) in vanj naložite vsebino tega projekta (glejte spodaj).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. **Settings → Actions → General → Workflow permissions: Read and write permissions.**
4. Zavihek **Actions** → »Gradnja in objava navodil« → **Run workflow** (ali preprosto push na `main`).

Stran je nato na `https://<organizacija>.github.io/<repozitorij>/`. Lasten naslov (npr. `navodila.bankart.si`)
nastavite v Settings → Pages → Custom domain in pri upravitelju domene dodate zapis CNAME.

Prvo nalaganje z ukazne vrstice:
```bash
git init -b main
git add .
git commit -m "Navodila za trgovce – prva verzija"
git remote add origin https://github.com/<organizacija>/<repozitorij>.git
git push -u origin main
```

### Kdo vidi stran
Stran na GitHub Pages je javna – vidi jo vsak s povezavo (tudi če je repozitorij zaseben), razen na
GitHub Enterprise Cloud z možnostjo »private Pages«. Obiskovalci vsebine ne morejo spreminjati.
Zunanjim izvajalcem, ki potrebujejo dostop do repozitorija, v organizaciji dodelite vlogo **Read**.

## Objava z enim klikom (Windows)

Ko končate urejanje, dvokliknite **`Objavi.bat`** v korenski mapi repozitorija. Skripta (`tools/objavi.ps1`):

1. pokaže spremenjene datoteke in vpraša za kratek opis ter potrditev (D/N),
2. spremembe shrani (commit), prevzame novosti z GitHuba (pull) in jih pošlje na GitHub (push) – GitHub nato stran sam zgradi in objavi,
3. naredi varnostno kopijo mape (zip z datumom) v OneDrive oziroma v Dokumente, mapa »Bankart navodila - varnostne kopije« (hrani zadnjih 30),
4. odpre zavihek Actions, kjer vidite potek objave.

Za samodejno pošiljanje (push) mora biti nameščen [Git for Windows](https://git-scm.com/download/win); če ga ni, ga skripta ob zagonu ponudi namestiti (prek programa winget). Ob prvem pošiljanju se enkrat prijavite v GitHub.
Če ga ni, skripta spremembe shrani, za pošiljanje pa v GitHub Desktop kliknete **Push origin**. Ob sporu ali napaki se skripta ustavi in izpiše, kaj narediti – ničesar ne izbriše.

## Kdaj se stran zgradi in objavi

GitHub Actions (`.github/workflows/pages.yml`) se zažene:
- ob vsakem pushu na `main`,
- vsak dan ob 5:17 UTC,
- ročno (Actions → Run workflow).

Vsakič zgradi stran iz `content-src/`, osveži Apple Pay testne kartice, morebitne spremembe v `site/`
shrani nazaj v repozitorij in objavi mapo `site/`.

## Apple Pay testne kartice (poglavje 4.5.1)

Okvir »Prikazano iz Applove spletne strani« prikazuje kartice **Visa in Mastercard** iz razdelka
»Test Cards for Apps and the Web« na https://developer.apple.com/apple-pay/sandbox-testing/
(kartice za Kitajsko in POS niso vključene). Vsaka kartica se preveri (predpona, dolžina, kontrolna
števka, datum, CVC). Če Applove strani ni mogoče prebrati ali se je njena zgradba spremenila, na strani
ostane prejšnji seznam, zagon pa je označen kot neuspešen (GitHub obvesti skrbnike) – takrat je treba
prilagoditi `tools/update_applepay_cards.py`.

GitHub dnevna opravila v javnem repozitoriju po 60 dneh brez sprememb samodejno ustavi, zato opravilo
datum preverbe shrani vsaj enkrat na 25 dni.

## Dobro je vedeti

- **Flik:** klik na zavihek Flik odpre okno z izbiro med Flik P2eM na Payment Gatewayu (`flik`) in Flik Connect
  (`flikc`). Izbira se shrani v brskalniku (če je vključeno »Zapomni si mojo izbiro«); med rešitvama se
  preklaplja tudi v levem stolpcu pod naslovom navodil.

- **Povezave na strani:** vsaka stran ima svoj naslov, npr. `#card-sl-4-3` (kartična, slovensko, 4.3),
  `#flik-en-api-calls` (Flik P2eM na Payment Gatewayu), `#flikc-sl-6-1` (Flik Connect), `#faq-sl`, `#home-en`.
- **Datum** v glavi je vedno tekoči mesec in leto; dnevnik sprememb je v poglavju 8 kartičnih navodil.
- **Pisave** (Inter, JetBrains Mono) se nalagajo z Google Fonts; brez povezave stran uporabi sistemske pisave.
- Pri odpiranju `site/index.html` neposredno z diska (brez strežnika) brskalnik ne naloži seznama
  Apple Pay kartic – okvir takrat pokaže le povezavo na Applovo stran. Vse drugo deluje.

## Iskalniki (SEO)

`tools/seo.py` za vsako poglavje in vsako pogosto vprašanje ustvari statično vstopno stran z besedilom že v HTML-ju,
lastnim naslovom, opisom, oznakami hreflang (SL/EN) in strukturiranimi podatki (JSON-LD), ter `sitemap.xml`.
Obiskovalec, ki pride iz iskalnika, je takoj preusmerjen na običajni naslov z `#` – stran deluje enako kot sicer.

- Naslov strani je v `BASE` na vrhu `tools/seo.py` – ob prehodu na lastno domeno ga spremenite tam.
- Lastništvo v **Google Search Console** je potrjeno z datoteko `site/google59a7f5774ebdc525.html` (ne brišite je),
  sitemap je oddan v Google Search Console in Bing Webmaster Tools.
- `robots.txt` iskalniki upoštevajo le v korenu domene; na `github.io/<repozitorij>/` zato velja oddani sitemap.

## Vodnik »Moja integracija«

Stran pod »Hiter začetek« v vseh treh navodilih: trgovec izbere banko in storitve iz pogodbe, vodnik pa pokaže korake, API klice s primeri kode, teste in opozorila.

- Koda: `site/assets/vodnik.js` (besedila SL/EN, pravila, prikaz) in `site/assets/vodnik.css`.
- Banke in njihova ponudba se vpišejo samodejno iz `tools/banks.py` (blok `/*VBANKS*/`). Obroki so na voljo pri bankah NLB.
- Primeri kode niso podvojeni – vodnik jih ob prikazu vzame iz poglavij po naslovu primera (`data-title`). Če naslov primera v poglavju preimenujete, popravite isti naslov tudi v `vodnik.js`.

**Kako vodnik odstranim:**
1. Izbrišite `site/assets/vodnik.js` in `site/assets/vodnik.css`.
2. V `site/index.html` izbrišite vrstici `<link rel="stylesheet" href="assets/vodnik.css">` in `<script src="assets/vodnik.js"></script>`.
3. Neobvezno: v `tools/banks.py` izbrišite blok »Vodnik« na koncu datoteke in v `site/assets/app.js` besedo `enhance, ` v vrstici `window.BK = …` (brez vodnika ne motita).
4. Zaženite Objavi.bat.
