// The translator: text on the left, its translation on the right, made as you type.
// Rules find the language (or you choose it), and every word of the translation opens
// its alternatives and, below the panes, every reading and sense with its source.

import { $, el, createReader } from './reader.js';
import { languages, oldNorse, english, fetchData } from './data.js';
import { detectLanguage, wordsToCount, SCRIPT_NAMES } from '../lib/detect.js';
import { makeStanzaReader } from '../lib/non/stanza.js';
import { presentStanza } from '../lib/non/present.js';
import { tokenize } from '../lib/non/orth.js';
import { directionOf, targetsOf, languageOf } from '../lib/languages.js';

const MAX_CHARS = 5000;
const MAX_WORDS = 1500;
const WAIT = 450;     // milliseconds after the last key before the text is read
const SHOW = 25;      // Old Norse words listed per English reading before "Show all"
const TABS = 3;       // languages shown as tabs on each side; the rest are in the list

// Two public-domain examples from the repository's texts: the first stanza of the
// Völuspá in Finnur Jónsson's edition (1905), and Bellows's English for it (1923).
const EXAMPLES = {
  non: 'Hljóðs biðk allar\nhelgar kindir,\nmeiri ok minni\nmögu Heimdallar;\nvildu at, Valföðr,\nvel fyr teljak\nforn spjöll fira,\nþaus fremst of man.',
  en: 'Hearing I ask from the holy races,\nFrom Heimdall\'s sons, both high and low;\nThou wilt, Valfather, that well I relate\nOld tales I remember of men long ago.',
};

const state = { from: 'auto', to: 'en', detected: null };
let reg = null;
let gen = 0;        // the newest reading; an older one that finishes late is dropped
let view = null;    // what the output shows
let sel = null;     // the chosen word: { si, li, ti }
let timer = null;
let aboutNon = null;

const src = () => $('src');
const name = (code) => languageOf(code)?.name ?? code;
const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const status = (msg) => { $('status').textContent = msg; };
const effFrom = () => (state.from === 'auto' ? state.detected : state.from);
const hwOf = (id) => id.split(':')[1];
const svg = (path) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', path); s.append(p); return s; };

// Paragraphs (blank-line separated) of lines, each line with where it starts in the
// text box, so a word of the translation can point back at the word it came from.
function paragraphsOf(raw) {
  const paras = []; let cur = []; let at = 0;
  for (const line of raw.split('\n')) {
    const text = line.trim();
    if (text) cur.push({ text, at: at + line.length - line.trimStart().length });
    else if (cur.length) { paras.push(cur); cur = []; }
    at += line.length + 1;
  }
  if (cur.length) paras.push(cur);
  return paras;
}

// ---- the language bar -------------------------------------------------------------
function shown(current) {
  const all = reg.languages.map((l) => l.code);
  const first = all.slice(0, TABS);
  if (current && current !== 'auto' && !first.includes(current)) first[first.length - 1] = current;
  return first;
}
function tab(label, on, onClick, lang, extra) {
  const b = el('button', 'tab', label); b.type = 'button';
  if (extra) b.append(el('span', 'det', extra));
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  if (lang) b.dataset.lang = lang;
  b.addEventListener('click', onClick);
  return b;
}
function drawTabs() {
  const found = state.from === 'auto' && state.detected;
  $('from-tabs').replaceChildren(tab(found ? name(state.detected) : 'Detect language', state.from === 'auto', () => setFrom('auto'), 'auto', found ? ' (detected)' : null),
    ...shown(state.from).map((c) => tab(name(c), state.from === c, () => setFrom(c), c)));
  $('to-tabs').replaceChildren(...shown(state.to).map((c) => tab(name(c), state.to === c, () => setTo(c), c)));
  $('swap').disabled = !effFrom();
}
function setFrom(code) {
  const was = effFrom();
  if (code !== 'auto' && code === state.to) state.to = was && was !== code ? was : (targetsOf(code)[0] ?? state.to);
  state.from = code;
  if (code !== 'auto') state.detected = null;
  closePanel(); drawTabs(); translate();
}
function setTo(code) {
  const was = effFrom();
  if (code === was) { state.from = state.to; state.detected = null; }
  state.to = code;
  closePanel(); drawTabs(); translate();
}
function swap() {
  const was = effFrom();
  if (!was) return;
  const text = plainOutput();
  state.from = state.to; state.to = was; state.detected = null;
  if (text) { src().value = text; onText(); }
  drawTabs(); translate();
}

// The list of every language, opened by the arrow beside the tabs.
let panelSide = null;
function openPanel(side) {
  if (panelSide === side) { closePanel(true); return; }
  closePanel();
  panelSide = side;
  $(`${side}-more`).setAttribute('aria-expanded', 'true');
  $('lang-search').value = '';
  fillPanel('');
  $('lang-panel').hidden = false;
  $('lang-search').focus();
}
function fillPanel(q) {
  const side = panelSide;
  const items = [...(side === 'from' ? [{ code: 'auto', name: 'Detect language' }] : []), ...reg.languages.map((l) => ({ code: l.code, name: l.name }))]
    .filter((x) => x.name.toLowerCase().includes(q.trim().toLowerCase()));
  const cur = side === 'from' ? state.from : state.to;
  $('lang-grid').replaceChildren(...(items.length ? items.map((x) => {
    const b = el('button', 'lang', x.name); b.type = 'button'; b.setAttribute('aria-pressed', x.code === cur ? 'true' : 'false');
    b.addEventListener('click', () => (side === 'from' ? setFrom(x.code) : setTo(x.code)));
    return b;
  }) : [el('p', 'muted', 'No language by that name yet.')]));
}
function closePanel(focus) {
  if (!panelSide) return;
  const side = panelSide; panelSide = null;
  $('lang-panel').hidden = true;
  $(`${side}-more`).setAttribute('aria-expanded', 'false');
  if (focus) $(`${side}-more`).focus();
}

// ---- the text box ------------------------------------------------------------------
function grow() {
  const t = src();
  t.style.height = 'auto';
  t.style.height = `${t.scrollHeight + 2}px`;
}
function onText() {
  const v = src().value;
  $('count').textContent = `${v.length.toLocaleString('en-US')} / ${MAX_CHARS.toLocaleString('en-US')}`;
  $('clear').hidden = !v;
  $('try').hidden = !!v;
  grow();
  paint(null);
}
// The box behind the text box marks a word of the text, letter for letter in place.
function paint(range) {
  const v = src().value;
  const b = $('backdrop');
  if (!range) { b.replaceChildren(v + '\n'); return; }
  b.replaceChildren(v.slice(0, range.start), el('mark', null, v.slice(range.start, range.end)), v.slice(range.end) + '\n');
}
function schedule(delay = WAIT) { clearTimeout(timer); timer = setTimeout(translate, delay); }

// ---- reading the text --------------------------------------------------------------
async function detect(text) {
  const [non, en] = await Promise.all([oldNorse(), english()]);
  const { words } = wordsToCount(text);
  await non.settle(() => words.map((w) => non.knows(w)));
  await en.settle(() => words.map((w) => en.knows(w)));
  const known = { non: non.knows, en: en.knows };
  return detectLanguage(text, reg.languages.map((l) => ({ ...l, knows: known[l.code] ?? (() => false) })));
}
function describe(d) {
  const counts = d.ranked.map((r) => `${r.name} knows ${r.known} of ${r.total}`);
  const names = d.names.length ? ` ${plural(d.names.length, 'capitalized word')} that ${d.names.length === 1 ? 'does' : 'do'} not begin a sentence ${d.names.length === 1 ? 'was' : 'were'} left out as ${d.names.length === 1 ? 'a name' : 'names'}.` : '';
  return `${list(counts)} of the words.${names}`;
}

function message(text) {
  view = null; sel = null;
  $('out').replaceChildren(el('p', 'placeholder', text));
  $('copy').disabled = true; $('dir-note').textContent = '';
  drawDict(); closeAlts();
}

async function translate() {
  clearTimeout(timer);
  const my = ++gen;
  const raw = src().value;
  $('choose').hidden = true;
  closeAlts();
  updateUrl();
  if (!raw.trim()) {
    state.detected = null; drawTabs(); status('');
    view = null; sel = null; $('out').replaceChildren(el('p', 'placeholder', 'Translation'));
    $('copy').disabled = true; $('dir-note').textContent = ''; drawDict();
    return;
  }
  const count = tokenize(raw).length;
  if (count > MAX_WORDS) { message(`That is ${count} words. The app reads up to ${MAX_WORDS} at a time.`); return; }
  const slow = setTimeout(() => { if (my === gen) $('out').classList.add('busy'); }, 250);
  try {
    let from = state.from;
    let note = '';
    if (from === 'auto') {
      const d = await detect(raw);
      if (my !== gen) return;
      state.detected = d.best ?? null; drawTabs();
      if (d.verdict === 'empty') { message('There are no letters in this text to read.'); status(''); return; }
      if (d.verdict === 'unsupported') {
        message(`The app has no language written in ${SCRIPT_NAMES[d.script] ?? d.script} letters yet.`);
        status(`The text is written in ${SCRIPT_NAMES[d.script] ?? d.script} letters.`); return;
      }
      if (!d.best) {
        message('Which language is this?');
        status(`The app cannot tell which language this is. ${describe(d)}`);
        const c = $('choose'); c.replaceChildren('Read it as ');
        reg.languages.forEach((l, i) => { const b = el('button', 'pick', l.name); b.type = 'button'; b.addEventListener('click', () => setFrom(l.code)); c.append(i ? ' or ' : '', b); });
        c.hidden = false;
        return;
      }
      from = d.best;
      note = d.verdict === 'clear' ? `Detected ${name(from)}. ${describe(d)}` : `Probably ${name(from)}, so check it. ${describe(d)}`;
    }
    if (!directionOf(from, state.to)) {
      const t = targetsOf(from)[0];
      if (!t) { message(`The app has no translation from ${name(from)} yet.`); status(note); return; }
      state.to = t; drawTabs();
    }
    const dir = directionOf(from, state.to);
    const v = dir.kind === 'readings' ? await readingsView(raw) : await dictionaryView(raw);
    if (my !== gen) return;
    view = v; sel = null;
    drawOutput(); drawDict();
    $('copy').disabled = false;
    $('dir-note').textContent = dir.about;
    status(note || `Read as ${name(from)}.`);
  } catch (err) {
    if (my === gen) { message('Something went wrong.'); status(`Something went wrong: ${err.message}`); }
  } finally {
    clearTimeout(slow);
    if (my === gen) $('out').classList.remove('busy');
  }
}

// Old Norse into English: every reading, and the literal line built from the chosen ones.
async function readingsView(raw) {
  const lex = await oldNorse();
  aboutNon ??= await fetchData('non/about.json');
  const paras = paragraphsOf(raw);
  const texts = paras.map((p) => p.map((l) => l.text));
  const sr = makeStanzaReader(lex, { stanzas: [] });
  let entries = {};
  const stanzas = await lex.settle(() => {
    entries = {};
    return texts.map((lines, i) => presentStanza(lex, i + 1, sr.read(i + 1, lines), lines, entries));
  });
  const D = { stanzas, entries, rules: aboutNon.rules, meta: { engine: reg.engine } };
  const reader = createReader({ D, choices: {}, changed: ({ focus } = {}) => { drawOutput(); drawDict(); if (focus) document.getElementById(focus)?.focus(); },
    noReading: 'No rule or dictionary entry gives a reading for this word.' });
  return { kind: 'readings', D, reader, paras, lang: 'en', srcLang: 'non' };
}

// English into Old Norse: for each word, the Old Norse words whose definitions use it.
async function dictionaryView(raw) {
  const lex = await english();
  const paras = paragraphsOf(raw);
  const found = await lex.settle(() => paras.map((p) => p.map((l) => tokenize(l.text).map((t) => ({ ...t, groups: lex.lookup(t.text) })))));
  return { kind: 'dictionary', found, paras, chosen: {}, lang: 'non', srcLang: 'en' };
}
const refsOf = (t) => t.groups.flatMap((g) => g.refs);
function chosenRef(pos) {
  const t = view.found[pos.si][pos.li][pos.ti];
  const id = view.chosen[`${pos.si}.${pos.li}.${pos.ti}`];
  return id ?? refsOf(t).find((x) => x.kind === 0)?.id ?? null;
}

const tokenAt = (pos) => (view.kind === 'readings' ? view.D.stanzas[pos.si].lines[pos.li].tokens[pos.ti] : view.found[pos.si][pos.li][pos.ti]);
const rangeOf = (pos) => { const t = tokenAt(pos); const at = view.paras[pos.si][pos.li].at; return { start: at + t.start, end: at + t.end }; };
const idOf = (pos) => `o-${pos.si}-${pos.li}-${pos.ti}`;
const same = (a, b) => a && b && a.si === b.si && a.li === b.li && a.ti === b.ti;

// ---- the translation ---------------------------------------------------------------
function wordButton(text, pos, none) {
  const b = el('button', 'w', text); b.type = 'button'; b.id = idOf(pos);
  const on = same(sel, pos);
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  b.setAttribute('aria-haspopup', 'dialog');
  if (on) b.classList.add('on');
  if (none) b.classList.add('none');
  b.addEventListener('mouseenter', () => paint(rangeOf(pos)));
  b.addEventListener('focus', () => paint(rangeOf(pos)));
  b.addEventListener('mouseleave', () => paint(sel ? rangeOf(sel) : null));
  b.addEventListener('blur', () => paint(sel ? rangeOf(sel) : null));
  b.addEventListener('click', () => select(pos, true));
  return b;
}
function drawOutput() {
  const out = $('out'); out.replaceChildren(); out.lang = view.lang;
  if (view.kind === 'readings') {
    view.D.stanzas.forEach((st, si) => {
      const box = el('div', 'para');
      st.lines.forEach((line, li) => {
        const p = el('p', 'oline');
        view.reader.partsFor(si, li).forEach((part, k) => {
          if (k) p.append(' ');
          p.append(wordButton(part.text, { si, li, ti: part.i }, !line.tokens[part.i].readings.length));
        });
        box.append(p);
      });
      out.append(box);
    });
  } else {
    view.found.forEach((lines, si) => {
      const box = el('div', 'para');
      lines.forEach((toks, li) => {
        const p = el('p', 'oline');
        toks.forEach((t, ti) => {
          if (ti) p.append(' ');
          const id = chosenRef({ si, li, ti });
          p.append(wordButton(id ? hwOf(id) : `[${t.text}]`, { si, li, ti }, !id));
        });
        box.append(p);
      });
      out.append(box);
    });
  }
  paint(sel ? rangeOf(sel) : null);
}
function plainOutput() {
  return [...$('out').querySelectorAll('.para')].map((p) => [...p.querySelectorAll('.oline')].map((l) => l.textContent).join('\n')).join('\n\n');
}

function select(pos, alts) {
  sel = pos;
  view.reader?.select(pos);
  drawOutput(); drawDict();
  if (alts) openAlts(pos);
}

// ---- alternatives for one word, as a small list beside it --------------------------
function alternatives(pos) {
  if (view.kind === 'readings') return view.reader.alternativesFor(pos.si, pos.li, pos.ti);
  const cur = chosenRef(pos);
  const seen = new Set(); const out = [];
  for (const r of [...refsOf(tokenAt(pos))].sort((a, b) => a.kind - b.kind)) {
    const hw = hwOf(r.id);
    if (seen.has(hw)) continue;
    seen.add(hw);
    out.push({ id: r.id, text: hw, label: `${r.pos ? r.pos + ' ' : ''}${r.gloss}`.slice(0, 70), on: r.id === cur });
    if (out.length === 8) break;
  }
  return out.sort((a, b) => b.on - a.on);
}
function openAlts(pos) {
  const anchor = document.getElementById(idOf(pos));
  if (!anchor) return;
  const box = $('alts');
  $('alts-h').textContent = tokenAt(pos).text; $('alts-h').lang = view.srcLang;
  const ul = $('alts-list'); ul.replaceChildren();
  const alts = alternatives(pos);
  if (!alts.length) ul.append(el('li', 'muted', 'No alternatives: no dictionary gives this word.'));
  for (const a of alts) {
    const b = el('button', 'alt'); b.type = 'button'; b.setAttribute('aria-pressed', a.on ? 'true' : 'false');
    const t = el('span', 'alt-text', a.text); t.lang = view.lang;
    b.append(t, el('span', 'alt-label', a.label));
    b.addEventListener('click', () => {
      if (view.kind === 'readings') view.reader.choose(pos.si, pos.li, pos.ti, a);
      else view.chosen[`${pos.si}.${pos.li}.${pos.ti}`] = a.id;
      closeAlts(); drawOutput(); drawDict(); document.getElementById(idOf(pos))?.focus();
    });
    const li = el('li'); li.append(b); ul.append(li);
  }
  box.hidden = false;
  const r = anchor.getBoundingClientRect();
  const w = box.offsetWidth;
  box.style.left = `${Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - w - 8))}px`;
  box.style.top = `${window.scrollY + r.bottom + 6}px`;
  (ul.querySelector('[aria-pressed="true"]') ?? ul.querySelector('button') ?? $('alts-more')).focus();
}
function closeAlts(focus) {
  const box = $('alts');
  if (box.hidden) return;
  box.hidden = true;
  if (focus && sel) document.getElementById(idOf(sel))?.focus();
}

// ---- every reading and sense of the chosen word, below the panes -------------------
function drawDict() {
  const d = $('dict');
  if (!view || !sel) { d.hidden = true; return; }
  d.hidden = false;
  const h = $('dict-h'); h.textContent = tokenAt(sel).text; h.lang = view.srcLang;
  if (view.kind === 'readings') {
    $('rd-h').textContent = 'Readings'; $('sn-h').textContent = 'Senses';
    view.reader.drawReadings($('readings'));
    view.reader.drawSensesCard($('senses'));
  } else {
    $('rd-h').textContent = 'How the word was read'; $('sn-h').textContent = 'Old Norse words';
    drawEnglish($('readings'), $('senses'));
  }
}
function drawEnglish(left, right) {
  left.replaceChildren(); right.replaceChildren();
  const t = tokenAt(sel);
  const groups = t.groups.filter((g) => g.refs.length);
  if (!groups.length) {
    left.append(el('p', null, t.groups.length
      ? 'Zoëga uses this word in his definitions, but never as the meaning of an Old Norse word.'
      : 'Zoëga never uses this word in a definition, so the app has no Old Norse word for it.'));
    return;
  }
  const cur = chosenRef(sel);
  const key = `${sel.si}.${sel.li}.${sel.ti}`;
  for (const g of groups) {
    const whole = g.refs.filter((r) => r.kind === 0).length;
    const p = el('p', 'via');
    p.append(el('strong', null, g.via.rule ? `As “${g.via.lemma}”` : `As written, “${g.via.lemma}”`), g.via.rule ? `: ${g.via.rule}.` : '.',
      ' ', el('span', 'count', `${plural(g.refs.length, 'entry', 'entries')} in Zoëga use it, ${whole} as the whole meaning.`));
    left.append(p);
    const sec = el('section', 'en-group');
    sec.append(el('h4', null, g.via.lemma));
    const ol = el('ol', 'options');
    const show = (n) => {
      ol.replaceChildren();
      for (const r of g.refs.slice(0, n)) {
        const li = el('li', r.kind === 0 ? 'whole' : 'part');
        const b = el('button', 'use', hwOf(r.id)); b.type = 'button'; b.lang = 'non';
        b.setAttribute('aria-pressed', r.id === cur ? 'true' : 'false');
        b.addEventListener('click', () => { view.chosen[key] = r.id; drawOutput(); drawDict(); });
        const hom = r.id.split(':')[2];
        li.append(b, hom ? el('span', 'sn', ` (Zoëga’s entry ${hom})`) : '', ` ${r.pos ? `(${r.pos}) ` : ''}${r.n ? `sense ${r.n}: ` : ''}`, el('span', 'gloss', r.gloss),
          el('span', 'sn', r.kind === 0 ? ' · the whole meaning' : ' · part of a longer meaning'));
        ol.append(li);
      }
    };
    show(SHOW);
    sec.append(ol);
    if (g.refs.length > SHOW) {
      const more = el('button', 'more', `Show all ${g.refs.length}`); more.type = 'button';
      more.addEventListener('click', () => { show(g.refs.length); more.remove(); });
      sec.append(more);
    }
    right.append(sec);
  }
  right.append(el('p', 'cite', 'Source: Geir T. Zoëga, A Concise Dictionary of Old Icelandic (Oxford, 1910). The meanings shown are his English definitions.'));
}

// ---- the address keeps the text, so a link opens the same translation ---------------
function updateUrl() {
  const v = src().value;
  const q = new URLSearchParams();
  if (v.trim()) { q.set('sl', state.from); q.set('tl', state.to); q.set('text', v); }
  const s = q.toString();
  history.replaceState(null, '', s ? `?${s}` : location.pathname);
}

// ---- start -------------------------------------------------------------------------
async function start() {
  try {
    reg = await languages();
  } catch (err) { status(`The language list could not be loaded: ${err.message}`); return; }
  const codes = new Set(reg.languages.map((l) => l.code));
  const q = new URLSearchParams(location.search);
  if (q.get('sl') === 'auto' || codes.has(q.get('sl'))) state.from = q.get('sl');
  if (codes.has(q.get('tl'))) state.to = q.get('tl');
  if (state.from === state.to) state.to = targetsOf(state.from)[0] ?? state.to;
  drawTabs();

  const t = src();
  t.addEventListener('input', () => { onText(); schedule(); });
  t.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); translate(); } });
  // Double-click a word of the text to look it up below, as you would in the translation.
  t.addEventListener('dblclick', () => {
    if (!view) return;
    const at = t.selectionStart;
    view.paras.forEach((p, si) => p.forEach((line, li) => {
      const toks = view.kind === 'readings' ? view.D.stanzas[si].lines[li].tokens : view.found[si][li];
      toks.forEach((tok, ti) => { if (at >= line.at + tok.start && at < line.at + tok.end) select({ si, li, ti }, false); });
    }));
  });
  window.addEventListener('resize', grow);
  $('clear').addEventListener('click', () => { t.value = ''; onText(); translate(); t.focus(); });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(plainOutput()); status('Copied the translation.'); } catch { status('The browser did not allow copying.'); }
  });
  $('swap').addEventListener('click', swap);
  $('from-more').addEventListener('click', () => openPanel('from'));
  $('to-more').addEventListener('click', () => openPanel('to'));
  $('lang-search').addEventListener('input', (e) => fillPanel(e.target.value));
  $('alts-more').addEventListener('click', () => closeAlts());
  for (const b of document.querySelectorAll('[data-example]')) b.addEventListener('click', () => {
    t.value = EXAMPLES[b.dataset.example]; state.from = 'auto'; state.detected = null; onText(); drawTabs(); translate();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('alts').hidden) closeAlts(true); else closePanel(true); } });
  document.addEventListener('click', (e) => {
    if (!$('alts').hidden && !e.target.closest('#alts, .w')) closeAlts();
    if (panelSide && !e.target.closest('#lang-panel, .chev')) closePanel();
  });

  for (const x of reg.texts) {
    const li = el('li'); const a = el('a', null, x.title); a.href = `${x.id}/`; a.lang = x.lang; li.append(a); $('modes').append(li);
    const li2 = el('li'); const a2 = el('a', null, x.title); a2.href = `${x.id}/`; a2.lang = x.lang;
    li2.append(a2, ` (${name(x.lang)}, ${x.stanzas} stanzas). ${x.about}`); $('texts').append(li2);
  }
  $('langs').replaceChildren(...reg.languages.map((l) => { const li = el('li'); li.append(el('strong', null, `${l.name}: `), `${l.about} The app knows ${l.lexicon}.`); return li; }));
  $('built').textContent = `Data built ${reg.built} from engine ${reg.engine}. All sources are public domain.`;

  const text = q.get('text');
  if (text) { t.value = text.slice(0, MAX_CHARS); onText(); translate(); } else onText();
}
start();
