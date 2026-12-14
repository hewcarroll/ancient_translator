// Old Norse orthography: one match key for every spelling of the same letters.
//
// Editions spell the same sounds differently. Finnur Jónsson (1905) writes ø and ö
// apart (ørlög, kømr); Zoëga (1910) mostly writes ö, sometimes ø; scholarly
// normalized texts write ǫ for u-umlauted a and ę for the older æ. The key folds
// these together so a word printed in one edition finds its entry in another. The
// key is only for matching: what is displayed is always the spelling of the source.

const FOLD = new Map([
  ['ǫ', 'ö'], ['ø', 'ö'], ['ǿ', 'œ'], ['ę', 'æ'], ['ä', 'æ'],
  ['ꜵ', 'á'], ['ǽ', 'æ'], ['ö́', 'œ'],
]);

export function key(s) {
  let out = '';
  for (const ch of s.normalize('NFC').toLowerCase()) {
    if (ch === '-' || ch === '·' || ch === '’' || ch === "'") continue;
    out += FOLD.get(ch) ?? ch;
  }
  return out;
}

// Split a line of verse into word tokens, keeping punctuation out of the words.
export function tokenize(line) {
  const out = [];
  const re = /[\p{L}\p{M}]+(?:[-'][\p{L}\p{M}]+)*/gu;
  let m;
  while ((m = re.exec(line))) out.push({ text: m[0], start: m.index, end: m.index + m[0].length });
  return out;
}
