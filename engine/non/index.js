// The form index: every form the rules generate for every dictionary entry, keyed
// by its orthographic match key (orth.key), pointing back to the entry and the tags.

import { key } from './orth.js';
import { paradigmOf } from './paradigm.js';
import { CLOSED } from './closed.js';
import { simplifyGeminates } from './sound.js';

// Compact tag string: "noun.gen.sg", "adj.acc.pl.f.strong", "verb.pres.ind.1.sg.middle".
export function tagString(f, pos) {
  const t = [];
  if (f.indecl) return pos ?? 'indecl';
  if (f.mood) {
    t.push('verb');
    if (f.mood === 'infinitive') t.push('inf');
    else if (f.mood === 'participle') t.push(f.tense === 'past' ? 'pp' : 'prp');
    else t.push(f.tense === 'past' ? 'past' : f.tense === 'present' ? 'pres' : '', { indicative: 'ind', subjunctive: 'subj', imperative: 'imp' }[f.mood]);
    if (f.person) t.push(String(f.person), f.num);
    if (f.voice) t.push('middle');
    if (f.mood === 'participle' && f.case) t.push(f.case, f.num, f.gender, f.decl);
  } else {
    t.push(pos ?? (f.gender && !['m', 'f', 'n'].includes(pos) ? 'adj' : 'noun'));
    if (f.person) t.push(String(f.person));
    t.push(f.case, f.num);
    if (f.gender) t.push(f.gender);
    if (f.decl) t.push(f.decl);
    if (f.degree && f.degree !== 'positive') t.push(f.degree);
  }
  return t.filter(Boolean).join('.');
}

export function buildIndex(entries) {
  const byHw = new Map();
  for (const e of entries) { if (!byHw.has(e.hw)) byHw.set(e.hw, []); byHw.get(e.hw).push(e); }
  const index = new Map();
  const paradigms = new Map();
  const add = (form, a) => {
    for (const variant of new Set([form, simplifyGeminates(form)])) {
      const k = key(variant);
      if (!index.has(k)) index.set(k, []);
      const list = index.get(k);
      const v = variant === form ? a : { ...a, spelling: 'geminate written single' };
      if (!list.some((x) => x.id === v.id && x.tags === v.tags)) list.push(v);
    }
  };
  for (const e of entries) {
    if (e.from || e.see || e.same || e.oldFormOf) {
      // Zoëga lists irregular forms as their own entries ("kømr, from koma").
      const target = e.from ?? e.oldFormOf ?? e.same;
      if (target) add(e.hw, { id: e.id, lemma: target, tags: e.from ? 'form-of' : e.oldFormOf ? 'old-form-of' : 'same-as', basis: 'note', rule: 'dictionary.xref' });
      if (!e.pos) continue;
      // "þars, adv. = þar es": an uninflected word that is only a pointer has no meaning of its own
      if (e.same && ['adv', 'conj', 'prep', 'part', 'interj'].includes(e.pos)) continue;
    }
    if (e.prefix) continue;
    if (!e.pos) {
      // No part of speech printed ("of, an enclitic particle"): the headword itself.
      if (!e.from && !e.see && !e.same && !e.oldFormOf) add(e.hw, { id: e.id, lemma: e.hw, tags: 'word', basis: 'note', rule: 'indeclinable' });
      continue;
    }
    const p = paradigmOf(e, byHw);
    if (!p) continue;
    paradigms.set(e.id, { cls: p.cls, basis: p.basis, why: p.why, head: p.head });
    const posTag = ['m', 'f', 'n'].includes(e.pos) ? 'noun' : e.pos === 'a' || e.pos === 'pp' ? 'adj' : e.pos === 'v' ? null : e.pos;
    const g = ['m', 'f', 'n'].includes(e.pos) ? e.pos : undefined;
    for (const f of p.forms) add(f.form, { id: e.id, lemma: e.hw, tags: tagString(f, posTag), basis: f.basis, rule: f.rule, ...(g ? { g } : {}) });
  }
  for (const w of CLOSED) {
    const id = `table:${w.lemma}`;
    for (const f of w.forms) add(f.form, { id, lemma: w.lemma, tags: tagString(f, w.pos === 'v' ? null : w.pos), basis: 'table', rule: w.rule });
  }
  return { index, paradigms, byHw };
}
