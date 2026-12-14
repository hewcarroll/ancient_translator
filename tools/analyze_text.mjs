#!/usr/bin/env node
// Analyze every word of a text with the rules and the dictionary.
//
//   node tools/analyze_text.mjs TEXT.txt [--stanzas 1-4] [--json OUT.json]
//
// TEXT.txt uses the stanza format of texts/: "## N" then one verse line per line.

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeLexicon } from '../engine/non/lexicon.js';
import { tokenize } from '../engine/non/orth.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function loadEngine() {
  const read = (f) => JSON.parse(readFileSync(join(ROOT, 'data/non', f), 'utf8'));
  return makeLexicon({ zoega: read('zoega.json'), cv: read('cv.json'), names: read('names.json'), variants: read('variants.json') });
}

export function readStanzas(path) {
  const out = [];
  let cur = null;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (line.startsWith('#') && !line.startsWith('## ')) continue;
    const m = line.match(/^## (\d+)/);
    if (m) { cur = { n: +m[1], lines: [] }; out.push(cur); continue; }
    if (cur && line.trim()) cur.lines.push(line.replace(/^[~_]\s*/, '').trim());
  }
  return out;
}

const RANK = { note: 0, table: 0, name: 0, headword: 0, 'cv-note': 1, class: 1, compound: 2, shape: 3 };
export const rank = (as) => [...as].sort((a, b) => (RANK[a.basis] ?? 2) - (RANK[b.basis] ?? 2) + 0.5 * (a.via.length - b.via.length));

if (import.meta.url === `file://${process.argv[1]}`) {
  const [file, ...rest] = process.argv.slice(2);
  const range = rest.includes('--stanzas') ? rest[rest.indexOf('--stanzas') + 1].split('-').map(Number) : null;
  const t0 = Date.now();
  const eng = loadEngine();
  console.error(`index: ${eng.index.size} keys, built in ${Date.now() - t0} ms`);
  for (const st of readStanzas(file)) {
    if (range && (st.n < range[0] || st.n > (range[1] ?? range[0]))) continue;
    console.log(`\n## ${st.n}`);
    st.lines.forEach((line, li) => {
      const toks = tokenize(line);
      const all = eng.analyzeLine(toks.map((t) => t.text));
      for (const [ti, tok] of toks.entries()) {
        const as = rank(all[ti]);
        const show = as.slice(0, 8).map((a) => `${a.lemma} ${a.tags}${a.basis !== 'note' && a.basis !== 'table' ? ` [${a.basis}]` : ''}${a.via.length ? ' <' + a.via.map((v) => v.rule).join('+') + '>' : ''}`);
        console.log(`${li + 1} ${tok.text.padEnd(12)} ${as.length ? show.join(' | ') : '—'}${as.length > 8 ? ` (+${as.length - 8})` : ''}`);
      }
    });
  }
}
