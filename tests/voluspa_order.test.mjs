// Völuspá 1–4: which reading the ordering puts first, measured against the hand-made
// gloss (voluspa_1-4.gloss.mjs). The ordering only sets the default the literal line
// uses; the translator can choose any reading. So this test does not ask for every
// word: it asks that the first-placed reading agree with the gloss at least as often
// as it does now, and it lists the words where it does not.
//
// A control runs the same count with the context rules off (readings in the order
// the analyzer gives them), so the rules must be doing the work.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEngine, readStanzas } from '../tools/analyze_text.mjs';
import { makeStanzaReader } from '../engine/non/stanza.js';
import { EXPECT } from './voluspa_1-4.gloss.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const eng = loadEngine();
const stanzas = readStanzas(join(ROOT, 'texts/non/voluspa/FJ1905.txt'));
const reader = makeStanzaReader(eng, { poem: 'Vsp.', stanzas, sameNumbersTo: 8 });

// The floor: raise it when the ordering improves, never lower it to make a change pass.
const FLOOR = 68;

function firstPlaced(ordered) {
  const used = new Map();
  let hits = 0;
  const misses = [];
  for (const [n, word, lemma, tags] of EXPECT) {
    // a word can occur twice in a stanza (níu): take its occurrences in order
    const k = `${n}.${word}`;
    const skip = used.get(k) ?? 0;
    const found = [];
    for (const line of ordered(n)) line.toks.forEach((t, ti) => { if (t.text === word) found.push(line.readings[ti]); });
    const rs = found[Math.min(skip, found.length - 1)];
    used.set(k, skip + 1);
    const r = rs?.[0];
    if (r && r.lemma === lemma && tags.test(r.tags)) hits++;
    else misses.push(`${n} ${word}: ${r ? `${r.lemma} ${r.tags}` : 'no reading'} (gloss: ${lemma} ${tags.source})`);
  }
  return { hits, misses };
}

const withRules = (n) => reader.read(n, stanzas.find((s) => s.n === n).lines).lines;
const withoutRules = (n) => stanzas.find((s) => s.n === n).lines.map((text) => {
  const line = withRules(n).find((l) => l.text === text);
  const raw = eng.analyzeLine(line.toks.map((t) => t.text));
  return { ...line, readings: raw };
});

const ruled = firstPlaced(withRules);
const control = firstPlaced(withoutRules);

test(`the gloss reading comes first for at least ${FLOOR} of ${EXPECT.length} words`, () => {
  assert.ok(ruled.hits >= FLOOR, `${ruled.hits}/${EXPECT.length} first; not first:\n  ${ruled.misses.join('\n  ')}`);
});

test('the context rules do the work: without them far fewer come first', () => {
  assert.ok(control.hits + 15 <= ruled.hits, `with rules ${ruled.hits}, without ${control.hits}`);
  console.log(`first-placed: ${ruled.hits}/${EXPECT.length} with the rules, ${control.hits} without`);
});

test('every reading placed first by a rule says why', () => {
  for (const s of stanzas.filter((x) => x.n <= 5)) for (const line of withRules(s.n)) for (const rs of line.readings) {
    if (rs.length < 2) continue;
    const [a, b] = rs;
    if (a.score > b.score && a.score !== ({ note: 3, table: 3, name: 3, headword: 3, 'cv-note': 2, class: 2, compound: 1.5, shape: 1 }[a.basis] ?? 1))
      assert.ok(a.why?.length, `${a.lemma} ${a.tags} was moved by a rule but gives no reason`);
  }
});
