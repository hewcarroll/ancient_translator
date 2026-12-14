// The data files the browser loads for a language, made in memory: the build writes
// them (tools/build_web.mjs), and the tests run the browser's code on them
// (tests/shards.test.mjs) without writing anything.

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeForms, planEntries, idHead } from '../engine/non/shards.js';
import { key } from '../engine/non/orth.js';
import { RULES } from '../engine/non/rules.js';
import { buildEnglish, encodeEnglish } from '../engine/en/lexicon.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const readData = (f) => JSON.parse(readFileSync(join(ROOT, 'data/non', f), 'utf8'));

// Old Norse. eng: the lexicon from loadEngine(). Returns Map(path under web/ -> object).
export function oldNorseFiles(eng) {
  const files = new Map();
  const { tables, split: formSplit, shards } = encodeForms(eng.index, { limit: 100000 });
  for (const [name, sh] of shards) files.set(`data/non/forms/${name}.json`, sh);

  // The entry lists as parsed, not the id maps: Cleasby-Vigfusson repeats a few ids, and
  // the lookup by key keeps every entry, as the Node lexicon does.
  const zoega = readData('zoega.json').entries;
  const cvTrim = readData('cv.json').entries.map(({ id, key: k, hw, printed, pos, grammar, glosses, raw }) =>
    ({ id, key: k, hw, printed, pos, grammar, glosses, raw: raw.length > 6000 ? raw.slice(0, 6000) + ' …' : raw }));
  const { split: entrySplit, shardOf } = planEntries([...zoega, ...cvTrim], { limit: 60000 });
  const entryShards = new Map();
  for (const [kind, list] of [['z', zoega], ['c', cvTrim]]) for (const e of list) {
    if (shardOf(key(idHead(e.id))) !== shardOf(e.key)) throw new Error(`entry ${e.id}: its id and its key name different shards`);
    const name = shardOf(e.key);
    if (!entryShards.has(name)) entryShards.set(name, { z: [], c: [] });
    entryShards.get(name)[kind].push(e);
  }
  for (const [name, sh] of entryShards) files.set(`data/non/entries/${name}.json`, sh);

  // Compound prefixes as "hw|hom|p" (p: one of Zoëga's prefixes); the browser rebuilds
  // the list, and this checks that it rebuilds it exactly.
  const prefixes = eng.prefixes.map((p) => {
    const e = eng.zById.get(p.id);
    const id = `Zoëga:${e.hw}${e.hom ? ':' + e.hom : ''}`;
    const k = e.prefix ? key(e.hw.replace(/-$/, '')) : key(e.hw);
    if (id !== p.id || k !== p.key || e.hw !== p.hw) throw new Error(`prefix ${p.id} does not survive encoding`);
    return `${e.hw}|${e.hom ?? ''}|${e.prefix ? 'p' : ''}`;
  });
  files.set('data/non/meta.json', {
    tables, forms: [...shards.keys()], formSplit, entries: [...entryShards.keys()], entrySplit,
    prefixes, variants: eng.variants, names: readData('names.json').names,
  });
  // What the pages show about the rules and the books, apart from the analysis data.
  files.set('data/non/about.json', {
    rules: RULES,
    dictionaries: {
      'Zoëga 1910': 'Geir T. Zoëga, A Concise Dictionary of Old Icelandic (Oxford, 1910).',
      'Cleasby-Vigfusson 1874': 'Richard Cleasby and Gudbrand Vigfusson, An Icelandic-English Dictionary (Oxford, 1874).',
    },
    grammars: {
      'Sweet 1886': 'Henry Sweet, An Icelandic Primer (Oxford, 1886).',
      'Noreen 1903': 'Adolf Noreen, Altisländische und altnorwegische Grammatik, 3rd ed. (Halle, 1903).',
    },
  });
  return files;
}

// English: the words of Zoëga's definitions.
export function englishFiles(eng) {
  const files = new Map();
  const shards = encodeEnglish(buildEnglish([...eng.zById.values()]));
  for (const [name, sh] of shards) files.set(`data/en/words/${name}.json`, sh);
  files.set('data/en/meta.json', { shards: [...shards.keys()], source: 'The English definitions in Zoëga 1910.' });
  return files;
}
