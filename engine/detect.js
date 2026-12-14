// Which language a text is in, by two rules, with the evidence for the answer.
//
//   1. The writing system. Every letter is counted by its Unicode script; the script
//      with the most letters is the text's. Only languages written in it can be the
//      answer, and a script no language of the app uses is named and left there.
//   2. The words. For each language written in that script, the share of the text's
//      words its lexicon knows: as written, or (for Old Norse) as a listed spelling
//      variant, or (for English) as the dictionary form the inflection rules give.
//
// Names do not count. A capitalized word of two letters or more that does not begin a
// sentence is taken for a name, and names travel between languages: the dwarfs of
// the Völuspá keep their Norse names in Bellows's English. They are left out of the
// count on both sides, and the result says how many were.
//
// The thresholds below are conventions of this app, not findings. A language is
// "clear" when it knows at least 60% of the words, 20 points more than any other, and
// at least three words the next language does not know, in a text of three words or
// more. It is "likely" at 40%, 10 points ahead and two words of its own (one, for a
// text of one word). Anything less is reported as unsure, with the counts, and the
// reader chooses. Words both languages know ("and" is also an Old Norse spelling)
// cannot tell them apart, so a lead made only of them does not count.

import { tokenize } from './non/orth.js';

const SCRIPTS = ['Latin', 'Greek', 'Cyrillic', 'Glagolitic', 'Gothic', 'Runic', 'Ogham', 'Old_Italic', 'Armenian', 'Georgian',
  'Hebrew', 'Arabic', 'Syriac', 'Devanagari', 'Brahmi', 'Kharoshthi', 'Avestan', 'Old_Persian', 'Cuneiform', 'Linear_B',
  'Cypriot', 'Coptic', 'Egyptian_Hieroglyphs', 'Old_Turkic', 'Han'];
const SCRIPT_RE = SCRIPTS.map((s) => [s, new RegExp(`\\p{Script=${s}}`, 'u')]);

export const SCRIPT_NAMES = { Latin: 'Latin', Greek: 'Greek', Cyrillic: 'Cyrillic', Glagolitic: 'Glagolitic', Gothic: 'Gothic',
  Runic: 'runic', Ogham: 'ogham', Old_Italic: 'Old Italic', Armenian: 'Armenian', Georgian: 'Georgian', Hebrew: 'Hebrew',
  Arabic: 'Arabic', Syriac: 'Syriac', Devanagari: 'Devanagari', Brahmi: 'Brahmi', Kharoshthi: 'Kharoshthi', Avestan: 'Avestan',
  Old_Persian: 'Old Persian cuneiform', Cuneiform: 'cuneiform', Linear_B: 'Linear B', Cypriot: 'Cypriot syllabary',
  Coptic: 'Coptic', Egyptian_Hieroglyphs: 'Egyptian hieroglyphs', Old_Turkic: 'Old Turkic', Han: 'Chinese characters' };

export const CLEAR = { share: 0.6, lead: 0.2, own: 3, words: 3 };
export const LIKELY = { share: 0.4, lead: 0.1, own: 2, words: 1 };

export function scriptCounts(text) {
  const counts = {};
  for (const ch of text) {
    if (!/\p{L}/u.test(ch)) continue;
    const hit = SCRIPT_RE.find(([, re]) => re.test(ch));
    const s = hit ? hit[0] : 'other';
    counts[s] = (counts[s] ?? 0) + 1;
  }
  return counts;
}

// The words of a text that count, and the ones taken for names.
export function wordsToCount(text) {
  const words = [], names = [];
  let last = -1;
  for (const t of tokenize(text)) {
    const startsSentence = last < 0 || /[.!?]/.test(text.slice(last, t.start));
    if (!startsSentence && [...t.text].length > 1 && /^\p{Lu}/u.test(t.text)) names.push(t.text); else words.push(t.text);
    last = t.end;
  }
  return { words, names };
}

// text: the text. langs: [{ code, name, script, knows(word) }].
// Returns { script, counts, verdict: 'clear' | 'likely' | 'unsure' | 'unsupported' | 'empty',
//   best: code | null, ranked: [{ code, name, known, total, share, own? }], names: [words left out] }.
export function detectLanguage(text, langs) {
  const { words, names } = wordsToCount(text);
  const counts = scriptCounts(text);
  const order = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!order.length) return { script: null, counts, verdict: 'empty', best: null, ranked: [], names };
  const script = order[0][0];
  const cands = langs.filter((l) => l.script === script);
  if (!cands.length) return { script, counts, verdict: 'unsupported', best: null, ranked: [], names };
  const total = words.length;
  const knownBy = new Map(cands.map((l) => [l.code, words.map((w) => l.knows(w))]));
  const ranked = cands.map((l) => {
    const known = knownBy.get(l.code).filter(Boolean).length;
    return { code: l.code, name: l.name, known, total, share: total ? known / total : 0 };
  }).sort((a, b) => b.share - a.share);
  const [first, second] = ranked;
  const lead = first.share - (second?.share ?? 0);
  // Words the leading language knows and the next one does not.
  const own = second ? knownBy.get(first.code).filter((k, i) => k && !knownBy.get(second.code)[i]).length : first.known;
  first.own = own;
  const meets = (t) => first.share >= t.share && lead >= t.lead && own >= Math.min(t.own, total) && total >= t.words;
  let verdict = 'unsure';
  if (meets(CLEAR)) verdict = 'clear';
  else if (meets(LIKELY)) verdict = 'likely';
  return { script, counts, verdict, best: verdict === 'unsure' ? null : first.code, ranked, names };
}
