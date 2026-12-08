/* Bankart Assist – a chat-style helper that answers from the instructions and the FAQ.
   Everything runs in the browser: no server, no AI, nothing is sent anywhere. It only shows
   existing text (an FAQ answer or a passage of the instructions) with a link to the source;
   when nothing matches well enough it offers an e-mail to Bankart support with the question filled in. */
(() => {
const BK = window.BK; if (!BK) return;
const SUPPORT = 'customer.support@bankart.si';
const T = {
  sl: { name: 'Bankart Assist', fabSub: 'Vprašajte o navodilih', sub: 'Odgovori iz navodil in pogostih vprašanj',
    hello: 'Pozdravljeni! Sem Bankart Assist. Vprašajte me o kartičnih plačilih, Fliku ali Flik Connect – odgovor poiščem v navodilih in pogostih vprašanjih.',
    chips: ['Kako narediti vračilo?', 'Kje dobim API ključ?', 'Testne kartice'],
    ph: 'Vpišite vprašanje …', send: 'Pošlji', close: 'Zapri', reset: 'Nov pogovor',
    note: 'Ne vnašajte kartičnih ali osebnih podatkov. Vprašanja ne zapustijo vašega brskalnika.',
    none: 'Tega v navodilih nisem našel. 🤔 Pišite Bankartovi podpori – vaše vprašanje bo že vpisano v e-pošto.',
    maybe: 'Natančnega odgovora nisem našel. Morda vam pomaga:',
    read: 'Preberi v navodilih', faqAll: 'Celoten odgovor v FAQ', faqOpen: 'Odpri v pogostih vprašanjih', faq: 'Pogosta vprašanja', rel: 'Sorodno',
    ask: 'Vprašaj podporo', notHelp: 'Ni pomagalo?', short: 'Napišite malo več – npr. »Kako izvedem delno vračilo?«',
    pan: 'Videti je, da sporočilo vsebuje številko kartice. Kartičnih podatkov tu ne vnašajte – sporočila nisem obdelal.',
    subj: 'Vprašanje iz navodil Payment Gateway',
    body: (q, url) => `Pozdravljeni,\n\nv navodilih za Payment Gateway nisem našel odgovora na vprašanje:\n\n»${q}«\n\nStran, s katere sprašujem: ${url}\n\nTrgovec / podjetje:\nKontaktna oseba in telefon:\n` },
  en: { name: 'Bankart Assist', fabSub: 'Ask about the instructions', sub: 'Answers from the instructions and FAQ',
    hello: "Hello! I'm Bankart Assist. Ask me about card payments, Flik or Flik Connect – I'll look for the answer in the instructions and the FAQ.",
    chips: ['How do I make a refund?', 'Where do I get the API key?', 'Test cards'],
    ph: 'Type your question …', send: 'Send', close: 'Close', reset: 'New conversation',
    note: "Don't enter card or personal data. Your questions never leave your browser.",
    none: "I couldn't find this in the instructions. 🤔 Write to Bankart support – your question will already be in the e-mail.",
    maybe: "I didn't find an exact answer. This may help:",
    read: 'Read in the instructions', faqAll: 'Full answer in the FAQ', faqOpen: 'Open in the FAQ', faq: 'FAQ', rel: 'Related',
    ask: 'Ask support', notHelp: "Didn't help?", short: 'Please write a little more – e.g. "How do I make a partial refund?"',
    pan: "It looks like your message contains a card number. Please don't enter card data here – I didn't process the message.",
    subj: 'Question from the Payment Gateway instructions',
    body: (q, url) => `Hello,\n\nI couldn't find the answer to this question in the Payment Gateway instructions:\n\n"${q}"\n\nPage I was on: ${url}\n\nMerchant / company:\nContact person and phone:\n` }
};
const IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>';

/* ---------- text processing ---------- */
const STOP = new Set(('kako kaj kje kdaj zakaj ali je so se sem si smo ste da ne in ter pa za na v vi vas vam nas mi me jaz ti to ta te tega temu tem tej teh ki kot ko pri po od do iz z s k h o bo bi lahko moram moramo mora treba potrebno potrebujem rad rada zelim zelimo hocem kateri katera katere katero kateri koliko mogoce prosim hvala lep pozdrav zdravo pozdravljeni kaksna kaksen kaksno kaksne naredim narediti naredimo naredi izvedem izvesti uredim urediti dobim dobimo dobiti najdem najti nastavim nastaviti uporabim uporabiti deluje pomeni obstaja ' +
  'what how where when why who which can could do does did is are was were be been the a an of to in on for with and or my our your you we i it this that there from at by as me us about need want get got any some please thanks hello hi make made find set use work works mean means does exist').split(' '));
const SYN = [
  ['vracilo', 'vracila', 'refund', 'povracilo'], ['storno', 'stornacija', 'void', 'preklic'], ['zajem', 'capture'],
  ['predavtorizacija', 'preauthorize', 'preauthorization'], ['kljuc', 'key', 'apikey', 'secret'], ['geslo', 'password'],
  ['kartica', 'kartice', 'card'], ['testne', 'testni', 'test', 'testiranje', 'testing'], ['postback', 'callback', 'obvestilo'],
  ['napaka', 'napake', 'error'], ['portal', 'gateway'], ['produkcija', 'produkcijo', 'produkcijsko', 'production', 'live'],
  ['ponavljajoce', 'recurring', 'register'], ['obroki', 'instalments', 'installments'], ['povezava', 'link'],
  ['uporabnik', 'user'], ['vidim', 'videti', 'pregled', 'pregledam', 'seznam', 'see', 'view', 'overview'], ['cena', 'cenik', 'provizija', 'stroski', 'strosek', 'price', 'fee', 'fees', 'cost', 'costs', 'commission'], ['transakcija', 'transakcije', 'transaction']
].map(g => g.map(w => stem(w)));
function stem(w){ return w.length <= 4 ? w : w.slice(0, Math.max(4, w.length - 3)); }
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đ]/g, 'd');
const words = s => norm(s).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !STOP.has(w));
const toks = s => words(s).map(stem);

/* ---------- knowledge base: FAQ answers + sections of every page ---------- */
const KB = {};
function plain(el){ return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
function build(L){
  if (KB[L]) return KB[L];
  const units = [], tmp = document.createElement('div');
  (window.BKFAQ?.[L]?.items || []).forEach(it => {
    tmp.innerHTML = it.a;
    units.push({ kind: 'faq', it, title: it.q, text: plain(tmp), blocks: [] });
  });
  ['card', 'flik', 'flikc'].forEach(doc => {
    const d = window.BKDOCS?.[doc + '-' + L]; if (!d) return;
    d.meta.chapters.forEach(ch => ch.pages.forEach(p => {
      if (!ch.num && p.id !== 'quickstart') return; /* skip the change log */
      tmp.innerHTML = d.pages?.[p.id] || '';
      tmp.querySelectorAll('pre,script,style,.cs,.callout.contact,.illo,button,.ck-bar').forEach(x => x.remove());
      let cur = { kind: 'doc', doc, docName: d.meta.short, page: p, head: '', anchor: '', blocks: [] };
      const push = () => { const text = cur.blocks.join(' '); if (text.length > 30) units.push({ ...cur, title: (p.num ? p.num + ' ' : '') + p.title + (cur.head ? ' › ' + cur.head : ''), text }); };
      tmp.querySelectorAll('h2,h3,h4,p,li,td,th,dt,dd,summary,figcaption').forEach(el => {
        if (/^H[234]$/.test(el.tagName)) { push(); cur = { ...cur, head: plain(el), anchor: el.id || '', blocks: [] }; return; }
        if (el.closest('li,td') && el.tagName === 'P') return; /* nested: counted with its parent */
        if (el.tagName === 'LI' && el.parentElement.closest('li')) return;
        const t = plain(el); if (t) cur.blocks.push(t);
      });
      push();
    }));
  });
  /* BM25 statistics */
  const df = new Map(); let total = 0;
  units.forEach(u => {
    u.tf = new Map(); toks(u.text).forEach(w => u.tf.set(w, (u.tf.get(w) || 0) + 1));
    u.tt = new Set(toks(u.title)); u.len = [...u.tf.values()].reduce((a, b) => a + b, 0) || 1; total += u.len;
    new Set([...u.tf.keys(), ...u.tt]).forEach(w => df.set(w, (df.get(w) || 0) + 1));
  });
  return KB[L] = { units, df, vocab: [...df.keys()], avg: total / units.length, N: units.length };
}

/* terms of the question: each term is a group of index words it matches (prefix variants + synonyms) */
function terms(q, kb){
  const seen = new Set(), out = [];
  toks(q).forEach(s => {
    if (seen.has(s)) return; seen.add(s);
    const g = new Map();
    const add = (st, w) => kb.vocab.forEach(v => { if (v === st || (st.length >= 4 && v.length >= 4 && (v.startsWith(st) || st.startsWith(v)))) g.set(v, Math.max(g.get(v) || 0, w)); });
    add(s, 1);
    SYN.forEach(grp => { if (grp.some(x => x === s || (s.length >= 4 && (x.startsWith(s) || s.startsWith(x))))) grp.forEach(x => add(x, .8)); });
    out.push({ s, g });
  });
  return out;
}
function rank(q, L){
  const kb = build(L), ts = terms(q, kb); if (!ts.length) return { ts, hits: [] };
  const idf = w => Math.log(1 + (kb.N - (kb.df.get(w) || 0) + .5) / ((kb.df.get(w) || 0) + .5));
  const tIdf = ts.map(t => t.g.size ? Math.max(...[...t.g.keys()].map(idf)) : Math.log(1 + (kb.N + .5) / .5)); /* a word that is nowhere in the instructions counts as very specific */
  const hits = kb.units.map(u => {
    let score = 0, cov = 0, wcov = 0;
    ts.forEach((t, i) => {
      let best = 0, inT = false;
      t.g.forEach((w, v) => {
        const f = u.tf.get(v) || 0, titled = u.tt.has(v);
        if (!f && !titled) return;
        const bm = f ? idf(v) * (f * 2.2) / (f + 1.2 * (.25 + .75 * u.len / kb.avg)) : 0;
        best = Math.max(best, w * (bm + (titled ? idf(v) * 1.6 : 0))); inT = inT || titled;
      });
      if (best) { score += best; cov++; wcov += tIdf[i]; }
    });
    if (!score) return null;
    /* prefer what belongs to the instructions the reader is in (card vs. Flik) */
    const here = BK.state.home || BK.state.faq ? null : BK.state.doc, flikHere = here === 'flik' || here === 'flikc';
    if (u.kind === 'faq') score *= 1.25 * (!here ? 1 : (u.it.cat === 'flik') === flikHere ? 1.15 : .8);
    else if (here) score *= u.doc === here ? 1.2 : (u.doc !== 'card') === flikHere ? 1.1 : .85;
    const sumIdf = tIdf.reduce((a, b) => a + b, 0) || 1;
    return { u, score: score * (.4 + .6 * cov / ts.length), cov: cov / ts.length, wcov: wcov / sumIdf };
  }).filter(Boolean).sort((a, b) => b.score - a.score);
  return { ts, hits };
}

/* ---------- rendering of answers ---------- */
const esc = BK.esc;
function bestPassage(u, ts){
  const score = t => { const n = new Set(toks(t)); let s = 0; ts.forEach(x => { for (const v of x.g.keys()) if (n.has(v)) { s++; break; } }); return s; };
  let bi = 0, bs = -1; u.blocks.forEach((b, i) => { const s = score(b); if (s > bs) { bs = s; bi = i; } });
  let out = u.blocks[bi] || u.text;
  if (out.length < 160 && u.blocks[bi + 1]) out += ' ' + u.blocks[bi + 1];
  if (out.length > 420) { const cut = out.lastIndexOf('. ', 400); out = out.slice(0, cut > 200 ? cut + 1 : 400) + ' …'; }
  return out;
}
function mark(text, ts){
  const all = [...new Set(ts.flatMap(t => [...t.g.keys()]))].filter(w => w.length > 2);
  if (!all.length) return esc(text);
  return text.split(/(\s+)/).map(w => { const n = norm(w).replace(/[^a-z0-9]/g, ''); return n && all.some(v => n.startsWith(v)) ? '<mark>' + esc(w) + '</mark>' : esc(w); }).join('');
}
function linkOf(u, L, label){
  if (u.kind === 'faq') return `<a href="#faq-${L}-${esc(u.it.id)}" data-go>${esc(label || u.it.q)}</a>`;
  return `<a data-doc="${u.doc}" data-to="${esc(u.page.id)}"${u.anchor ? ` data-anchor="${esc(u.anchor)}"` : ''} data-go>${esc(label || u.title)}</a>`;
}
function srcName(u, L){ return u.kind === 'faq' ? T[L].faq : u.docName; }
function mailto(q, L){
  const t = T[L], url = location.href;
  return `mailto:${SUPPORT}?subject=${encodeURIComponent(t.subj)}&body=${encodeURIComponent(t.body(q, url).replace(/\n/g, '\r\n'))}`;
}
function askBtn(q, L, small){
  return small ? `<p class="ba-help">${esc(T[L].notHelp)} <a href="${esc(mailto(q, L))}">✉️ ${esc(T[L].ask)}</a></p>`
    : `<a class="ba-mail" href="${esc(mailto(q, L))}">✉️ ${esc(T[L].ask)}</a>`;
}
const PAN = /(?:\d[ -]?){13,19}/;
function answer(q, L){
  const t = T[L];
  if (PAN.test(q.replace(/[^\d -]/g, ' '))) return { html: esc(t.pan), scrub: true };
  const { ts, hits } = rank(q, L);
  if (!ts.length) return { html: esc(t.short) };
  const top = hits[0];
  const strong = top && top.cov >= (ts.length <= 3 ? 1 : .66) && top.wcov >= .6 && (ts.length > 1 || top.u.tt.size && [...ts[0].g.keys()].some(v => top.u.tt.has(v)) || top.score > 3);
  /* related: other pages/questions, one per target */
  const seen = new Set(), rel = [];
  hits.forEach(h => { const id = h.u.kind === 'faq' ? 'f' + h.u.it.id : h.u.doc + h.u.page.id; if (seen.has(id)) return; seen.add(id); if (h !== top && h.cov >= .5) rel.push(h); });
  const relLinks = list => list.slice(0, 3).map(h => `<li><em>${esc(srcName(h.u, L))}</em> ${linkOf(h.u, L)}</li>`).join('');
  if (strong) {
    const u = top.u; let body;
    if (u.kind === 'faq') {
      const tmp = document.createElement('div'); tmp.innerHTML = u.it.a;
      const kids = [...tmp.children]; let len = 0, keep = [];
      for (const k of kids) { keep.push(k.outerHTML); len += k.textContent.length; if (len > 650) break; }
      body = `<p class="ba-q">${esc(u.it.q)}</p><div class="ba-a">${keep.join('')}</div>`
        + `<p class="ba-src">📖 ${linkOf(u, L, kids.length > keep.length ? t.faqAll + ' →' : t.faqOpen)}`
        + (u.it.links?.length ? ' · ' + u.it.links.slice(0, 2).map(l => `<a data-doc="${esc(l.doc)}" data-to="${esc(l.page)}"${l.anchor ? ` data-anchor="${esc(l.anchor)}"` : ''} data-go>${esc(l.title)}</a>`).join(' · ') : '') + '</p>';
    } else {
      body = `<p class="ba-q">${esc(u.title)}</p><p class="ba-a">${mark(bestPassage(u, ts), ts)}</p>`
        + `<p class="ba-src">📖 ${linkOf(u, L, t.read + ': ' + (u.page.num ? u.page.num + ' ' : '') + u.page.title)} <em>(${esc(u.docName)})</em></p>`;
    }
    const r = rel.filter(h => !(h.u.kind === top.u.kind && (h.u.kind === 'faq' ? h.u.it.id === top.u.it.id : h.u.page.id === top.u.page.id && h.u.doc === top.u.doc)));
    return { html: body + (r.length ? `<p class="ba-rel-h">${esc(t.rel)}:</p><ul class="ba-rel">${relLinks(r)}</ul>` : '') + askBtn(q, L, true) };
  }
  const weak = hits.filter(h => h.cov >= .5 && h.wcov >= .55);
  const seen2 = new Set(), opts = weak.filter(h => { const id = h.u.kind === 'faq' ? 'f' + h.u.it.id : h.u.doc + h.u.page.id; if (seen2.has(id)) return false; seen2.add(id); return true; });
  if (opts.length) return { html: `<p>${esc(t.maybe)}</p><ul class="ba-rel">${relLinks(opts)}</ul>` + askBtn(q, L, true) };
  return { html: `<p>${esc(t.none)}</p>` + askBtn(q, L, false) };
}

/* ---------- widget ---------- */
let L = BK.state.lang, open = false, log = [];
const fab = document.createElement('button');
fab.type = 'button'; fab.className = 'ba-fab'; fab.id = 'ba-fab';
fab.setAttribute('aria-controls', 'ba-panel'); fab.setAttribute('aria-expanded', 'false');
const panel = document.createElement('section');
panel.className = 'ba-panel'; panel.id = 'ba-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog');
document.body.append(fab, panel);

function paint(){
  const t = T[L];
  fab.innerHTML = `<span class="ba-ic">${IC}</span><span class="ba-t">${esc(t.name)}<small>${esc(t.fabSub)}</small></span>`;
  fab.setAttribute('aria-label', t.name + ' – ' + t.fabSub);
  panel.setAttribute('aria-label', t.name);
  panel.innerHTML = `<header class="ba-head"><span class="ba-ic">${IC}</span><div><b>${esc(t.name)}</b><span>${esc(t.sub)}</span></div>
      <button type="button" class="ba-x ba-reset" title="${esc(t.reset)}" aria-label="${esc(t.reset)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/></svg></button>
      <button type="button" class="ba-x ba-close" aria-label="${esc(t.close)}">×</button></header>
    <div class="ba-body" aria-live="polite"></div>
    <form class="ba-foot"><label class="vh" for="ba-in">${esc(t.ph)}</label><input id="ba-in" autocomplete="off" maxlength="300" placeholder="${esc(t.ph)}"><button type="submit">${esc(t.send)}</button></form>
    <p class="ba-note">${esc(t.note)}</p>`;
  const body = panel.querySelector('.ba-body');
  body.innerHTML = `<div class="ba-m ba-bot"><p>${esc(t.hello)}</p><div class="ba-chips">${t.chips.map(c => `<button type="button">${esc(c)}</button>`).join('')}</div></div>`;
  log.forEach(m => addMsg(m.q, false));
}
function addMsg(q, save = true){
  const body = panel.querySelector('.ba-body');
  const me = document.createElement('div'); me.className = 'ba-m ba-me';
  const a = answer(q, L);
  me.textContent = a.scrub ? '••••' : q;
  const bot = document.createElement('div'); bot.className = 'ba-m ba-bot'; bot.innerHTML = a.html;
  BK.wireDocLinks(bot);
  body.append(me, bot);
  if (save && !a.scrub) { log.push({ q }); log = log.slice(-12); try { sessionStorage.setItem('bk-assist', JSON.stringify(log)); } catch (e) {} }
  if (save) requestAnimationFrame(() => { body.scrollTop = me.offsetTop - 8; });
}
function setOpen(v){
  open = v; panel.hidden = !v; fab.hidden = v; fab.setAttribute('aria-expanded', String(v));
  document.body.classList.toggle('ba-open', v);
  if (v) { const b = panel.querySelector('.ba-body'); b.scrollTop = b.scrollHeight; if (matchMedia('(pointer:fine)').matches) panel.querySelector('#ba-in').focus(); }
  else fab.focus({ preventScroll: true });
}
fab.addEventListener('click', () => setOpen(true));
panel.addEventListener('click', e => {
  if (e.target.closest('.ba-close')) { setOpen(false); return; }
  if (e.target.closest('.ba-reset')) { log = []; try { sessionStorage.removeItem('bk-assist'); } catch (e) {} paint(); panel.querySelector('#ba-in').focus(); return; }
  const chip = e.target.closest('.ba-chips button'); if (chip) { addMsg(chip.textContent); return; }
  if (e.target.closest('a[data-go]') && innerWidth < 700) setOpen(false);
});
panel.addEventListener('submit', e => {
  e.preventDefault(); const inp = panel.querySelector('#ba-in'), q = inp.value.trim();
  if (!q) return; inp.value = ''; addMsg(q);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && open && !document.querySelector('dialog[open]')) setOpen(false); });

try { log = JSON.parse(sessionStorage.getItem('bk-assist') || '[]'); } catch (e) { log = []; }
paint();
BK.onRender = () => { if (BK.state.lang !== L) { L = BK.state.lang; paint(); } };
window.BKAssist = { answer: (q, lang) => answer(q, lang || L), rank: (q, lang) => rank(q, lang || L) };
})();
