#!/usr/bin/env node
// Parse Zoëga's Concise Dictionary of Old Icelandic (1910) into structured entries.
//
// The digitized text keeps Zoëga's own typography as HTML: English glosses in <i>,
// homographs as <strong>I)</strong>, numbered senses as "1)", principal parts in a
// leading parenthesis. This script reads that typography and nothing else; when a
// piece of an entry does not fit a pattern it is kept in `raw` and flagged, never
// filled in.
//
//   node tools/parse_zoega.mjs            -> data/non/zoega.json
//   node tools/parse_zoega.mjs WORD ...   -> print the parsed entries for WORD

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { key } from '../engine/non/orth.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'sources/zoega/package/json/zoega.json');
const OUT = join(ROOT, 'data/non/zoega.json');

// Zoëga's part-of-speech abbreviations, as printed. Order matters: longer first.
const POS_TOKENS = [
  ['irreg. v.', 'v'], ['pret.-pres. v.', 'v'], ['v. refl.', 'v'], ['n. pl.', 'n'], ['m. pl.', 'm'], ['f. pl.', 'f'],
  ['a. compar.', 'a'], ['a. superl.', 'a'], ['rel. part.', 'part'], ['rel. pron.', 'pron'], ['pers. pron.', 'pron'],
  ['dem. pron.', 'pron'], ['poss. pron.', 'pron'], ['indef. pron.', 'pron'], ['interrog. pron.', 'pron'],
  ['pr. p.', 'prp'], ['n.?', 'n'], ['f,', 'f'], ['adv.', 'adv'], ['prep.', 'prep'], ['conj.', 'conj'], ['interj.', 'interj'], ['pron.', 'pron'],
  ['card.', 'num'], ['ord.', 'num'], ['num.', 'num'], ['pp.', 'pp'], ['dem.', 'pron'],
  ['m.', 'm'], ['f.', 'f'], ['n.', 'n'], ['a.', 'a'], ['v.', 'v'],
];
const POS_KIND = { m: 'noun', f: 'noun', n: 'noun', a: 'adj', v: 'verb', pp: 'participle', prp: 'participle' };

// Zoëga's "some one / some thing" abbreviations name the case a verb or phrase takes.
const ARG = {
  'e-n': { case: 'acc', of: 'person' }, 'e-t': { case: 'acc', of: 'thing' },
  'e-m': { case: 'dat', of: 'person' }, 'e-u': { case: 'dat', of: 'thing' },
  'e-s': { case: 'gen', of: 'person or thing' },
  'e-a': { case: 'acc', of: 'persons (pl.)' }, 'e-ja': { case: 'acc', of: 'persons (pl.)' },
  'e-rri': { case: 'dat', of: 'person (fem.)' }, 'e-rrar': { case: 'gen', of: 'person (fem.)' },
  'e-rra': { case: 'gen', of: 'persons (pl.)' }, 'e-jum': { case: 'dat', of: 'persons (pl.)' },
};
const ARG_RE = /\be-(?:n|t|m|u|s|a|ja|rri|rrar|rra|jum)\b/g;

const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

// Split on a separator only at parenthesis depth 0.
function splitTop(s, sepRe) {
  const out = []; let depth = 0; let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (depth === 0 && sepRe.test(ch)) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

// A balanced leading "( ... )" with one level of nesting, as in "(acc. helgan (heilagan), ...)".
function leadingParen(s) {
  if (s[0] !== '(') return null;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    if (s[i] === ')' && --depth === 0) return { inner: s.slice(1, i), rest: s.slice(i + 1).replace(/^[,\s]+/, '') };
  }
  return null;
}

function readPos(s) {
  const found = []; let rest = s;
  for (;;) {
    rest = rest.replace(/^[,\s]+/, '');
    const hit = POS_TOKENS.find(([t]) => rest.startsWith(t) && /^[\s,;]|^$/.test(rest.slice(t.length)));
    if (!hit) break;
    found.push(hit[0]); rest = rest.slice(hit[0].length);
  }
  return { tokens: found, rest };
}

// Expand Zoëga's abbreviations of the headword inside an Old Norse phrase:
// "~" is the whole headword ("~s" = headword + s), and the bare initial with a
// full stop ("h.") stands for it too. Only the headword's own initial is expanded.
function expandHw(on, hw) {
  const bare = hw.replace(/-$/, '');
  let s = on.replace(/~(\p{L}*)/gu, (_, end) => bare + end);
  const ini = bare[0]?.toLowerCase();
  if (ini) s = s.replace(new RegExp(`(^|[\\s(])${ini}\\.(?=[\\s,;)]|$)`, 'gu'), `$1${bare}`);
  return s;
}

const LABEL_WORDS = new Set(('with without the a an and or of in to on for by as also esp esp. especially absol absol. refl refl. recipr recipr. ' +
  'impers impers. pass pass. fig fig. metaph metaph. poet poet. pl pl. sing sing. freq freq. used usually often ' +
  'infin infin. infin.; sign subj subj. gen gen. dat dat. acc acc. adv adv. prep prep. persons person things thing ' +
  'one sense also, cf cf. viz viz. i.e. e.g. sometimes rarely law eccl eccl. mod mod. sg sg. part part. pret pret. pres pres. ' +
  'preceded followed negation negative motion').split(' '));
function isLabel(t) {
  const words = strip(t).replace(/[‘’'“”]/g, '').split(/[\s,]+/).filter(Boolean);
  return words.length > 0 && words.every((w) => LABEL_WORDS.has(w.toLowerCase()) || /^\(?['‘]?at['’]?\)?$/.test(w));
}

function frameOf(on) {
  const args = [...on.matchAll(ARG_RE)].map((m) => ({ abbr: m[0], ...ARG[m[0]] }));
  return args.length ? args : null;
}

// One sense: "<i>gloss</i>; ON phrase, <i>English</i>; (attestation) ..."
function parseSense(html, hw) {
  const sense = { glosses: [], phrases: [], examples: [], notes: [], frames: [] };
  for (const seg of splitTop(html, /;/)) {
    // Bare parenthesized Old Norse, often a frame "(~ e-n e-s)" or an attestation.
    // Parentheses inside an English gloss ("to beg (ask for) a hearing") belong to the gloss.
    const outside = seg.replace(/<i>.*?<\/i>/g, (m) => '\u0000'.repeat(m.length));
    for (const m of outside.matchAll(/\(((?:[^()]|\([^()]*\))*)\)/g)) {
      const inner = m[1];
      if (/\u0000/.test(inner)) continue;
      // A one-word parenthesis inside a phrase is an optional or alternative word, not an attestation.
      if (!/\s/.test(inner.trim()) && !ARG_RE.test(inner)) { ARG_RE.lastIndex = 0; continue; }
      ARG_RE.lastIndex = 0;
      const fr = frameOf(inner);
      if (fr && /^~?\s*[\p{L}\s.~-]*e-/u.test(strip(inner)) && strip(inner).length < 40) {
        sense.frames.push({ on: expandHw(strip(inner), hw), args: fr });
      } else if (/[\p{L}]/u.test(inner)) {
        sense.examples.push({ on: expandHw(strip(inner), hw) });
      }
    }
    let body = ''; let depth = 0;
    for (let i = 0; i < seg.length; i++) {           // drop parentheses that sit outside the italics
      if (outside[i] === '(') depth++;
      if (depth === 0) body += seg[i];
      if (outside[i] === ')' && depth > 0) { depth--; if (depth === 0) body += ' '; }
    }
    body = body.trim();
    const its = [...body.matchAll(/<i>(.*?)<\/i>/g)];
    if (!its.length) { const t = strip(body); if (t) sense.notes.push(t); continue; }
    let cursor = 0;
    for (const it of its) {
      const before = strip(body.slice(cursor, it.index)).replace(/[,:]\s*$/, '').trim();
      const en = strip(it[1]).replace(/[,;.]\s*$/, '');
      cursor = it.index + it[0].length;
      if (!before || isLabel(before)) {
        sense.glosses.push(before ? { en, label: before } : { en });
      } else if (/^from [\p{L}-]+$/u.test(before)) {
        sense.glosses.push({ en, label: before });
      } else {
        const on = expandHw(before.replace(/^[,;]\s*/, ''), hw);
        const ph = { on, en };
        const fr = frameOf(on); if (fr) ph.args = fr;
        sense.phrases.push(ph);
      }
    }
    const tail = strip(body.slice(cursor)).replace(/^[,;.\s]+/, '');
    if (tail) sense.notes.push(tail);
  }
  for (const k of Object.keys(sense)) if (!sense[k].length) delete sense[k];
  return sense;
}

function parseSection(html, hw) {
  const entry = {};
  let s = html.trim();
  // "older form mýkva (-ta, -tr), v." and "or tigur-liga, adv.": a variant spelling before the grammar.
  const variant = s.match(/^(?:older form|or)\s+(?:<strong>)?([\p{L}-]+)(?:<\/strong>)?,?\s+/u);
  if (variant) {
    const after = s.slice(variant[0].length);
    if (readPos(after).tokens.length || after.startsWith('(')) { entry.variant = variant[1]; s = after; }
  }
  const lead = leadingParen(s);
  const notes = [];
  if (lead) { entry.forms = strip(lead.inner); s = lead.rest; }
  s = s.replace(/^as an?\s+(?=(?:conj|adv|prep|pron|adj)\.)/, '');   // "sem: as a conj. 1) as"
  let pos = readPos(s);
  if (!lead && pos.tokens.length) {
    const lead2 = leadingParen(pos.rest);
    if (lead2) { entry.forms = strip(lead2.inner); pos = { tokens: pos.tokens, rest: lead2.rest }; }
  }
  if (pos.tokens.length) {
    entry.posPrinted = pos.tokens.join(' ');
    const main = POS_TOKENS.find(([t]) => t === pos.tokens[0])[1];
    entry.pos = main;
    if (pos.tokens.some((t) => /pl\./.test(t))) entry.pluraleTantum = true;
    if (pos.tokens.some((t) => /compar/.test(t))) entry.degree = 'comparative';
    if (pos.tokens.some((t) => /superl/.test(t))) entry.degree = 'superlative';
  }
  s = pos.rest;
  const plain = strip(s);
  // Cross-references: whole-entry pointers to another headword. Text in italics is an
  // English gloss ("aptan, adv. <i>from behind</i>"), never a pointer.
  let m;
  if (/^\s*<i>/.test(s)) { /* a gloss */ }
  else if ((m = plain.match(/^(?:pl\.\s+|dat\.\s+|gen\.\s+|acc\.\s+)?from [‘']?([\p{L}-]+)/u))) entry.from = m[1];
  else if ((m = plain.match(/^see ([\p{L}-]+)/u))) entry.see = m[1];
  else if ((m = plain.match(/^=\s*([\p{L}-]+)(?:\s+e[sr])?(?:,\s*see\s+[\p{L}-]+)?\.?$/u))) entry.same = m[1];   // also "= þar es, see þar" 
  else if ((m = plain.match(/^(?:older|old) form (?:for|of) ([\p{L}-]+)/u))) entry.oldFormOf = m[1];
  if ((m = plain.match(/^older form ([\p{L}-]+)/u))) entry.olderForm = m[1];
  if ((m = plain.match(/see ([\p{L}-]+)\.?$/u)) && entry.degree) entry.see = m[1];

  const senseParts = s.split(/(?:^|\s)(\d+)\)\s+/);
  const senses = [];
  if (strip(senseParts[0])) senses.push({ n: null, html: senseParts[0] });
  for (let i = 1; i < senseParts.length; i += 2) senses.push({ n: senseParts[i], html: senseParts[i + 1] ?? '' });
  entry.senses = senses.map(({ n, html }) => ({ n, ...parseSense(html, hw) }))
    .filter((x) => Object.keys(x).length > 1);
  if (notes.length) entry.notes = notes;
  return entry;
}

export function parseEntry(raw) {
  const hw = raw.word.normalize('NFC');
  const html = raw.definitions.join(' ').normalize('NFC');
  const parts = html.split(/<strong>([IVX]+)\)<\/strong>/);
  const sections = [];
  if (parts.length === 1) sections.push({ hom: null, html });
  else {
    if (strip(parts[0])) sections.push({ hom: null, html: parts[0] });
    for (let i = 1; i < parts.length; i += 2) sections.push({ hom: parts[i], html: parts[i + 1] });
  }
  return sections.map(({ hom, html: h }) => {
    const e = parseSection(h, hw);
    const out = { id: `Zoëga:${hw}${hom ? ':' + hom : ''}`, hw, key: key(hw) };
    if (hom) out.hom = hom;
    if (hw.endsWith('-')) out.prefix = true;
    Object.assign(out, e);
    if (out.pos) out.kind = POS_KIND[out.pos] ?? out.pos;
    out.raw = h.trim();
    return out;
  });
}

function main() {
  const src = JSON.parse(readFileSync(SRC, 'utf8'));
  const want = process.argv.slice(2);
  if (want.length) {
    for (const w of want) for (const r of src.filter((x) => x.word.normalize('NFC') === w.normalize('NFC')))
      console.log(JSON.stringify(parseEntry(r), null, 1));
    return;
  }
  const entries = src.flatMap(parseEntry);
  // A pointer must name a headword the dictionary has; otherwise it was English text.
  const known = new Set(entries.map((e) => e.key));
  for (const e of entries) for (const f of ['from', 'see', 'same', 'oldFormOf'])
    if (e[f] && !known.has(key(e[f]))) delete e[f];
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify({
    source: 'Geir T. Zoëga, A Concise Dictionary of Old Icelandic (Oxford: Clarendon Press, 1910). Public domain.',
    digitization: 'old-icelandic-zoega 1.2.5, (c) 2020 Sampo Silvennoinen, MIT License (see NOTICE.md)',
    entries,
  }));
  const stat = (f) => entries.filter(f).length;
  console.log(`${src.length} headwords -> ${entries.length} entries; ` +
    `pos ${stat((e) => e.pos)}, forms ${stat((e) => e.forms)}, from ${stat((e) => e.from)}, see ${stat((e) => e.see)}, ` +
    `senses ${entries.reduce((a, e) => a + e.senses.length, 0)}, phrases ${entries.reduce((a, e) => a + e.senses.reduce((b, s) => b + (s.phrases?.length ?? 0), 0), 0)}, ` +
    `no-pos-no-xref ${stat((e) => !e.pos && !e.from && !e.see && !e.same && !e.oldFormOf && !e.prefix)}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
