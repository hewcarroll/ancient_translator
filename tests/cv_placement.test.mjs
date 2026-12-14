// Where Cleasby-Vigfusson's Völuspá quotations are shown. CV numbers the stanzas by an
// older edition, so past stanza 8 a quotation is placed by its words (engine/non/stanza.js).
// Each case below was checked by reading the quotation against Finnur Jónsson's text.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEngine, readStanzas } from '../tools/analyze_text.mjs';
import { makeStanzaReader, placeQuotes, matchWords, expandInitial } from '../engine/non/stanza.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const eng = loadEngine();
const stanzas = readStanzas(join(ROOT, 'texts/non/voluspa/FJ1905.txt'));
const reader = makeStanzaReader(eng, { poem: 'Vsp.', stanzas, sameNumbersTo: 8 });
const under = (n) => reader.cvQuotes.get(n) ?? [];
const find = (n, hw, on) => under(n).find((q) => q.hw === hw && q.on.startsWith(on));

test('stanzas 1-8 keep the number CV prints', () => {
  const q = find(1, 'KIND', 'helgar kindir');
  assert.ok(q, 'KIND "helgar kindir" under stanza 1');
  assert.equal(q.cv, 1);
  assert.equal(q.by, 'number');
});

test('a later quotation goes to the stanza whose words it quotes', () => {
  // CV cites "eiðar, orð ok særi" as Vsp. 30; FJ prints the line in stanza 25.
  const q = find(25, 'EIÐR', 'eiðar, orð ok særi');
  assert.ok(q, 'EIÐR under FJ 25');
  assert.equal(q.cv, 30);
  assert.ok(!find(30, 'EIÐR', 'eiðar'), 'and not under FJ 30');
  // CV's Vsp. 33 "ragna sjöt" is FJ 40 ("rýðr ragna sjöt rauðum dreyra").
  assert.ok(find(40, 'REGIN', 'ragna sjöt'));
});

test("CV's number, read through its other quotations, decides between two stanzas", () => {
  // "koma þaðan" fits FJ 18 (þaðan koma döggvar) and FJ 19 (Þaðan koma meyjar).
  // CV cites it as Vsp. 19, and CV's other Vsp. 19 quotations are all FJ 18.
  assert.ok(find(18, 'ÞAÐAN', 'koma þaðan'));
  assert.ok(!find(19, 'ÞAÐAN', 'koma þaðan'));
});

test('a quotation that fits two stanzas equally is left out', () => {
  // "salr sólu fegri" (CV Vsp. 63) shares two words with FJ 36 (Sal ... sólu fjarri ...
  // salr) and one, plus CV's number, with FJ 63 (Sal ... sólu fegra). It is shown under neither.
  for (const n of [36, 63]) assert.ok(!find(n, 'FAGR', 'salr sólu fegri'), `not under FJ ${n}`);
});

test('every quotation placed by its words shares a word with its stanza', () => {
  // CV's number alone (one point) can never place a quotation: it needs a word too.
  let n = 0;
  for (const [sn, qs] of reader.cvQuotes) for (const q of qs) if (q.by === 'words') {
    n++;
    const st = new Set(matchWords(stanzas.find((s) => s.n === sn).lines.join(' ')));
    const shared = matchWords(expandInitial(q.on, q.hw)).filter((w) => st.has(w));
    assert.ok(shared.length >= 1, `${q.hw} "${q.on}" under FJ ${sn} shares no word with it`);
  }
  assert.ok(n > 50, `only ${n} quotations placed by words`);
});

test('control: with no stanza texts, nothing is placed', () => {
  const out = placeQuotes([{ on: 'eiðar, orð ok særi', cv: 30 }, { on: 'helgar kindir', cv: 1 }], []);
  assert.deepEqual(out, [null, null]);
});
