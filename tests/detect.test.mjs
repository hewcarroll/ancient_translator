// Language detection (engine/detect.js) and the English side (engine/en/lexicon.js),
// run on the files the build writes, made in memory.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEngine, readStanzas } from '../tools/analyze_text.mjs';
import { oldNorseFiles, englishFiles } from '../tools/web_data.mjs';
import { makeShardLexicon } from '../engine/non/shards.js';
import { makeEnglishLexicon, lemmasOf } from '../engine/en/lexicon.js';
import { detectLanguage, scriptCounts, wordsToCount } from '../engine/detect.js';
import { LANGUAGES } from '../engine/languages.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const eng = loadEngine();
const files = new Map([...oldNorseFiles(eng), ...englishFiles(eng)]);
const json = (x) => JSON.parse(JSON.stringify(x));
const non = makeShardLexicon({ meta: json(files.get('data/non/meta.json')), load: async (k, n) => json(files.get(`data/non/${k}/${n}.json`)) });
const en = makeEnglishLexicon({ meta: json(files.get('data/en/meta.json')), load: async (n) => json(files.get(`data/en/words/${n}.json`)) });
const langs = LANGUAGES.map((l) => ({ ...l, knows: l.code === 'non' ? non.knows : en.knows }));

async function detect(text) {
  const { words } = wordsToCount(text);
  await non.settle(() => words.map((w) => non.knows(w)));
  await en.settle(() => words.map((w) => en.knows(w)));
  return detectLanguage(text, langs);
}

const stanzas = readStanzas(join(ROOT, 'texts/non/voluspa/FJ1905.txt'));
function witness(file) {
  const out = []; let cur = null;
  for (const line of readFileSync(join(ROOT, 'texts/non/voluspa', file), 'utf8').split('\n')) {
    if (line.startsWith('#') && !line.startsWith('## ')) continue;
    if (/^## \d+/.test(line)) { cur = []; out.push(cur); continue; }
    if (cur && line.trim()) cur.push(line.trim());
  }
  return out.map((l) => l.join(' '));
}

test('the Völuspá: every stanza clearly Old Norse, except two lists of dwarf names, which are unsure', async () => {
  const wrong = [], unsure = [];
  for (const st of stanzas) {
    const d = await detect(st.lines.join('\n'));
    if (d.best && d.best !== 'non') wrong.push(st.n);
    if (d.verdict !== 'clear') unsure.push(`${st.n} ${d.verdict}`);
  }
  assert.deepEqual(wrong, []);
  // Stanzas 11 and 13: once the names are set aside, two or three words are left.
  assert.deepEqual(unsure, ['11 unsure', '13 unsure']);
});

test('whole poems: the Völuspá is clearly Old Norse, Bellows clearly English', async () => {
  const d1 = await detect(stanzas.map((s) => s.lines.join('\n')).join('\n\n'));
  assert.deepEqual([d1.verdict, d1.best], ['clear', 'non']);
  assert.ok(d1.ranked[0].share > 0.9, String(d1.ranked[0].share));
  const d2 = await detect(witness('EN_Bellows1923.txt').join('\n\n'));
  assert.deepEqual([d2.verdict, d2.best], ['clear', 'en']);
});

test('Bellows’s and Thorpe’s translations: English, never Old Norse; unsure only on the lists of dwarf names', async () => {
  const wrong = [], unsure = [];
  for (const [file, texts] of [['Bellows', witness('EN_Bellows1923.txt')], ['Thorpe', witness('EN_Thorpe1866.txt')]]) for (const [i, t] of texts.entries()) {
    const d = await detect(t);
    if (d.best && d.best !== 'en') wrong.push(`${file} ${i + 1}: ${d.best}`);
    if (!d.best) unsure.push(`${file} ${i + 1}`);
  }
  assert.ok(witness('EN_Bellows1923.txt').length > 60);
  assert.deepEqual(wrong, []);
  // Stanzas 11 and 13 in both are names joined by "and": nothing to tell the languages apart.
  assert.deepEqual(unsure, ['Bellows 11', 'Bellows 13', 'Thorpe 11', 'Thorpe 13']);
});

test('one word known to one language only is likely that language; one known to both is unsure', async () => {
  assert.deepEqual([(await detect('völva')).verdict, (await detect('völva')).best], ['likely', 'non']);
  assert.deepEqual([(await detect('wolf')).verdict, (await detect('wolf')).best], ['likely', 'en']);
  assert.equal((await detect('and')).verdict, 'unsure');
});

test('a script no language of the app uses is named, and no language is claimed', async () => {
  for (const [text, script] of [['μῆνιν ἄειδε θεὰ Πηληϊάδεω Ἀχιλῆος', 'Greek'], ['𐌰𐍄𐍄𐌰 𐌿𐌽𐍃𐌰𐍂 𐌸𐌿 𐌹𐌽 𐌷𐌹𐌼𐌹𐌽𐌰𐌼', 'Gothic'],
    ['ᚠᚢᚦᚨᚱᚲᚷᚹ', 'Runic'], ['अग्निमीळे पुरोहितं', 'Devanagari']]) {
    const d = await detect(text);
    assert.equal(d.script, script);
    assert.equal(d.verdict, 'unsupported');
    assert.equal(d.best, null);
  }
});

test('control: Latin, which the app has no dictionary for, is not claimed as either language', async () => {
  for (const text of ['Gallia est omnis divisa in partes tres, quarum unam incolunt Belgae, aliam Aquitani',
    'Arma virumque cano, Troiae qui primus ab oris Italiam fato profugus Laviniaque venit litora']) {
    const d = await detect(text);
    assert.equal(d.script, 'Latin');
    assert.notEqual(d.verdict, 'clear', JSON.stringify(d.ranked));
  }
});

test('no letters: nothing is detected', async () => {
  assert.equal((await detect('12, 13 — 14.')).verdict, 'empty');
  assert.deepEqual(scriptCounts(''), {});
});

test('English to Old Norse: a word Zoëga defines by itself comes first', async () => {
  const look = async (w) => { await en.settle(() => en.lookup(w)); return en.lookup(w); };
  const wolf = await look('wolf');
  assert.ok(wolf[0].refs[0].kind === 0);
  assert.ok(wolf[0].refs.some((r) => r.id === 'Zoëga:úlfr'), JSON.stringify(wolf[0].refs.slice(0, 5)));
  const and = await look('and');
  assert.ok(and[0].refs.some((r) => r.id.startsWith('Zoëga:ok') && r.kind === 0), JSON.stringify(and[0].refs.slice(0, 5)));
  // "went" is not in the definitions; the irregular past gives "go", which is.
  const went = await look('went');
  const go = went.find((x) => x.via.lemma === 'go');
  assert.equal(go.via.rule, 'irregular past tense');
  assert.ok(go.refs.some((r) => r.id.startsWith('Zoëga:ganga') && r.kind === 0));
  const horses = await look('horses');
  assert.ok(horses.some((x) => x.via.lemma === 'horse' && x.refs.some((r) => r.id === 'Zoëga:hestr')));
  // Old Norse spelling is not English, and gets no English lookup.
  assert.deepEqual(await look('þat'), []);
});

test('the English inflection rules give candidates, not answers', () => {
  assert.deepEqual(lemmasOf('goes').map((c) => c.lemma), ['goes', 'go', 'goe']);
  assert.ok(lemmasOf('stopped').some((c) => c.lemma === 'stop' && /doubled/.test(c.rule)));
  assert.ok(lemmasOf('men').some((c) => c.lemma === 'man'));
  assert.equal(lemmasOf('Wolf')[0].lemma, 'wolf');
});
