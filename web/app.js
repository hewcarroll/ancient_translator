// Ancient Translator: the browser side. It shows the readings the build computed,
// lets the translator choose among them, and records the choice. It analyses
// nothing itself; see tools/build_web.mjs and engine/.

import { render, literalLine, headOf } from './lib/english.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const STORE = 'ancient-translator.voluspa.v1';

let D = null;            // the built data
let cur = 1;             // stanza number
let sel = null;          // { li, ti }
const state = load();    // { choice: { "n.li.ti": { r, s } }, lines: { "n.li": { text, at, record } } }

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) ?? { choice: {}, lines: {} }; } catch { return { choice: {}, lines: {} }; }
}
function save() { localStorage.setItem(STORE, JSON.stringify(state)); }

// ---- tags in words ---------------------------------------------------------
const CASE = { nom: 'nominative', acc: 'accusative', dat: 'dative', gen: 'genitive' };
const NUM = { sg: 'singular', pl: 'plural', du: 'dual' };
const GEN = { m: 'masculine', f: 'feminine', n: 'neuter' };
const ORD = { 1: '1st', 2: '2nd', 3: '3rd' };
function tagWords(tags) {
  const t = tags.split('.');
  const k = t[0];
  if (k === 'noun' && t[1] === 'headword') return 'noun, dictionary form';
  if (k === 'noun') return `noun, ${CASE[t[1]] ?? t[1]} ${NUM[t[2]] ?? ''}`;
  if (k === 'name') return `name, ${CASE[t[1]]} ${NUM[t[2]]}`;
  if (k === 'adj') return `adjective, ${CASE[t[1]]} ${NUM[t[2]]} ${GEN[t[3]] ?? ''}${t[4] ? `, ${t[4]}` : ''}${t[5] ? `, ${t[5]}` : ''}`;
  if (k === 'pron') {
    const p = /^\d$/.test(t[1]) ? t.slice(1) : [null, ...t.slice(1)];
    return `pronoun, ${p[0] ? ORD[p[0]] + ' person, ' : ''}${CASE[p[1]] ?? ''} ${NUM[p[2]] ?? ''} ${GEN[p[3]] ?? ''}`.trim();
  }
  if (k === 'verb') {
    if (t[1] === 'inf') return 'verb, infinitive' + (t.includes('middle') ? ', middle voice' : '');
    if (t[1] === 'pp') return `verb, past participle, ${CASE[t[2]] ?? ''} ${NUM[t[3]] ?? ''} ${GEN[t[4]] ?? ''}`.trim();
    if (t[1] === 'prp') return 'verb, present participle';
    const mood = { ind: 'indicative', subj: 'subjunctive', imp: 'imperative' }[t[2]] ?? t[2];
    return `verb, ${t[1] === 'past' ? 'past' : 'present'} ${mood}, ${ORD[t[3]] ?? ''} ${NUM[t[4]] ?? ''}${t.includes('middle') ? ', middle voice' : ''}`;
  }
  return { conj: 'conjunction', adv: 'adverb', prep: 'preposition', num: 'numeral', word: 'particle or word (no part of speech printed)',
    'form-of': 'a form the dictionary lists under another word', 'old-form-of': 'an older spelling the dictionary lists',
    'same-as': 'listed as the same as another word', 'compound-split': 'one word printed as two in this edition' }[tags] ?? tags;
}
const BASIS = {
  note: 'printed in the dictionary', table: 'listed in the grammar', name: 'attested form of a name',
  class: 'made by the rule for its class; the class is set by forms the dictionary prints',
  shape: 'made by the default rule for its gender and ending; the dictionary prints no forms for this word',
  compound: 'declined like the last part of the compound', 'cv-note': 'made from a form Cleasby-Vigfusson prints',
  headword: 'spelled as the headword the dictionary prints; its class says which cases that spelling fills',
};

// ---- senses ---------------------------------------------------------------
// Every gloss a reading can take: [{ key, source, entry, label, gloss }]
function sensesOf(reading) {
  const out = [];
  // A middle-voice form ("hittusk") takes the sense Zoëga prints for the middle
  // ("refl., hittast, to meet one another") first, when there is one.
  if (reading.tags.includes('middle')) for (const id of reading.senses ?? []) {
    const e = D.entries[id];
    (e?.senses ?? []).forEach((s, si) => (s.phrases ?? []).forEach((ph, pi) => {
      if (/^(refl|recipr)\./.test(ph.on) && ph.en) out.push({ key: `${id}#${si}#p${pi}`, source: e.source, entry: id,
        label: `${e.hw}${e.hom ? ' ' + e.hom : ''}, ${ph.on}`, gloss: ph.en, middle: true, phrase: ph.on.replace(/^(refl|recipr)\.,?\s*/, '') });
    }));
  }
  for (const id of reading.senses ?? []) {
    const e = D.entries[id];
    if (!e) continue;
    if (e.senses) e.senses.forEach((s, si) => (s.glosses ?? []).forEach((g, gi) =>
      alternatives(g.en).forEach((alt, ai) => out.push({ key: `${id}#${si}#${gi}#${ai}`, source: e.source, entry: id,
        label: `${e.hw}${e.hom ? ' ' + e.hom : ''}${s.n ? ', sense ' + s.n : ''}`, gloss: alt, usage: g.label }))));
    else if (e.glosses) e.glosses.forEach((g, gi) => out.push({ key: `${id}#g#${gi}`, source: e.source, entry: id, label: e.hw, gloss: g }));
    else if (e.gloss) e.gloss.forEach((g, gi) => out.push({ key: `${id}#n#${gi}`, source: g.source, entry: id, label: e.hw, gloss: g.en }));
  }
  return out;
}

// Zoëga gives several English words for one sense ("silence, hearing"); each is a
// choice of its own. A verb's "to" carries over ("to ask, beg" -> "to beg").
function alternatives(en) {
  const out = []; let depth = 0, cur0 = '';
  for (const ch of en) { if (ch === '(') depth++; if (ch === ')') depth--; if (depth === 0 && (ch === ',' || ch === ';')) { out.push(cur0); cur0 = ''; } else cur0 += ch; }
  out.push(cur0);
  const alts = out.map((x) => x.trim()).filter(Boolean);
  if (alts[0]?.startsWith('to ')) return alts.map((a) => (a.startsWith('to ') ? a : 'to ' + a));
  return alts;
}

const keyOf = (li, ti) => `${cur}.${li}.${ti}`;
function chosen(li, ti) {
  const tok = D.stanzas[cur - 1].lines[li].tokens[ti];
  const c = state.choice[keyOf(li, ti)] ?? {};
  const r = tok.readings[c.r ?? 0];
  if (!r) return { tok, r: null, sense: null };
  const ss = sensesOf(r);
  const sense = ss.find((s) => s.key === c.s) ?? ss[0] ?? null;
  return { tok, r, sense };
}

function literalFor(li) {
  const line = D.stanzas[cur - 1].lines[li];
  const items = line.tokens.map((_, ti) => {
    const { tok, r, sense } = chosen(li, ti);
    if (!r) return { text: `[${tok.text}]`, tags: '' };
    return { ...render(r, sense?.gloss ?? '', { middleSense: sense?.middle, phrase: sense?.phrase }), tags: r.tags, lemma: r.lemma };
  });
  // keep the line's own punctuation after each word
  items.forEach((it, ti) => { const t = line.tokens[ti]; const next = line.tokens[ti + 1]; const gap = line.text.slice(t.end, next ? next.start : undefined); const p = gap.replace(/\s/g, ''); if (p && it.text) it.text += p; });
  return literalLine(items);
}

// ---- stanza ----------------------------------------------------------------
function drawStanza() {
  const st = D.stanzas[cur - 1];
  $('st-title').textContent = `Stanza ${st.n}`;
  $('pick').value = String(st.n);
  const box = $('lines'); box.replaceChildren();
  let anySmall = false;
  st.lines.forEach((line, li) => {
    const row = el('div', 'line' + (line.small ? ' small' : '') + (line.refrain ? ' refrain' : ''));
    if (line.small) anySmall = true;
    const norse = el('p', 'norse'); norse.lang = 'non';
    let pos = 0;
    line.tokens.forEach((tok, ti) => {
      if (tok.start > pos) norse.append(line.text.slice(pos, tok.start));
      const b = el('button', 'w', tok.text); b.type = 'button';
      if (!tok.readings.length) b.classList.add('none');
      if (sel && sel.li === li && sel.ti === ti) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
      b.addEventListener('click', () => { sel = { li, ti }; drawStanza(); drawDetail(); drawWitnesses(); });
      norse.append(b); pos = tok.end;
    });
    norse.append(line.text.slice(pos));
    row.append(norse);
    const lit = el('p', 'literal'); lit.append(el('span', 'tag', 'Literal (rules)'), ' ', literalFor(li));
    row.append(lit);
    const k = `${cur}.${li}`;
    const lab = el('label', 'mine-l', 'Your line'); lab.htmlFor = `mine-${li}`;
    const inp = el('input', 'mine'); inp.id = `mine-${li}`; inp.type = 'text'; inp.value = state.lines[k]?.text ?? '';
    inp.addEventListener('change', () => {
      const text = inp.value.trim();
      if (!text) delete state.lines[k];
      else state.lines[k] = { text, at: new Date().toISOString(), record: recordFor(li) };
      save(); drawProgress();
    });
    row.append(lab, inp);
    box.append(row);
  });
  $('small-note').hidden = !anySmall;
  drawProgress();
}

function recordFor(li) {
  const st = D.stanzas[cur - 1]; const line = st.lines[li];
  return {
    stanza: st.n, line: li + 1, norse: line.text, literal: literalFor(li), engine: D.meta.engine,
    words: line.tokens.map((tok, ti) => {
      const { r, sense } = chosen(li, ti);
      return r ? { word: tok.text, lemma: r.lemma, form: tagWords(r.tags), basis: r.basis, rules: [r.rule, ...(r.via ?? []).map((v) => v.rule)].filter(Boolean),
        sense: sense ? { source: sense.source, entry: sense.label, gloss: sense.gloss } : null } : { word: tok.text, lemma: null };
    }),
  };
}

function drawProgress() {
  const total = D.stanzas.reduce((a, s) => a + s.lines.length, 0);
  $('progress').textContent = `${Object.keys(state.lines).length} of ${total} lines written`;
}

// ---- word detail -------------------------------------------------------------
function cite(rule) {
  const r = D.rules[rule];
  if (!r) return null;
  const p = el('p', 'rule');
  p.append(el('span', 'says', r.says));
  if (r.cite?.length) p.append(' ', el('span', 'cite', r.cite.map((c) => c.sv ? `${c.book} s.v. ${c.sv}` : `${c.book} ${c.sec}, p. ${c.page}`).join('; ')));
  return p;
}

function drawDetail() {
  const box = $('detail'); box.replaceChildren();
  if (!sel) { box.append(el('p', 'muted', 'No word chosen yet.')); return; }
  const tok = D.stanzas[cur - 1].lines[sel.li].tokens[sel.ti];
  $('w-title').textContent = tok.text;
  if (!tok.readings.length) {
    box.append(el('p', null, 'No rule or dictionary entry gives a reading for this word yet. It is on the list of words still to cover (docs/unread-words.txt in the code).'));
    return;
  }
  const c = state.choice[keyOf(sel.li, sel.ti)] ?? {};
  box.append(el('p', 'count', `${tok.readings.length} reading${tok.readings.length > 1 ? 's' : ''}. Choose one, then a sense.`));
  const list = el('ol', 'readings');
  tok.readings.forEach((r, ri) => {
    const li = el('li', 'reading' + ((c.r ?? 0) === ri ? ' on' : ''));
    const head = el('div', 'r-head');
    const rb = el('input'); rb.type = 'radio'; rb.name = 'reading'; rb.id = `r-${ri}`; rb.checked = (c.r ?? 0) === ri;
    rb.addEventListener('change', () => { state.choice[keyOf(sel.li, sel.ti)] = { r: ri }; save(); drawStanza(); drawDetail(); drawWitnesses(); });
    const lab = el('label'); lab.htmlFor = `r-${ri}`;
    lab.append(el('strong', 'lemma', r.lemma), ' ', el('span', 'form', tagWords(r.tags)));
    head.append(rb, lab);
    li.append(head);
    li.append(el('p', 'basis', BASIS[r.basis] ?? r.basis));
    if (r.why) li.append(el('p', 'basis why', `Listed ${ri === 0 ? 'first' : 'here'} because: ${r.why.join('; ')}.`));
    if (r.attested) li.append(el('p', 'basis', `Attested: ${r.attested}`));
    if (r.note) li.append(el('p', 'basis', r.note));
    for (const v of r.via ?? []) { const x = cite(v.rule); if (x) { x.prepend(el('span', 'step', v.note ? `${v.note}. ` : '')); li.append(x); } if (v.source) li.append(el('p', 'cite', v.source)); }
    const rr = cite(r.rule); if (rr) li.append(rr);
    if ((c.r ?? 0) === ri) li.append(drawSenses(r, c));
    list.append(li);
  });
  box.append(list);
}

function drawSenses(r, c) {
  const wrap = el('div', 'senses');
  const ss = sensesOf(r);
  if (!ss.length) { wrap.append(el('p', 'muted', 'No sense recorded for this word.')); return wrap; }
  const cur0 = ss.find((s) => s.key === c.s) ?? ss[0];
  const bySource = new Map();
  for (const s of ss) { if (!bySource.has(s.entry)) bySource.set(s.entry, []); bySource.get(s.entry).push(s); }
  for (const [id, list] of bySource) {
    const e = D.entries[id];
    const fs = el('fieldset', 'sense-group');
    fs.append(el('legend', null, `${e.source}: ${e.hw}${e.hom ? ' ' + e.hom : ''}${e.pos ? ` (${e.pos})` : ''}`));
    for (const s of list) {
      const row = el('div', 'sense');
      const rb = el('input'); rb.type = 'radio'; rb.name = 'sense'; rb.id = `s-${s.key}`; rb.checked = s.key === cur0.key;
      rb.addEventListener('change', () => { state.choice[keyOf(sel.li, sel.ti)] = { r: c.r ?? 0, s: s.key }; save(); drawStanza(); drawDetail(); drawWitnesses(); });
      const lab = el('label', null, s.gloss); lab.htmlFor = rb.id;
      if (s.usage) lab.append(el('span', 'sn', ` (${s.usage})`));
      if (s.label !== e.hw) lab.prepend(el('span', 'sn', s.label.replace(e.hw, '').replace(/^,\s*/, '') + ': '));
      row.append(rb, lab); fs.append(row);
    }
    if (e.senses) for (const s of e.senses) for (const p of s.phrases ?? []) fs.append(el('p', 'phrase', `${p.on}: “${p.en}”`));
    if (e.poems?.length) for (const q of e.poems) fs.append(el('p', 'phrase', `Quotes Vsp. ${q.stanza}${q.ms ? ` (${q.ms})` : ''}: ${q.on}${q.en ? ` “${q.en}”` : ''}`));
    if (e.raw) {
      const d = el('details', 'raw'); d.append(el('summary', null, 'The whole entry as printed'));
      const p = el('p'); for (const [m, t] of e.raw) p.append(m === 'i' ? el('i', null, t) : m === 'b' ? el('strong', null, t) : t);
      d.append(p); fs.append(d);
    }
    wrap.append(fs);
  }
  const rendered = render(r, cur0.gloss, { middleSense: cur0.middle, phrase: cur0.phrase });
  const how = el('p', 'how');
  how.append(el('span', 'tag', 'In the literal line'), ' ', rendered.text || '(not translated)');
  if (rendered.steps.length) how.append(el('span', 'steps', ` (${rendered.steps.join('; ')})`));
  wrap.append(how);
  return wrap;
}

// ---- witnesses ------------------------------------------------------------------
const STOP = new Set('the and of a an to in on at for with from by as or be is was are were his her its their that this these those not one thing things any some'.split(' '));
const stem = (w) => w.toLowerCase().replace(/[’']s$/, '').replace(/(ies)$/, 'y').replace(/(es|s|ed|ing)$/, '');
function glossWords() {
  if (!sel) return new Set();
  const { r, sense } = chosen(sel.li, sel.ti);
  if (!r) return new Set();
  const all = sense ? [sense.gloss] : [];
  return new Set(all.flatMap((g) => headOf(g) ? g.replace(/\([^)]*\)/g, '').split(/[^A-Za-z’']+/) : []).filter((w) => w.length > 2 && !STOP.has(w.toLowerCase())).map(stem));
}
function markText(text, words) {
  const p = el('p');
  for (const part of text.split(/([A-Za-z’']+)/)) {
    if (/^[A-Za-z’']+$/.test(part) && words.has(stem(part))) p.append(el('mark', null, part)); else p.append(part);
  }
  return p;
}
function drawWitnesses() {
  const st = D.stanzas[cur - 1];
  const words = glossWords();
  const grid = $('wit'); grid.replaceChildren();
  for (const [k, title] of [['thorpe', 'Thorpe 1866'], ['bellows', 'Bellows 1923'], ['cpb', 'Vigfusson & Powell 1883']]) {
    const col = el('div', 'wit');
    col.append(el('h3', null, title));
    const ws = st.witnesses[k];
    if (!ws.length) col.append(el('p', 'muted', k === 'cpb' ? 'Not aligned to this stanza yet.' : 'No matching stanza.'));
    for (const w of ws) {
      col.append(el('p', 'wnum', `${k === 'cpb' ? 'lines' : 'stanza'} ${w.n}`));
      for (const l of w.lines) col.append(markText(l, words));
    }
    grid.append(col);
  }
  const q = $('cvq'); q.replaceChildren();
  if (st.cvQuotes.length) {
    q.append(el('h3', null, 'Where Cleasby-Vigfusson cites this stanza'));
    const ul = el('ul', 'cvq');
    for (const x of st.cvQuotes) ul.append(el('li', null, `s.v. ${x.hw}: ${x.on}${x.en ? ` “${x.en}”` : ''}${x.cv !== st.n ? ` (cited there as Vsp. ${x.cv})` : ''}`));
    q.append(ul, el('p', 'muted', 'Cleasby-Vigfusson numbers the stanzas by an older edition, which agrees with this one only through stanza 8. After that, a quotation is shown under the stanza whose words it quotes, with the number Cleasby-Vigfusson gives it. For some entries the text shown is a note, or an example from another work, that the parser took in place of the quotation, though the entry itself does cite this stanza.'));
  }
  const nb = $('bnotes-body'); nb.replaceChildren();
  for (const w of st.bellowsNotes) for (const l of w.lines) nb.append(markText(l, words));
  $('bnotes').hidden = !st.bellowsNotes.length;
  if (st.concordanceNote) grid.append(el('p', 'muted conc', st.concordanceNote));
}

// ---- record -----------------------------------------------------------------------
function exportLines() {
  const out = { text: 'Völuspá', base: D.meta.base, exported: new Date().toISOString(), engine: D.meta.engine,
    lines: Object.entries(state.lines).map(([k, v]) => ({ key: k, mine: v.text, written: v.at, ...v.record })) };
  const blob = new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' });
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = `voluspa-lines-${out.exported.slice(0, 10)}.json`;
  document.body.append(a); a.click(); a.remove();
  $('rec-status').textContent = `Downloaded ${out.lines.length} lines.`;
}
async function importLines(file) {
  try {
    const d = JSON.parse(await file.text());
    let n = 0;
    for (const l of d.lines ?? []) { state.lines[l.key] = { text: l.mine, at: l.written, record: { ...l } }; n++; }
    save(); drawStanza();
    $('rec-status').textContent = `Loaded ${n} lines.`;
  } catch { $('rec-status').textContent = 'That file could not be read as a lines file.'; }
}

// ---- start -------------------------------------------------------------------------
async function start() {
  D = await (await fetch('data/voluspa.json')).json();
  const pick = $('pick');
  for (const s of D.stanzas) { const o = el('option', null, `Stanza ${s.n}`); o.value = String(s.n); pick.append(o); }
  const go = (n) => { cur = Math.min(Math.max(1, n), D.stanzas.length); sel = null; location.hash = `s${cur}`; drawStanza(); drawDetail(); drawWitnesses(); $('w-title').textContent = 'Word'; };
  pick.addEventListener('change', () => go(+pick.value));
  $('prev').addEventListener('click', () => go(cur - 1));
  $('next').addEventListener('click', () => go(cur + 1));
  $('export').addEventListener('click', exportLines);
  $('import').addEventListener('change', (e) => e.target.files[0] && importLines(e.target.files[0]));
  const list = $('src-list');
  for (const [k, v] of Object.entries({ 'Base text': D.meta.base, ...D.meta.witnesses, ...D.meta.dictionaries, ...D.meta.grammars })) {
    const li = el('li'); li.append(el('strong', null, k.replace(/^(thorpe|bellows|cpb)$/, (m) => ({ thorpe: 'Thorpe', bellows: 'Bellows', cpb: 'Corpus Poeticum Boreale' })[m]) + ': '), v); list.append(li);
  }
  $('built').textContent = `Data built ${D.meta.built} from engine ${D.meta.engine}. All sources are public domain.`;
  const m = location.hash.match(/^#s(\d+)$/);
  go(m ? +m[1] : 1);
}
start();
