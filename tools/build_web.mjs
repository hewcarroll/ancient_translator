#!/usr/bin/env node
// Build everything the app serves into web/:
//
//   web/data/languages.json        the languages, directions and prepared texts, and the build's version
//   web/data/non/meta.json         Old Norse: rule texts, tag tables, compound prefixes, variants, names
//   web/data/non/forms/<s>.json    the form index, in shards (engine/non/shards.js)
//   web/data/non/entries/<s>.json  Zoëga and Cleasby-Vigfusson entries, in the same shards
//   web/data/en/meta.json          English: the list of shards
//   web/data/en/words/<s>.json     English words from Zoëga's definitions, with the entries that use them
//   web/data/texts/voluspa.json    the prepared Völuspá: readings, witnesses, quotations
//   web/voluspa/index.html         the page for each prepared text, from tools/templates/text.html
//   web/lib/                       a copy of engine/, which the browser runs as it is
//   web/NOTICE.txt                 the notice the dictionary data carries
//
//   node tools/build_web.mjs

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { loadEngine, readStanzas } from './analyze_text.mjs';
import { makeStanzaReader } from '../engine/non/stanza.js';
import { presentStanza } from '../engine/non/present.js';
import { LANGUAGES, DIRECTIONS } from '../engine/languages.js';
import { oldNorseFiles, englishFiles } from './web_data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = join(ROOT, 'web');
const T = join(ROOT, 'texts/non/voluspa');

const hash = createHash('sha256');
let files = 0, bytes = 0;
function emit(rel, obj) {
  const s = JSON.stringify(obj);
  mkdirSync(dirname(join(WEB, rel)), { recursive: true });
  writeFileSync(join(WEB, rel), s);
  hash.update(rel).update(s);
  files++; bytes += s.length;
}

rmSync(join(WEB, 'data'), { recursive: true, force: true });
rmSync(join(WEB, 'lib'), { recursive: true, force: true });
rmSync(join(WEB, 'voluspa'), { recursive: true, force: true });

const eng = loadEngine();

// ---- Old Norse and English: the index and the dictionaries, in shards (tools/web_data.mjs)
for (const [rel, obj] of [...oldNorseFiles(eng), ...englishFiles(eng)]) emit(rel, obj);

// ---- The prepared Völuspá ---------------------------------------------------------------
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
const out = [];
for (const st of stanzas) {
  const mk = marks.get(st.n) ?? [];
  const read = reader.read(st.n, st.lines);
  const shown = presentStanza(eng, st.n, read, st.lines, entries, { poem: 'Vsp.' });
  shown.lines.forEach((l, li) => { if (mk[li]?.small) l.small = true; if (mk[li]?.refrain) l.refrain = true; });
  const c = conc.get(String(st.n)) ?? {};
  const pick = (map, cell) => nums(cell).map((n) => ({ n, lines: map.get(n) ?? [] })).filter((x) => x.lines.length);
  out.push({ ...shown,
    witnesses: {
      thorpe: pick(thorpe, c.thorpe), bellows: pick(bellows, c.bellows),
      cpb: cpb.has(String(st.n)) ? [{ n: c.cpb, lines: cpb.get(String(st.n)) }] : [],
    },
    bellowsNotes: pick(bellowsNotes, c.bellows), concordanceNote: c.note || undefined,
    cvQuotes: read.cvQuotes });
}

let commit = 'uncommitted';
try {
  commit = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD']).toString().trim();
  // The stamp names the code that made the data, so say so when that code is not yet committed.
  const changed = execFileSync('git', ['-C', ROOT, 'status', '--porcelain', '--', 'engine', 'tools', 'data', 'texts']).toString().trim();
  if (changed) commit += ' with uncommitted changes';
} catch {}
const built = new Date().toISOString().slice(0, 10);

const meta = {
  id: 'voluspa', lang: 'non', title: 'Völuspá', language: 'Old Norse', built, engine: commit,
  base: 'Finnur Jónsson, Sæmundar-Edda. Eddukvæði (Reykjavík, 1905), pp. 1–19, transcribed from the page images.',
  witnesses: {
    thorpe: 'Benjamin Thorpe, Edda Sæmundar hinns Fróða (London, 1866). Prose. His stanza numbers.',
    bellows: 'Henry Adams Bellows, The Poetic Edda (New York, 1923). Verse. His stanza numbers.',
    cpb: 'Gudbrand Vigfusson and F. York Powell, Corpus Poeticum Boreale (Oxford, 1883). Prose, its own reordered text; aligned by hand for stanzas 1–8 so far.',
  },
};
emit('data/texts/voluspa.json', { meta, stanzas: out, entries });

// ---- The registry, last: its version names everything above ------------------------------
const version = hash.digest('hex').slice(0, 12);
writeFileSync(join(WEB, 'data/languages.json'), JSON.stringify({
  version, built, engine: commit, languages: LANGUAGES, directions: DIRECTIONS,
  texts: [{ id: 'voluspa', lang: 'non', title: 'Völuspá', about: 'The Prophecy of the Seeress, in Finnur Jónsson’s text of 1905, with three public-domain translations beside it.', stanzas: out.length }],
}));

// ---- A page for each prepared text, from tools/templates/text.html ------------------------
// The template's "How it works" describes the Völuspá's edition; a second text will need its own.
const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const TEXTS = [{ id: 'voluspa', lang: 'non', title: 'Völuspá',
  description: 'The Völuspá in Old Norse, word by word, with every reading the grammar rules allow and every sense the public-domain dictionaries print. Three older translations stand beside it.' }];
for (const t of TEXTS) {
  // The mode tabs: the translator, then every prepared text, this one marked as the page.
  const modes = ['<li><a href="../">Text</a></li>', ...TEXTS.map((x) =>
    `<li><a href="../${x.id}/" lang="${x.lang}"${x.id === t.id ? ' aria-current="page"' : ''}>${esc(x.title)}</a></li>`)].join('\n    ');
  const page = readFileSync(join(ROOT, 'tools/templates/text.html'), 'utf8').replace('{{modes}}', modes)
    .replace(/\{\{(\w+)\}\}/g, (m, k) => esc(t[k] ?? m));
  if (/\{\{\w+\}\}/.test(page)) throw new Error(`text page ${t.id}: a slot is not filled`);
  mkdirSync(join(WEB, t.id), { recursive: true });
  writeFileSync(join(WEB, t.id, 'index.html'), page);
}

// ---- The engine, for the browser ----------------------------------------------------------
function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const f of readdirSync(from)) {
    const p = join(from, f);
    if (statSync(p).isDirectory()) copyTree(p, join(to, f));
    else if (f.endsWith('.js')) copyFileSync(p, join(to, f));
  }
}
copyTree(join(ROOT, 'engine'), join(WEB, 'lib'));
// The web data holds entries derived from MIT-licensed digitizations: their notice goes with it.
copyFileSync(join(ROOT, 'NOTICE.md'), join(WEB, 'NOTICE.txt'));

const n = out.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.tokens.length, 0), 0);
const none = out.flatMap((s) => s.lines.flatMap((l) => l.tokens.filter((t) => !t.readings.length).map((t) => `${s.n}: ${t.text}`)));
console.log(`Völuspá: ${out.length} stanzas, ${n} words, ${Object.keys(entries).length} dictionary entries; words with no reading: ${none.length}`);
console.log(`${files} data files, ${(bytes / 1e6).toFixed(1)} MB before compression; version ${version}`);
writeFileSync(join(ROOT, 'docs/unread-words.txt'), none.join('\n') + '\n');
