#!/usr/bin/env node
// Parse Cleasby & Vigfusson, An Icelandic-English Dictionary (1874).
//
// CV's entries run: headword (compounds hyphenated, roots in capitals), grammar,
// etymology in [brackets], then ":—" and the senses, with English in <i>. What this
// script takes from it:
//   - the headword, its compound parts, part of speech and printed forms;
//   - the English glosses after ":—" (italics inside the etymology are skipped);
//   - every quotation CV makes from an Eddic poem, with its own English when it
//     gives one, keyed by poem and stanza ("Vsp. 4": áðr Börs synir bjóðum of ypðu,
//     "lifted the earth above the waters").
//
//   node tools/parse_cv.mjs            -> data/non/cv.json
//   node tools/parse_cv.mjs WORD ...   -> print parsed entries

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { key } from '../engine/non/orth.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'sources/cleasby-vigfusson/package/json/cleasby-vigfusson.json');
const OUT = join(ROOT, 'data/non/cv.json');

const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const POS = [
  ['n. pl.', 'n', true], ['m. pl.', 'm', true], ['f. pl.', 'f', true], ['adj. part.', 'pp'], ['n. adj.', 'n'],
  ['adj.', 'a'], ['adv.', 'adv'], ['prep.', 'prep'], ['conj.', 'conj'], ['interj.', 'interj'], ['pron.', 'pron'],
  ['part.', 'pp'], ['m.', 'm'], ['f.', 'f'], ['n.', 'n'], ['v.', 'v'],
];

// Eddic poems as CV abbreviates them (the list of abbreviations in the dictionary's
// front matter). Only these are collected as poem quotations.
export const POEMS = {
  'Vsp.': 'Völuspá', 'Hm.': 'Hávamál', 'Vþm.': 'Vafþrúðnismál', 'Gm.': 'Grímnismál', 'Skm.': 'Skírnismál',
  'Hbl.': 'Hárbarðsljóð', 'Hým.': 'Hymiskviða', 'Ls.': 'Lokasenna', 'Þkv.': 'Þrymskviða', 'Alm.': 'Alvíssmál',
  'Vkv.': 'Völundarkviða', 'Hdl.': 'Hyndluljóð', 'Rm.': 'Rígsþula', 'Bdr.': 'Baldrs draumar', 'Gs.': 'Grottasöngr',
};

const POEM_RE = /(Vsp\.|Hm\.|Vþm\.|Gm\.|Skm\.|Hbl\.|Hým\.|Ls\.|Þkv\.|Alm\.|Vkv\.|Hdl\.|Rm\.|Bdr\.|Gs\.)\s*(?:\(([^)]*)\)\s*)?(\d+)/;

// A quotation is one ";"-separated segment of an entry: Old Norse text, CV's English
// in italics, then the citation ("helgar kindir, <i>'holy-kind'</i> = <i>the gods,</i> Vsp. 1").
function vspQuotes(html) {
  const out = [];
  for (const seg of html.split(/;|:—|\]/)) {
    const m = seg.match(POEM_RE);
    if (!m) continue;
    const before = seg.slice(0, m.index);
    const firstI = before.indexOf('<i>');
    const on = strip(firstI >= 0 ? before.slice(0, firstI) : before).replace(/^[,(\s]+|[,=\s]+$/g, '');
    if (!on || on.length > 140 || /^\d+$/.test(on) || !/\p{L}{2}/u.test(on)) continue;
    const en = [...before.matchAll(/<i>([^<]*)<\/i>/g)].map((x) => strip(x[1]).replace(/^[‘'"]|[’'",;.]+$/g, '').replace(/^[‘'"]/, '')).filter(Boolean).join(' = ');
    out.push({ poem: POEMS[m[1]], abbr: m[1], ms: m[2] || undefined, stanza: +m[3], on, en: en || undefined });
  }
  return out;
}

export function parseEntry(raw) {
  const printed = raw.word.normalize('NFC');
  const isRoot = printed === printed.toUpperCase() && /\p{Lu}/u.test(printed);
  const hw = (isRoot ? printed.toLowerCase() : printed).replace(/-/g, '');
  const html = raw.definitions.join(' ').normalize('NFC');
  const plain = strip(html);
  const e = { id: `CV:${printed}`, hw, key: key(hw), printed };
  if (printed.includes('-')) e.parts = printed.replace(/-$/, '').split('-').map((p) => (isRoot ? p.toLowerCase() : p));
  if (printed.endsWith('-')) e.prefix = true;
  for (const [t, pos, pl] of POS) {
    if (plain.startsWith(t + ' ') || plain.startsWith(t + ',') || plain.startsWith(t + ';') || plain === t) {
      e.pos = pos; if (pl) e.pluraleTantum = true; break;
    }
  }
  // Grammar: whatever precedes the etymology bracket or the ":—".
  const head = plain.split(/\[|:—/)[0].trim();
  if (head && head.length < 200) e.grammar = head.replace(/[,;:]\s*$/, '');
  // Glosses: italics after ":—" (or the whole entry when CV has no etymology).
  const body = html.includes(':—') ? html.slice(html.indexOf(':—') + 2) : html.replace(/\[[^\]]*\]/g, '');
  const gl = [];
  for (const m of body.matchAll(/<i>([^<]+)<\/i>/g)) {
    const before = body.slice(Math.max(0, m.index - 12), m.index);
    if (/(Lat|Gr|Germ|Engl|Dan|Swed|Ulf|A\. S|H\. G|Goth|Fr|Scot|Lith|Sanskr|Ital|Hel)\.?\s*$/.test(strip(before))) continue;
    const g = strip(m[1]).replace(/[,;:.]\s*$/, '').replace(/^[‘'"]|[’'"]$/g, '');
    if (g && !gl.includes(g)) gl.push(g);
    if (gl.length >= 12) break;
  }
  if (gl.length) e.glosses = gl;
  const q = vspQuotes(html);
  if (q.length) e.poems = q;
  e.raw = html;
  return e;
}

function main() {
  const src = JSON.parse(readFileSync(SRC, 'utf8'));
  const want = process.argv.slice(2);
  if (want.length) {
    for (const w of want) for (const r of src.filter((x) => x.word.normalize('NFC').replace(/-/g, '').toLowerCase() === w.toLowerCase()))
      { const p = parseEntry(r); delete p.raw; console.log(JSON.stringify(p, null, 1)); }
    return;
  }
  const entries = src.map(parseEntry);
  writeFileSync(OUT, JSON.stringify({
    source: 'Richard Cleasby and Gudbrand Vigfusson, An Icelandic-English Dictionary (Oxford: Clarendon Press, 1874). Public domain.',
    digitization: 'cleasby-vigfusson-dictionary 1.0.17, (c) 2020 Sampo Silvennoinen, MIT License (see NOTICE.md)',
    entries,
  }));
  const vsp = entries.flatMap((e) => (e.poems ?? []).filter((p) => p.abbr === 'Vsp.'));
  console.log(`${entries.length} entries; pos ${entries.filter((e) => e.pos).length}; glosses ${entries.filter((e) => e.glosses).length}; ` +
    `poem quotations ${entries.reduce((a, e) => a + (e.poems?.length ?? 0), 0)} (Völuspá ${vsp.length}, with English ${vsp.filter((p) => p.en).length})`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
