// Word analysis: every reading the rules allow for one written word.
//
// Steps, in order; each reading records the steps it took (`via`), so the app can
// show why the reading exists:
//   1. the word as written, in the form index, and a listed spelling variant of it;
//   2. the word with an enclitic taken off (-k "I", -tu/-du "you", -a/-at "not",
//      -s the relative particle es), when what is left is a form that takes it;
//   3. a compound: a known first element + a form in the index;
//   4. only when nothing above matched: the same letters with vowel length ignored.

import { key } from './orth.js';

const has = (a, re) => re.test(a.tags);

// Enclitics. `base(word)` gives the candidate host forms; `ok(analysis)` says whether
// a host analysis can carry the enclitic. Rule ids are cited in rules.js.
const ENCLITICS = [
  { id: 'enclitic.ek', means: 'ek "I" suffixed to a 1st person verb',
    test: (w) => /[^aeiouyáéíóúýæœö]k$|[aeiouyáéíóúýæœö]k$/.test(w), base: (w) => [w.slice(0, -1)],
    ok: (a) => has(a, /^verb\.(pres|past)\.(ind|subj)\.1\.sg/) },
  { id: 'enclitic.ek', means: 'ek "I" suffixed, with the negative -a',
    test: (w) => /ka$/.test(w), base: (w) => [w.slice(0, -2)],
    ok: (a) => has(a, /^verb\.(pres|past)\.(ind|subj)\.1\.sg/), neg: true },
  { id: 'enclitic.thu', means: 'þú "you" suffixed to a 2nd person verb',
    test: (w) => /(tu|du|ðu|þu)$/.test(w),
    base: (w) => {
      const stem = w.slice(0, -2);
      const out = [stem + 't', stem];
      if (/[ln]d$/.test(w.slice(0, -1))) out.push(w.slice(0, -2) + 't');           // vildu <- vilt
      if (/d$/.test(stem)) out.push(stem.slice(0, -1) + 't');                        // vildu <- vilt
      return [...new Set(out)];
    },
    ok: (a) => has(a, /^verb\.(pres|past)\.(ind|subj)\.2\.sg|^verb\.imp\.2\.sg/) },
  { id: 'enclitic.neg', means: 'the negative suffix -a "not"',
    test: (w) => /a$/.test(w), base: (w) => [w.slice(0, -1)],
    ok: (a) => has(a, /^verb\.(pres|past)\.(ind|subj)/), neg: true },
  { id: 'enclitic.neg', means: 'the negative suffix -at "not"',
    test: (w) => /at$/.test(w), base: (w) => [w.slice(0, -2)],
    ok: (a) => has(a, /^verb\.(pres|past)\.(ind|subj)/), neg: true },
  { id: 'enclitic.es', means: 'the relative particle es (er) suffixed as -s',
    test: (w) => /s$/.test(w), base: (w) => [w.slice(0, -1)],
    ok: (a) => has(a, /^pron|^adv|^indecl/) || /^(þar|þá|þaðan|hvar|svá|sem)$/.test(a.lemma) },
];

// The match key with vowel length ignored (step 4): á = a, œ = ö, æ = a.
export const lengthlessKey = (s) => key(s).normalize('NFD').replace(/[\u0301]/g, '').normalize('NFC').replace(/œ/g, 'ö').replace(/æ/g, 'a');

// index: anything with get(key) -> readings (a Map in Node; the browser's shard store).
// lengthless: get(lengthlessKey) -> readings; built from the index when not given.
export function makeAnalyzer({ index, prefixes = [], variants = [], lengthless = null }) {
  const variantOf = new Map(variants.map((v) => [key(v.written), v]));
  const look = (w) => index.get(key(w)) ?? [];
  const strip = lengthlessKey;
  if (!lengthless) {
    lengthless = new Map();
    for (const [k, list] of index) { const s = strip(k); if (!lengthless.has(s)) lengthless.set(s, []); lengthless.get(s).push(...list); }
  }

  function analyze(word) {
    const out = [];
    const seen = new Set();
    const push = (a, via) => {
      const sig = a.id + '|' + a.tags + '|' + via.map((v) => v.rule).join(',');
      if (seen.has(sig)) return;
      seen.add(sig);
      out.push({ ...a, via });
    };
    for (const a of look(word)) push(a, a.spelling ? [{ rule: 'spelling.geminate', note: a.spelling }] : []);
    const v = variantOf.get(key(word));
    if (v) for (const a of look(v.standard)) push(a, [{ rule: 'spelling.variant', note: `${v.written} = ${v.standard}`, source: v.source }]);
    for (const enc of ENCLITICS) {
      if (!enc.test(key(word))) continue;
      for (const b of enc.base(word)) for (const a of look(b))
        if (enc.ok(a)) push(a, [{ rule: enc.id, note: enc.means, host: b, ...(enc.neg ? { negative: true } : {}) }]);
    }
    if (!out.length) {
      for (const p of prefixes) {
        if (!key(word).startsWith(p.key) || key(word).length - p.key.length < 3) continue;
        const rest = word.slice(p.hw.replace(/-$/, '').length);
        for (const a of look(rest)) push({ ...a, compoundWith: p.hw }, [{ rule: 'compound', note: `${p.hw} + ${a.lemma}`, first: p.id }]);
      }
    }
    if (!out.length) for (const a of lengthless.get(strip(word)) ?? [])
      push(a, [{ rule: 'spelling.length', note: 'matches only if vowel length is ignored' }]);
    return out;
  }
  // For language detection: is the word, as written or as a listed spelling variant,
  // a form in the index? No enclitic, compound or length-blind match counts.
  analyze.knows = (word) => look(word).length > 0 || (variantOf.has(key(word)) && look(variantOf.get(key(word)).standard).length > 0);
  return analyze;
}
