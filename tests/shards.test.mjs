// The browser analyzes typed text with the form index and dictionaries cut into
// shards that it loads as it needs them (engine/non/shards.js). These tests run that
// code on the very files the build writes (made in memory by tools/web_data.mjs) and
// check that it gives what the full lexicon gives, for every line of the Völuspá.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEngine, readStanzas } from '../tools/analyze_text.mjs';
import { oldNorseFiles } from '../tools/web_data.mjs';
import { makeShardLexicon } from '../engine/non/shards.js';
import { makeStanzaReader } from '../engine/non/stanza.js';
import { presentStanza } from '../engine/non/present.js';
import { tokenize } from '../engine/non/orth.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const eng = loadEngine();
const files = oldNorseFiles(eng);
// What the browser receives went through JSON; so does what the build writes.
const json = (x) => JSON.parse(JSON.stringify(x));
const stanzas = readStanzas(join(ROOT, 'texts/non/voluspa/FJ1905.txt'));

function store({ drop = null } = {}) {
  let loads = 0;
  const meta = json(files.get('data/non/meta.json'));
  const lex = makeShardLexicon({ meta, load: async (kind, name) => {
    loads++;
    const rel = `data/non/${kind}/${name}.json`;
    if (rel === drop) return kind === 'forms' ? { h: [], k: [] } : { z: [], c: [] };
    return json(files.get(rel));
  } });
  lex.loads = () => loads;
  return lex;
}

test('every line of the Völuspá: the shard store gives the full lexicon’s readings, in order', async () => {
  const lex = store();
  let words = 0;
  for (const st of stanzas) for (const line of st.lines) {
    const ws = tokenize(line).map((t) => t.text);
    const got = await lex.settle(() => lex.analyzeLine(ws));
    assert.deepEqual(json(got), json(eng.analyzeLine(ws)), `stanza ${st.n}: ${line}`);
    words += ws.length;
  }
  assert.equal(words, 1462);
  assert.ok(lex.loadedCount() > 50 && lex.loadedCount() < files.size / 2, `loaded ${lex.loadedCount()} of ${files.size} files`);
});

test('the senses of every reading, and the ordered stanza, match the full lexicon', async () => {
  const lex = store();
  // No Cleasby-Vigfusson quotations on either side: typed text has none.
  const full = makeStanzaReader(eng, { stanzas: [] });
  const browser = makeStanzaReader(lex, { stanzas: [] });
  for (const st of stanzas) {
    const want = presentStanza(eng, st.n, full.read(st.n, st.lines), st.lines, {});
    const got = await lex.settle(() => presentStanza(lex, st.n, browser.read(st.n, st.lines), st.lines, {}));
    assert.deepEqual(json(got), json(want), `stanza ${st.n}`);
  }
});

test('the entries shown for typed text are the entries the build shows', async () => {
  const lex = store();
  const browser = makeStanzaReader(lex, { stanzas: [] });
  const full = makeStanzaReader(eng, { stanzas: [] });
  const st = stanzas[0];
  const a = {}, b = {};
  presentStanza(eng, st.n, full.read(st.n, st.lines), st.lines, a);
  await lex.settle(() => { for (const k of Object.keys(b)) delete b[k]; return presentStanza(lex, st.n, browser.read(st.n, st.lines), st.lines, b); });
  assert.deepEqual(json(b), json(a));
  assert.ok(Object.keys(a).length > 20);
});

test('control: with one shard missing, the store no longer matches', async () => {
  // Drop the shard that holds "völu" and the line "völu velspáa" must read differently.
  const meta = files.get('data/non/meta.json');
  const name = meta.forms.find((n) => files.get(`data/non/forms/${n}.json`).k.some(([k]) => k === 'völu'));
  assert.ok(name, 'the shard holding völu');
  const lex = store({ drop: `data/non/forms/${name}.json` });
  const line = stanzas.flatMap((s) => s.lines).find((l) => /^völu\b/.test(l));
  assert.ok(line, 'the line that begins with völu');
  const ws = tokenize(line).map((t) => t.text);
  const got = await lex.settle(() => lex.analyzeLine(ws));
  assert.notDeepEqual(json(got), json(eng.analyzeLine(ws)));
});

test('a run settles in a few rounds, and loads only what the text reaches', async () => {
  const lex = store();
  let rounds = 0;
  const ws = tokenize(stanzas[0].lines.join(' ')).map((t) => t.text);
  await lex.settle(() => { rounds++; return lex.analyzeLine(ws); });
  assert.ok(rounds >= 2 && rounds <= 6, `${rounds} rounds`);
  assert.ok(lex.loads() < 80, `${lex.loads()} files for one stanza`);
});
