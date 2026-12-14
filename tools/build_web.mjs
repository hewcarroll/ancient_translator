#!/usr/bin/env node
// Build the app's data for one text: every word's readings, the dictionary entries
// they point to, the rules they used, and the witness translations, all as one
// static JSON file. The browser does no analysis of its own beyond choosing among
// these readings and putting the chosen gloss into English (engine/en/english.js).
//
//   node tools/build_web.mjs            -> web/data/voluspa.json, web/lib/*.js

import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { loadEngine, readStanzas } from './analyze_text.mjs';
import { makeStanzaReader } from '../engine/non/stanza.js';
import { RULES } from '../engine/non/rules.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = join(ROOT, 'texts/non/voluspa');

// Dictionary markup -> segments the browser builds with text nodes only.
function segments(html) {
  const out = [];
  let mode = '';
  for (const part of html.split(/(<\/?(?:i|strong)>)/)) {
    if (part === '<i>') mode = 'i'; else if (part === '<strong>') mode = 'b';
    else if (part === '</i>' || part === '</strong>') mode = '';
    else if (part) out.push([mode, part.replace(/<[^>]+>/g, '')]);
  }
  return out;
}

function readWitness(file) {
  const out = new Map(); let cur = null;
  for (const line of readFileSync(join(T, file), 'utf8').split('\n')) {
    if (line.startsWith('#') && !line.startsWith('## ')) continue;
    const m = line.match(/^## (\d+)/);
    if (m) { cur = m[1]; out.set(cur, []); continue; }
    if (cur && line.trim()) out.get(cur).push(line.trimEnd());
  }
  return out;
}

function readSmallType(file) {
  // FJ marks: "~" small type (his interpolations), "_" italic refrain.
  const out = new Map(); let cur = null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^## (\d+)/);
    if (m) { cur = +m[1]; out.set(cur, []); continue; }
    if (cur && line.trim() && !line.startsWith('#')) out.get(cur).push({ small: line.startsWith('~'), refrain: line.startsWith('_') });
  }
  return out;
}

const eng = loadEngine();
const stanzas = readStanzas(join(T, 'FJ1905.txt'));
const marks = readSmallType(join(T, 'FJ1905.txt'));
const bellows = readWitness('EN_Bellows1923.txt');
const bellowsNotes = readWitness('EN_Bellows1923_notes.txt');
const thorpe = readWitness('EN_Thorpe1866.txt');
const cpb = readWitness('EN_CPB1883.txt');
const conc = new Map(readFileSync(join(T, 'concordance.tsv'), 'utf8').trim().split('\n').slice(1)
  .map((l) => l.split('\t')).map(([fj, b, t, c, note]) => [fj, { bellows: b, thorpe: t, cpb: c, note }]));
const nums = (cell) => (cell ?? '').replace(/\([^)]*\)/g, '').match(/\d+/g) ?? [];

const reader = makeStanzaReader(eng, { poem: 'Vsp.', stanzas, sameNumbersTo: 8 });

const entries = {};
function keepEntry(src, e) {
  if (entries[e.id]) return;
  if (src.startsWith('Zoëga')) {
    entries[e.id] = { source: src, hw: e.hw, hom: e.hom, pos: e.posPrinted, forms: e.forms,
      senses: (e.senses ?? []).map((s) => ({ n: s.n, glosses: (s.glosses ?? []).map((g) => (g.label ? { en: g.en, label: g.label } : { en: g.en })),
        phrases: s.phrases, frames: s.frames?.map((f) => f.on) })),
      raw: segments(e.raw) };
  } else if (src.startsWith('Cleasby')) {
    entries[e.id] = { source: src, hw: e.printed, pos: e.grammar, glosses: e.glosses ?? [], poems: (e.poems ?? []).filter((p) => p.abbr === 'Vsp.'),
      raw: segments(e.raw.length > 6000 ? e.raw.slice(0, 6000) + ' …' : e.raw) };
  } else {
    entries[e.id ?? `name:${e.name}`] = { source: src, hw: e.name, gloss: e.gloss, note: e.note, forms: e.forms };
  }
}

const out = [];
for (const st of stanzas) {
  const mk = marks.get(st.n) ?? [];
  const { lines: read, cvQuotes } = reader.read(st.n, st.lines);
  const lines = st.lines.map((text, li) => {
    const { toks, readings: all } = read[li];
    return { text, small: mk[li]?.small || undefined, refrain: mk[li]?.refrain || undefined, tokens: toks.map((t, ti) => {
      const readings = all[ti].map((r) => {
        const senses = eng.sensesFor(r);
        for (const s of senses) keepEntry(s.source, s.entry);
        return { id: r.id, lemma: r.lemma, tags: r.tags, basis: r.basis, rule: r.rule, via: r.via, attested: r.attested, note: r.note,
          head: r.head, why: r.why, role: r.role, score: r.score, senses: senses.map((s) => s.entry.id ?? `name:${s.entry.name}`) };
      });
      return { text: t.text, start: t.start, end: t.end, readings };
    }) };
  });
  const c = conc.get(String(st.n)) ?? {};
  const pick = (map, cell) => nums(cell).map((n) => ({ n, lines: map.get(n) ?? [] })).filter((x) => x.lines.length);
  out.push({ n: st.n, lines,
    witnesses: {
      thorpe: pick(thorpe, c.thorpe), bellows: pick(bellows, c.bellows),
      cpb: cpb.has(String(st.n)) ? [{ n: c.cpb, lines: cpb.get(String(st.n)) }] : [],
    },
    bellowsNotes: pick(bellowsNotes, c.bellows), concordanceNote: c.note || undefined,
    cvQuotes });
}

let commit = 'uncommitted';
try {
  commit = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD']).toString().trim();
  // The stamp names the code that made the data, so say so when that code is not yet committed.
  const changed = execFileSync('git', ['-C', ROOT, 'status', '--porcelain', '--', 'engine', 'tools', 'data', 'texts']).toString().trim();
  if (changed) commit += ' with uncommitted changes';
} catch {}

const data = {
  meta: {
    title: 'Völuspá', language: 'Old Norse', built: new Date().toISOString().slice(0, 10), engine: commit,
    base: 'Finnur Jónsson, Sæmundar-Edda. Eddukvæði (Reykjavík, 1905), pp. 1–19, transcribed from the page images.',
    witnesses: {
      thorpe: 'Benjamin Thorpe, Edda Sæmundar hinns Fróða (London, 1866). Prose. His stanza numbers.',
      bellows: 'Henry Adams Bellows, The Poetic Edda (New York, 1923). Verse. His stanza numbers.',
      cpb: 'Gudbrand Vigfusson and F. York Powell, Corpus Poeticum Boreale (Oxford, 1883). Prose, its own reordered text; aligned by hand for stanzas 1–8 so far.',
    },
    dictionaries: {
      'Zoëga 1910': 'Geir T. Zoëga, A Concise Dictionary of Old Icelandic (Oxford, 1910).',
      'Cleasby-Vigfusson 1874': 'Richard Cleasby and Gudbrand Vigfusson, An Icelandic-English Dictionary (Oxford, 1874).',
    },
    grammars: {
      'Sweet 1886': 'Henry Sweet, An Icelandic Primer (Oxford, 1886).',
      'Noreen 1903': 'Adolf Noreen, Altisländische und altnorwegische Grammatik, 3rd ed. (Halle, 1903).',
    },
  },
  rules: RULES, stanzas: out, entries,
};
mkdirSync(join(ROOT, 'web/data'), { recursive: true });
mkdirSync(join(ROOT, 'web/lib'), { recursive: true });
writeFileSync(join(ROOT, 'web/data/voluspa.json'), JSON.stringify(data));
copyFileSync(join(ROOT, 'engine/en/english.js'), join(ROOT, 'web/lib/english.js'));
// The web data holds entries derived from MIT-licensed digitizations: their notice goes with it.
copyFileSync(join(ROOT, 'NOTICE.md'), join(ROOT, 'web/NOTICE.txt'));
const n = out.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.tokens.length, 0), 0);
const none = out.flatMap((s) => s.lines.flatMap((l) => l.tokens.filter((t) => !t.readings.length).map((t) => `${s.n}: ${t.text}`)));
console.log(`${out.length} stanzas, ${n} words, ${Object.keys(entries).length} dictionary entries; ` +
  `${(JSON.stringify(data).length / 1e6).toFixed(1)} MB; words with no reading: ${none.length}`);
writeFileSync(join(ROOT, 'docs/unread-words.txt'), none.join('\n') + '\n');
