// A prepared text: the readings the build computed, the older translations beside
// them, and the translator's own lines, kept with the record of how each was made.

import { $, el, createReader, drawSources } from './reader.js';
import { headOf } from '../lib/en/english.js';
import { fetchData, languages } from './data.js';

const TEXT = document.body.dataset.text;
const STORE = `ancient-translator.${TEXT}.v1`;

let D = null;            // the built data
let cur = 0;             // stanza index
let reader = null;
const state = load();    // { choice: { "n.li.ti": { r, s } }, lines: { "n.li": { text, at, record } } }

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) ?? { choice: {}, lines: {} }; } catch { return { choice: {}, lines: {} }; }
}
function save() { localStorage.setItem(STORE, JSON.stringify(state)); }

function draw({ focus } = {}) {
  const st = D.stanzas[cur];
  $('st-title').textContent = `Stanza ${st.n}`;
  $('pick').value = String(st.n);
  const { anySmall } = reader.drawStanza($('lines'), cur, { lang: D.meta.lang, lineExtra: (si, li, row) => {
    const k = `${st.n}.${li}`;
    const lab = el('label', 'mine-l', 'Your line'); lab.htmlFor = `mine-${li}`;
    const inp = el('input', 'mine'); inp.id = `mine-${li}`; inp.type = 'text'; inp.value = state.lines[k]?.text ?? '';
    inp.addEventListener('change', () => {
      const text = inp.value.trim();
      if (!text) delete state.lines[k];
      else state.lines[k] = { text, at: new Date().toISOString(), record: reader.recordFor(si, li) };
      save(); drawProgress();
    });
    row.append(lab, inp);
  } });
  $('small-note').hidden = !anySmall;
  drawProgress();
  reader.drawDetail($('detail'), $('w-title'));
  drawWitnesses();
  if (focus) document.getElementById(focus)?.focus();
}

function drawProgress() {
  const total = D.stanzas.reduce((a, s) => a + s.lines.length, 0);
  $('progress').textContent = `${Object.keys(state.lines).length} of ${total} lines written`;
}

// ---- witnesses ------------------------------------------------------------------
const STOP = new Set('the and of a an to in on at for with from as or be is was are were his her its their that this these those not one thing things any some'.split(' '));
const stem = (w) => w.toLowerCase().replace(/[’']s$/, '').replace(/(ies)$/, 'y').replace(/(es|s|ed|ing)$/, '');
function glossWords() {
  const sel = reader.sel;
  if (!sel) return new Set();
  const { r, sense } = reader.chosen(sel.si, sel.li, sel.ti);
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
  const st = D.stanzas[cur];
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
  const out = { text: D.meta.title, base: D.meta.base, exported: new Date().toISOString(), engine: D.meta.engine,
    lines: Object.entries(state.lines).map(([k, v]) => ({ key: k, mine: v.text, written: v.at, ...v.record })) };
  const blob = new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' });
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = `${TEXT}-lines-${out.exported.slice(0, 10)}.json`;
  document.body.append(a); a.click(); a.remove();
  $('rec-status').textContent = `Downloaded ${out.lines.length} lines.`;
}
async function importLines(file) {
  try {
    const d = JSON.parse(await file.text());
    let n = 0;
    for (const l of d.lines ?? []) { state.lines[l.key] = { text: l.mine, at: l.written, record: { ...l } }; n++; }
    save(); draw();
    $('rec-status').textContent = `Loaded ${n} lines.`;
  } catch { $('rec-status').textContent = 'That file could not be read as a lines file.'; }
}

// ---- start -------------------------------------------------------------------------
async function start() {
  try {
    const [text, about, reg] = await Promise.all([fetchData(`texts/${TEXT}.json`), fetchData(`${document.body.dataset.lang}/about.json`), languages()]);
    D = { ...text, rules: about.rules };
    reader = createReader({ D, choices: state.choice, save, changed: draw,
      noReading: 'No rule or dictionary entry gives a reading for this word yet. It is on the list of words still to cover (docs/unread-words.txt in the code).' });
    const pick = $('pick');
    for (const s of D.stanzas) { const o = el('option', null, `Stanza ${s.n}`); o.value = String(s.n); pick.append(o); }
    const go = (n) => { cur = Math.min(Math.max(1, n), D.stanzas.length) - 1; reader.select(null); history.replaceState(null, '', `#s${cur + 1}`); draw(); };
    pick.addEventListener('change', () => go(+pick.value));
    $('prev').addEventListener('click', () => go(cur));
    $('next').addEventListener('click', () => go(cur + 2));
    $('export').addEventListener('click', exportLines);
    $('import').addEventListener('change', (e) => e.target.files[0] && importLines(e.target.files[0]));
    const names = { thorpe: 'Thorpe', bellows: 'Bellows', cpb: 'Corpus Poeticum Boreale' };
    drawSources($('src-list'), [['Base text', D.meta.base], ...Object.entries(D.meta.witnesses).map(([k, v]) => [names[k] ?? k, v]),
      ...Object.entries(about.dictionaries), ...Object.entries(about.grammars)]);
    $('built').textContent = `Data built ${reg.built} from engine ${reg.engine}. All sources are public domain.`;
    const m = location.hash.match(/^#s(\d+)$/);
    go(m ? +m[1] : 1);
  } catch (err) {
    $('lines').replaceChildren(el('p', 'error', `The text could not be loaded: ${err.message}`));
  }
}
start();
