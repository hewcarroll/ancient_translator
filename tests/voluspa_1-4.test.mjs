// Völuspá 1–4 (Finnur Jónsson 1905): every word must get the reading given in the
// hand-made word-by-word gloss of these stanzas (made before the engine existed,
// each sense checked against Zoëga and Cleasby-Vigfusson). The engine may offer
// other readings too; this test only says the right one is among them.
//
//   node --test tests/

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEngine, readStanzas } from '../tools/analyze_text.mjs';
import { tokenize } from '../engine/non/orth.js';
import { EXPECT } from './voluspa_1-4.gloss.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const eng = loadEngine();
const stanzas = readStanzas(join(ROOT, 'texts/non/voluspa/FJ1905.txt'));


function readingsOf(stanza, word) {
  const st = stanzas.find((s) => s.n === stanza);
  for (const line of st.lines) {
    const toks = tokenize(line).map((t) => t.text);
    const i = toks.indexOf(word);
    if (i >= 0) return eng.analyzeLine(toks)[i];
  }
  throw new Error(`${word} not in stanza ${stanza}`);
}

for (const [stanza, word, lemma, tags, step] of EXPECT) {
  test(`${stanza}: ${word} = ${lemma} ${tags.source}${step ? ` via ${step}` : ''}`, () => {
    const rs = readingsOf(stanza, word);
    const hit = rs.find((r) => r.lemma === lemma && tags.test(r.tags) && (!step || r.via.some((v) => v.rule === step)));
    assert.ok(hit, `no such reading; got: ${rs.slice(0, 12).map((r) => `${r.lemma} ${r.tags} ${r.via.map((v) => v.rule).join('+')}`).join(' | ')}`);
  });
}

test('every word of stanzas 1–4 has at least one reading', () => {
  const none = [];
  for (const st of stanzas.filter((s) => s.n <= 4)) for (const line of st.lines) {
    const toks = tokenize(line).map((t) => t.text);
    eng.analyzeLine(toks).forEach((rs, i) => { if (!rs.length) none.push(`${st.n}: ${toks[i]}`); });
  }
  assert.deepEqual(none, []);
});

// Negative controls: readings the rules must NOT produce. Without these, an engine
// that offered every tag for every word would pass the tests above.
const MUST_NOT = [
  [1, 'kindir', 'kind', /gen\.sg|dat/],       // -ir is plural only
  [2, 'jötna', 'jötunn', /nom\.sg|dat/],
  [4, 'synir', 'sonr', /sg|dat|gen/],
  [3, 'sandr', 'sandr', /pl|acc|dat|gen/],
  [4, 'lauki', 'laukr', /pl|nom|acc|gen/],
  [2, 'mik', 'ek', /nom|dat|gen/],
  [3, 'vas', 'vera', /pres|subj|pl/],
  [4, 'skein', 'skína', /pres|pl|subj/],
  [3, 'unnir', 'unnr', /sg|dat|gen/],
];
for (const [stanza, word, lemma, bad] of MUST_NOT) {
  test(`${stanza}: ${word} is never ${lemma} ${bad.source}`, () => {
    const wrong = readingsOf(stanza, word).filter((r) => r.lemma === lemma && bad.test(r.tags));
    assert.deepEqual(wrong.map((r) => r.tags), []);
  });
}

test('readings stay few: no word of stanzas 1–4 gets more than 40', () => {
  for (const st of stanzas.filter((s) => s.n <= 4)) for (const line of st.lines) {
    const toks = tokenize(line).map((t) => t.text);
    eng.analyzeLine(toks).forEach((rs, i) => assert.ok(rs.length <= 40, `${toks[i]}: ${rs.length}`));
  }
});
