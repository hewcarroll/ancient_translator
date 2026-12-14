// Adjective declension: strong, weak, comparative; also used for past participles
// and the pronouns that decline like adjectives.

import { addR, addREnding, addT, uUmlaut, syncope, nuclei } from './sound.js';
import { stemOf } from './nouns.js';

const CASES = ['nom', 'acc', 'dat', 'gen'];
const G = ['m', 'f', 'n'];

// R = -r (sound.addR), T = neuter -t (sound.addT), r-endings use sound.addREnding.
const STRONG = {
  sg: { m: ['R', 'an', 'um', 's'], f: ['U', 'a', 'ri', 'rar'], n: ['T', 'T', 'u', 's'] },
  pl: { m: ['ir', 'a', 'um', 'ra'], f: ['ar', 'ar', 'um', 'ra'], n: ['U', 'U', 'um', 'ra'] },
};
const WEAK = {
  sg: { m: ['i', 'a', 'a', 'a'], f: ['a', 'u', 'u', 'u'], n: ['a', 'a', 'a', 'a'] },
  pl: { m: ['u', 'u', 'um', 'u'], f: ['u', 'u', 'um', 'u'], n: ['u', 'u', 'um', 'u'] },
};
const COMPAR = {
  sg: { m: ['i', 'a', 'a', 'a'], f: ['i', 'i', 'i', 'i'], n: ['a', 'a', 'a', 'a'] },
  pl: { m: ['i', 'i', 'um', 'i'], f: ['i', 'i', 'um', 'i'], n: ['i', 'i', 'um', 'i'] },
};

function cell(stem, e, { vstem, neuter } = {}) {
  if (e === 'R') return addR(stem);
  if (e === 'T') return neuter ?? addT(stem);
  if (e === 'U') return uUmlaut(stem);
  if (e.startsWith('r')) return addREnding(stem, e);
  const before = vstem ?? syncope(stem, e, { adjG: true });
  return (e.startsWith('u') ? uUmlaut(before) : before) + e;
}

function table(T, stem, rule, extra, opts) {
  const out = [];
  for (const num of ['sg', 'pl']) for (const g of G) T[num][g].forEach((e, i) =>
    out.push({ form: cell(stem, e, opts), case: CASES[i], num, gender: g, rule, ...extra }));
  return out;
}

// Stem of an adjective from its masculine nominative headword.
export function adjStem(hw) {
  if (/inn$/.test(hw) && nuclei(hw).length > 1) return hw.slice(0, -1);   // borinn -> borin
  return stemOf(hw, 'm.a');
}

// opts.vstem: the stem Zoëga prints before vowel endings (heilagr: acc. helgan -> helg).
export function declineAdj(hw, opts = {}) {
  const stem = opts.stem ?? adjStem(hw);
  const participle = /inn$/.test(hw) && nuclei(hw).length > 1;
  const o = { vstem: opts.vstem, neuter: participle ? stem.replace(/in$/, 'it') : opts.neuter };
  const forms = [];
  if (opts.degree === 'comparative') {
    const s = hw.replace(/i$/, '');
    return table(COMPAR, s, 'adj.comparative', { degree: 'comparative' }, {});
  }
  const degree = opts.degree ?? 'positive';
  forms.push(...table(STRONG, stem, participle ? 'adj.strong.participle' : 'adj.strong', { decl: 'strong', degree }, o));
  forms[0].form = hw;
  const wstem = opts.vstem ?? syncope(stem, 'a', { adjG: true });
  forms.push(...table(WEAK, wstem, 'adj.weak', { decl: 'weak', degree }, { vstem: wstem }));
  return forms;
}

// Regular comparison (rule adj.comparison): -ari, -astr. Irregular comparatives
// (meiri, minni, betri, verri) are their own headwords in Zoëga.
export function regularComparison(hw, opts = {}) {
  const stem = opts.stem ?? adjStem(hw);
  const vstem = opts.vstem ?? syncope(stem, 'a', { adjG: true });
  const comp = table(COMPAR, vstem + 'ar', 'adj.comparison', { degree: 'comparative', basis: 'rule' }, {});
  const sup = declineAdj(vstem + 'astr', { stem: vstem + 'ast', degree: 'superlative' })
    .map((f) => ({ ...f, rule: 'adj.comparison', basis: 'rule' }));
  return [...comp, ...sup];
}
