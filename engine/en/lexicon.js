// Modern English as the app knows it: the words of the English definitions Zoëga
// prints, and for each word the Old Norse entries whose definitions use it. This is
// what English -> Old Norse looks up, and what language detection counts English
// words against. Nothing here is a general English dictionary: a word Zoëga never
// uses in a definition is unknown to the app.

import { alternatives, IRREGULAR, PLURAL } from './english.js';

// Words that carry no meaning of their own in a definition: they still count as
// English words, but a definition is not listed under them unless it is only that
// word ("ok, conj. and").
const STOP = new Set(('a an the to of in on at by for with from as or and but not no nor so one ones any some '
  + 'it its is be been was were are his her him he she they them their this that these those who whom which what '
  + 'there here up out off into upon than then also very much more most such same other another '
  + 'used etc i e esp cf viz sth sb').split(' '));

const WORD = /[a-z]+(?:'[a-z]+)?/g;

// One alternative of a gloss -> its plain words, and whether it is one word alone.
export function glossWords(alt) {
  const plain = alt.replace(/\([^)]*\)/g, ' ').replace(/[‘’“”"]/g, '').toLowerCase().trim();
  const words = plain.match(WORD) ?? [];
  const core = plain.replace(/^(to|a|an|the)\s+/, '').trim();
  const whole = /^[a-z]+(?:'[a-z]+)?$/.test(core) ? core : null;
  return { words, whole };
}

// ---- build side -------------------------------------------------------------------

// Every English word in Zoëga's definitions, with the entries that use it.
// A ref: [entry id, part of speech as printed, sense number, the alternative, kind,
// order], kind 0 when the alternative is the word alone ("to go"), 1 when the word is
// one of several in it ("to go away"); order counts senses and glosses from the top
// of the entry, so the entry's first meaning sorts first.
export function buildEnglish(zoegaEntries) {
  const words = new Map();
  const note = (w) => { if (!words.has(w)) words.set(w, []); return words.get(w); };
  for (const e of zoegaEntries) {
    let order = 0;
    (e.senses ?? []).forEach((s) => {
      for (const g of s.glosses ?? []) for (const alt of alternatives(g.en ?? '')) {
        const { words: ws, whole } = glossWords(alt);
        const seen = new Set();
        // A word like "the" or "from" is the whole meaning only of a word that is itself a
        // function word: a noun or verb whose definition parses to a bare "the" is a slip.
        const content = /^(m|f|n|v|a)\.|^pl\./.test(e.posPrinted ?? '');
        if (whole && !(STOP.has(whole) && content)) { note(whole).push([e.id, e.posPrinted ?? '', s.n ?? '', alt, 0, order]); seen.add(whole); }
        for (const w of ws) {
          if (seen.has(w)) continue;
          seen.add(w);
          const refs = note(w);
          if (!STOP.has(w) && w.length > 1) refs.push([e.id, e.posPrinted ?? '', s.n ?? '', alt, 1, order]);
        }
        order++;
      }
      for (const p of s.phrases ?? []) for (const w of (p.en ?? '').toLowerCase().match(WORD) ?? []) note(w);
    });
  }
  for (const [v, [p, pp]] of Object.entries(IRREGULAR)) { note(v); note(p); note(pp); }
  for (const [one, many] of Object.entries(PLURAL)) { note(one); note(many); }
  return words;
}

export const englishShard = (w) => w.slice(0, 2);

export function encodeEnglish(words) {
  const shards = new Map();
  for (const [w, refs] of [...words].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const name = englishShard(w);
    if (!shards.has(name)) shards.set(name, { w: [] });
    shards.get(name).w.push([w, refs]);
  }
  return shards;
}

// ---- rules: the dictionary forms an English word may be ---------------------------

const PAST_OF = new Map(), PP_OF = new Map();
for (const [v, [p, pp]] of Object.entries(IRREGULAR)) { if (!PAST_OF.has(p)) PAST_OF.set(p, v); if (!PP_OF.has(pp)) PP_OF.set(pp, v); }
const SINGULAR_OF = new Map(Object.entries(PLURAL).filter(([a, b]) => a !== b).map(([a, b]) => [b, a]));

// word -> [{ lemma, rule }], the word itself first. Each is a candidate only; the
// lexicon keeps the ones it has.
export function lemmasOf(word) {
  const w = word.toLowerCase().replace(/[’]/g, "'");
  const out = [{ lemma: w, rule: null }];
  const add = (lemma, rule) => { if (lemma.length > 1 && !out.some((x) => x.lemma === lemma)) out.push({ lemma, rule }); };
  if (PAST_OF.has(w)) add(PAST_OF.get(w), 'irregular past tense');
  if (PP_OF.has(w)) add(PP_OF.get(w), 'irregular past participle');
  if (SINGULAR_OF.has(w)) add(SINGULAR_OF.get(w), 'irregular plural');
  let m;
  if ((m = w.match(/^(.+[^aeiou])ies$/))) add(m[1] + 'y', 'plural or third person -ies');
  if ((m = w.match(/^(.+(?:s|x|z|ch|sh|o))es$/))) add(m[1], 'plural or third person -es');
  if ((m = w.match(/^(.+[^s'])s$/))) add(m[1], 'plural or third person -s');
  if ((m = w.match(/^(.+)'s$/))) add(m[1], 'possessive -’s');
  if ((m = w.match(/^(.+[^aeiou])ied$/))) add(m[1] + 'y', 'past tense -ied');
  if ((m = w.match(/^(.+)ed$/))) {
    add(m[1], 'past tense -ed'); add(m[1] + 'e', 'past tense -d');
    if (/([^aeiou])\1$/.test(m[1])) add(m[1].slice(0, -1), 'past tense, consonant doubled');
  }
  if ((m = w.match(/^(.+)ing$/))) {
    add(m[1], 'present participle -ing'); add(m[1] + 'e', 'present participle -ing, e dropped');
    if (/([^aeiou])\1$/.test(m[1])) add(m[1].slice(0, -1), 'present participle, consonant doubled');
  }
  return out;
}

// ---- browser side ------------------------------------------------------------------

// meta: { shards: [names] }; load(name) -> Promise of the shard file.
export function makeEnglishLexicon({ meta, load }) {
  const names = new Set(meta.shards);
  const shards = new Map();
  const misses = new Set();
  function refsOf(w) {
    const name = englishShard(w);
    if (!names.has(name)) return undefined;
    if (!shards.has(name)) { misses.add(name); return undefined; }
    return shards.get(name).get(w);
  }
  const isEnglishSpelling = (word) => /^[A-Za-z]+(?:['’][A-Za-z]+)?$/.test(word);

  // Is the word, or a dictionary form the rules give for it, a word of the lexicon?
  function knows(word) {
    if (!isEnglishSpelling(word)) return false;
    return lemmasOf(word).some((c) => refsOf(c.lemma) !== undefined);
  }

  // The Old Norse entries for an English word, best first:
  // [{ via: { lemma, rule }, refs: [{ id, pos, n, gloss, kind }] }]
  function lookup(word) {
    if (!isEnglishSpelling(word)) return [];
    const out = [];
    for (const c of lemmasOf(word)) {
      const refs = refsOf(c.lemma);
      if (refs === undefined) continue;
      const sorted = [...refs].sort((a, b) => a[4] - b[4] || a[5] - b[5]);
      out.push({ via: c, refs: sorted.map(([id, pos, n, gloss, kind]) => ({ id, pos, n, gloss, kind })) });
    }
    return out;
  }

  async function settle(fn, { maxRounds = 4 } = {}) {
    for (let round = 0; round < maxRounds; round++) {
      misses.clear();
      const out = fn();
      if (!misses.size) return out;
      await Promise.all([...misses].map(async (name) => {
        if (shards.has(name)) return;
        const data = await load(name);
        shards.set(name, new Map(data.w));
      }));
    }
    throw new Error('The English word list kept asking for more than it could load.');
  }

  return { knows, lookup, settle };
}
