# Bankart Payment Gateway – navodila za trgovce

Spletna navodila za trgovce za kartična plačila in Flik – Flik P2eM na Payment Gatewayu in Flik Connect (slovensko in angleško) s pogostimi
vprašanji. Stran je statična: brez strežnika in baze, objavi se na GitHub Pages ali na katerem koli
spletnem strežniku.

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
| `tools/check_faq.py` | kontrola pogostih vprašanj (prevodi, povezave, kategorije) |
| `tools/build.py` | zgradi `site/content/*.js` in prekopira slike |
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
