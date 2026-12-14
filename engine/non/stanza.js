// One stanza from text to ordered readings: tokenize each line, analyze it, and
// order every word's readings over the whole stanza (context.js), with what the
// ordering needs from the dictionaries: Zoëga's case frames for verbs, the cases
// Zoëga gives each preposition, and where Cleasby-Vigfusson quotes the stanza.
//
//   const reader = makeStanzaReader(engine, { poem: 'Vsp.', stanzas, sameNumbersTo: 8 });
//   reader.read(1, ['Hljóðs biðk allar', 'helgar kindir,', ...])
//     -> { lines: [{ text, toks, readings: [[reading]] }], cvQuotes }

import { key, tokenize } from './orth.js';
import { orderLine } from './context.js';

// The part of speech of the part of a CV entry where it cites the stanza. An entry
// can hold several words ("ÁR, 1. n. ... 2. adv. ... ár var alda ... Vsp. 3"): the
// last "1. n.", "2. adv." before the citation names the one it is quoted under.
const CV_POS = { n: 'noun', m: 'noun', f: 'noun', adv: 'adv', adj: 'adj', a: 'adj', v: 'verb', prep: 'prep', conj: 'conj', pron: 'pron' };
export function cvSectionPos(e, poem, stanza) {
  const text = e.raw.replace(/<[^>]+>/g, '');
  const at = text.search(new RegExp(`${poem.replace('.', '\\.')} ${stanza}(?!\\d)`));
  if (at < 0) return null;
  const marks = [...text.slice(0, at).matchAll(/(?:^|\s)\d\.\s+(n|m|f|adv|adj|a|v|prep|conj|pron)\.(?=\s)/g)];
  const m = marks.at(-1)?.[1] ?? e.pos;
  return CV_POS[m] ?? null;
}

// Zoëga's case frames for a verb: "biðja e-n e-s" -> args [{ case: 'acc' }, { case: 'gen' }].
// Only a frame that is the verb and its case slots and nothing else: in "biðja fyrir
// e-m" or "eiga vald á e-u" the case belongs to the preposition or the noun.
const BARE_FRAME = /^\S+(\s+e-[a-zþ]+)+$/u;

// Placing CV's quotations. CV cites a poem by the stanza numbers of an older edition.
// For the Völuspá they agree with Finnur Jónsson's through stanza 8: there, every
// quotation that can be matched by its words matches the stanza of the same number.
// After that CV follows another order (its Vsp. 30 is FJ 25, its 33 is FJ 40), and some
// of its stanzas take lines from two of FJ's. So, past `sameNumbersTo`:
//   1. A quotation whose words alone place it (at least two of its content words in one
//      stanza, more than in any other) is a vote that CV's number means that stanza.
//      The stanza with the most votes is what the number means; a tie means nothing.
//   2. Each quotation then goes to the stanza with the most of its content words, where
//      CV's number, read through those votes, counts as one more word. It needs a score
//      of at least two, more than any other stanza has. Otherwise it is not shown.
// Words too common to place a quotation by, written as matchWords leaves them (accents
// gone, so "ór" is "or" and "né" is "ne").
const FUNCTION_WORDS = new Set(['ok', 'er', 'es', 'at', 'of', 'um', 'en', 'sem', 'var', 'vas', 'ek', 'hann', 'hon',
  'þa', 'þar', 'þat', 'þau', 'þeir', 'þaer', 'þeim', 'til', 'með', 'meðr', 'við', 'ne', 'eða', 'sa', 'su', 'or', 'af',
  'fra', 'und', 'fyr', 'fyrir', 'ser', 'sik', 'mik', 'hvat', 'enn', 'ena', 'inn', 'hinn']);
export function matchWords(text) {
  return text.split(/\s+/).map((w) => key(w).replace(/[^\p{L}]/gu, ''))
    .filter((w) => [...w].length > 1)   // one letter, as printed: "á", "í", "æ"
    .map((w) => w.normalize('NFD').replace(/\p{M}/gu, '').replace(/[ǫøɔ]/g, 'o').replace(/[æœ]/g, 'ae').replace(/[^a-zþð]/g, ''))
    .filter((w) => w && !FUNCTION_WORDS.has(w));
}
// CV abbreviates the headword in its quotations to the initial and a point ("hár b."
// under BAÐMR); for matching, the headword is written out again.
export function expandInitial(on, hw) {
  const head = hw.split(/[-\s]/)[0].toLowerCase();
  return on.replace(/(^|\s)(\p{L})\.(?=\s|,|$)/gu, (m, sp, c) => (c.toLowerCase() === head[0] ? sp + head : m));
}
// The stanza with the highest score, if it reaches two and no other stanza ties it.
function clearBest(stanzas, score) {
  let best = null, top = 0, next = 0;
  for (const s of stanzas) {
    const v = score(s);
    if (v > top) { next = top; top = v; best = s.n; } else if (v > next) next = v;
  }
  return top >= 2 && top > next ? best : null;
}
// quotes: [{ on, cv }] (on with CV's initials written out). stanzas: [{ n, lines }].
// Returns, for each quotation, { n, by: 'number' | 'words' } or null.
export function placeQuotes(quotes, stanzas, sameNumbersTo = 0) {
  const st = stanzas.map((s) => ({ n: s.n, words: new Set(matchWords(s.lines.join(' '))) }));
  const has = new Set(st.map((s) => s.n));
  const words = quotes.map((q) => matchWords(q.on ?? ''));
  const hits = (i, s) => words[i].filter((w) => s.words.has(w)).length;
  const votes = new Map();
  quotes.forEach((q, i) => {
    if (q.cv <= sameNumbersTo) return;
    const n = clearBest(st, (s) => hits(i, s));
    if (n == null) return;
    if (!votes.has(q.cv)) votes.set(q.cv, new Map());
    votes.get(q.cv).set(n, (votes.get(q.cv).get(n) ?? 0) + 1);
  });
  const means = new Map();
  for (const [cv, v] of votes) {
    const ranked = [...v].sort((a, b) => b[1] - a[1]);
    if (!ranked[1] || ranked[0][1] > ranked[1][1]) means.set(cv, ranked[0][0]);
  }
  return quotes.map((q, i) => {
    if (q.cv <= sameNumbersTo) return has.has(q.cv) ? { n: q.cv, by: 'number' } : null;
    const n = clearBest(st, (s) => hits(i, s) + (means.get(q.cv) === s.n ? 1 : 0));
    return n == null ? null : { n, by: 'words' };
  });
}

export function makeStanzaReader(eng, { poem = 'Vsp.', stanzas = [], sameNumbersTo = 0 } = {}) {
  const found = [];
  for (const e of eng.cvById.values()) for (const q of e.poems ?? []) if (q.abbr === poem) found.push({ e, q });
  const placed = placeQuotes(found.map(({ e, q }) => ({ on: expandInitial(q.on ?? '', e.printed), cv: q.stanza })), stanzas, sameNumbersTo);
  const cvQuotes = new Map();   // stanza number in OUR text -> the quotations CV makes from it
  found.forEach(({ e, q }, i) => {
    const at = placed[i];
    if (!at) return;
    if (!cvQuotes.has(at.n)) cvQuotes.set(at.n, []);
    cvQuotes.get(at.n).push({ hw: e.printed, on: q.on, en: q.en, ms: q.ms, cv: q.stanza, by: at.by, pos: cvSectionPos(e, poem, q.stanza) });
  });

  function framesOf(r) {
    const z = eng.zById.get(r.id);
    if (!z) return [];
    return (z.senses ?? []).flatMap((s) => [...(s.frames ?? []), ...(s.phrases ?? [])])
      .filter((f) => f.args?.length && BARE_FRAME.test(f.on.trim())).map((f) => ({ on: f.on, args: f.args }));
  }

  // The cases a preposition takes, as Zoëga prints them ("with dat. and acc.").
  function governsOf(r) {
    const z = eng.zById.get(r.id);
    if (!z) return null;
    const cases = new Set();
    for (const m of z.raw.replace(/<[^>]+>/g, '').matchAll(/with (gen|dat|acc)\.(?:,? (?:and|or) (gen|dat|acc)\.)?/g))
      for (const c of m.slice(1)) if (c) cases.add(c);
    return cases.size ? [...cases] : null;
  }

  function read(n, texts) {
    // headword key -> the parts of speech CV quotes this stanza under (null: not known)
    const cv = new Map();
    for (const q of cvQuotes.get(n) ?? []) { const k = key(q.hw); if (!cv.has(k)) cv.set(k, new Set()); cv.get(k).add(q.pos); }
    // Analyze line by line (a compound printed as two words stays inside its line),
    // then order over the whole stanza, so a verb can find its object in the next line.
    const perLine = texts.map((text) => { const toks = tokenize(text); return { text, toks, rs: eng.analyzeLine(toks.map((t) => t.text)) }; });
    const lineOf = perLine.flatMap((l, li) => l.toks.map(() => li));
    const ordered = orderLine(perLine.flatMap((l) => l.rs), { lineOf, cvQuoted: (l) => cv.get(key(l)), framesOf, governsOf });
    let at = 0;
    const lines = perLine.map(({ text, toks }) => { const readings = ordered.slice(at, at + toks.length); at += toks.length; return { text, toks, readings }; });
    return { lines, cvQuotes: cvQuotes.get(n) ?? [] };
  }

  return { read, cvQuotes, framesOf, governsOf };
}
