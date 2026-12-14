// The Old Norse lexicon: Zoëga, Cleasby-Vigfusson and the names list, joined into
// one form index and one analyzer. Pure: it takes the parsed data and returns
// functions, so the same code runs in Node (build, tests) and in the browser.

import { key } from './orth.js';
import { buildIndex, tagString } from './index.js';
import { makeAnalyzer } from './analyze.js';
import { paradigmOf } from './paradigm.js';
import { weakPreterite, attachEnding, conjugateWeak } from './verbs.js';
import { simplifyGeminates } from './sound.js';

export function makeLexicon({ zoega, cv, names, variants }) {
  const entries = zoega.entries;
  const { index, paradigms, byHw } = buildIndex(entries);
  const add = (form, a) => {
    for (const variant of new Set([form, simplifyGeminates(form)])) {
      const k = key(variant);
      if (!index.has(k)) index.set(k, []);
      const list = index.get(k);
      if (!list.some((x) => x.id === a.id && x.tags === a.tags)) list.push(variant === form ? a : { ...a, spelling: 'geminate written single' });
    }
  };

  const zByKey = new Map();
  for (const e of entries) { if (!zByKey.has(e.key)) zByKey.set(e.key, []); zByKey.get(e.key).push(e); }
  const cvByKey = new Map();
  for (const e of cv?.entries ?? []) { if (!cvByKey.has(e.key)) cvByKey.set(e.key, []); cvByKey.get(e.key).push(e); }

  // Cleasby-Vigfusson entries that Zoëga lacks: the headword itself, and for a
  // hyphenated compound whose last part Zoëga declines, the whole paradigm.
  for (const e of cv?.entries ?? []) {
    if (zByKey.has(e.key) || e.prefix || !e.hw) continue;
    add(e.hw, { id: e.id, lemma: e.hw, tags: e.pos ? `${['m', 'f', 'n'].includes(e.pos) ? 'noun' : e.pos}.headword` : 'word', basis: 'note', rule: 'dictionary.headword' });
    if (e.parts?.length > 1 && e.pos) {
      const last = e.parts[e.parts.length - 1];
      const head = (zByKey.get(key(last)) ?? []).find((z) => z.pos === e.pos && z.forms);
      if (head) {
        const p = paradigmOf(head, null);
        const prefix = e.hw.slice(0, e.hw.length - head.hw.length);
        if (p && e.hw.endsWith(head.hw)) for (const f of p.forms)
          add(prefix + f.form, { id: e.id, lemma: e.hw, tags: tagsOf(f, e.pos), basis: prefix + f.form === e.hw ? 'headword' : 'compound', rule: f.rule, head: head.id, g: e.pos });
      }
    }
  }

  // Weak verbs whose preterite CV prints with both dentals ("yppa: t and ð"): the
  // second dental is added beside Zoëga's.
  for (const z of entries) {
    if (z.pos !== 'v' || !z.forms) continue;
    const c = (cvByKey.get(z.key) ?? []).find((x) => /^(t|ð|d)\s+and\s+(t|ð|d)(?!\p{L})/u.test(x.grammar ?? ''));
    if (!c) continue;
    const [, d1, d2] = c.grammar.match(/^(t|ð|d)\s+and\s+(t|ð|d)/);
    const zPret = (z.forms.match(/^-?([tðd])/) ?? [])[1];
    const other = zPret === d1 ? d2 : zPret === d2 ? d1 : null;
    if (!other) continue;
    const base = z.hw.replace(/j?a$/, '');
    const stem = attachEnding(base, '-' + other + 'a').replace(/a$/, '');
    for (const f of weakPreterite(stem, { umlautSubj: true, rule: 'verb.weak.1' }))
      add(f.form, { id: z.id, lemma: z.hw, tags: tagsOf(f, 'v'), basis: 'cv-note', rule: 'verb.weak.1', note: `Cleasby-Vigfusson s.v. ${c.printed}: "${c.grammar}"` });
  }

  // Weak verbs Zoëga prints with no forms ("gera, v. see gøra") whose preterite dental
  // CV prints first ("GERA: ð, to do"; "að, to ...").
  for (const z of entries) {
    if (z.pos !== 'v' || z.forms) continue;
    const c = (cvByKey.get(z.key) ?? []).find((x) => /^(að|ð|d|t)(?=[,.;\s])/u.test(x.grammar ?? ''));
    if (!c) continue;
    const d = c.grammar.match(/^(að|ð|d|t)/u)[1];
    const note = d === 'að' ? { type: 'weak2' } : { type: 'weak', pret: ['-' + d + 'a'] };
    for (const f of conjugateWeak(z.hw, note)) if (f.mood !== 'infinitive')
      add(f.form, { id: z.id, lemma: z.hw, tags: tagsOf(f, 'v'), basis: 'cv-note', rule: f.rule, note: `Cleasby-Vigfusson s.v. ${c.printed}: "${c.grammar.slice(0, 40)}"` });
  }

  for (const n of names?.names ?? []) for (const f of n.forms)
    add(f.form, { id: `name:${n.name}`, lemma: n.name, tags: `name.${f.case}.${f.num}`, basis: 'name', rule: 'name', attested: f.attested, g: n.gender });

  const prefixes = compoundPrefixes(entries);
  const zById = new Map(entries.map((e) => [e.id, e]));
  const cvById = new Map((cv?.entries ?? []).map((e) => [e.id, e]));
  const namesById = new Map((names?.names ?? []).map((n) => [`name:${n.name}`, n]));
  const analyzeWord = makeAnalyzer({ index, prefixes, variants: variants?.variants ?? [] });
  const analyzeLine = makeLineAnalyzer(index, analyzeWord);
  const sensesFor = makeSensesFor({ zById, zByKey, cvByKey, cvById, namesById });

  return { index, paradigms, analyzeWord, analyzeLine, sensesFor, zById, cvById, zByKey, cvByKey, namesById, prefixes,
    variants: variants?.variants ?? [], knows: analyzeWord.knows };
}

// The first elements a compound may start with: Zoëga's prefixes ("all-") and every
// noun, adjective and adverb of three letters or more.
export function compoundPrefixes(entries) {
  const prefixes = entries.filter((e) => e.prefix).map((e) => ({ hw: e.hw, id: e.id, key: key(e.hw.replace(/-$/, '')) }));
  for (const e of entries) if (['m', 'f', 'n', 'a', 'adv'].includes(e.pos) && e.hw.length > 2) prefixes.push({ hw: e.hw, id: e.id, key: key(e.hw) });
  return prefixes;
}

// Line analysis adds readings that need the neighbouring word: a compound printed
// as two words ("gap Ginnunga" = ginnungagap).
export function makeLineAnalyzer(index, analyzeWord) {
  return function analyzeLine(words) {
    const out = words.map((w) => analyzeWord(w));
    for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) {
      for (const [a, b] of [[words[i], words[j]], [words[j], words[i]]]) {
        if (key(a).length < 3 || key(b).length < 3) continue;
        for (const h of index.get(key(a + b)) ?? []) {
          if (!/headword|nom\.sg|^word$/.test(h.tags)) continue;
          const r = { ...h, tags: 'compound-split', via: [{ rule: 'compound.split', note: `${words[i]} … ${words[j]} = ${h.lemma}` }] };
          out[i].push(r); out[j].push(r);
        }
      }
    }
    return out;
  };
}

// The senses a reading points to, from every dictionary that has the word.
export function makeSensesFor({ zById, zByKey, cvByKey, cvById, namesById }) {
  return function sensesFor(a) {
    const out = [];
    const z = zById.get(a.id);
    if (z) out.push({ source: 'Zoëga 1910', entry: z });
    const lemmaKey = key(a.lemma ?? '');
    // A reading from a grammar table (a pronoun, a numeral) has no entry of its own:
    // take the entries of its part of speech, so hvat (hverr, pron.) does not take the
    // glosses of hverr "kettle" (m.).
    const want = POS_OF_TAG[(a.tags ?? '').split('.')[0]];
    const fits = (pos) => z ? pos === z.pos : (!want || !pos || want.includes(pos));
    for (const zz of zByKey.get(lemmaKey) ?? []) if (zz !== z && fits(zz.pos)) out.push({ source: 'Zoëga 1910', entry: zz });
    for (const c of cvByKey.get(lemmaKey) ?? []) if (z || fits(c.pos)) out.push({ source: 'Cleasby-Vigfusson 1874', entry: c });
    const cvSelf = cvById.get(a.id); if (cvSelf && !out.some((x) => x.entry === cvSelf)) out.push({ source: 'Cleasby-Vigfusson 1874', entry: cvSelf });
    const n = namesById.get(a.id); if (n) out.push({ source: 'names list', entry: n });
    return out;
  };
}

const POS_OF_TAG = { pron: ['pron'], num: ['num', 'a'], noun: ['m', 'f', 'n'], adj: ['a', 'pp'], verb: ['v'], adv: ['adv'], conj: ['conj'], prep: ['prep', 'prp'] };
const posTag = (pos) => (['m', 'f', 'n'].includes(pos) ? 'noun' : pos === 'a' || pos === 'pp' ? 'adj' : pos === 'v' ? null : pos);
const tagsOf = (f, pos) => tagString(f, posTag(pos));
