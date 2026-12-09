{
const DOCS = window.BKDOCS || {};
const UI = {
  sl: {
    site: 'Payment Gateway – navodila za trgovce', card: 'Kartična plačila', flik: 'Flik', flikc: 'Flik Connect',
    search: 'Iskanje po navodilih', ph: 'npr. Apple Pay, refund, alias',
    onPage: 'Na tej strani', samples: 'Primeri kode', prev: 'Nazaj', next: 'Naprej',
    copy: 'Kopiraj', copied: 'Kopirano', example: 'Primer kode', results: n => `Zadetkov: ${n}`,
    none: 'Ni zadetkov.', menu: 'Poglavja', close: 'Zapri', zin: 'Povečaj', zout: 'Pomanjšaj', zfit: 'Prilagodi zaslonu', zhint: 'Kolesce miške, dvoklik ali prsta za povečavo · povleci za premik', loading: 'Nalaganje …',
    missing: 'Vsebina te strani še ni na voljo.', state: 'Stanje navodil', homeTitle: 'Bankart Payment Gateway – navodila za trgovce', faq: 'Pogosta vprašanja', faqShort: 'FAQ', allFaq: 'Vsa pogosta vprašanja', faqEye: 'Vprašanja, ki jih morda imate', faqSub: 'Kliknite vprašanje za odgovor. Pod vsakim odgovorom je povezava do poglavja z vsemi podrobnostmi.',
    foot: 'Bankart d.o.o. · Navodila za trgovce. Za vprašanja se obrnite na svojo banko ali na Bankart.',
    cTitle: 'Potrebujete pomoč?', aud: { dev: 'Za razvijalce', biz: 'Za poslovne uporabnike', all: 'Za vse' }, env: { test: 'Testno okolje', prod: 'Produkcija' }, read: n => `${n} min branja`, print: 'Natisni / PDF', done: (a, b) => `Opravljeno ${a} od ${b}`, reset: 'Ponastavi', other: 'Druga navodila', qs: 'Hiter začetek', cText: 'Glavni kontakt na Bankartu je podpora uporabnikom na', cHours: 'Dosegljivi smo ob delavnikih med 8:00 in 15:00.'
  },
  en: {
    site: 'Payment Gateway – merchant instructions', card: 'Card payments', flik: 'Flik', flikc: 'Flik Connect',
    search: 'Search the instructions', ph: 'e.g. Apple Pay, refund, alias',
    onPage: 'On this page', samples: 'Code examples', prev: 'Previous', next: 'Next',
    copy: 'Copy', copied: 'Copied', example: 'Code example', results: n => `Results: ${n}`,
    none: 'No results.', menu: 'Chapters', close: 'Close', zin: 'Zoom in', zout: 'Zoom out', zfit: 'Fit to screen', zhint: 'Mouse wheel, double-click or pinch to zoom · drag to move', loading: 'Loading …',
    missing: 'The content of this page is not available yet.', state: 'Instructions as of', homeTitle: 'Bankart Payment Gateway – merchant instructions', faq: 'FAQ', faqShort: 'FAQ', allFaq: 'All frequently asked questions', faqEye: 'Questions you may have', faqSub: 'Click a question to see the answer. Each answer links to the chapter with all the details.',
    foot: 'Bankart d.o.o. · Instructions for merchants. For questions, contact your bank or Bankart.',
    cTitle: 'Need help?', aud: { dev: 'For developers', biz: 'For business users', all: 'For everyone' }, env: { test: 'Test environment', prod: 'Production' }, read: n => `${n} min read`, print: 'Print / PDF', done: (a, b) => `${a} of ${b} done`, reset: 'Reset', other: 'Other instructions', qs: 'Quick start', cText: 'Your main contact at Bankart is customer support at', cHours: 'We are available on working days between 8:00 and 15:00.'
  }
};
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k){ try { return localStorage.getItem(k); } catch(e) { return null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch(e) {} }
};

let state = { doc: 'card', lang: 'sl', page: null };
let query = '';
let pendingAnchor = null;

function key(){ return state.doc + '-' + state.lang; }
function data(){ return DOCS[key()]; }
function flatPages(d){
  const out = [];
  (d?.meta?.chapters || []).forEach(ch => ch.pages.forEach(p => out.push({...p, chapter: ch})));
  return out;
}
function monthYear(lang){
  const s = new Date().toLocaleDateString(lang === 'sl' ? 'sl-SI' : 'en-GB', { month: 'long', year: 'numeric' });
  return s;
}

/* ---------- routing: #card-sl-3-4 ---------- */
function parseHash(){
  const h = decodeURIComponent(location.hash.slice(1));
  const hm = /^home-(sl|en)$/.exec(h);
  if (hm) return { home: true, faq: false, lang: hm[1] };
  const hf = /^faq-(sl|en)(?:-(q-[a-z0-9-]+))?$/.exec(h);
  if (hf) return { home: false, faq: true, lang: hf[1], qid: hf[2] || null };
  const m = /^(card|flikc|flik)-(sl|en)(?:-(.+))?$/.exec(h);
  if (m) return { home: false, faq: false, doc: m[1], lang: m[2], page: m[3] || null };
  return null;
}
function go(next, push = true){
  state = { ...state, ...next };
  if (!state.home && !state.faq) {
    const pages = flatPages(data());
    if (!pages.find(p => p.id === state.page)) state.page = pages[0]?.id || null;
  }
  const h = hashOf();
  if (location.hash !== h) {
    if (push) history.pushState(null, '', h); else history.replaceState(null, '', h);
  }
  store.set('bk-lang', state.lang);
  render();
}
let rendered = '';
const onHash = () => { const p = parseHash(); if (p && location.hash !== rendered) go(p, false); };
window.addEventListener('hashchange', onHash);
window.addEventListener('popstate', onHash);

/* ---------- Apple Pay test cards (data/applepay-cards.json, refreshed daily by GitHub Actions) ---------- */
const AP = {
  sl: { title: 'Apple Pay testne kartice za splet – Visa in Mastercard', badge: 'Prikazano iz Applove spletne strani',
    num: 'Številka kartice', exp: 'Velja do', cvc: 'CVC / CVV', src: 'Vir', asOf: 'Applov seznam z dne', checked: 'Samodejno preverjeno',
    note: 'Kartice vzdržuje Apple in delujejo samo v Applovem sandboxu – dodajte jih v Apple Wallet na napravi, kjer ste prijavljeni s testnim Apple ID-jem. Za test zadostujeta ena kartica Mastercard in ena Visa.',
    err: 'Seznama trenutno ni mogoče naložiti. Kartice so na voljo na Applovi strani:' },
  en: { title: 'Apple Pay test cards for the web – Visa and Mastercard', badge: "Shown from Apple's website",
    num: 'Card number', exp: 'Valid until', cvc: 'CVC / CVV', src: 'Source', asOf: "Apple's list as of", checked: 'Automatically checked',
    note: "The cards are maintained by Apple and work only in Apple's sandbox – add them to Apple Wallet on a device signed in with the test Apple ID. One Mastercard and one Visa card are enough for the test.",
    err: "The list cannot be loaded right now. The cards are available on Apple's page:" }
};
let apData = null;
function apDate(iso, L){ const d = new Date(iso + 'T12:00:00'); return isNaN(d) ? iso : d.toLocaleDateString(L === 'sl' ? 'sl-SI' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
function apMonth(txt, L){ const d = new Date('1 ' + (txt || '')); return txt && !isNaN(d) ? d.toLocaleDateString(L === 'sl' ? 'sl-SI' : 'en-GB', { month: 'long', year: 'numeric' }) : (txt || ''); }
async function renderApCards(box){
  const L = state.lang, T = AP[L], src = 'https://developer.apple.com/apple-pay/sandbox-testing/';
  const head = `<div class="ap-h"><img src="assets/brands/applepay.png" alt="Apple Pay" class="ap-logo"><div><b>${T.title}</b><span class="ap-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${T.badge}</span></div></div>`;
  box.innerHTML = head + '<div class="ap-load" aria-busy="true"></div>';
  try {
    if (!apData) { const r = await fetch('data/applepay-cards.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); apData = await r.json(); }
    const tbl = (key, name, logo) => {
      const rows = (apData.cards?.[key] || []).map(c => `<tr><td class="ap-n">${esc(c.number)}</td><td>${esc(c.expiry)}</td><td>${esc(c.cvc)}</td></tr>`).join('');
      return `<div class="ap-t"><div class="ap-net"><img src="assets/brands/${logo}" alt="${name}" class="brand ${key}"></div><table><thead><tr><th>${T.num}</th><th>${T.exp}</th><th>${T.cvc}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    };
    box.innerHTML = head + `<div class="ap-grid">${tbl('mastercard', 'Mastercard', 'mastercard.png')}${tbl('visa', 'Visa', 'visa.png')}</div>` +
      `<p class="ap-note">${T.note}</p>` +
      `<p class="ap-src">${T.src}: <a href="${src}" target="_blank" rel="noopener">Apple Developer – Apple Pay Sandbox Testing</a>, ${L === 'sl' ? '»Test Cards for Apps and the Web«' : '“Test Cards for Apps and the Web”'} · ${T.asOf}: ${esc(apMonth(apData.asOf, L))} · ${T.checked}: ${esc(apDate(apData.checked, L))}</p>`;
  } catch (e) {
    box.innerHTML = head + `<p class="ap-note">${T.err} <a href="${src}" target="_blank" rel="noopener">${src}</a></p>`;
  }
}

/* ---------- code samples ---------- */
const KW = {
  js: 'const let var function return if else for of in new true false null undefined async await class import from export',
  php: 'function return if else foreach as new const throw true false null array string int bool echo public private static',
  java: 'public private protected static final class new return if else throw true false null void int String Map var',
  csharp: 'var new return if else throw true false null out int string public private static class using',
  python: 'def return if else elif not and or in is None True False raise import from class for'
};
function hlLang(code, lang){
  if (lang === 'html') {
    return code.split(/(<!--[\s\S]*?-->|<\/?[\w-]+|"[^"]*")/).map((t, i) => !(i % 2) ? esc(t)
      : t.startsWith('<!--') ? `<span class="tk-c">${esc(t)}</span>`
      : t.startsWith('<') ? `${esc(t.slice(0, t[1] === '/' ? 2 : 1))}<span class="tk-k">${esc(t.slice(t[1] === '/' ? 2 : 1))}</span>`
      : `<span class="tk-s">${esc(t)}</span>`).join('');
  }
  const hash = lang === 'python' || lang === 'php';
  const kw = new Set((KW[lang] || '').split(' '));
  const re = new RegExp(`(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/${hash ? '|#[^\\n]*' : ''})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_$@][\\w$]*)`, 'g');
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index)); last = re.lastIndex;
    const [t, c, str, num, word] = m;
    out += c ? `<span class="tk-c">${esc(t)}</span>` : str ? `<span class="tk-s">${esc(t)}</span>` : num ? `<span class="tk-n">${t}</span>`
      : kw.has(word) ? `<span class="tk-b">${esc(t)}</span>` : esc(t);
  }
  return out + esc(code.slice(last));
}
function highlight(code, lang){
  if (/^(html|js|php|java|csharp|python)$/.test(lang || '')) return hlLang(code, lang);
  let s = esc(code);
  if (/json|js/i.test(lang || '') || /^\s*[\[{]/.test(code)) {
    s = s.replace(/(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)?|\b(true|false|null)\b|(-?\b\d+(?:\.\d+)?\b)/g,
      (m, str, colon, b, n) => str ? (colon ? `<span class="tk-k">${str}</span>${colon}` : `<span class="tk-s">${str}</span>`)
        : b ? `<span class="tk-b">${b}</span>` : `<span class="tk-n">${n}</span>`);
  } else if (/xml|html/i.test(lang || '')) {
    s = s.replace(/(&lt;\/?)([\w:.-]+)/g, '$1<span class="tk-k">$2</span>');
  } else {
    s = s.replace(/^(\s*)(GET|POST|PUT|DELETE|PATCH)\b/gm, '$1<span class="tk-b">$2</span>')
         .replace(/^(\s*[\w-]+)(:\s)/gm, '<span class="tk-k">$1</span>$2');
  }
  return s;
}
// one span per line with a hanging indent, so wrapped lines stay under their own indentation
function lines(code, lang){
  const raw = code.split('\n'), hl = highlight(code, lang).split('\n');
  if (hl.length !== raw.length) return highlight(code, lang);
  return hl.map((h, i) => { const ind = (raw[i].match(/^ */)[0].length) + 4;
    return `<span class="cl" style="--ind:${ind}ch">${h || ' '}</span>`; }).join('\n');
}
function buildSample(el, idx){
  const pres = [...el.querySelectorAll('pre')];
  const title = el.dataset.title || '';
  const box = document.createElement('div');
  box.className = 'cs'; box.dataset.cs = idx;
  const tabs = pres.length > 1 ? `<div class="cs-tabs" role="tablist">${pres.map((p, i) =>
    `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(p.dataset.label || ('#' + (i + 1)))}</button>`).join('')}</div>` : '';
  box.innerHTML = `<div class="cs-bar">${title ? `<span class="cs-title">${esc(title)}</span>` : ''}${tabs}<button type="button" class="cs-copy">${UI[state.lang].copy}</button></div>` +
    pres.map((p, i) => `<pre ${i ? 'hidden' : ''} data-i="${i}"><code>${lines(p.textContent.replace(/^\n+|\s+$/g, ''), p.dataset.lang)}</code></pre>`).join('');
  return box;
}
const CODE_LANGS = ['cURL', 'PHP', 'Node.js', 'Java', 'C#'];
function selectTab(box, i){
  box.querySelectorAll('.cs-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.i === String(i)));
  box.querySelectorAll('pre').forEach(p => p.hidden = p.dataset.i !== String(i));
}
function preferLang(box){
  const pref = store.get('bk-code'); if (!pref) return;
  const b = [...box.querySelectorAll('.cs-tabs button')].find(x => x.textContent === pref); if (b) selectTab(box, b.dataset.i);
}
function wireChecklist(list, li){
  const t = UI[state.lang], k = i => `bk-ck:${state.doc}:${state.page}:${li}:${i}`;
  const items = [...list.children].filter(x => x.tagName === 'LI');
  const bar = document.createElement('div'); bar.className = 'ck-bar';
  const upd = () => { const n = items.filter(x => x.classList.contains('on')).length;
    bar.innerHTML = `<span class="ck-p"><i style="width:${Math.round(100 * n / items.length)}%"></i></span><span>${esc(t.done(n, items.length))}</span>${n ? `<button type="button">${esc(t.reset)}</button>` : ''}`; };
  items.forEach((x, i) => {
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.className = 'ck'; cb.checked = store.get(k(i)) === '1'; x.classList.toggle('on', cb.checked);
    cb.setAttribute('aria-label', x.textContent.trim().slice(0, 80));
    cb.addEventListener('change', () => { store.set(k(i), cb.checked ? '1' : ''); x.classList.toggle('on', cb.checked); upd(); });
    x.prepend(cb);
  });
  bar.addEventListener('click', e => { if (e.target.closest('button')) { items.forEach((x, i) => { store.set(k(i), ''); x.classList.remove('on'); x.querySelector('.ck').checked = false; }); upd(); } });
  list.classList.add('ck-on'); list.before(bar); upd();
}
/* bank logo that fails to load → the bank's initials */
document.addEventListener('error', e => {
  const t = e.target;
  if (t.tagName === 'IMG' && t.classList.contains('bk-logo')) { const s = document.createElement('span'); s.className = 'bk-logo bk-ini'; s.setAttribute('aria-hidden', 'true'); s.textContent = t.dataset.ini || ''; t.replaceWith(s); }
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest('button.cp[data-copy]'); if (!b) return;
  const lbl = b.textContent; copyText(b.dataset.copy).then(ok => { b.textContent = ok ? '✓' : '✕'; setTimeout(() => b.textContent = lbl, 1200); });
});
function wireSample(box){
  preferLang(box);
  box.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.classList.contains('cs-copy')) {
      const pre = box.querySelector('pre:not([hidden])');
      copyText(pre.textContent.replace(/^ $/gm, "")).then(ok => { t.textContent = ok ? UI[state.lang].copied : '✕'; setTimeout(() => t.textContent = UI[state.lang].copy, 1600); });
    } else if (t.dataset.i != null) {
      selectTab(box, t.dataset.i);
      if (CODE_LANGS.includes(t.textContent)) { store.set('bk-code', t.textContent);
        document.querySelectorAll('.cs').forEach(b => { if (b !== box) preferLang(b); }); }
    }
  });
}
async function copyText(txt){
  try { await navigator.clipboard.writeText(txt); return true; }
  catch(e){
    try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; }
    catch(e2){ return false; }
  }
}

/* ---------- render ---------- */
function hashOf(){ return state.home ? '#home-' + state.lang : state.faq ? '#faq-' + state.lang + (state.qid ? '-' + state.qid : '') : '#' + state.doc + '-' + state.lang + (state.page ? '-' + state.page : ''); }
function render(){
  const wasFaq = rendered.startsWith('#faq-');
  rendered = hashOf();
  window.BK?.onRender?.();
  if (state.faq && (!wasFaq || state.qid || state.faqQuery)) faqCat = 'all';
  const t = UI[state.lang], d = data();
  document.documentElement.lang = state.lang;
  document.title = (d?.meta?.short || t[state.doc]) + ' – Bankart Payment Gateway';
  $('site-title').textContent = t.site;
  $('date').textContent = monthYear(state.lang);
  $('q-label').innerHTML = esc(t.search) + ' <kbd title="/">/</kbd>'; $('q').placeholder = t.ph;
  $('menu-btn').setAttribute('aria-label', t.menu);
  $('lb-x').setAttribute('aria-label', t.close); $('lb-in').setAttribute('aria-label', t.zin); $('lb-out').setAttribute('aria-label', t.zout); $('lb-fit').textContent = t.zfit; $('lb-hint').textContent = t.zhint;
  $('foot').textContent = t.foot;
  document.querySelectorAll('#doc-switch button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.doc === 'faq' ? !!state.faq : !state.home && !state.faq && (b.dataset.doc === state.doc || (b.dataset.doc === 'flik' && state.doc === 'flikc'))); b.innerHTML = (b.dataset.doc === 'faq' ? `<span class="lg">${esc(t.faq)}</span><span class="sh">${esc(t.faqShort)}</span>` : esc(t[b.dataset.doc])) + DOC_IC[b.dataset.doc]; });
  document.querySelectorAll('#lang-switch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === state.lang));
  document.body.classList.toggle('is-home', !!state.home);
  document.body.classList.toggle('is-faq', !!state.faq);
  $('home-view').hidden = !state.home; $('faq-view').hidden = !state.faq; $('wrap').hidden = !!(state.home || state.faq);
  if (state.faq) { const fq = state.qid && window.BKFAQ?.[state.lang]?.items?.find(x => x.id === state.qid); document.title = fq ? (fq.q.length > 90 ? fq.q.slice(0, 90).replace(/\s+\S*$/, '') + ' …' : fq.q) + ' | Bankart Payment Gateway' : t.faq + ' – Bankart Payment Gateway'; renderFaq(); closeNav(); return; }
  if (state.home) { document.title = t.homeTitle; renderHome(); closeNav(); window.scrollTo(0, 0); return; }
  $('doc-title').innerHTML = (isFlik(state.doc) ? '<img class="flik-logo" src="assets/flik-logo.png" alt="Flik" width="40" height="40">' : '') + `<span>${esc(d?.meta?.title || '')}</span>`;
  const sys = $('flik-sys'); sys.hidden = !isFlik(state.doc);
  if (isFlik(state.doc)) { const F = FP[state.lang]; sys.setAttribute('aria-label', F.sysLabel); sys.innerHTML = ['flik', 'flikc'].map(k => `<a href="#${k}-${state.lang}" data-sys="${k}"${k === state.doc ? ' aria-current="true"' : ''}>${esc(F[k].short)}</a>`).join(''); }
  $('doc-date').textContent = t.state + ': ' + monthYear(state.lang);

  const pages = flatPages(d);
  const i = pages.findIndex(p => p.id === state.page);
  const page = pages[i];
  if (page) document.title = (page.num ? page.num + ' ' : '') + page.title + ' – ' + (d?.meta?.short || t[state.doc]) + ' | Bankart Payment Gateway';

  // nav
  $('nav').innerHTML = (d?.meta?.chapters || []).map(ch => {
    const single = ch.pages.length === 1 && ch.pages[0].title === ch.title;
    const links = ch.pages.map(p => `<a href="#${state.doc}-${state.lang}-${esc(p.id)}" data-id="${esc(p.id)}"${p.id === state.page ? ' aria-current="page"' : ''}>${p.num ? `<span class="n">${esc(p.num)}</span>` : ''}<span>${esc(p.title)}</span></a>`).join('');
    if (single && ch.num) { const p = ch.pages[0]; return `<div class="grp"><a class="gt gt-link" href="#${state.doc}-${state.lang}-${esc(p.id)}" data-id="${esc(p.id)}"${p.id === state.page ? ' aria-current="page"' : ''}>${esc(ch.num)}. ${esc(ch.title)}</a></div>`; }
    return `<div class="grp">${single ? '' : `<div class="gt">${ch.num ? esc(ch.num) + '. ' : ''}${esc(ch.title)}</div>`}${links}</div>`;
  }).join('');

  if (!page) { $('h1').textContent = ''; $('content').innerHTML = `<p>${t.loading}</p>`; return; }

  $('crumb').textContent = [ (page.chapter.num ? page.chapter.num + '. ' : '') + page.chapter.title, page.title ].filter((x, k) => k === 0 ? !(page.chapter.pages.length === 1 && page.chapter.title === page.title) : true).join(' › ');
  $('h1').innerHTML = (page.num ? `<span class="n">${esc(page.num)}</span>` : '') + esc(page.title);
  let tg = $('ptags'); if (!tg) { tg = document.createElement('div'); tg.id = 'ptags'; tg.className = 'ptags'; $('h1').after(tg); }
  { const tmp = document.createElement('div'); tmp.innerHTML = d.pages?.[page.id] || ''; tmp.querySelectorAll('pre,.code-sample,svg').forEach(x => x.remove());
    const mins = Math.max(1, Math.round(tmp.textContent.split(/\s+/).filter(Boolean).length / 200));
    tg.innerHTML = (page.aud ? `<span class="pt aud-${page.aud}">${esc(t.aud[page.aud])}</span>` : '') + (page.env ? `<span class="pt env-${page.env}">${esc(t.env[page.env])}</span>` : '')
      + `<span class="pt rt">${esc(t.read(mins))}</span><button type="button" class="pt-print" onclick="window.print()">${esc(t.print)}</button>`; }

  const html = d.pages?.[page.id];
  const c = $('content');
  c.innerHTML = html || `<p>${t.missing}</p>`;
  enhance(c);

  // prev/next
  const pv = pages[i - 1], nx = pages[i + 1];
  const lk = (p, cls, lbl) => p ? `<a class="${cls}" href="#${state.doc}-${state.lang}-${esc(p.id)}"><span>${lbl}</span><b>${p.num ? esc(p.num) + ' ' : ''}${esc(p.title)}</b></a>` : '';
  $('pn').innerHTML = contactBox(state.lang) + lk(pv, 'pv', t.prev) + lk(nx, 'nx', t.next);

  closeNav();
  if (query) markHits(c, query);
  else if (pendingAnchor && document.getElementById(pendingAnchor)) { const id = pendingAnchor; const el = document.getElementById(id); el?.closest('details')?.setAttribute('open', ''); setTimeout(() => document.getElementById(id)?.scrollIntoView(), 30); }
  else { window.scrollTo(0, 0); }
  pendingAnchor = null;
}

function enhance(c){
  const t = UI[state.lang];
  c.querySelectorAll('table').forEach(tb => { if (!tb.parentElement.classList.contains('tbl')) { const w = document.createElement('div'); w.className = 'tbl'; tb.replaceWith(w); w.appendChild(tb); } });
  c.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
  wireDocLinks(c);
  groupFigures(c);
  // FAQ: title on the left, questions as an accordion on the right
  const faq = c.querySelector('.faq');
  document.body.classList.toggle('faq-page', !!faq);
  if (faq) {
    const pg = flatPages(data()).find(p => p.id === state.page);
    const lay = document.createElement('div'); lay.className = 'faq-lay';
    lay.innerHTML = `<div class="faq-intro"><p class="faq-eye">${esc(t.faqEye)}</p><p class="faq-title">${esc(pg?.title || '')}</p><p class="faq-sub">${esc(t.faqSub)}</p><p class="faq-hub"><a href="#faq-${state.lang}">${esc(t.allFaq)} →</a></p></div>`;
    faq.before(lay); lay.appendChild(faq);
    faq.querySelectorAll('summary').forEach(sm => sm.setAttribute('aria-label', sm.textContent.trim()));
  }
  c.querySelectorAll('figure:not(.illo) img, .content > p > img').forEach(img => img.addEventListener('click', () => openLb(img)));

  c.querySelectorAll('.apcards').forEach(renderApCards);
  c.querySelectorAll('.checklist').forEach((ul, li) => wireChecklist(ul, li));

  // code samples: inline copy + reference chip; rail copy
  const rail = $('rail');
  const heads = [...c.querySelectorAll('h2[id], h3[id]')];
  rail.innerHTML = heads.length ? `<nav class="otp" aria-label="${t.onPage}"><div class="h">${t.onPage}</div>${heads.map(h => `<a href="#" data-a="${esc(h.id)}" class="${h.tagName === 'H3' ? 'l3' : ''}">${esc(h.textContent)}</a>`).join('')}</nav>` : '';
  const samples = [...c.querySelectorAll('.code-sample')];
  if (samples.length) rail.insertAdjacentHTML('beforeend', `<div class="h2">${t.samples}</div>`);
  samples.forEach((el, k) => {
    const inline = buildSample(el, k), side = buildSample(el, k);
    const ref = document.createElement('button');
    ref.type = 'button'; ref.className = 'cs-ref'; ref.dataset.cs = k;
    ref.innerHTML = `<span class="ic">{ }</span><span>${t.example}: <strong>${esc(el.dataset.title || '#' + (k + 1))}</strong></span><span class="arr">→</span>`;
    ref.addEventListener('click', () => { side.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); side.classList.add('flash'); setTimeout(() => side.classList.remove('flash'), 1200); });
    el.replaceWith(ref); ref.after(inline);
    rail.appendChild(side);
    wireSample(inline); wireSample(side);
  });
  rail.querySelectorAll('.otp a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const el = document.getElementById(a.dataset.a); el?.closest('details')?.setAttribute('open', ''); el?.scrollIntoView({ behavior: 'smooth' }); }));
  spy(heads);
}

function groupFigures(c){
  // a figure holding several pictures: put them in a row
  c.querySelectorAll('figure:not(.illo)').forEach(f => {
    const imgs = [...f.querySelectorAll(':scope > img')];
    if (imgs.length > 1) { [...f.childNodes].forEach(n => { if (n.nodeType === 3 && /^[\s→>\-–]*$/.test(n.nodeValue)) n.remove(); }); const row = document.createElement('div'); row.className = 'fig-row'; imgs[0].before(row); imgs.forEach(i => row.appendChild(i)); f.classList.add('multi'); }
  });
  // figures that follow each other directly: show them side by side
  const isFig = el => el && el.tagName === 'FIGURE' && !el.classList.contains('illo');
  [...c.querySelectorAll('figure:not(.illo)')].forEach(f => {
    if (!f.isConnected || f.parentElement.classList.contains('gallery')) return;
    if (isFig(f.previousElementSibling)) return;
    const run = [f]; let n = f.nextElementSibling;
    while (isFig(n)) { run.push(n); n = n.nextElementSibling; }
    if (run.length < 2) return;
    const g = document.createElement('div'); g.className = 'gallery'; f.before(g); run.forEach(x => g.appendChild(x));
  });
  c.querySelectorAll('figure:not(.multi) > img').forEach(i => {
    const cls = () => { if (i.naturalWidth) i.classList.add(i.naturalHeight > i.naturalWidth * .9 ? 'tall' : i.naturalHeight > i.naturalWidth * .6 ? 'mid' : 'wide'); };
    i.complete ? cls() : i.addEventListener('load', cls, { once: true });
  });
  c.querySelectorAll('.gallery').forEach(g => justify(g, [...g.children], el => el.querySelector('img')));
  c.querySelectorAll('figure.multi .fig-row').forEach(r => justify(r, [...r.children], el => el));
}
/* lay pictures out in rows of equal height (wider pictures get more width); start a new row
   when a row would get lower than MINH */
const MAXH = 360, MINH = 200, GAP = 16;
function justify(box, items, imgOf){
  const imgs = items.map(imgOf);
  imgs.forEach(i => { i.loading = 'eager'; });
  const pad = box.classList.contains('gallery') ? 22 : 0;   // figure padding + border
  let lastW = 0;
  const layout = () => {
    if (!box.isConnected) { ro.disconnect(); return; }
    const dim = i => [i.naturalWidth || +i.getAttribute('width'), i.naturalHeight || +i.getAttribute('height')];
    if (imgs.some(i => !dim(i)[0] || !dim(i)[1])) return;
    const W = box.clientWidth; if (!W || Math.abs(W - lastW) < 24) return; lastW = W;
    const r = imgs.map(i => { const [w, h] = dim(i); return w / h; });
    const minH = box.classList.contains('fig-row') ? 150 : MINH;
    const hOf = row => (W - 1 - GAP * (row.length - 1) - pad * row.length) / row.reduce((a, k) => a + r[k], 0);
    const rows = []; let cur = [];
    r.forEach((_, k) => { const t = [...cur, k]; if (cur.length && hOf(t) < minH) { rows.push(cur); cur = [k]; } else cur = t; });
    if (cur.length) rows.push(cur);
    let prevH = MAXH;
    rows.forEach((row, ri) => {
      const H = Math.min(MAXH, hOf(row), ri && ri === rows.length - 1 ? Math.max(prevH, minH) : MAXH); prevH = H;
      row.forEach(k => {
        const w = Math.floor(H * r[k]);
        imgs[k].style.height = Math.floor(H) + 'px'; imgs[k].style.width = w + 'px'; imgs[k].style.maxHeight = 'none';
        items[k].style.width = (w + pad) + 'px';
      });
    });
    box.classList.add('ready');
  };
  const ro = new ResizeObserver(layout); ro.observe(box);
  imgs.forEach(i => i.complete ? 0 : i.addEventListener('load', () => { lastW = 0; layout(); }, { once: true }));
  layout();
}
function wireDocLinks(root){
  root.querySelectorAll('a[data-to]').forEach(a => {
    const doc = a.dataset.doc || state.doc;
    a.href = `#${doc}-${state.lang}-${a.dataset.to}`;
    a.addEventListener('click', () => {
      if (a.dataset.anchor) pendingAnchor = a.dataset.anchor;
      if (!state.home && !state.faq && doc === state.doc && a.dataset.to === state.page && pendingAnchor) { const el = document.getElementById(pendingAnchor); el?.closest('details')?.setAttribute('open', ''); el?.scrollIntoView(); pendingAnchor = null; }
    });
  });
}
let spyObs;
function spy(heads){
  spyObs?.disconnect();
  if (!heads.length || !('IntersectionObserver' in window)) return;
  spyObs = new IntersectionObserver(es => {
    const vis = es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (!vis) return;
    $('rail').querySelectorAll('.otp a').forEach(a => a.classList.toggle('on', a.dataset.a === vis.target.id));
  }, { rootMargin: '-70px 0px -70% 0px' });
  heads.forEach(h => spyObs.observe(h));
}

/* ---------- home ---------- */
const HOME = {
  sl: {
    hello: 'Pozdravljeni, spoštovani trgovci!',
    h1: 'Navodila za integracijo spletnih plačil na Bankartov Payment Gateway',
    lead: 'Na tej strani so zbrana navodila za uvedbo spletnih plačil prek Bankartovega Payment Gatewaya – za kartična plačila in za plačila s Flikom. Namenjena so razvijalcem, ki izvajajo tehnično integracijo, in sodelavcem, ki transakcije spremljajo in upravljajo v portalu.',
    pick: 'Izberite navodila',
    open: 'Odpri navodila',
    quick: 'Hitro do',
    card: { name: 'Kartična plačila', desc: 'Integracija kartične plačilne metode: plačilna stran, tipi transakcij, shranjevanje kartice (CoF, MIT, Recurring), Google Pay, Apple Pay, Click to Pay in plačila na obroke, testiranje, prehod v produkcijo, portal in Pay by Link.' },
    flik: { name: 'Flik', desc: 'Integracija Flik plačil na spletu: kaj je Flik, potek sporočil, API klici s preusmeritvijo in brez nje, testiranje s simulatorjem, prehod v produkcijo, portal in najpogostejša vprašanja.' },
    howH: 'Kako uporabljati stran',
    howLead: 'Vsa navodila imajo enako postavitev. Številke na shemi ustrezajo opisom spodaj.',
    steps: [
      ['Izbira navodil', 'Na vrhu strani preklopite med navodili za <b>Kartična plačila</b> in <b>Flik</b> (izbira med Flik P2eM na Payment Gatewayu in Flik Connect) ter razdelkom <b>Pogosta vprašanja</b> z odgovori Bankartove podpore.'],
      ['Jezik', 'Desno zgoraj izberete <b>SL</b> ali <b>EN</b>. Ob menjavi jezika ostanete na istem poglavju.'],
      ['Poglavja in iskanje', 'Levi meni je kazalo poglavij. Nad njim je <b>iskalnik</b> po celotnih navodilih (bližnjica: tipka <kbd>/</kbd>); zadetki so na strani označeni.'],
      ['Vsebina', 'Na sredini je besedilo poglavja s tabelami in slikami zaslonov. Klik na sliko jo poveča. Na dnu strani gumba <b>Nazaj</b> in <b>Naprej</b> vodita do sosednjih poglavij.'],
      ['Primeri kode', 'Desno so <b>API klici in primeri sporočil</b> (zahteve, odgovori), ki sodijo k poglavju, z zavihki in gumbom <b>Kopiraj</b>. Nad njimi je seznam »Na tej strani«. Na telefonu so primeri prikazani kar v besedilu.']
    ],
    tip: 'Vsako poglavje ima svoj spletni naslov, zato ga lahko shranite med zaznamke ali pošljete sodelavcu.',
    back: 'Domov',
    faqH: 'Pogosta vprašanja', faqD: 'Odgovori Bankartove podpore na najpogostejša vprašanja trgovcev: dostop do portala, testiranje, prehod v produkcijo, zajem in vračila, napake, postback, Flik in Pay by Link.', faqBtn: 'Odpri pogosta vprašanja',
    sLabel: 'Iskanje po vseh navodilih', sPh: 'npr. Apple Pay, testne kartice, alias, refund', more: n => `Prikaži še ${n} zadetkov`,
    mock: ['Kartična plačila', 'Flik'],
    about: {
      h: 'O Bankart Payment Gatewayu',
      lead: '<b>Bankart Payment Gateway</b> je platforma za trgovce s tehničnimi komponentami za integracijo v <b>spletno ali mobilno trgovino</b>, ki omogočajo izvajanje oddaljenih plačil. Kupcem omogoča <b>varno</b> (skladnost s PCI DSS, EMV 3D Secure, PSD2 RTS …) in <b>prijazno plačevanje</b> z različnimi plačilnimi instrumenti, trgovcem pa enostavno integracijo z uporabo sodobnih tehnologij in storitev.',
      cols: [
        ['Plačilni instrumenti', ['Mastercard', 'Visa', 'Diners', 'DinaCard', 'Flik', 'Google Pay', 'Apple Pay', 'Click to Pay', 'PSD2 PISP (na zahtevo)']],
        ['Tehnologije', ['Integracija s <b>Payment.js</b>', '<a data-doc="card" data-to="3-2" data-anchor="s-plugins">Vtičniki</a> za <b>WooCommerce, PrestaShop, OpenCart</b> in <b>Magento</b>', '<b>Varno shranjevanje kartičnih podatkov</b> – kupec lahko kartico shrani za ponovne nakupe', 'Ponavljajoča se plačila (<i>recurring</i>) in plačila na pobudo trgovca (<i>merchant initiated</i>)']],
        ['Varnost in standardi', ['Skladnost s <b>PSD2 RTS</b>', 'Skladnost s <b>PCI DSS</b>', 'Podpora za <b>EMV 3D Secure</b> avtentikacijo']]
      ],
      useH: 'Primeri uporabe',
      uses: [
        ['Spletna trgovina', 'V korak <i>checkout</i> se na enem mestu vključi plačevanje z <b>Mastercard, Visa, Diners</b> in <b>Flik</b>.'],
        ['Mobilna trgovina', 'Vnos kartičnih podatkov in 3D Secure avtentikacija v mobilni aplikaciji nista prijazna. S <b>Flikom</b> ali s shranjeno kartico (<i>card on file</i>) lahko uvedete nakup z enim klikom (<i>one click shopping</i>).'],
        ['Plačilo s kartico zvestobe', 'Programi zvestobe so pogosto ločeni od plačila. S platformo lahko <b>plačilo vključite v sam program zvestobe</b>.'],
        ['Polnjenje denarnice (top-up)', 'Namesto izpolnjevanja UPN ali vnašanja kartičnih podatkov lahko denarnica <b>sama sproži plačilo</b>, ko je to potrebno.']
      ],
      startH: 'Kako začeti?',
      start: [
        ['Pogodba z banko', 'Bankart platformo zagotavlja bankam, <b>storitev sprejema plačil pa trgovcem ponujajo banke</b>. Najprej z eno od bank sklenete pogodbo o sprejemu plačil.'],
        ['Navodila in integracija', 'Po podpisu pogodbe vam Bankart posreduje <b>podatke in dokumentacijo</b> za integracijo. Vsa navodila so na tej strani.'],
        ['Testiranje in produkcija', 'Po uspešnem <b>testiranju</b> vam omogočimo sprejem plačil v <b>produkcijskem okolju</b>.']
      ],
      banksH: 'Banke, ki ponujajo Bankart Payment Gateway',
      bk: { lead: 'Za sklenitev pogodbe, provizije in omogočanje plačilnih metod se obrnite na eno od bank. Kliknite e-poštni naslov za sporočilo banki.',
        bank: 'Banka', cardG: 'Kartična plačila', flikG: 'Flik', mail: 'E-pošta', si: 'Banke v Sloveniji', ex: 'Banke izven Slovenije',
        yes: 'Podprto', no: 'Ni na voljo', nomail: 'kontakt bo dodan – do takrat',
        notes: { spk: 'Sparkasse Pay ponuja samo sprejem kartic <b>Diners in Discover</b>, razen pri karticah, ki so <i>co-branded</i> z Mastercard.', ex: '<b>Flik je na voljo le v Sloveniji</b>, zato banke izven Slovenije ponujajo samo kartična plačila.' } },
      docs: 'Splošna tehnična dokumentacija platforme:'
    }
  },
  en: {
    hello: 'Welcome, dear merchants!',
    h1: 'Instructions for integrating online payments into Bankart’s Payment Gateway',
    lead: 'This site brings together the instructions for introducing online payments through Bankart’s Payment Gateway – for card payments and for Flik payments. They are intended for developers carrying out the technical integration and for staff who monitor and manage transactions in the portal.',
    pick: 'Choose the instructions',
    open: 'Open the instructions',
    quick: 'Jump to',
    card: { name: 'Card payments', desc: 'Integration of the card payment method: payment page, transaction types, storing the card (CoF, MIT, Recurring), Google Pay, Apple Pay, Click to Pay and instalment payments, testing, going live, the portal and Pay by Link.' },
    flik: { name: 'Flik', desc: 'Integration of Flik online payments: what Flik is, message flow, API calls with and without redirection, testing with the simulator, going live, the portal and frequently asked questions.' },
    howH: 'How to use this site',
    howLead: 'All instructions share the same layout. The numbers in the diagram match the descriptions below.',
    steps: [
      ['Choosing the instructions', 'At the top of the page, switch between the <b>Card payments</b> and <b>Flik</b> instructions (choice between Flik P2eM on the Payment Gateway and Flik Connect) and the <b>FAQ</b> section with answers from Bankart support.'],
      ['Language', 'At the top right, choose <b>SL</b> or <b>EN</b>. When you switch language you stay in the same chapter.'],
      ['Chapters and search', 'The left menu is the table of contents. Above it is a <b>search</b> across all the instructions (shortcut: the <kbd>/</kbd> key); matches are highlighted on the page.'],
      ['Content', 'The middle column holds the chapter text with tables and screenshots. Click an image to enlarge it. The <b>Previous</b> and <b>Next</b> buttons at the bottom lead to the neighbouring chapters.'],
      ['Code examples', 'On the right are the <b>API calls and message examples</b> (requests, responses) belonging to the chapter, with tabs and a <b>Copy</b> button. Above them is the “On this page” list. On a phone the examples are shown within the text.']
    ],
    tip: 'Every chapter has its own web address, so you can bookmark it or send it to a colleague.',
    back: 'Home',
    faqH: 'Frequently asked questions', faqD: 'Bankart support answers to the most common merchant questions: portal access, testing, going live, captures and refunds, errors, postback, Flik and Pay by Link.', faqBtn: 'Open the FAQ',
    sLabel: 'Search all instructions', sPh: 'e.g. Apple Pay, test cards, alias, refund', more: n => `Show ${n} more results`,
    mock: ['Card payments', 'Flik'],
    about: {
      h: 'About the Bankart Payment Gateway',
      lead: 'The <b>Bankart Payment Gateway</b> is a platform for merchants with technical components for integration into an <b>online or mobile store</b> that enable remote payments. It gives customers <b>secure</b> (PCI DSS, EMV 3D Secure, PSD2 RTS compliance …) and <b>user-friendly payments</b> with various payment instruments, and gives merchants simple integration using modern technologies and services.',
      cols: [
        ['Payment instruments', ['Mastercard', 'Visa', 'Diners', 'DinaCard', 'Flik', 'Google Pay', 'Apple Pay', 'Click to Pay', 'PSD2 PISP (on request)']],
        ['Technologies', ['Integration with <b>Payment.js</b>', '<a data-doc="card" data-to="3-2" data-anchor="s-plugins">Plugins</a> for <b>WooCommerce, PrestaShop, OpenCart</b> and <b>Magento</b>', '<b>Secure storage of card data</b> – the customer can save the card for repeat purchases', 'Recurring payments and <i>merchant initiated</i> payments']],
        ['Security and standards', ['<b>PSD2 RTS</b> compliance', '<b>PCI DSS</b> compliance', 'Support for <b>EMV 3D Secure</b> authentication']]
      ],
      useH: 'Use cases',
      uses: [
        ['Online store', 'Payments with <b>Mastercard, Visa, Diners</b> and <b>Flik</b> are integrated in one place in the <i>checkout</i> step.'],
        ['Mobile store', 'Entering card data and 3D Secure authentication in a mobile app are not user-friendly. With <b>Flik</b> or a stored card (<i>card on file</i>) you can introduce <i>one click shopping</i>.'],
        ['Payment with a loyalty card', 'Loyalty programmes are often separate from payment. With the platform you can <b>integrate payment into the loyalty programme itself</b>.'],
        ['Wallet top-up', 'Instead of filling in a payment order or entering card data, the wallet can <b>trigger the payment itself</b> when needed.']
      ],
      startH: 'How to get started?',
      start: [
        ['Contract with a bank', 'Bankart provides the platform to banks, and <b>the banks offer the payment acceptance service to merchants</b>. First, sign a payment acceptance contract with one of the banks.'],
        ['Instructions and integration', 'After the contract is signed, Bankart sends you the <b>data and documentation</b> for the integration. All the instructions are on this site.'],
        ['Testing and production', 'After successful <b>testing</b> we enable you to accept payments in the <b>production environment</b>.']
      ],
      banksH: 'Banks offering the Bankart Payment Gateway',
      bk: { lead: 'For the contract, fees and enabling payment methods, contact one of the banks. Click an e-mail address to write to the bank.',
        bank: 'Bank', cardG: 'Card payments', flikG: 'Flik', mail: 'E-mail', si: 'Banks in Slovenia', ex: 'Banks outside Slovenia',
        yes: 'Supported', no: 'Not available', nomail: 'contact to be added – meanwhile',
        notes: { spk: 'Sparkasse Pay offers acceptance of <b>Diners and Discover</b> cards only, except for cards <i>co-branded</i> with Mastercard.', ex: '<b>Flik is available in Slovenia only</b>, so banks outside Slovenia offer card payments only.' } },
      docs: 'General technical documentation of the platform:'
    }
  }
};
/* partner banks – generated by tools/banks.py (also the tables on the contacts pages) */
/*BANKS*/const BANKS = [{"k": "nlb", "n": "NLB Ljubljana", "i": "NLB", "r": "si", "m": "prodajna.mesta@nlb.si", "o": ["mv", "xpay", "p2em", "fc"], "u": "https://www.nlb.si/etc.clientlibs/nlb/clientlibs/clientlib-site/resources/images/favicon/NLB-og-1200x630.jpg", "note": ""}, {"k": "otp", "n": "OTP banka d.d.", "i": "OTP", "r": "si", "m": "obracunski.center@otpbanka.si", "o": ["mv", "xpay", "p2em", "fc"], "u": "https://www.otpbanka.si/images/mobile_horizontal_logo_color.png?master=1", "note": ""}, {"k": "spk", "n": "Sparkasse Pay", "i": "SP", "r": "si", "m": "prodajna.mesta@sparkassepay.si", "o": ["dd"], "u": "https://accie.eu/images/img-members-Sparkasse-Pay_Logo.png", "note": "spk"}, {"k": "lon", "n": "Hranilnica LON", "i": "LON", "r": "si", "m": "info@lon.si", "o": ["p2em", "fc"], "u": "https://image.pitchbook.com/9EK4HyVbwevM676L3IJAtgvYZFv1635338017727_200x200", "note": ""}, {"k": "dh", "n": "Delavska hranilnica", "i": "DH", "r": "si", "m": "flik-ecomm@dh.si", "o": ["p2em"], "u": "https://dhdenarnik.delavska-hranilnica.si/delavska-hranilnica-logo.png", "note": ""}, {"k": "dbs", "n": "Deželna banka Slovenije", "i": "DBS", "r": "si", "m": "flikpos@dbs.si", "o": ["p2em"], "u": "https://www.jzs.si/wp-content/uploads/2025/05/DBS-logo-1x.png", "note": ""}, {"k": "gb", "n": "Gorenjska banka", "i": "GB", "r": "si", "m": "flik@gbkr.si", "o": ["p2em"], "u": "https://d2r8vflesq2l65.cloudfront.net/fileadmin/_processed_/1/4/csm_Gorenjska-Banka-Logo-2026_d120d26340.png", "note": ""}, {"k": "phv", "n": "Primorska hranilnica Vipava", "i": "PHV", "r": "si", "m": "info@phv.si", "o": ["p2em"], "u": "https://podpora.rekono.si/wp-content/uploads/2025/05/logo-primorska-hranilnica.png", "note": ""}, {"k": "isp", "n": "Intesa Sanpaolo", "i": "ISP", "r": "si", "m": "info@intesasanpaolobank.si", "o": ["p2em"], "u": "", "note": ""}, {"k": "uc", "n": "UniCredit", "i": "UC", "r": "si", "m": "", "o": ["fc"], "u": "https://www.unicreditbank.si/etc/designs/cee2020-pws/img/side_menu/unicredit-logo.svg", "note": ""}, {"k": "nlbsk", "n": "NLB Skopje", "i": "NLB", "r": "ex", "m": "ecommerce@nlb.mk", "o": ["mv", "dd"], "u": "https://amcham.mk/wp-content/uploads/2022/10/nlb-banka-logo.jpg", "note": ""}, {"k": "nlbsa", "n": "NLB Sarajevo", "i": "NLB", "r": "ex", "m": "digitalsales@nlb.ba", "o": ["mv"], "u": "https://www.visasoutheasteurope.com/dam/VCOM/regional/cemea/genericsee/home-page/images/nlb-banka-800x450.jpg", "note": ""}, {"k": "nlbbl", "n": "NLB Banja Luka", "i": "NLB", "r": "ex", "m": "ecommerce@nlb-rs.ba", "o": ["mv"], "u": "https://abrs.ba/wp-content/uploads/2023/10/nlb_logo.jpg", "note": ""}, {"k": "nlbpg", "n": "NLB Podgorica", "i": "NLB", "r": "ex", "m": "ecommerce@nlb.me", "o": ["mv", "xpay"], "u": "https://www.nlb.si/etc.clientlibs/nlb/clientlibs/clientlib-site/resources/images/favicon/NLB-og-1200x630.jpg", "note": ""}, {"k": "nlbpr", "n": "NLB Priština", "i": "NLB", "r": "ex", "m": "", "o": ["mv"], "u": "https://cdn.brandfetch.io/idCnGqQpi8/w/400/h/400/theme/dark/icon.png?c=1bxid64Mup7aczewSAYMX&t=1711372359621", "note": ""}, {"k": "kbb", "n": "NLB Komercijalna banka Beograd", "i": "KBB", "r": "ex", "m": "ecommerce@nlbkb.rs", "o": ["mv", "dina"], "u": "https://www.sinpeks.com/rs/wp-content/uploads/2024/10/logo-nlb-komercijalna-banka.jpg", "note": ""}];/*/BANKS*/
const BK_COLS = [['mv', 'Mastercard / Visa'], ['dd', 'Diners / Discover'], ['dina', 'DinaCard'], ['xpay', 'Apple Pay & Google Pay'], ['p2em', 'Flik P2eM'], ['fc', 'Flik Connect']];
function bankLogo(b){
  return b.u ? `<img class="bk-logo" src="${esc(b.u)}" alt="" width="72" height="28" loading="lazy" referrerpolicy="no-referrer" data-ini="${esc(b.i)}">` : `<span class="bk-logo bk-ini" aria-hidden="true">${esc(b.i)}</span>`;
}
function bankMatrix(L){
  const K = HOME[L].about.bk, SUP = 'customer.support@bankart.si';
  const cell = (b, k) => b.o.includes(k) ? `<td class="bm-y ${k}"><span aria-hidden="true">✓</span><span class="sr-only">${esc(K.yes)}</span></td>` : `<td class="bm-n"><span aria-hidden="true">–</span><span class="sr-only">${esc(K.no)}</span></td>`;
  const row = b => `<tr><th scope="row"><span class="bk">${bankLogo(b)}<span>${esc(b.n)}${b.note ? '<sup>1</sup>' : ''}</span></span></th>${BK_COLS.map(([k]) => cell(b, k)).join('')}<td class="bm-mail">${b.m ? `<a href="mailto:${esc(b.m)}">${esc(b.m)}</a>` : `<small>${esc(K.nomail)}</small> <a href="mailto:${SUP}">${SUP}</a>`}</td></tr>`;
  const grp = (r, label) => `<tr class="bm-g"><th colspan="8" scope="colgroup">${esc(label)}${r === 'ex' ? '<sup>2</sup>' : ''}</th></tr>` + BANKS.filter(b => b.r === r).map(row).join('');
  return `<div class="bm-wrap" role="region" aria-label="${esc(HOME[L].about.banksH)}" tabindex="0"><table class="bm">
    <thead><tr><th rowspan="2" scope="col" class="bm-bank">${esc(K.bank)}</th><th colspan="4" scope="colgroup">${esc(K.cardG)}</th><th colspan="2" scope="colgroup" class="bm-flik">${esc(K.flikG)}</th><th rowspan="2" scope="col">${esc(K.mail)}</th></tr>
    <tr>${BK_COLS.map(([k, t]) => `<th scope="col" class="${k === 'p2em' || k === 'fc' ? 'bm-flik' : ''}">${esc(t)}</th>`).join('')}</tr></thead>
    <tbody>${grp('si', K.si)}${grp('ex', K.ex)}</tbody></table></div>
    <p class="ab-bnote"><sup>1</sup> ${K.notes.spk}<br><sup>2</sup> ${K.notes.ex}</p>`;
}
function aboutBand(L){
  const A = HOME[L].about;
  return `<div class="band about" id="about">
      <h2 class="sec-h">${esc(A.h)}</h2>
      <p class="ab-lead">${A.lead}</p>
      <div class="ab-cols">${A.cols.map(([h, items], i) => `<section class="ab-col"><h3>${esc(h)}</h3>${i === 0 ? `<div class="ab-chips">${items.map(x => `<span>${x}</span>`).join('')}</div>` : `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`}</section>`).join('')}</div>
      <h3 class="ab-h">${esc(A.useH)}</h3>
      <div class="ab-uses">${A.uses.map(([h, d]) => `<div><b>${esc(h)}</b><p>${d}</p></div>`).join('')}</div>
      <h3 class="ab-h">${esc(A.startH)}</h3>
      <ol class="ab-start">${A.start.map(([h, d]) => `<li><b>${esc(h)}</b><p>${d}</p></li>`).join('')}</ol>
      <h3 class="ab-h">${esc(A.banksH)}</h3>
      <p class="ab-bklead">${esc(A.bk.lead)}</p>
      ${bankMatrix(L)}
      <p class="ab-docs">${esc(A.docs)} <a href="https://gateway.bankart.si/documentation" target="_blank" rel="noopener">gateway.bankart.si/documentation</a></p>
    </div>`;
}
const QUICK = { card: ['quickstart', '3-1', '3-5', '3-6', '4-3', '4-6', '6-4'], flik: ['quickstart', 'what-is-flik', 'main-steps', 'api-calls', 'test-simulator', 'production', 'ui-overview'], flikc: ['quickstart', '1-1', '2', '3-2', '5-1', '6-1', '7-1', '8-1', '9-1'] };
function renderHome(){
  const L = state.lang, T = HOME[L];
  const card = doc => {
    const d = DOCS[doc + '-' + L]; const pages = flatPages(d);
    const links = QUICK[doc].map(id => pages.find(p => p.id === id)).filter(Boolean)
      .map(p => `<li><a href="#${doc}-${L}-${esc(p.id)}">${p.num ? `<span class="n">${esc(p.num)}</span>` : ''}${esc(p.title)}</a></li>`).join('');
    const nCh = d?.meta?.chapters?.length || 0;
    return `<article class="hcard ${doc}">
      <div class="hc-top"><span class="hc-ic" aria-hidden="true">${doc === 'card' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6 15h4"/></svg>' : '<img class="flik-logo" src="assets/flik-logo.png" alt="" width="48" height="48">'}</span>
        <div><h2>${esc(T[doc].name)}</h2><p class="hc-meta">${esc(d?.meta?.title || '')}</p></div></div>
      <p class="hc-desc">${esc(T[doc].desc)}</p>${doc === 'card' ? '<div class="brandrow hc-brands"><img class="brand visa" src="assets/brands/visa.png" alt="Visa" height="20"><img class="brand mastercard" src="assets/brands/mastercard.png" alt="Mastercard" height="34"><img class="brand diners" src="assets/brands/diners.png" alt="Diners Club International" height="26"><img class="brand dinacard" src="assets/brands/dinacard.png" alt="DinaCard" height="36" style="height:36px;padding:2px 6px"><img class="brand googlepay" src="assets/brands/googlepay.png" alt="Google Pay" height="30"><img class="brand applepay" src="assets/brands/applepay.png" alt="Apple Pay" height="30"><img class="brand clicktopay" src="assets/brands/clicktopay.png" alt="Click to Pay" height="24"></div>' : ''}
      <div class="hc-q">${esc(T.quick)}</div><ul class="hc-links">${links}</ul>
      <a class="hc-btn" href="#${doc}-${L}-${esc((pages.find(p => p.num) || pages[0])?.id || '')}">${esc(T.open)} <span aria-hidden="true">→</span></a>
    </article>`;
  };
  const flikCard = () => {
    const F = FP[L];
    const sub = k => { const d = DOCS[k + '-' + L]; const pages = flatPages(d);
      const links = QUICK[k].slice(0, 4).map(id => pages.find(p => p.id === id)).filter(Boolean)
        .map(p => `<li><a href="#${k}-${L}-${esc(p.id)}" data-sys="${k}">${p.num ? `<span class="n">${esc(p.num)}</span>` : ''}${esc(p.title)}</a></li>`).join('');
      return `<div class="hc-sys ${k}"><div class="hs-top"><span class="ico" aria-hidden="true">${FP_IC[k]}</span><h3>${esc(F[k].title)}</h3><span class="fp-tag ${k === 'flikc' ? 'new' : 'old'}">${esc(F[k].tag)}</span></div>
        <p>${esc(F[k].desc)}</p><ul class="hc-links">${links}</ul>
        <a class="hc-btn" href="#${k}-${L}-${esc((pages.find(p => p.num) || pages[0])?.id || '')}" data-sys="${k}">${esc(T.open)} <span aria-hidden="true">→</span></a></div>`; };
    return `<article class="hcard flik">
      <div class="hc-top"><span class="hc-ic" aria-hidden="true"><img class="flik-logo" src="assets/flik-logo.png" alt="" width="48" height="48"></span>
        <div><h2>${esc(T.flik.name)}</h2><p class="hc-meta">${esc(F.lead)}</p></div></div>
      ${sub('flik')}${sub('flikc')}
    </article>`;
  };
  const b = n => `<span class="mk" aria-hidden="true">${n}</span>`;
  $('home-view').innerHTML = `
    <div class="hero band">
      <div class="hero-in">
        <img class="hero-logo" src="assets/logo.png" alt="Bankart" width="373" height="63">
        <p class="hello">${esc(T.hello)}</p>
        <h1 id="home-h1">${esc(T.h1)}</h1>
        <p class="lead">${esc(T.lead)}</p>
        <div class="hsearch" role="search"><label for="hq">${esc(T.sLabel)}</label>
          <div class="hs-in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="hq" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(T.sPh)}"></div>
          <div class="hres" id="hres" hidden></div></div>
        <p class="hero-date">${esc(UI[L].state)}: ${esc(monthYear(L))}</p>
      </div>
    </div>
    <div class="band pick">
      <h2 class="sec-h">${esc(T.pick)}</h2>
      <div class="hcards">${card('card')}${flikCard()}</div>
      <a class="hfaq" href="#faq-${L}"><span class="hc-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6M12 16.6v.1"/></svg></span>
        <span class="hf-t"><b>${esc(T.faqH)} <em>${(window.BKFAQ?.[L]?.items || []).length}</em></b><span>${esc(T.faqD)}</span></span><span class="hf-go">${esc(T.faqBtn)} →</span></a>
    </div>
    ${aboutBand(L)}
    <div class="band how">
      <h2 class="sec-h">${esc(T.howH)}</h2>
      <p class="sec-lead">${esc(T.howLead)}</p>
      <div class="how-grid">
        <figure class="mock" aria-hidden="true">
          <div class="m-hdr"><span class="m-logo"></span><span class="m-seg">${b(1)}<i class="on">${esc(T.mock[0])}</i><i>${esc(T.mock[1])}</i></span><span class="m-lang">${b(2)}<i class="on">SL</i><i>EN</i></span></div>
          <div class="m-body">
            <div class="m-side">${b(3)}<span class="m-search"></span><span class="ln s"></span><span class="ln"></span><span class="ln on"></span><span class="ln"></span><span class="ln s"></span><span class="ln"></span><span class="ln"></span></div>
            <div class="m-main">${b(4)}<span class="m-h1"></span><span class="ln w"></span><span class="ln w"></span><span class="ln"></span><span class="m-img"></span><span class="ln w"></span><span class="ln"></span><span class="m-pn"><i></i><i></i></span></div>
            <div class="m-rail">${b(5)}<span class="ln s"></span><span class="ln s"></span><span class="m-code"><i></i><i class="k"></i><i></i><i class="k"></i><i></i></span><span class="m-code sm"><i></i><i class="k"></i><i></i></span></div>
          </div>
        </figure>
        <ol class="steps">${T.steps.map(([h, d], i) => `<li><span class="mk">${i + 1}</span><div><h3>${esc(h)}</h3><p>${d}</p></div></li>`).join('')}</ol>
      </div>
      <p class="tip">${esc(T.tip)}</p>
    </div>
    <div class="band">${contactBox(L)}</div>
    <footer class="band hfoot">${esc(UI[L].foot)}</footer>`;
  if ($('about')) wireDocLinks($('about'));
  const hq = $('hq'); let ht;
  hq.addEventListener('input', () => { clearTimeout(ht); ht = setTimeout(() => homeSearch(hq.value), 120); });
  hq.addEventListener('keydown', e => { if (e.key === 'Escape') { hq.value = ''; homeSearch(''); } if (e.key === 'Enter') { const a = $('hres').querySelector('a'); if (a) a.click(); } });
  $('hres').addEventListener('click', e => {
    const a = e.target.closest('a[data-doc]'), m = e.target.closest('.hr-more');
    const fa = e.target.closest('a[data-faq]'), fm = e.target.closest('[data-faqall]');
    if (fa || fm) { e.preventDefault(); state.faqQuery = hq.value; go({ home: false, faq: true, qid: fa ? fa.dataset.faq : null }); return; }
    if (a) { e.preventDefault(); openFromHome(a.dataset.doc, a.dataset.id, hq.value); }
    else if (m) openFromHome(m.dataset.doc, null, hq.value);
  });
}

/* ---------- FAQ hub ---------- */
const contactBox = L => `<aside class="cbox" aria-label="${esc(UI[L].cTitle)}"><span class="cb-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 7 8.5-7"/></svg></span><div><b>${esc(UI[L].cTitle)}</b><p>${esc(UI[L].cText)} <a href="mailto:customer.support@bankart.si">customer.support@bankart.si</a>. <span class="cb-h">${esc(UI[L].cHours)}</span></p></div></aside>`;
const DOC_IC = {
  card: '<svg class="dic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg>',
  flik: '<img class="dic dflik on-dark" src="assets/flik-logo-white.png" alt="" width="18" height="18"><img class="dic dflik on-light" src="assets/flik-logo.png" alt="" width="18" height="18">',
  faq: '<svg class="dic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4"/><path d="M12 17.4h.01"/></svg>'
};
const FAQT = {
  sl: { eye: 'Vprašanja, ki jih morda imate', h1: 'Pogosta vprašanja', sub: 'Odgovori Bankartove podpore na vprašanja spletnih trgovcev. Kliknite vprašanje za odgovor; pod odgovorom je povezava do poglavja v navodilih.',
        filter: 'Poišči med vprašanji', ph: 'npr. refund, Invalid signature, alias', all: 'Vse teme', more: 'Več v navodilih', none: 'Ni vprašanj, ki bi ustrezala iskanju.',
        count: n => `${n} ${n === 1 ? 'vprašanje' : n === 2 ? 'vprašanji' : n < 5 ? 'vprašanja' : 'vprašanj'}`, contact: 'Niste našli odgovora? Pišite na', copy: 'Kopiraj povezavo', copied: 'Povezava kopirana', expand: 'Razširi vse', collapse: 'Skrči vse', sp: 'Poseben razdelek' },
  en: { eye: 'Questions you may have', h1: 'Frequently asked questions', sub: 'Bankart support answers to questions from online merchants. Click a question to see the answer; each answer links to the chapter in the instructions.',
        filter: 'Search the questions', ph: 'e.g. refund, Invalid signature, alias', all: 'All topics', more: 'More in the instructions', none: 'No questions match your search.',
        count: n => `${n} ${n === 1 ? 'question' : 'questions'}`, contact: 'Did not find an answer? Write to', copy: 'Copy link', copied: 'Link copied', expand: 'Expand all', collapse: 'Collapse all', sp: 'Separate section' }
};
const FAQ = () => (window.BKFAQ || {})[state.lang] || { categories: [], items: [] };
let faqCat = 'all';
function faqLinks(it){
  const T = FAQT[state.lang];
  if (!it.links?.length) return '';
  return `<p class="qa-more"><span>${esc(T.more)}:</span> ${it.links.map(l =>
    `<span class="ql"><em class="qd">${esc(l.docName || l.doc)}</em><a data-doc="${esc(l.doc)}" data-to="${esc(l.page)}"${l.anchor ? ` data-anchor="${esc(l.anchor)}"` : ''}>${esc(l.title)}</a></span>`).join('<i class="sep"> · </i>')}</p>`;
}
function renderFaq(){
  const L = state.lang, T = FAQT[L], F = FAQ();
  const byCat = F.categories.map(c => ({ ...c, items: F.items.filter(i => i.cat === c.id) })).filter(c => c.items.length);
  const v = $('faq-view');
  v.innerHTML = `<div class="fh band">
    <aside class="fh-side">
      <p class="faq-eye">${esc(T.eye)}</p>
      <h1 id="faq-h1" class="fh-h1">${esc(T.h1)}</h1>
      <p class="fh-sub">${esc(T.sub)}</p>
      <div class="fh-search" role="search"><label for="fq">${esc(T.filter)}</label>
        <div class="hs-in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="fq" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(T.ph)}"></div></div>
      <nav class="fh-cats" aria-label="${esc(T.all)}">
        <button type="button" data-cat="all" aria-pressed="${faqCat === 'all'}"><span>${esc(T.all)}</span><b>${F.items.length}</b></button>
        ${byCat.map(c => `<button type="button" data-cat="${esc(c.id)}"${c.special ? ' class="sp"' : ''} aria-pressed="${faqCat === c.id}"><span>${esc(c.title)}</span><b>${c.items.length}</b></button>`).join('')}
      </nav>
      <p class="fh-contact">${esc(T.contact)} <a href="mailto:customer.support@bankart.si">customer.support@bankart.si</a> (${esc(UI[L].cHours)})</p>
    </aside>
    <div class="fh-main">
      <div class="fh-tools"><span id="fh-count"></span><button type="button" id="fh-toggle">${esc(T.expand)}</button></div>
      ${byCat.map(c => `<section class="fh-cat${c.special ? ' sp' : ''}" data-cat="${esc(c.id)}" aria-labelledby="fc-${esc(c.id)}">
        <h2 id="fc-${esc(c.id)}">${c.id === 'flik' ? '<img class="flik-logo" src="assets/flik-logo.png" alt="" width="28" height="28">' : ''}${c.special ? `<span class="sp-tag">${esc(T.sp)}</span>` : ''}${esc(c.title)}</h2>${c.intro ? `<div class="sp-intro">${c.intro}</div>` : ''}
        <div class="faq">${c.items.map(it => `<details class="qa" id="${esc(it.id)}" data-cat="${esc(c.id)}">
          <summary><h3>${esc(it.q)}</h3><span class="qa-ic" aria-hidden="true"></span></summary>
          <div class="qa-a">${it.a}${faqLinks(it)}<button type="button" class="qa-copy" data-id="${esc(it.id)}">${esc(T.copy)}</button></div>
        </details>`).join('')}</div></section>`).join('')}
      <p class="fh-none" id="fh-none" hidden>${esc(T.none)}</p>
    </div></div>
    <div class="band">${contactBox(L)}</div>
    <footer class="band hfoot">${esc(UI[L].foot)}</footer>`;
  v.querySelectorAll('.qa-a a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
  wireDocLinks(v);
  const fq = $('fq'); let ft;
  fq.addEventListener('input', () => { clearTimeout(ft); ft = setTimeout(applyFaqFilter, 120); });
  fq.addEventListener('keydown', e => { if (e.key === 'Escape') { fq.value = ''; applyFaqFilter(); } });
  v.querySelector('.fh-cats').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    faqCat = b.dataset.cat;
    v.querySelectorAll('.fh-cats button').forEach(x => x.setAttribute('aria-pressed', x === b));
    applyFaqFilter();
    if (window.innerWidth < 1000) v.querySelector('.fh-main').scrollIntoView({ behavior: 'smooth' }); else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  $('fh-toggle').addEventListener('click', () => {
    const vis = [...v.querySelectorAll('.qa')].filter(d => !d.hidden);
    const open = !vis.every(d => d.open);
    vis.forEach(d => d.open = open); syncToggle();
  });
  v.addEventListener('toggle', e => { if (e.target.classList?.contains('qa')) syncToggle(); }, true);
  v.querySelectorAll('.qa-copy').forEach(b => b.addEventListener('click', () => {
    const url = location.href.split('#')[0] + '#faq-' + state.lang + '-' + b.dataset.id;
    copyText(url).then(ok => { b.textContent = ok ? T.copied : '✕'; setTimeout(() => b.textContent = T.copy, 1600); });
  }));
  applyFaqFilter(true);
  if (state.qid && document.getElementById(state.qid)) {
    const d = document.getElementById(state.qid); d.open = true;
    setTimeout(() => d.scrollIntoView({ block: 'start' }), 30);
  } else if (!state.faqQuery) window.scrollTo(0, 0);
  if (state.faqQuery) { fq.value = state.faqQuery; state.faqQuery = null; applyFaqFilter(); }
}
function syncToggle(){
  const T = FAQT[state.lang], v = $('faq-view');
  const vis = [...v.querySelectorAll('.qa')].filter(d => !d.hidden);
  $('fh-toggle').textContent = vis.length && vis.every(d => d.open) ? T.collapse : T.expand;
}
function applyFaqFilter(initial){
  const v = $('faq-view'), T = FAQT[state.lang], q = ($('fq')?.value || '').trim();
  const { terms } = termsOf(q);
  v.querySelectorAll('mark.hit').forEach(m => m.replaceWith(m.textContent));
  v.querySelectorAll('.qa').forEach(d => d.normalize());
  let n = 0;
  v.querySelectorAll('.qa').forEach(d => {
    const inCat = faqCat === 'all' || d.dataset.cat === faqCat;
    const txt = norm(d.textContent);
    const hit = q.length < 2 || terms.every(w => txt.includes(w));
    d.hidden = !(inCat && hit);
    if (!d.hidden) n++;
    if (!initial) d.open = q.length >= 2 && hit && inCat;
  });
  v.querySelectorAll('.fh-cat').forEach(sec => { sec.hidden = ![...sec.querySelectorAll('.qa')].some(d => !d.hidden); });
  $('fh-none').hidden = n > 0;
  $('fh-count').textContent = T.count(n);
  if (q.length >= 2) v.querySelectorAll('.qa:not([hidden])').forEach(d => markTerms(d, terms));
  syncToggle();
}
function markTerms(root, terms){
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('mark,button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const v = n.nodeValue, nv = norm(v); if (nv.length !== v.length) return;
    const marks = []; terms.forEach(w => { let j = nv.indexOf(w); while (j > -1) { marks.push([j, j + w.length]); j = nv.indexOf(w, j + w.length); } });
    if (!marks.length) return; marks.sort((a, b) => a[0] - b[0]);
    const frag = document.createDocumentFragment(); let last = 0;
    marks.forEach(([a, b]) => { if (a < last) return; frag.append(v.slice(last, a)); const m = document.createElement('mark'); m.className = 'hit'; m.textContent = v.slice(a, b); frag.append(m); last = b; });
    frag.append(v.slice(last)); n.replaceWith(frag);
  });
}
function faqHits(q){
  const { terms } = termsOf(q), tmp = document.createElement('div');
  return FAQ().items.map(it => { tmp.innerHTML = it.a; const text = (it.q + ' ' + tmp.textContent).replace(/\s+/g, ' '), nt = norm(text);
    if (!terms.every(w => nt.includes(w))) return null;
    const at = nt.indexOf(terms[0]);
    return { it, text, at, len: terms[0].length, score: (terms.every(w => norm(it.q).includes(w)) ? 50 : 0) + terms.reduce((a, w) => a + countOf(nt, w), 0) };
  }).filter(Boolean).sort((a, b) => b.score - a.score);
}

/* ---------- search ---------- */
let idxCache = {};
function index(k = key()){
  if (idxCache[k]) return idxCache[k];
  const d = DOCS[k], tmp = document.createElement('div');
  return idxCache[k] = flatPages(d).map(p => { tmp.innerHTML = d.pages?.[p.id] || ''; const text = (p.title + ' ' + tmp.textContent).replace(/\s+/g, ' '); return { p, text, nt: norm(text) }; });
}
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const termsOf = q => { const n = norm(q.trim()); const t = n.split(/\s+/).filter(w => w.length > 1); return { phrase: n, terms: t.length ? t : [n] }; };
function countOf(hay, needle){ let n = 0, pos = hay.indexOf(needle); while (pos > -1) { n++; pos = hay.indexOf(needle, pos + needle.length); } return n; }
function findHits(k, q){
  const { phrase, terms } = termsOf(q);
  return index(k).map(({ p, text, nt }) => {
    if (!terms.every(w => nt.includes(w))) return null;
    const pc = countOf(nt, phrase), tc = terms.reduce((a, w) => a + countOf(nt, w), 0);
    const tTitle = norm(p.title), inTitle = terms.every(w => tTitle.includes(w)) ? 50 : 0;
    const at = pc ? nt.indexOf(phrase) : nt.indexOf(terms[0]);
    return { p, text, at, len: pc ? phrase.length : terms[0].length, score: inTitle + pc * 5 + tc };
  }).filter(Boolean).sort((a, b) => b.score - a.score);
}
function snippetOf(h, q){
  const { terms } = termsOf(q);
  const s = Math.max(0, h.at - 50), snip = h.text.slice(s, h.at + h.len + 80), ns = norm(snip);
  const marks = [];
  terms.forEach(w => { let j = ns.indexOf(w); while (j > -1) { marks.push([j, j + w.length]); j = ns.indexOf(w, j + w.length); } });
  marks.sort((a, b) => a[0] - b[0]);
  let out = '', last = 0;
  marks.forEach(([a, b]) => { if (a < last) return; out += esc(snip.slice(last, a)) + '<mark>' + esc(snip.slice(a, b)) + '</mark>'; last = b; });
  return (s ? '… ' : '') + out + esc(snip.slice(last)) + ' …';
}
function resultLink(doc, lang, h, q){
  return `<a href="#${doc}-${lang}-${esc(h.p.id)}" data-doc="${doc}" data-id="${esc(h.p.id)}"><b>${h.p.num ? esc(h.p.num) + ' ' : ''}${esc(h.p.title)}</b><span>${snippetOf(h, q)}</span></a>`;
}
function search(q){
  query = q.trim();
  const res = $('results'), nav = $('nav'), t = UI[state.lang];
  if (query.length < 2) { res.hidden = true; nav.hidden = false; query = ''; return; }
  const order = [state.doc, ...['card', 'flik', 'flikc'].filter(x => x !== state.doc)];
  const groups = order.map(doc => ({ doc, hits: findHits(doc + '-' + state.lang, query) })).filter(g => g.hits.length);
  const fh = faqHits(query);
  const total = groups.reduce((a, g) => a + g.hits.length, 0) + fh.length;
  const name = doc => doc === 'card' ? t.card : doc === 'flikc' ? 'Flik Connect' : 'Flik – ' + FP[state.lang].flik.short;
  nav.hidden = true; res.hidden = false;
  res.innerHTML = `<div class="cnt">${total ? t.results(total) : t.none}</div>`
    + groups.map((g, gi) => `<div class="rg"><div class="rg-h${gi && g.doc !== state.doc ? ' other' : ''}">${esc(name(g.doc))} <span>${g.hits.length}</span></div>` + g.hits.slice(0, g.doc === state.doc ? 50 : 6).map(h => resultLink(g.doc, state.lang, h, query)).join('') + '</div>').join('')
    + (fh.length ? `<div class="rg"><div class="rg-h other">${esc(t.faq)} <span>${fh.length}</span></div>` + fh.slice(0, 6).map(h => `<a href="#faq-${state.lang}-${esc(h.it.id)}"><b>${esc(h.it.q)}</b></a>`).join('') + '</div>' : '');
}
function markHits(root, q){
  const { terms } = termsOf(q); let first = null;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('pre,script,.cs-ref,mark') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const v = n.nodeValue, nv = norm(v);
    if (nv.length !== v.length) return;
    const marks = [];
    terms.forEach(w => { let j = nv.indexOf(w); while (j > -1) { marks.push([j, j + w.length]); j = nv.indexOf(w, j + w.length); } });
    if (!marks.length) return;
    marks.sort((a, b) => a[0] - b[0]);
    const frag = document.createDocumentFragment(); let last = 0;
    marks.forEach(([a, b]) => { if (a < last) return; frag.append(v.slice(last, a)); const m = document.createElement('mark'); m.className = 'hit'; m.textContent = v.slice(a, b); frag.append(m); first = first || m; last = b; });
    frag.append(v.slice(last)); n.replaceWith(frag);
  });
  root.querySelectorAll('details').forEach(d => { if (d.querySelector('mark.hit')) d.open = true; });
  if (first) setTimeout(() => first.scrollIntoView({ block: 'center' }), 30); else window.scrollTo(0, 0);
}
let st;
$('q').addEventListener('input', e => { clearTimeout(st); st = setTimeout(() => search(e.target.value), 120); });
$('q').addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; search(''); e.target.blur(); } });
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const el = document.activeElement; if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return;
  const box = !$('wrap').hidden ? $('q') : $('hq'); if (!box) return;
  e.preventDefault(); if ($('wrap').hidden === false && innerWidth < 1000) document.body.classList.add('nav-open'); box.focus(); box.select();
});

/* search from the home page: both documents of the current language */
function homeSearch(q){
  const box = $('hres'); if (!box) return;
  const T = HOME[state.lang], qq = q.trim();
  if (qq.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
  const groups = ['card', 'flik', 'flikc'].map(doc => ({ doc, hits: findHits(doc + '-' + state.lang, qq) }));
  const fh = faqHits(qq);
  const total = groups.reduce((a, g) => a + g.hits.length, 0) + fh.length;
  box.hidden = false;
  box.innerHTML = total ? groups.filter(g => g.hits.length).map(g => `<div class="hr-g"><div class="hr-h">${esc(g.doc === 'card' ? T.card.name : g.doc === 'flikc' ? 'Flik Connect' : 'Flik – ' + FP[state.lang].flik.short)} <span>${g.hits.length}</span></div>${g.hits.slice(0, 8).map(h => resultLink(g.doc, state.lang, h, qq)).join('')}${g.hits.length > 8 ? `<button type="button" class="hr-more" data-doc="${g.doc}">${esc(T.more(g.hits.length - 8))}</button>` : ''}</div>`).join('')
    + (fh.length ? `<div class="hr-g"><div class="hr-h">${esc(UI[state.lang].faq)} <span>${fh.length}</span></div>${fh.slice(0, 6).map(h => `<a href="#faq-${state.lang}-${esc(h.it.id)}" data-faq="${esc(h.it.id)}"><b>${esc(h.it.q)}</b><span>${snippetOf(h, qq)}</span></a>`).join('')}${fh.length > 6 ? `<button type="button" class="hr-more" data-faqall="1">${esc(T.more(fh.length - 6))}</button>` : ''}</div>` : '')
    : `<p class="hr-none">${esc(UI[state.lang].none)}</p>`;
}
function openFromHome(doc, id, q){
  go({ home: false, faq: false, doc, page: id || null });
  $('q').value = q; search(q);
  if (id) markHits($('content'), q);
}


/* ---------- Flik: choice between Flik P2eM on the Payment Gateway and Flik Connect ---------- */
const isFlik = doc => doc === 'flik' || doc === 'flikc';
const FP = {
  sl: {
    h: 'Flik – izberite rešitev', lead: 'Flik plačila na spletu lahko trgovec uvede na dva načina. Izberite rešitev, ki jo uporabljate ali uvajate – navodila se razlikujejo.',
    open: 'Odpri navodila', who: 'Za koga:', unsure: 'Niste prepričani?', cmp: 'Primerjava obeh rešitev', faq: 'Pogosta vprašanja o Fliku', remember: 'Zapomni si mojo izbiro', close: 'Zapri', sysLabel: 'Flik rešitev',
    flik: { tag: 'Obstoječa rešitev', title: 'Flik P2eM na Payment Gatewayu', short: 'P2eM na Payment Gatewayu',
      desc: 'Flik kot dodatna plačilna metoda v Bankartovem Payment Gatewayu – isti API, portal in postopki kot pri kartičnih plačilih.',
      pts: ['Flik plačila (P2eM) s preusmeritvijo ali brez nje', 'Payment Gateway portal in API', 'Testiranje s simulatorjem, prehod v produkcijo'],
      who: 'trgovce, ki že uporabljajo Payment Gateway ali želijo kartice in Flik na enem mestu.' },
    flikc: { tag: 'Novo', title: 'Flik Connect', short: 'Flik Connect',
      desc: 'Samostojni Flik API prek Bankartovega Developer portala (developer.bankart.si) – z dostopom ClientID/ClientSecret in podpisovanjem s Hash Key.',
      pts: ['Flik plačila (P2eM): spletna trgovina, prodajno mesto, Out-of-Band', 'Izplačila (B2P): vračilo kupnine in izplačilo', 'Soglasja in Flik Express plačila, sandbox okolje'],
      who: 'trgovce in denarnice, ki želijo neposredno Flik integracijo, izplačila ali ponavljajoča se plačila.' },
    cmpRows: [
      ['', 'Flik P2eM na Payment Gatewayu', 'Flik Connect'],
      ['Integracija', 'Bankartov Payment Gateway (isti API kot pri kartičnih plačilih)', 'Flik Connect API na Bankartovem Developer portalu'],
      ['Dostop', 'podatki za povezavo iz Payment Gateway portala', 'račun in aplikacija na Developer portalu (ClientID, ClientSecret), Hash Key za podpisovanje'],
      ['Plačila (P2eM)', 'spletna trgovina – s preusmeritvijo ali brez nje', 'spletna trgovina, fizično prodajno mesto, Out-of-Band'],
      ['Vračila in izplačila', 'vračilo kupnine v Payment Gateway portalu', 'API: vračilo kupnine (Refund) in izplačilo (Payout)'],
      ['Soglasja, Flik Express', '–', 'da'],
      ['Testiranje', 'simulator v Payment Gatewayu', 'sandbox okolje']
    ]
  },
  en: {
    h: 'Flik – choose your solution', lead: 'A merchant can introduce online Flik payments in two ways. Choose the solution you use or are introducing – the instructions differ.',
    open: 'Open the instructions', who: 'For:', unsure: 'Not sure?', cmp: 'Compare the two solutions', faq: 'Flik FAQ', remember: 'Remember my choice', close: 'Close', sysLabel: 'Flik solution',
    flik: { tag: 'Existing solution', title: 'Flik P2eM on the Payment Gateway', short: 'P2eM on the Payment Gateway',
      desc: 'Flik as an additional payment method in Bankart’s Payment Gateway – the same API, portal and procedures as for card payments.',
      pts: ['Flik payments (P2eM) with or without redirection', 'Payment Gateway portal and API', 'Testing with the simulator, going live'],
      who: 'merchants who already use the Payment Gateway or want cards and Flik in one place.' },
    flikc: { tag: 'New', title: 'Flik Connect', short: 'Flik Connect',
      desc: 'A standalone Flik API via Bankart’s Developer portal (developer.bankart.si) – with ClientID/ClientSecret access and request signing with a Hash Key.',
      pts: ['Flik payments (P2eM): online shop, point of sale, Out-of-Band', 'Payouts (B2P): refund and payout', 'Consents and Flik Express payments, sandbox environment'],
      who: 'merchants and wallets that want a direct Flik integration, payouts or recurring payments.' },
    cmpRows: [
      ['', 'Flik P2eM on the Payment Gateway', 'Flik Connect'],
      ['Integration', 'Bankart’s Payment Gateway (the same API as for card payments)', 'Flik Connect API on Bankart’s Developer portal'],
      ['Access', 'connection data from the Payment Gateway portal', 'account and application on the Developer portal (ClientID, ClientSecret), Hash Key for signing'],
      ['Payments (P2eM)', 'online shop – with or without redirection', 'online shop, physical point of sale, Out-of-Band'],
      ['Refunds and payouts', 'refund in the Payment Gateway portal', 'API: refund and payout'],
      ['Consents, Flik Express', '–', 'yes'],
      ['Testing', 'simulator in the Payment Gateway', 'sandbox environment']
    ]
  }
};
const FP_IC = {
  flik: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M7 14h4"/></svg>',
  flikc: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M9 7H6a5 5 0 0 0 0 10h3M15 7h3a5 5 0 0 1 0 10h-3M8 12h8"/></svg>'
};
function openFlikPicker(){
  const F = FP[state.lang], dlg = $('fpick');
  const rem = store.get('bk-flik') !== 'none';
  const card = k => `<button type="button" class="fp-card ${k}" data-pick="${k}">
      <span class="fp-tag ${k === 'flikc' ? 'new' : 'old'}">${esc(F[k].tag)}</span>
      <h3><span class="ico" aria-hidden="true">${FP_IC[k]}</span>${esc(F[k].title)}</h3>
      <p>${esc(F[k].desc)}</p>
      <ul>${F[k].pts.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <span class="fp-for"><b>${esc(F.who)}</b> ${esc(F[k].who)}</span>
      <span class="fp-go">${esc(F.open)} <span aria-hidden="true">→</span></span></button>`;
  const r = F.cmpRows;
  dlg.innerHTML = `<div class="fpick">
    <button type="button" class="x" data-close aria-label="${esc(F.close)}">×</button>
    <div class="fp-head"><img class="flik-logo" src="assets/flik-logo.png" alt="" width="44" height="44"><h2 id="fp-h">${esc(F.h)}</h2></div>
    <p class="fp-lead">${esc(F.lead)}</p>
    <div class="fp-cards">${card('flik')}${card('flikc')}</div>
    <div class="fp-cmp" id="fp-cmp" hidden><table><thead><tr>${r[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.slice(1).map(row => `<tr><th scope="row">${esc(row[0])}</th><td>${esc(row[1])}</td><td>${esc(row[2])}</td></tr>`).join('')}</tbody></table></div>
    <div class="fp-foot"><span>${esc(F.unsure)} <button type="button" class="lnk" data-cmp aria-expanded="false" aria-controls="fp-cmp">${esc(F.cmp)}</button> · <a href="#faq-${state.lang}" data-faqflik>${esc(F.faq)}</a></span>
      <label><input type="checkbox" id="fp-rem"${rem ? ' checked' : ''}> ${esc(F.remember)}</label></div>
  </div>`;
  if (!dlg.open) dlg.showModal();
  dlg.querySelector('.fp-card')?.focus();
}
(() => {
  const dlg = $('fpick');
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-close]')) { dlg.close(); return; }
    const c = e.target.closest('[data-cmp]');
    if (c) { const box = $('fp-cmp'); box.hidden = !box.hidden; c.setAttribute('aria-expanded', !box.hidden); if (!box.hidden) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (e.target.closest('[data-faqflik]')) { e.preventDefault(); dlg.close(); clearSearch(); go({ home: false, faq: true, qid: null }); faqCat = 'flik'; renderFaq(); return; }
    const p = e.target.closest('[data-pick]');
    if (p) { store.set('bk-flik', $('fp-rem').checked ? p.dataset.pick : 'none'); dlg.close(); openDoc(p.dataset.pick); }
  });
  dlg.addEventListener('change', e => { if (e.target.id === 'fp-rem' && !e.target.checked) store.set('bk-flik', 'none'); });
})();

/* ---------- controls ---------- */
$('doc-switch').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.doc === 'faq') { if (!state.faq) { clearSearch(); go({ home: false, faq: true, qid: null }); } return; }
  if (b.dataset.doc === 'flik') { const rem = store.get('bk-flik'); if (rem && (rem === 'flik' || rem === 'flikc') && (state.home || state.faq || !isFlik(state.doc))) openDoc(rem); else openFlikPicker(); return; }
  if (state.home || state.faq || b.dataset.doc !== state.doc) openDoc(b.dataset.doc); });
function openDoc(doc){ idxCache = {}; clearSearch(); go({ home: false, faq: false, doc, page: null }); }
$('flik-sys').addEventListener('click', e => { const a = e.target.closest('a[data-sys]'); if (!a) return; e.preventDefault(); store.set('bk-flik', a.dataset.sys); if (a.dataset.sys !== state.doc) openDoc(a.dataset.sys); });
$('lang-switch').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.lang !== state.lang) { clearSearch(); go({ lang: b.dataset.lang }); } });
$('home').addEventListener('click', e => { e.preventDefault(); clearSearch(); go({ home: true, faq: false }); });
function clearSearch(){ $('q').value = ''; search(''); }
function closeNav(){ document.body.classList.remove('nav-open'); $('menu-btn').setAttribute('aria-expanded', 'false'); }
$('menu-btn').addEventListener('click', () => { const o = document.body.classList.toggle('nav-open'); $('menu-btn').setAttribute('aria-expanded', o); if (o) $('q').focus({ preventScroll: true }); });
$('scrim').addEventListener('click', closeNav);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeNav();
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); (state.home ? $('hq') : $('q'))?.focus(); }
});
/* ---------- zoomable lightbox ---------- */
const Z = { s: 1, x: 0, y: 0, fit: 1, max: 4, w: 0, h: 0, ptr: new Map(), moved: false, pinch: null };
function zApply(anim){ const im = $('lb-img'); im.style.transition = anim ? 'transform .18s ease' : 'none'; im.style.transform = `translate(${Z.x}px,${Z.y}px) scale(${Z.s})`; $('lb-pct').textContent = Math.round(Z.s / Z.fit * 100) + ' %'; $('lb-out').disabled = Z.s <= Z.fit * 1.001; $('lb-in').disabled = Z.s >= Z.max * .999; $('lb-stage').classList.toggle('zoomed', Z.s > Z.fit * 1.001); }
function zClamp(){ const st = $('lb-stage').getBoundingClientRect(), w = Z.w * Z.s, h = Z.h * Z.s;
  Z.x = w <= st.width ? (st.width - w) / 2 : Math.min(0, Math.max(st.width - w, Z.x));
  Z.y = h <= st.height ? (st.height - h) / 2 : Math.min(0, Math.max(st.height - h, Z.y)); }
function zTo(s, cx, cy, anim){ const st = $('lb-stage').getBoundingClientRect(); if (cx == null) { cx = st.width / 2; cy = st.height / 2; }
  s = Math.min(Z.max, Math.max(Z.fit, s)); Z.x = cx - (cx - Z.x) * s / Z.s; Z.y = cy - (cy - Z.y) * s / Z.s; Z.s = s; zClamp(); zApply(anim); }
function zFit(anim){ const st = $('lb-stage').getBoundingClientRect(); Z.fit = Math.min((st.width - 24) / Z.w, (st.height - 24) / Z.h);
  Z.max = Math.max(Z.fit * 4, 2); Z.s = Z.fit; Z.x = 0; Z.y = 0; zClamp(); zApply(anim); }
function openLb(img){ const lb = $('lb'), im = $('lb-img');
  const go = () => { Z.w = im.naturalWidth || 1; Z.h = im.naturalHeight || 1; im.style.width = Z.w + 'px'; im.style.height = Z.h + 'px'; zFit(false); };
  im.onload = go; im.src = img.src; im.alt = img.alt;
  try { lb.showModal(); } catch(e) {}
  if (im.complete && im.naturalWidth) go(); }
(() => { const st = $('lb-stage'), lb = $('lb');
  $('lb-x').addEventListener('click', () => lb.close());
  $('lb-in').addEventListener('click', () => zTo(Z.s * 1.6, null, null, true));
  $('lb-out').addEventListener('click', () => zTo(Z.s / 1.6, null, null, true));
  $('lb-fit').addEventListener('click', () => zFit(true));
  const rel = e => { const r = st.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  st.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = rel(e); zTo(Z.s * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), x, y, false); }, { passive: false });
  st.addEventListener('dblclick', e => { const [x, y] = rel(e); if (Z.s > Z.fit * 1.05) zFit(true); else zTo(Math.max(Z.fit * 2.5, Math.min(1, Z.max)), x, y, true); });
  st.addEventListener('pointerdown', e => { if (e.button > 0) return; Z.down = e.target; Z.ptr.set(e.pointerId, rel(e)); Z.moved = false; if (e.pointerType !== 'mouse') st.setPointerCapture(e.pointerId);
    if (Z.ptr.size === 2) { const [a, b] = [...Z.ptr.values()]; Z.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: Z.s }; } });
  st.addEventListener('pointermove', e => { if (!Z.ptr.has(e.pointerId)) return; const p = rel(e), q = Z.ptr.get(e.pointerId);
    if (Z.ptr.size === 2 && Z.pinch) { Z.ptr.set(e.pointerId, p); const [a, b] = [...Z.ptr.values()];
      zTo(Z.pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / Z.pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, false); Z.moved = true; return; }
    const dx = p[0] - q[0], dy = p[1] - q[1]; if (!Z.moved && Math.abs(dx) + Math.abs(dy) > 2) { Z.moved = true; try { st.setPointerCapture(e.pointerId); } catch(_) {} }
    Z.ptr.set(e.pointerId, p); Z.x += dx; Z.y += dy; zClamp(); zApply(false); });
  const up = e => { Z.ptr.delete(e.pointerId); if (Z.ptr.size < 2) Z.pinch = null; };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('click', e => { if (!Z.moved && Z.down === st) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === '+' || e.key === '=') zTo(Z.s * 1.6, null, null, true); else if (e.key === '-') zTo(Z.s / 1.6, null, null, true); else if (e.key === '0') zFit(true); });
  addEventListener('resize', () => { if (lb.open) zFit(false); });
})();

/* ---------- small API for assets/assist.js (Bankart Assist) ---------- */
window.BK = { get state(){ return state; }, esc, wireDocLinks, onRender: null };

/* ---------- start ---------- */
const h = parseHash();
if (h) state = { ...state, ...h };
else {
  state.home = true; state.faq = false;
  const saved = store.get('bk-lang');
  state.lang = saved || ((navigator.language || 'sl').toLowerCase().startsWith('sl') ? 'sl' : 'en');
}
go(state, false);
}
