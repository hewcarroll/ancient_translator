// Verb conjugation from Zoëga's principal parts.
//
// Strong verbs: Zoëga prints pres. sg., pret. sg., pret. pl., past participle
// ("biðja (bið; bað, báðum; beðinn)"). Every other form of the verb follows from
// those four and the infinitive by the endings below. Weak verbs: he prints the
// endings of the pret. 1 sg. and the past participle ("fœða (-dda, -ddr)") or
// "(að)" for the -aði class. Irregular verbs are listed whole in irregular.js.

import { addR, uUmlaut, iUmlaut, isVowel } from './sound.js';
import { declineAdj } from './adjectives.js';

const P = (person, num) => ({ person, num });
const PERSONS = [P(1, 'sg'), P(2, 'sg'), P(3, 'sg'), P(1, 'pl'), P(2, 'pl'), P(3, 'pl')];

const strip = (s, re) => s.replace(re, '');
const infStem = (inf) => strip(inf, /a$/);                 // biðj, skín, kall
const noJ = (s) => s.replace(/j$/, '');
// j stays before a and u after g, k and in the j-presents (biðja, biðjum); it is
// dropped before i (biðið, biðir).
const withJ = (stem, ending) => (/^[iíe]/.test(ending) ? noJ(stem) : stem);

// pret. 2 sg. -t (rule verb.pret2sg): ð, d, t + t -> zt (bað-t -> bazt); after a long
// vowel tt (sá-t -> sátt); else t.
function pret2(stem) {
  if (/[ðdt]$/.test(stem)) return stem.replace(/[ðdt]$/, '') + 'zt';
  if (isVowel(stem[stem.length - 1])) return stem + 'tt';
  return stem + 't';
}

function push(out, form, tags) { if (form) out.push({ form, ...tags }); }

// Mediopassive (rule verb.mediopassive): -sk on the active form, with -r dropped
// (biðr -> biðsk), -mk in the 1st singular (biðjumk), dental + s written z.
export function mediopassive(forms) {
  const out = [];
  for (const f of forms) {
    if (f.voice || f.mood === 'participle' || f.mood === 'imperative') continue;
    let base = f.form;
    if (f.person === 1 && f.num === 'sg') {
      const pl = forms.find((x) => x.tense === f.tense && x.mood === f.mood && x.person === 1 && x.num === 'pl' && !x.voice);
      if (pl) out.push({ ...f, form: pl.form + 'k', voice: 'middle', rule: 'verb.mediopassive' });
      continue;
    }
    if (f.mood === 'indicative' && f.tense === 'present' && f.num === 'sg') base = base.replace(/r$/, '');
    let form = base + 'sk';
    form = form.replace(/(?:ð|d|t)sk$/, 'zk');
    out.push({ ...f, form, voice: 'middle', rule: 'verb.mediopassive' });
  }
  return out;
}

export function conjugateStrong(inf, parts) {
  const out = [];
  const st = infStem(inf);
  let presSg = parts.pres[0] ?? noJ(st);
  // Some entries print the 3 sg. ("gróa (grœr, greri, gróinn)"): recognised when the
  // printed form ends in -r and the infinitive stem does not.
  if (/r$/.test(presSg) && !/r$/.test(noJ(st)) && addR(presSg.slice(0, -1)) === presSg) presSg = presSg.slice(0, -1);
  const pretSg = parts.pret[0];
  const pretPlStem = parts.pretPl?.[0] ? strip(parts.pretPl[0], /um$/) : null;
  const R = 'verb.strong';
  push(out, inf, { mood: 'infinitive', rule: R });
  // present indicative. Preterite-presents (rule verb.preterite-present: "muna (man,
  // munda, munaðr)") have a strong-preterite present, 2 sg. in -t, plural in -um/-uð/-u.
  const pretPres = parts.type === 'mixed' && /a$/.test(parts.pret[0] ?? '');
  if (pretPres) {
    [presSg, pret2(presSg).replace(/zt$/, 'zt'), presSg, uUmlaut(st) + 'um', uUmlaut(st) + 'uð', st + 'u']
      .forEach((form, i) => push(out, form, { tense: 'present', mood: 'indicative', ...PERSONS[i], rule: 'verb.preterite-present' }));
  } else [presSg, addR(presSg), addR(presSg), uUmlaut(st) + 'um', noJ(st) + 'ið', inf]
    .forEach((form, i) => push(out, form, { tense: 'present', mood: 'indicative', ...PERSONS[i], rule: R }));
  // present subjunctive
  ['a', 'ir', 'i', 'im', 'ið', 'i'].forEach((e, i) => push(out, withJ(st, e) + e, { tense: 'present', mood: 'subjunctive', ...PERSONS[i], rule: R }));
  // imperative
  push(out, noJ(st), { mood: 'imperative', person: 2, num: 'sg', rule: R });
  push(out, uUmlaut(st) + 'um', { mood: 'imperative', person: 1, num: 'pl', rule: R });
  push(out, noJ(st) + 'ið', { mood: 'imperative', person: 2, num: 'pl', rule: R });
  // preterite
  if (pretSg) {
    if (/[ai]$/.test(pretSg) && !pretPlStem) {
      // A preterite printed in -a or -i ("munda", "greri") is conjugated with the weak endings.
      out.push(...weakPreterite(pretSg.replace(/[ai]$/, ''), { umlautSubj: true, rule: R }));
    } else {
      [pretSg, pret2(pretSg), pretSg].forEach((form, i) => push(out, form, { tense: 'past', mood: 'indicative', ...PERSONS[i], rule: R }));
      if (pretPlStem) {
        ['um', 'uð', 'u'].forEach((e, i) => push(out, uUmlaut(pretPlStem) + e, { tense: 'past', mood: 'indicative', ...PERSONS[3 + i], rule: R }));
        const subj = iUmlaut(pretPlStem);
        ['a', 'ir', 'i', 'im', 'ið', 'i'].forEach((e, i) => push(out, subj + e, { tense: 'past', mood: 'subjunctive', ...PERSONS[i], rule: R }));
      }
    }
  }
  push(out, st + 'andi', { mood: 'participle', tense: 'present', rule: 'verb.participle' });
  for (const pp of parts.pp ?? []) out.push(...participle(pp));
  out.push(...mediopassive(out));
  return out;
}

// Weak preterite endings (rule verb.weak.preterite) on the stem with its dental.
export function weakPreterite(stem, { umlautSubj = false, rule = 'verb.weak' } = {}) {
  const out = [];
  ['a', 'ir', 'i', 'um', 'uð', 'u'].forEach((e, i) =>
    push(out, (e.startsWith('u') ? uUmlaut(stem) : stem) + e, { tense: 'past', mood: 'indicative', ...PERSONS[i], rule }));
  const s = umlautSubj ? iUmlaut(stem) : stem;
  ['a', 'ir', 'i', 'im', 'ið', 'i'].forEach((e, i) => push(out, s + e, { tense: 'past', mood: 'subjunctive', ...PERSONS[i], rule }));
  return out;
}

export function participle(pp) {
  const forms = declineAdj(pp);
  return forms.map((f) => ({ ...f, mood: 'participle', tense: 'past', rule: 'verb.participle', partRule: f.rule }));
}

// Put a printed weak ending on the stem (rule verb.weak.dental): the ending replaces
// the stem's final consonant when it repeats it ("fœð-a" + "-dda" -> fœdda, "mœt-a"
// + "-tta" -> mœtta), otherwise it is added (mær-a + -ða -> mærða).
export function attachEnding(stem, ending) {
  const e = ending.replace(/^-/, '');
  const last = stem[stem.length - 1];
  const same = (a, b) => a === b || (a === 'ð' && b === 'd') || (a === 'd' && b === 'ð');
  if (e.length > 1 && same(last, e[0]) && e[0] === e[1]) return stem.slice(0, -1) + e;
  if (same(last, e[0]) && last === stem[stem.length - 2]) return stem.slice(0, -2) + e;
  return stem + e;
}

export function conjugateWeak(inf, note) {
  const out = [];
  const st = infStem(inf);
  const base = noJ(st).replace(/(gg|kk)$/, '$1');       // byggj -> bygg
  const cls2 = note.type === 'weak2' || /^að/.test(note.pret?.[0] ?? '') || /aða$/.test(note.pret?.[0] ?? '');
  const R = cls2 ? 'verb.weak.2' : 'verb.weak.1';
  push(out, inf, { mood: 'infinitive', rule: R });
  const short = /ja$/.test(inf) && !/(gg|kk)ja$/.test(inf);
  let pres;
  if (cls2) pres = [st, st + 'r', st + 'r', uUmlaut(st) + 'um', st + 'ið', inf];
  else if (short) pres = [base, addR(base), addR(base), st + 'um', base + 'ið', inf];
  else pres = [base + 'i', base + 'ir', base + 'ir', withJ(st, 'um') + 'um', base + 'ið', inf];
  pres.forEach((form, i) => push(out, form, { tense: 'present', mood: 'indicative', ...PERSONS[i], rule: R }));
  ['a', 'ir', 'i', 'im', 'ið', 'i'].forEach((e, i) =>
    push(out, (cls2 ? st.replace(/a$/, '') : withJ(st, e)) + e, { tense: 'present', mood: 'subjunctive', ...PERSONS[i], rule: R }));
  push(out, cls2 ? st : base, { mood: 'imperative', person: 2, num: 'sg', rule: R });
  // preterite
  let pretStem;
  if (cls2) pretStem = st + 'að';
  else if (note.pret?.length) pretStem = attachEnding(base, note.pret[0]).replace(/a$/, '');
  if (pretStem) out.push(...weakPreterite(pretStem, { umlautSubj: !cls2, rule: R }));
  // "skapa (að; pret. also skóp)": a strong preterite beside the weak one. Its plural
  // keeps the vowel of the singular when that vowel is long (skóp, skópu).
  for (const sp of note.extraPret ?? []) {
    const R2 = 'verb.strong';
    [sp, pret2(sp), sp].forEach((form, i) => push(out, form, { tense: 'past', mood: 'indicative', ...PERSONS[i], rule: R2 }));
    if (/[áéíóúý]/.test(sp)) ['um', 'uð', 'u'].forEach((e, i) => push(out, sp + e, { tense: 'past', mood: 'indicative', ...PERSONS[3 + i], rule: R2 }));
  }
  push(out, base + 'andi', { mood: 'participle', tense: 'present', rule: 'verb.participle' });
  // past participle
  let pp = null;
  if (cls2) pp = st + 'aðr';
  else if (note.pp?.length) {
    const e = note.pp[0];
    if (/^-?[ðdt]+r$/.test(e)) pp = attachEnding(base, e);
    else if (/^-?[tð]$/.test(e) || /^~t$/.test(e)) pp = null;     // only the neuter is printed
  }
  if (pp) out.push(...participle(pp).map((f) => ({ ...f, rule: 'verb.participle' })));
  out.push(...mediopassive(out));
  return out;
}
