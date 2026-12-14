// Noun declension.
//
// A class is a table of endings, one per case and number, each with the sound rule
// it sets off. The class of a dictionary word is chosen from what Zoëga prints (its
// forms note) or, when he prints nothing, from the shape and gender of the headword;
// every generated form records which of those it rests on, so the app can say
// "Zoëga gives this form" apart from "the rule for this class gives this form".

import { addR, uUmlaut, unUmlaut, iUmlaut, syncope, nuclei } from './sound.js';

const CASES = ['nom', 'acc', 'dat', 'gen'];

// Endings: R = nominative -r (sound.addR); U = u-umlaut on the stem; I = i-umlaut.
// A string is an ending; [ending, flag] adds a stem change.
export const NOUN_CLASSES = {
  // Strong masculine
  'm.a':  { rule: 'noun.m.a',  example: 'armr',  sg: ['R', '', 'i', 's'], pl: ['ar', 'a', ['um', 'U'], 'a'] },
  'm.ja': { rule: 'noun.m.ja', example: 'niðr',  sg: ['R', '', '', 's'], pl: ['jar', 'ja', ['jum', 'U'], 'ja'] },
  'm.ir': { rule: 'noun.m.ja', example: 'hirðir', sg: ['ir', 'i', 'i', 'is'], pl: ['ar', 'a', ['um', 'U'], 'a'] },
  'm.wa': { rule: 'noun.m.wa', example: 'söngr', sg: [['R', 'U'], ['', 'U'], ['vi', 'U'], ['s', 'U']], pl: [['var', 'U'], ['va', 'U'], ['vum', 'U'], ['va', 'U']] },
  'm.i':  { rule: 'noun.m.i',  example: 'gestr', sg: ['R', '', '', 's'], pl: ['ir', 'i', ['um', 'U'], 'a'] },
  'm.i-ar': { rule: 'noun.m.i', example: 'staðr', sg: ['R', '', 'i', 'ar'], pl: ['ir', 'i', ['um', 'U'], 'a'] },
  'm.u':  { rule: 'noun.m.u',  example: 'völlr', sg: [['R', 'U'], ['', 'U'], ['i', 'I'], 'ar'], pl: [['ir', 'I'], ['u', 'U'], ['um', 'U'], 'a'] },
  // Weak masculine
  'm.n':  { rule: 'noun.m.n',  example: 'tími',  sg: ['i', 'a', 'a', 'a'], pl: ['ar', 'a', ['um', 'U'], 'a'] },
  'm.nd': { rule: 'noun.m.nd', example: 'gefandi', sg: ['i', 'a', 'a', 'a'], pl: [['r', 'I'], ['r', 'I'], ['um', 'U'], 'a'] },
  // Strong feminine
  'f.o':  { rule: 'noun.f.o',  example: 'gjöf',  sg: [['', 'U'], ['', 'U'], ['', 'U'], 'ar'], pl: ['ar', 'ar', ['um', 'U'], 'a'] },
  'f.i':  { rule: 'noun.f.i',  example: 'höfn',  sg: [['', 'U'], ['', 'U'], ['', 'U'], 'ar'], pl: ['ir', 'ir', ['um', 'U'], 'a'] },
  'f.ir': { rule: 'noun.f.i',  example: 'unnr',  sg: [['R', 'U'], ['', 'U'], ['', 'U'], 'ar'], pl: ['ir', 'ir', ['um', 'U'], 'a'] },
  'f.c':  { rule: 'noun.f.c',  example: 'bók',   sg: ['', '', '', 'ar'], pl: [['r', 'I'], ['r', 'I'], ['um', 'U'], 'a'] },
  // Weak feminine
  'f.n':  { rule: 'noun.f.n',  example: 'tunga', sg: ['a', ['u', 'U'], ['u', 'U'], ['u', 'U']], pl: [['ur', 'U'], ['ur', 'U'], ['um', 'U'], 'na'] },
  'f.in': { rule: 'noun.f.in', example: 'elli',  sg: ['i', 'i', 'i', 'i'], pl: null },
  // Strong neuter
  'n.a':  { rule: 'noun.n.a',  example: 'land',  sg: ['', '', 'i', 's'], pl: [['', 'U'], ['', 'U'], ['um', 'U'], 'a'] },
  'n.ja': { rule: 'noun.n.ja', example: 'kvæði', sg: ['i', 'i', 'i', 'is'], pl: ['i', 'i', ['um', 'U'], 'a'] },
  'n.wa': { rule: 'noun.n.wa', example: 'högg',  sg: [['', 'U'], ['', 'U'], ['vi', 'U'], ['s', 'U']], pl: [['', 'U'], ['', 'U'], ['vum', 'U'], ['va', 'U']] },
  // Weak neuter
  'n.n':  { rule: 'noun.n.n',  example: 'auga',  sg: ['a', 'a', 'a', 'a'], pl: [['u', 'U'], ['u', 'U'], ['um', 'U'], 'na'] },
};

// One form: stem + ending, with the class's stem change and the general rules.
function build(stem, cell, { gender }) {
  const [ending, flag] = Array.isArray(cell) ? cell : [cell, null];
  let s = stem;
  if (flag === 'U' || ending.startsWith('u')) s = uUmlaut(s);
  if (flag === 'I') s = iUmlaut(s);
  if (ending === 'R') return addR(s);
  s = syncope(s, ending);
  return s + ending;
}

// The bare stem from the dictionary headword, for the class chosen.
export function stemOf(hw, cls) {
  let s = hw;
  if (cls === 'm.n' || cls === 'm.nd') return s.replace(/i$/, '').replace(/andi$/, 'and');
  if (cls === 'f.n' || cls === 'n.n') return s.replace(/a$/, '');
  if (cls === 'm.ir') return s.replace(/ir$/, '');
  if (cls === 'f.in' || cls === 'n.ja') return s.replace(/i$/, '');
  if (cls.startsWith('m.') || cls === 'f.ir') {
    if (/rr$/.test(s)) s = s.slice(0, -1);
    else if (/r$/.test(s)) s = s.slice(0, -1);
    else if (/(ll|nn|ss)$/.test(s)) {
      const n = nuclei(s); const last = n[n.length - 1];
      const long = last && (last.v.length === 2 || 'áéíóúýæœ'.includes(last.v) || n.length > 1);
      if (long) s = s.slice(0, -1);
    }
  }
  // u-umlaut shown in the headword belongs to the nominative, not the stem.
  if (['m.u', 'm.wa', 'f.o', 'f.i', 'f.ir', 'n.wa'].includes(cls)) s = unUmlaut(s);
  return s;
}

export function declineNoun(hw, cls, opts = {}) {
  const c = NOUN_CLASSES[cls];
  if (!c) throw new Error(`unknown noun class ${cls}`);
  const stem = opts.stem ?? stemOf(hw, cls);
  const out = [];
  for (const num of ['sg', 'pl']) {
    if (!c[num]) continue;
    if (num === 'sg' && opts.pluraleTantum) continue;
    c[num].forEach((cell, i) => {
      let form = build(stem, cell, opts);
      if (num === 'sg' && i === 0) form = hw;   // the nominative singular is the headword
      out.push({ form, case: CASES[i], num, rule: c.rule });
    });
  }
  // The weak masculine -andi agent nouns take -endr in the plural nominative/accusative.
  if (cls === 'm.nd') for (const f of out) if (f.num === 'pl' && /andr$/.test(f.form)) f.form = f.form.replace(/andr$/, 'endr');
  return out;
}

// Choose a class from Zoëga's gender and forms note. Returns {cls, basis, why}.
export function nounClass(hw, gender, cells = {}) {
  const gen = (cells['gen.sg'] ?? [])[0] ?? '';
  const pl = (cells['nom.pl'] ?? [])[0] ?? '';
  const end = (form, e) => form === e || form.endsWith(e);
  const noted = gen || pl;
  const basis = noted ? 'note' : 'shape';
  if (gender === 'm') {
    if (/andi$/.test(hw)) return { cls: 'm.nd', basis: 'shape', why: 'masculine in -andi' };
    if (/i$/.test(hw)) return { cls: 'm.n', basis: 'shape', why: 'masculine in -i' };
    if (/ir$/.test(hw) && !/[aeiouyáéíóúýæœö]ir$/.test(hw.slice(0, -1) + 'x')) {
      if (end(pl, 'ar') || !pl) return { cls: 'm.ir', basis, why: 'masculine in -ir' };
    }
    if (end(pl, 'jar')) return { cls: 'm.ja', basis, why: 'plural -jar' };
    if (end(pl, 'var')) return { cls: 'm.wa', basis, why: 'plural -var' };
    if (end(pl, 'ir')) {
      const dat = (cells['dat.sg'] ?? [])[0] ?? '';
      if (dat && iUmlaut(dat) === dat && /[eyøæœý]/.test(dat) && /ö/.test(hw)) return { cls: 'm.u', basis, why: 'plural -ir with i-umlaut and u-umlaut' };
      if (/ö/.test(hw) && end(gen, 'ar')) return { cls: 'm.u', basis, why: 'u-umlaut in nom., gen. -ar, pl. -ir' };
      return { cls: end(gen, 'ar') ? 'm.i-ar' : 'm.i', basis, why: `plural -ir, gen. ${gen || '-s'}` };
    }
    return { cls: 'm.a', basis, why: noted ? `gen. ${gen || '?'}, pl. ${pl || '?'}` : 'masculine, default strong class' };
  }
  if (gender === 'f') {
    if (/a$/.test(hw)) return { cls: 'f.n', basis: 'shape', why: 'feminine in -a' };
    if (/i$/.test(hw)) return { cls: 'f.in', basis: 'shape', why: 'feminine in -i' };
    if (end(pl, 'ir')) return { cls: /[^r]r$/.test(hw) ? 'f.ir' : 'f.i', basis, why: 'plural -ir' };
    if (/[^r]r$/.test(hw) && !pl) return { cls: 'f.ir', basis, why: 'feminine with nominative -r (unnr, brúðr)' };
    if (pl && /r$/.test(pl) && !end(pl, 'ar')) return { cls: 'f.c', basis, why: `plural ${pl}` };
    return { cls: 'f.o', basis, why: noted ? `gen. ${gen || '?'}, pl. ${pl || '?'}` : 'feminine, default strong class' };
  }
  if (gender === 'n') {
    if (/a$/.test(hw)) return { cls: 'n.n', basis: 'shape', why: 'neuter in -a' };
    if (/i$/.test(hw)) return { cls: 'n.ja', basis: 'shape', why: 'neuter in -i' };
    return { cls: 'n.a', basis, why: 'neuter, strong' };
  }
  return null;
}

// Zoëga's printed forms override the generated cell they name. An ending ("-ar")
// is put on the stem; a full form ("jötni") stands as printed.
export function applyNote(forms, cells, stem, hw = forms[0]?.form ?? '') {
  // In a compound Zoëga may print only the last element's form ("dagshelgr (gen.
  // helgar)"): the printed form is then put after the first element.
  const tail = (v) => {
    if (v.slice(0, 2) === hw.slice(0, 2)) return v;
    const i = hw.indexOf(v.slice(0, 3), 1);
    return i > 0 ? hw.slice(0, i) + v : v;
  };
  for (const [slot, values] of Object.entries(cells)) {
    const [c, num] = slot.split('.');
    const printed = values.map((v) => (v.startsWith('-') ? syncope(stem, v.slice(1)) + v.slice(1) : tail(v.replace(/^~/, ''))));
    const hits = forms.filter((f) => f.case === c && f.num === num);
    if (!hits.length) continue;
    const first = hits[0];
    first.form = printed[0]; first.basis = 'note';
    for (const extra of printed.slice(1)) forms.push({ ...first, form: extra, basis: 'note' });
  }
  return forms;
}
