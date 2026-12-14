// Typed or pasted text: find its language by rules (or take the reader's choice),
// then run the engine for the direction asked for, in this browser.

import { $, el, createReader } from './reader.js';
import { languages, oldNorse, english, fetchData } from './data.js';
import { detectLanguage, wordsToCount, SCRIPT_NAMES } from '../lib/detect.js';
import { makeStanzaReader } from '../lib/non/stanza.js';
import { presentStanza } from '../lib/non/present.js';
import { tokenize } from '../lib/non/orth.js';
import { directionOf, targetsOf, languageOf } from '../lib/languages.js';

const MAX_WORDS = 1500;
const SHOW = 25;

// Two public-domain examples from the repository's texts: the first stanza of the
// Völuspá in Finnur Jónsson's edition (1905), and Bellows's English for it (1923).
const EXAMPLES = {
  non: 'Hljóðs biðk allar\nhelgar kindir,\nmeiri ok minni\nmögu Heimdallar;\nvildu at, Valföðr,\nvel fyr teljak\nforn spjöll fira,\nþaus fremst of man.',
  en: 'Hearing I ask from the holy races,\nFrom Heimdall\'s sons, both high and low;\nThou wilt, Valfather, that well I relate\nOld tales I remember of men long ago.',
};

let reg = null;
let busy = false;

const name = (code) => languageOf(code)?.name ?? code;
const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const status = (msg) => { $('status').textContent = msg; };

// Paragraphs (blank-line separated) of lines, as the engine reads verse.
const paragraphsOf = (text) => text.split(/\n\s*\n/).map((p) => p.split('\n').map((l) => l.trim()).filter(Boolean)).filter((p) => p.length);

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

async function run() {
  if (busy) return;
  const text = $('src').value.trim();
  $('out').replaceChildren(); $('detail').replaceChildren(el('p', 'muted', 'No word chosen yet.')); $('w-title').textContent = 'Word';
  $('result').hidden = true;
  if (!text) { status('Type or paste some text first.'); return; }
  const count = tokenize(text).length;
  if (count > MAX_WORDS) { status(`That is ${count} words. The page reads up to ${MAX_WORDS} at a time, so try a shorter passage.`); return; }
  busy = true; $('go').disabled = true;
  try {
    let from = $('from').value;
    let note = '';
    if (from === 'auto') {
      status('Finding the language…');
      const d = await detect(text);
      if (d.verdict === 'empty') { status('There are no letters in that text to read.'); return; }
      if (d.verdict === 'unsupported') { status(`The text is written in ${SCRIPT_NAMES[d.script] ?? d.script} letters. The app has no language written in them yet.`); return; }
      if (!d.best) { status(`The app cannot tell which language this is. ${describe(d)} Choose the language under From and try again.`); return; }
      from = d.best;
      note = `Detected ${name(from)} (${d.verdict === 'clear' ? 'clear' : 'likely, check it'}). ${describe(d)}`;
    }
    let to = $('to').value;
    if (!directionOf(from, to)) {
      const t = targetsOf(from)[0];
      if (!t) { status(`${note} The app has no direction from ${name(from)} yet.`); return; }
      note += `${note ? ' ' : ''}${name(from)} goes into ${name(t)} here, so the result is in ${name(t)}.`;
      to = t; $('to').value = t;
    }
    status(`${note}${note ? ' ' : ''}Reading the text…`);
    const dir = directionOf(from, to);
    if (dir.kind === 'readings') await showReadings(text);
    else await showDictionary(text);
    $('dir-note').textContent = dir.about;
    status(note || `Read as ${name(from)}.`);
    $('result').hidden = false;
  } catch (err) {
    status(`Something went wrong: ${err.message}`);
  } finally {
    busy = false; $('go').disabled = false;
  }
}

// ---- Old Norse -> English: every reading, and the literal line --------------------
let aboutNon = null;
async function showReadings(text) {
  const lex = await oldNorse();
  aboutNon ??= await fetchData('non/about.json');
  const paras = paragraphsOf(text);
  const sr = makeStanzaReader(lex, { stanzas: [] });
  let entries = {};
  const stanzas = await lex.settle(() => {
    entries = {};
    return paras.map((lines, i) => presentStanza(lex, i + 1, sr.read(i + 1, lines), lines, entries));
  });
  const D = { stanzas, entries, rules: aboutNon.rules, meta: { engine: reg.engine } };
  const choices = {};
  const reader = createReader({ D, choices, changed: ({ focus } = {}) => { draw(); if (focus) document.getElementById(focus)?.focus(); },
    noReading: 'No rule or dictionary entry gives a reading for this word.' });
  function draw() {
    const out = $('out'); out.replaceChildren();
    stanzas.forEach((_, si) => { const box = el('div', 'para'); out.append(box); reader.drawStanza(box, si, { lang: 'non' }); });
    reader.drawDetail($('detail'), $('w-title'));
  }
  $('hint').textContent = 'Choose a word to see every reading the rules allow, and the senses the dictionaries give.';
  draw();
}

// ---- English -> Old Norse: the dictionary's words, word by word -------------------
async function showDictionary(text) {
  const lex = await english();
  const paras = paragraphsOf(text);
  const found = await lex.settle(() => paras.map((lines) => lines.map((line) => tokenize(line).map((t) => ({ ...t, groups: lex.lookup(t.text) })))));
  let sel = null;
  function draw(focus) {
    const out = $('out'); out.replaceChildren();
    found.forEach((lines, pi) => {
      const box = el('div', 'para');
      lines.forEach((toks, li) => {
        const line = paras[pi][li];
        const row = el('div', 'line');
        const p = el('p', 'english'); p.lang = 'en';
        let pos = 0;
        toks.forEach((t, ti) => {
          if (t.start > pos) p.append(line.slice(pos, t.start));
          const b = el('button', 'w', t.text); b.type = 'button'; b.id = `e-${pi}-${li}-${ti}`;
          const on = sel && sel.pi === pi && sel.li === li && sel.ti === ti;
          b.setAttribute('aria-pressed', on ? 'true' : 'false'); if (on) b.classList.add('on');
          if (!t.groups.some((g) => g.refs.length)) b.classList.add('none');
          b.addEventListener('click', () => { sel = { pi, li, ti }; draw(b.id); });
          p.append(b); pos = t.end;
        });
        p.append(line.slice(pos));
        // The first entry whose whole meaning is the word, for each word: a word list, not a sentence.
        const first = toks.map((t) => { const r = t.groups.flatMap((g) => g.refs).find((x) => x.kind === 0); return r ? hwOf(r.id) : `[${t.text}]`; });
        const lit = el('p', 'literal'); lit.lang = 'non';
        lit.append(el('span', 'tag', 'First whole meaning, word by word'), ' ', first.join(' '));
        row.append(p, lit); box.append(row);
      });
      out.append(box);
    });
    drawWord();
    if (focus) document.getElementById(focus)?.focus();
  }
  function drawWord() {
    const box = $('detail'); box.replaceChildren();
    if (!sel) { $('w-title').textContent = 'Word'; box.append(el('p', 'muted', 'No word chosen yet.')); return; }
    const t = found[sel.pi][sel.li][sel.ti];
    $('w-title').textContent = t.text;
    const groups = t.groups.filter((g) => g.refs.length);
    if (!groups.length) {
      box.append(el('p', null, t.groups.length
        ? 'Zoëga uses this word in his definitions, but never as the meaning of an Old Norse word.'
        : 'Zoëga never uses this word in a definition, so the app has no Old Norse word for it.'));
      return;
    }
    for (const g of groups) {
      const sec = el('section', 'en-group');
      const h = el('h3');
      h.append(g.via.rule ? `As “${g.via.lemma}”: ${g.via.rule}` : `As written: “${g.via.lemma}”`);
      sec.append(h);
      const whole = g.refs.filter((r) => r.kind === 0).length;
      sec.append(el('p', 'count', `${plural(g.refs.length, 'entry', 'entries')} in Zoëga use it, ${whole} as the whole meaning.`));
      const ol = el('ol', 'options');
      const show = (n) => {
        ol.replaceChildren();
        for (const r of g.refs.slice(0, n)) {
          const li = el('li', r.kind === 0 ? 'whole' : 'part');
          const w = el('strong', 'lemma', hwOf(r.id)); w.lang = 'non';
          const hom = r.id.split(':')[2];
          li.append(w, hom ? el('span', 'sn', ` (Zoëga’s entry ${hom})`) : '', ` ${r.pos ? `(${r.pos}) ` : ''}${r.n ? `sense ${r.n}: ` : ''}`, el('span', 'gloss', r.gloss),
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
      box.append(sec);
    }
    box.append(el('p', 'cite', 'Source: Geir T. Zoëga, A Concise Dictionary of Old Icelandic (Oxford, 1910). The meanings shown are his English definitions.'));
  }
  $('hint').textContent = 'Choose a word to see every Old Norse word whose definition in Zoëga uses it.';
  draw();
}
const hwOf = (id) => id.split(':')[1];

// ---- start -------------------------------------------------------------------------
function fillTo(keep) {
  const to = $('to');
  to.replaceChildren(...reg.languages.map((l) => { const o = el('option', null, l.name); o.value = l.code; return o; }));
  to.value = keep;
}

async function start() {
  try {
    reg = await languages();
  } catch (err) { status(`The language list could not be loaded: ${err.message}`); return; }
  const from = $('from');
  from.replaceChildren(el('option', null, 'Detect the language'), ...reg.languages.map((l) => { const o = el('option', null, l.name); o.value = l.code; return o; }));
  from.options[0].value = 'auto';
  fillTo('en');
  from.addEventListener('change', () => { const t = targetsOf(from.value); if (from.value !== 'auto' && t.length && !t.includes($('to').value)) $('to').value = t[0]; });
  $('go').disabled = false;
  $('form').addEventListener('submit', (e) => { e.preventDefault(); run(); });
  for (const b of document.querySelectorAll('[data-example]')) b.addEventListener('click', () => {
    $('src').value = EXAMPLES[b.dataset.example]; $('from').value = 'auto'; run();
  });
  const texts = $('texts');
  for (const t of reg.texts) {
    const li = el('li'); const a = el('a', null, t.title); a.href = `${t.id}/`; a.lang = t.lang;
    li.append(a, ` (${name(t.lang)}, ${t.stanzas} stanzas). ${t.about}`); texts.append(li);
  }
  $('langs').replaceChildren(...reg.languages.map((l) => { const li = el('li'); li.append(el('strong', null, `${l.name}: `), `${l.about} The app knows ${l.lexicon}.`); return li; }));
  $('built').textContent = `Data built ${reg.built} from engine ${reg.engine}. All sources are public domain.`;
}
start();
