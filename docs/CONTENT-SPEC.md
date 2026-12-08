# Content format for the Bankart merchant onboarding site

The site is a static HTML documentation site (Bankart Payment Gateway onboarding
instructions for merchants). Four source documents, each converted separately:

| key      | source PDF (text in `src/<key>.txt`, PDF in `src/<key>.pdf`) |
|----------|--------------------------------------------------------------|
| card-sl  | Kartični trgovci, slovensko                                  |
| card-en  | Card merchants, English                                      |
| flik-sl  | Flik trgovci, slovensko                                      |
| flik-en  | Flik merchants, English                                      |
| flikc-sl | Flik Connect, slovensko                                      |
| flikc-en | Flik Connect, English                                        |

Extracted images: `img_raw/<key>/pNN-M.png` (NN = PDF page, M = order top→bottom on that page).
`img_raw/index.json` lists every image with page, pixel size and bbox (PDF points, y from top).

## Output: `content-src/<key>/`

### `meta.json`
```json
{
  "title": "Navodila za onboarding kartičnih trgovcev v Bankartov Payment Gateway",
  "short": "Kartična plačila",
  "chapters": [
    { "num": "3", "title": "Tehnična integracija kartične plačilne metode",
      "pages": [ { "id": "3-1", "num": "3.1", "title": "Glavni koraki uvedbe podpore" } ] }
  ]
}
```
Page ids are FIXED (listed below) and identical across languages. Titles are taken from the PDF in
that language (use normal sentence/title case even if the PDF heading is ALL CAPS).

### `<page-id>.html`: one HTML fragment per page
* No `<html>`, `<head>` or `<h1>`; the app adds the H1 from meta.json.
* Text is taken **faithfully** from the PDF: do not summarise, shorten or rewrite. Fix only obvious
  PDF extraction artefacts (broken hyphenation, page headers/footers like "Stran 5 od 59",
  table-of-contents dot leaders). Keep the original language of that document.
* If a chapter has text before its first subsection, put it at the top of the chapter's first page.
* Level-3 subsections (e.g. 3.5.3) → `<h2 id="s-3-5-3">3.5.3 Shranjevanje kartice</h2>`.
  Level-4 (3.5.3.1) → `<h3 id="s-3-5-3-1">…</h3>`. Unnumbered sub-headings (Flik) →
  `<h2 id="s-slug">` / `<h3 id="s-slug">` with a short ASCII slug that is THE SAME in both languages
  (agree on English-based slugs, e.g. `s-initial-api-call`).
  Paragraph-level bold labels stay as `<p><strong>…</strong></p>` or `<h3>`.
* Lists → `<ul>/<ol>`; keep the PDF's nesting.
* Tables → real `<table><thead>…</thead><tbody>…</tbody></table>`. **Images that are just tables
  (e.g. the CoF/MIT/Recurring parameter matrices, parameter lists) must be transcribed into HTML
  tables**, not shown as pictures. Look at every image with the Read tool before deciding.
* Images that are screenshots, diagrams or flow charts → 
  `<figure><img src="img/<key>/pNN-M.png" alt="short description" loading="lazy"><figcaption>caption from PDF if there is one</figcaption></figure>`
  (path starts with `img/`, the build copies only images referenced). Images showing code/JSON →
  transcribe into a code sample (below) instead of using the image.
* Notes / important remarks in the PDF (boxed text, "Opomba", "Pomembno", "Note", "Important") →
  `<div class="callout note"><p>…</p></div>` or `<div class="callout warn"><p>…</p></div>`.
* Inline technical names (fields, parameters, values, URLs used as values) → `<code>`.
* Real links → `<a href="https://…" target="_blank" rel="noopener">`. Cross references to another
  page of the same document → `<a data-to="4-3">…</a>` (page id), optionally `data-anchor="s-4-3"`.
* E-mail addresses as `<a href="mailto:…">`.
* Escape `<`, `>` and `&` in text.

### Code samples (shown in the right-hand column, like the "Tester" guide)
Every API call, request/response body, JSON/XML example, callback example, cURL, header list or
code snippet from the PDF goes into a code sample, placed in the HTML at the point where the PDF
shows it (the app moves it to the right column on wide screens and keeps it inline on phones):
```html
<div class="code-sample" data-title="Inicialni API klic – zahteva">
<pre data-label="Request" data-lang="json">{
  "merchantTransactionId": "…"
}</pre>
<pre data-label="Response" data-lang="json">{ … }</pre>
</div>
```
* One `<pre>` per tab; `data-label` is the tab name. Group request + response of the same call into
  one sample with two tabs. A sample with one `<pre>` shows no tabs.
* Code content is copied exactly (escape `<`, `>`, `&`). Reformat JSON indentation only if the PDF
  extraction broke it. Do not invent fields or values that are not in the PDF.
* Pages that have no code in the PDF have no code samples — do not invent any.
  Exception: where the PDF names an endpoint/URL as part of an API call, a one-line sample like
  `POST https://…/api/v3/transaction/{apiKey}/debit` is fine if the URL text is in the PDF.

## Page ids

### card (both card-sl and card-en)
`1` Glossary · `2-1` (chapter 2 intro + 2.1) · `3-1` `3-2` `3-3` `3-4` `3-5` `3-6` `3-7` ·
`4-1` `4-2` `4-3` `4-4` `4-5` `4-6` `4-7` · `5-1` `5-2` · `6-1` `6-2` `6-3` `6-4` `6-5` ·
`7-1` `7-2` `7-3` `7-4` `7-5` `7-6` · `8` Change log.
Chapter `num` values "1".."8"; page `num` "1", "2.1", "3.1", …, "8".
Chapter 1 and 8 each have one page whose title equals the chapter title.

### flik (both flik-sl and flik-en) — chapters have no numbers (`"num": ""`, page `"num": ""`)
* Chapter "Kaj je Flik? / What is Flik?": `what-is-flik`
* Chapter "Tehnična integracija… / Technical integration…": `basic-info` (Osnovne informacije,
  incl. message-exchange flow), `api-calls` (Kako izgledajo klici med sistemi / Specification of API
  calls, incl. initial call, both responses, payment result, payment reference as h2 sections)
* Chapter "Smernice za testiranje in prehod v produkcijo / Instructions for testing…":
  `test-basic-info`, `test-credentials` (Prevzem podatkov… / Data for connecting…),
  `test-simulator` (incl. testing without redirection), `production` (Prehod v produkcijsko okolje,
  incl. alias validation and declined-alias sections)
* Chapter "Bankart Payment Gateway: pregled uporabniškega vmesnika / user interface":
  `ui-access`, `ui-overview` (incl. transaction logs, refund), `ui-export`
* Chapter "Najpogostejša vprašanja trgovcev (FAQ)": `faq` (each question as `<h2>`, use ids
  `s-faq-1`, `s-faq-2`, … in PDF order)

### flikc (both flikc-sl and flikc-en) — Flik Connect, numbered chapters 1–9
`1-1` (intro + 1.1, h2 `s-p2em`, `s-b2p`) `1-2` · `2` · `3-1` `3-2` `3-3` `3-4` · `4-1` `4-2` `4-3` ·
`5-1` `5-2` `5-3` · `6-1` … `6-5` · `7-1` `7-2` (h2 `s-7-N-request|response|result`) · `8-1` `8-2` ·
`9-1` `9-2` `9-3` (h2 `s-9-2-1`, `s-9-2-2`, `s-9-3-1` … `s-9-3-3`). No change log.

The "Change log" of the card document must be kept. Do not add a cover page, document date or
version number anywhere: the site shows the current month and year itself.
