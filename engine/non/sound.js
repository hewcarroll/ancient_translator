// Old Norse sound rules used when building inflected forms.
//
// Each function is one rule of the grammar, named for it, with the rule id it is
// cited under in rules.js. They act on spelled forms in the normalized orthography
// of Zoëga (1910); they do not reconstruct pronunciation.

const LONG = new Set(['á', 'é', 'í', 'ó', 'ú', 'ý', 'æ', 'œ', 'ǿ']);
const SHORT = new Set(['a', 'e', 'i', 'o', 'u', 'y', 'ö', 'ø', 'ǫ']);
const DIPH = ['au', 'ei', 'ey'];
export const isVowel = (ch) => LONG.has(ch) || SHORT.has(ch);

// Vowel nuclei of a form, left to right: [{i, v}] with diphthongs as one nucleus.
export function nuclei(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2);
    if (DIPH.includes(two)) { out.push({ i, v: two }); i++; continue; }
    if (isVowel(s[i])) out.push({ i, v: s[i] });
  }
  return out;
}
const put = (s, i, len, v) => s.slice(0, i) + v + s.slice(i + len);
const isLong = (v) => v.length === 2 || LONG.has(v);

// u-umlaut (rule sound.u-umlaut): before an ending in u, a stressed short a becomes
// ö; in a stem of two syllables an unstressed a becomes u and the root a becomes ö
// (kallaðum -> kölluðum, hérað -> héruð).
export function uUmlaut(stem) {
  const n = nuclei(stem);
  if (!n.length) return stem;
  const last = n[n.length - 1];
  if (n.length > 1 && last.v === 'a') {
    let s = put(stem, last.i, 1, 'u');
    const prev = n[n.length - 2];
    if (prev.v === 'a') s = put(s, prev.i, 1, 'ö');
    return s;
  }
  if (last.v === 'a') return put(stem, last.i, 1, 'ö');
  return stem;
}

// Undo u-umlaut in a root: the a-stem of a word whose dictionary form shows ö
// (gjöf -> gjaf-, jörð -> jarð-, völlr -> vall-). Only the root vowel.
export function unUmlaut(stem) {
  const n = nuclei(stem);
  const root = n.find((x) => x.v === 'ö' || x.v === 'ǫ');
  return root ? put(stem, root.i, 1, 'a') : stem;
}

// i-umlaut (rule sound.i-umlaut): fronting of the root vowel.
const I_UM = { a: 'e', á: 'æ', o: 'ø', ó: 'œ', u: 'y', ú: 'ý', au: 'ey', ö: 'ø', ǫ: 'ø' };
export function iUmlaut(stem) {
  const n = nuclei(stem);
  if (!n.length) return stem;
  const root = n[0];
  // jó, jú -> ý (bjóða -> býðr)
  if ((root.v === 'ó' || root.v === 'ú') && stem[root.i - 1] === 'j') return put(stem, root.i - 1, 2, 'ý');
  const to = I_UM[root.v];
  return to ? put(stem, root.i, root.v.length, to) : stem;
}

// Syncope (rule sound.syncope): a stem of two syllables whose second syllable is a
// short vowel before l, n, r (or g in adjectives in -agr, -igr, -ugr) loses that vowel
// before an ending that begins with a vowel (himinn -> himni, jötunn -> jötnar,
// gamall -> gamlan, hamarr -> hamri).
export function syncope(stem, ending, { adjG = false } = {}) {
  if (!ending || !isVowel(ending[0])) return stem;
  const n = nuclei(stem);
  if (n.length < 2) return stem;
  const last = n[n.length - 1];
  if (isLong(last.v)) return stem;
  const coda = stem.slice(last.i + 1);
  const ok = coda.length === 1 && ('lnr'.includes(coda) || (adjG && coda === 'g'));
  return ok ? put(stem, last.i, 1, '') : stem;
}

// Nominative -r after the stem (rule sound.r-assimilation): r is assimilated to a
// preceding l, n, s after a long vowel or an unstressed syllable (stein-r -> steinn,
// ís-r -> íss, himin-r -> himinn), kept after a short stressed vowel (sal-r -> salr),
// doubled after vowel + r (stór-r -> stórr), and dropped after a consonant + l, n, s,
// r and after x, z (karl, háls, akr, vex).
export function addR(stem) {
  const last = stem[stem.length - 1];
  const prev = stem[stem.length - 2];
  if (isVowel(last)) return stem + 'r';
  const n = nuclei(stem);
  const lastN = n[n.length - 1];
  if (!lastN) return stem + 'r';
  const coda = stem.slice(lastN.i + lastN.v.length);
  if ('xz'.includes(last)) return stem;
  if (last === 'r') return coda.length === 1 ? stem + 'r' : stem;
  if ('ln'.includes(last)) {
    if (coda.length === 1) {
      const unstressed = n.length > 1;
      return isLong(lastN.v) || unstressed ? stem + last : stem + 'r';
    }
    return coda === last + last ? stem + 'r' : stem;   // all-r -> allr, karl -> karl
  }
  if (last === 's') return coda.length === 1 ? stem + 's' : stem;
  return stem + 'r';
}

// An ending that begins with r after the stem (-ri, -rar, -ra in adjectives and
// pronouns): the same assimilation (heil-ri -> heilli, mikil-rar -> mikillar,
// mær-ri -> mærri, sval-ri -> svalri).
export function addREnding(stem, ending) {
  const last = stem[stem.length - 1];
  const n = nuclei(stem);
  const lastN = n[n.length - 1];
  const coda = lastN ? stem.slice(lastN.i + lastN.v.length) : '';
  if ('ln'.includes(last) && coda.length === 1 && (isLong(lastN.v) || n.length > 1))
    return stem + last + ending.slice(1);
  if (last === 'r' && coda.length > 1) return stem + ending.slice(1);  // fagr-ri -> fagri
  return stem + ending;
}

// Neuter -t (rule sound.t-assimilation): ð, d, t after a vowel give tt
// (góð-t -> gott is listed as irregular; breið-t -> breitt), after a consonant t
// (harð-t -> hart), and an unstressed -að gives -at (kallað-t -> kallat); a stem in a
// long vowel doubles it (blá-t -> blátt).
export function addT(stem) {
  const last = stem[stem.length - 1];
  const prev = stem[stem.length - 2];
  if (isVowel(last)) return stem + (isLong(last) ? 'tt' : 't');
  if ('ðdt'.includes(last)) {
    if (prev === last) return stem.slice(0, -2) + 'tt';
    if (!isVowel(prev)) return stem.slice(0, -1) + 't';
    const unstressed = nuclei(stem).length > 1 && SHORT.has(prev);   // kallað-t -> kallat
    return stem.slice(0, -1) + (unstressed ? 't' : 'tt');
  }
  return stem + 't';
}

// A double consonant before another consonant is written single (rule
// spelling.geminate, Noreen 1903 §274: byggja -> bygþa, kippa -> kipta), except ll,
// mm, nn, rr before l, m, n, r, and gg, kk before j, v. Noreen adds that the oldest
// manuscripts already break the rule, so both spellings are indexed.
export function simplifyGeminates(form) {
  return form.replace(/([bdðfgklmnprstv])\1(?=([bcdðfghjklmnpqrstvxzþ]))/g, (m, c, next) => {
    if ('lmnr'.includes(c) && 'lmnr'.includes(next)) return m;
    if ('gk'.includes(c) && 'jv'.includes(next)) return m;
    return c;
  });
}

// A dental before s is written z in the normalized spelling (bað-sk -> bazk).
export function dentalS(form) {
  return form.replace(/(?:ð|d|t)s(?=k)/g, 'z').replace(/(?:ð|d|t)s$/g, 'z');
}
