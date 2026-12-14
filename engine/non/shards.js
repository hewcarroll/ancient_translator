// The form index and the dictionaries, cut into small files for the browser.
//
// The full index has some 450,000 forms. A page that analyzes a few lines needs only
// the forms those lines can reach, so the build writes the index in shards, one per
// first two letters of the length-blind match key (lengthlessKey), and the browser
// loads a shard when the analysis first asks for a key in it. Both dictionaries are
// cut the same way, by headword.
//
// The browser runs the same analyzer as the build (analyze.js, lexicon.js). A run
// that asks for a key in a shard not yet loaded is thrown away, the shard is loaded
// and the run starts again; the run that asks for nothing missing is the one kept,
// so its result is the one the full index gives. tests/shards.test.mjs checks this
// for every line of the Völuspá.

import { key } from './orth.js';
import { lengthlessKey, makeAnalyzer } from './analyze.js';
import { makeLineAnalyzer, makeSensesFor } from './lexicon.js';

// A shard is named by the first letters of the length-blind key: two letters, or more
// where the build found a two-letter shard too big and listed its prefix in `split`.
// The name is the letters' code points in hexadecimal ("61_6c" for "al").
const hexName = (p) => (p ? [...p].map((c) => c.codePointAt(0).toString(16)).join('_') : '0');
export function shardPrefix(k, split) {
  const chars = [...lengthlessKey(k)];
  let d = 2;
  while (d < chars.length && split.has(chars.slice(0, d).join(''))) d++;
  return chars.slice(0, d).join('');
}
export const makeSharder = (split = []) => { const s = new Set(split); return (k) => hexName(shardPrefix(k, s)); };

// items: [[key, size in bytes]]. Returns the prefixes to cut one letter deeper so that no
// shard is over `limit`, unless it holds a single prefix that cannot be cut further.
export function planSplit(items, limit) {
  const split = new Set();
  for (;;) {
    const groups = new Map();
    for (const [k, size] of items) {
      const p = shardPrefix(k, split);
      const g = groups.get(p) ?? { size: 0, deeper: false };
      g.size += size; if ([...lengthlessKey(k)].length > [...p].length) g.deeper = true;
      groups.set(p, g);
    }
    let added = 0;
    for (const [p, g] of groups) if (g.size > limit && g.deeper && !split.has(p)) { split.add(p); added++; }
    if (!added) return [...split].sort();
  }
}

// "Zoëga:valr:III" -> "valr"; "CV:Ása-Þórr" -> "Ása-Þórr"; "name:Ymir" -> "Ymir".
export function idHead(id) {
  const rest = id.slice(id.indexOf(':') + 1);
  return id.startsWith('Zoëga:') ? rest.split(':')[0] : rest;
}

const EXTRA = ['spelling', 'head', 'note', 'attested'];

// ---- build side -------------------------------------------------------------------

// index: Map(key -> readings). Returns { tables, split, shards: Map(name -> shard) }.
// A shard: { h: [[id, lemma, g?]], k: [[key, [[h, tag, basis, rule, extra?]]]] }, keys
// in the index's own order, so the length-blind lists come out in the same order.
export function encodeForms(index, { limit = 300000 } = {}) {
  const split = planSplit([...index].map(([k, list]) => [k, k.length + 40 * list.length]), limit);
  const shardName = makeSharder(split);
  const tables = { tags: [], bases: [], rules: [] };
  const at = { tags: new Map(), bases: new Map(), rules: new Map() };
  const intern = (t, v) => { if (!at[t].has(v)) { at[t].set(v, tables[t].length); tables[t].push(v); } return at[t].get(v); };
  const shards = new Map();
  for (const [k, list] of index) {
    const name = shardName(k);
    if (!shards.has(name)) shards.set(name, { h: [], k: [], hAt: new Map() });
    const sh = shards.get(name);
    sh.k.push([k, list.map((a) => {
      const hk = `${a.id}\u0000${a.lemma}\u0000${'g' in a ? a.g : '\u0001'}`;
      if (!sh.hAt.has(hk)) { sh.hAt.set(hk, sh.h.length); sh.h.push('g' in a ? [a.id, a.lemma, a.g ?? null] : [a.id, a.lemma]); }
      const row = [sh.hAt.get(hk), intern('tags', a.tags), intern('bases', a.basis), intern('rules', a.rule)];
      const extra = {};
      for (const f of EXTRA) if (a[f] !== undefined) extra[f] = a[f];
      for (const f of Object.keys(a)) if (!['id', 'lemma', 'g', 'tags', 'basis', 'rule', ...EXTRA].includes(f)) throw new Error(`encodeForms: unexpected field ${f}`);
      if (Object.keys(extra).length) row.push(extra);
      return row;
    })]);
  }
  for (const sh of shards.values()) delete sh.hAt;
  return { tables, split, shards };
}

export function decodeForms(shard, tables) {
  const out = [];
  for (const [k, rows] of shard.k) out.push([k, rows.map(([h, t, b, r, extra]) => {
    const [id, lemma, g] = shard.h[h];
    const a = { id, lemma, tags: tables.tags[t], basis: tables.bases[b], rule: tables.rules[r] };
    if (shard.h[h].length > 2) a.g = g ?? undefined;
    if (extra) Object.assign(a, extra);
    return a;
  })]);
  return out;
}

// Entries go to the shard of their own key, which is also the shard of the key their
// id names (the build checks this for every entry).
export function planEntries(entries, { limit = 300000 } = {}) {
  const split = planSplit(entries.map((e) => [e.key, JSON.stringify(e).length]), limit);
  return { split, shardOf: makeSharder(split) };
}

// ---- browser side ------------------------------------------------------------------

// meta: { tables, forms, formSplit, entries, entrySplit (shard names and cut prefixes), prefixes, variants, names }
// load(kind, name) -> Promise of the parsed shard file; kind is 'forms' or 'entries'.
export function makeShardLexicon({ meta, load }) {
  const shardName = makeSharder(meta.formSplit), entryName = makeSharder(meta.entrySplit);
  const formNames = new Set(meta.forms);
  const entryNames = new Set(meta.entries);
  const forms = new Map();       // shard -> Map(key -> readings)
  const lengthless = new Map();  // shard -> Map(lengthless key -> readings)
  const ents = new Map();        // shard -> { zById, zByKey, cvById, cvByKey }
  const misses = new Set();
  const loaded = new Set();

  function formsOf(name) {
    if (!formNames.has(name)) return null;
    if (!forms.has(name)) { misses.add(`forms/${name}`); return null; }
    return name;
  }
  const index = {
    get(k) { const n = formsOf(shardName(k)); return n ? forms.get(n).get(k) : undefined; },
  };
  const lengthlessIndex = {
    get(s) { const n = formsOf(shardName(s)); return n ? lengthless.get(n).get(s) : undefined; },
  };
  function entriesOf(k) {
    const name = entryName(k);
    if (!entryNames.has(name)) return null;
    if (!ents.has(name)) { misses.add(`entries/${name}`); return null; }
    return ents.get(name);
  }
  // byId: the source an id must name ('Zoëga:', 'CV:'), so a grammar-table or name
  // reading does not load a shard it has no entry in.
  const lookup = (map, byId) => ({
    get(x) {
      if (byId && !x.startsWith(byId)) return undefined;
      const e = entriesOf(byId ? key(idHead(x)) : x);
      return e ? e[map].get(x) : undefined;
    },
    values() { return [...ents.values()].flatMap((e) => [...e[map].values()]); },
  });
  const zById = lookup('zById', 'Zoëga:'), cvById = lookup('cvById', 'CV:');
  const zByKey = lookup('zByKey'), cvByKey = lookup('cvByKey');

  const prefixes = meta.prefixes.map((p) => {
    const [hw, hom, kind] = p.split('|');
    const id = `Zoëga:${hw}${hom ? ':' + hom : ''}`;
    return kind === 'p' ? { hw, id, key: key(hw.replace(/-$/, '')) } : { hw, id, key: key(hw) };
  });
  const namesById = new Map((meta.names ?? []).map((n) => [`name:${n.name}`, n]));
  const analyzeWord = makeAnalyzer({ index, prefixes, variants: meta.variants ?? [], lengthless: lengthlessIndex });
  const analyzeLine = makeLineAnalyzer(index, analyzeWord);
  const sensesFor = makeSensesFor({ zById, zByKey, cvByKey, cvById, namesById });

  async function fetchOne(m) {
    if (loaded.has(m)) return;
    const [kind, name] = m.split('/');
    const data = await load(kind, name);
    if (kind === 'forms') {
      const map = new Map(decodeForms(data, meta.tables));
      const ll = new Map();
      for (const [k, list] of map) { const s = lengthlessKey(k); if (!ll.has(s)) ll.set(s, []); ll.get(s).push(...list); }
      forms.set(name, map); lengthless.set(name, ll);
    } else {
      const e = { zById: new Map(), zByKey: new Map(), cvById: new Map(), cvByKey: new Map() };
      for (const z of data.z) { e.zById.set(z.id, z); if (!e.zByKey.has(z.key)) e.zByKey.set(z.key, []); e.zByKey.get(z.key).push(z); }
      for (const c of data.c) { e.cvById.set(c.id, c); if (!e.cvByKey.has(c.key)) e.cvByKey.set(c.key, []); e.cvByKey.get(c.key).push(c); }
      ents.set(name, e);
    }
    loaded.add(m);
  }

  // Run fn until a run asks for nothing that is not loaded; return that run's result.
  async function settle(fn, { maxRounds = 12 } = {}) {
    for (let round = 0; round < maxRounds; round++) {
      misses.clear();
      const out = fn();
      if (!misses.size) return out;
      await Promise.all([...misses].map(fetchOne));
    }
    throw new Error('The analysis kept asking for more of the dictionary than it could load.');
  }

  return { index, analyzeWord, analyzeLine, sensesFor, zById, cvById, zByKey, cvByKey, namesById, prefixes,
    knows: analyzeWord.knows, settle, loadedCount: () => loaded.size };
}
