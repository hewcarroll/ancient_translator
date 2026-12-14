// Ordering the readings of each word of a stanza, by rules that look at the other
// words. Nothing is removed: every reading stays on offer. The order only decides
// which reading the literal line uses until the translator chooses, and each
// preference records why it was given (`why`), so the order can be checked.
//
// Where a rule rests on a grammar or the dictionary, `why` cites it. Where it is
// only a way of breaking a tie, `why` says "ordering convention".
//
// Reach. A word looks at words in its own line. Across a line break, inside the
// half-stanza (four short lines, a helmingr), reach: a verb to its objects; an
// adjective to a noun after it ("minni / mögu"); a first- or second-person verb to
// the ek or þú that is its subject.
//
// Steps.
//   1. Each reading on its own evidence and on fixed words near it: a verb after
//      "of", a preposition with nothing to govern, a verb and its subject pronoun.
//   2. With the readings that came out first: nouns as subjects of the verb beside
//      them; verbs and prepositions claim their objects; one finite verb to a line;
//      vera takes no accusative; a genitive stands beside its noun.
//   3. Adjectives, participles and adjectival pronouns agree with the noun that
//      came out first, so agreement never props up a reading nothing else supports.
// Step 2 looks at a trial run of step 3 first, so that the object a verb claims
// is the noun of a noun phrase, never its adjective.

const RANK = { note: 3, table: 3, name: 3, headword: 3, 'cv-note': 2, class: 2, compound: 1.5, shape: 1 };
const base = (r) => RANK[r.basis] ?? 1;
const solid = (r) => base(r) >= 2;   // printed, listed, or made by a class the dictionary sets
// For breaking ties: a cross-reference or a bare word has no grammar to be firm about.
const firm = (r) => (/^(form-of|old-form-of|same-as|word)$/.test(r.tags) ? 0 : base(r));

const SWEET_178 = 'Sweet §178: "concord is carried out very strictly"';
const SWEET_181 = 'Sweet §181: the weak form follows the definite article, þessi and other demonstratives';
const CONVENTION = '(ordering convention)';
const CASE = { nom: 'nominative', acc: 'accusative', dat: 'dative', gen: 'genitive' };
const list = (cs, joiner) => cs.map((c) => CASE[c]).join(` ${joiner} `);

const ARTICLES = new Set(['inn', 'hinn', 'enn', 'sá', 'þessi', 'sjá']);
const POSSESSIVES = new Set(['minn', 'þinn', 'sinn', 'várr', 'yðvarr', 'okkarr', 'ykkarr']);
const COORDINATORS = new Set(['ok', 'né', 'eða', 'en']);
const RELATIVE_HEADS = new Set(['sá', 'hann', 'þeir', 'þessi', 'sjá', 'hinn', 'inn']);
const SUBORDINATORS = new Set(['er', 'es', 'sem', 'at', 'þás', 'þars', 'ef', 'unz', 'hvar', 'hvert', 'hví', 'hvé', 'áðr', 'meðan', 'síðan']);

function parts(r) {
  const t = r.tags.split('.');
  if (t[0] === 'noun' || t[0] === 'name') return { pos: 'noun', c: t[1], n: t[2], g: r.g };
  if (t[0] === 'adj') return { pos: 'adj', c: t[1], n: t[2], g: t[3], weak: t[4] === 'weak' };
  if (t[0] === 'pron') { const p = /^\d$/.test(t[1]) ? t.slice(1) : [null, ...t.slice(1)]; return { pos: 'pron', person: p[0], c: p[1], n: p[2], g: p[3] }; }
  if (t[0] === 'verb') {
    const middle = t.includes('middle');
    const u = t.filter((x) => x !== 'middle');
    if (u[1] === 'pp') return { pos: 'adj', pp: true, c: u[2], n: u[3], g: u[4], weak: u[5] === 'weak' };
    if (u[1] === 'imp') return { pos: 'verb', finite: true, mood: 'imp', person: u[2], n: u[3], middle };
    if (u[1] === 'pres' || u[1] === 'past') return { pos: 'verb', finite: true, mood: u[2], person: u[3], n: u[4], middle };
    return { pos: 'verb', form: u[1], middle };
  }
  return { pos: t[0] };
}

// words: [[reading]] for every word of the stanza in order.
// ctx: { lineOf: [line index per word],
//        cvQuoted(lemma) -> Set of the parts of speech ('adv', 'noun', ..., or null when
//          not known) Cleasby-Vigfusson quotes this stanza under, or undefined,
//        framesOf(reading) -> [{ on, args: [{ case }] }], governsOf(reading) -> ['dat', 'acc'] | null }
export function orderLine(words, ctx = {}) {
  const lineOf = ctx.lineOf ?? words.map(() => 0);
  const halfOf = lineOf.map((l) => Math.floor(l / 4));
  const P = words.map((rs) => rs.map((r, k) => ({ r, k, p: parts(r), score: base(r), why: [] })));
  const boost = (x, n, why) => { x.score += n; if (!x.why.includes(why)) x.why.push(why); };
  const sameLine = (i, j) => lineOf[i] === lineOf[j];
  const sameHalf = (i, j) => halfOf[i] === halfOf[j];
  const near = (i, d, same = sameLine) => {
    const out = [];
    for (let k = 1; k <= d; k++) for (const j of [i - k, i + k]) if (P[j] && same(i, j)) out.push(j);
    return out;
  };
  const between = (i, j) => { const out = []; for (let k = Math.min(i, j) + 1; k < Math.max(i, j); k++) out.push(k); return out; };
  // Best first: score, then the firmer basis, then the order the analyzer gave.
  const cmp = (extra) => (a, b) => (b.score + (extra.get(b) ?? 0)) - (a.score + (extra.get(a) ?? 0)) || firm(b.r) - firm(a.r) || a.k - b.k;
  const tops = (extra = new Map()) => P.map((rs) => [...rs].sort(cmp(extra))[0]);

  const nomNoun = (j, n) => P[j].some((y) => y.p.pos === 'noun' && y.p.c === 'nom' && y.p.n === n && solid(y.r));
  const finite3 = (j, n) => P[j].some((y) => y.p.finite && y.p.mood !== 'imp' && y.p.person === '3' && y.p.n === n && solid(y.r));
  const nomPron = (j, person, n) => P[j].find((y) => y.p.pos === 'pron' && y.p.person === person && y.p.c === 'nom' && (!n || y.p.n === n) && !y.r.via?.length);
  const suffixed = (j, person) => (person === '1' || person === '2')
    && P[j].some((y) => y.r.via?.some((v) => v.rule === (person === '1' ? 'enclitic.ek' : 'enclitic.thu')));
  const isBoundary = (j) => P[j].some((y) => y.r.tags === 'conj' || SUBORDINATORS.has(y.r.lemma) || y.r.via?.some((v) => v.rule === 'enclitic.es'));
  const isCoordinator = (j) => !!P[j]?.some((y) => COORDINATORS.has(y.r.lemma) && (y.r.tags === 'conj' || y.r.tags === 'adv'));

  // ---- step 1
  P.forEach((rs, i) => {
    for (const x of rs) {
      const { r, p } = x;
      if (/^(form-of|old-form-of|same-as)$/.test(r.tags) && rs.some((y) => y !== x && y.r.lemma === r.lemma && y.r.tags !== r.tags))
        boost(x, -2, 'the same word has a full grammatical reading');
      if (r.tags === 'word') boost(x, -1, 'the dictionary prints no part of speech for it');
      if (r.lemma === 'of' && r.tags === 'word' && [i + 1, i + 2].some((j) => P[j] && sameLine(i, j) && P[j].some((y) => y.r.tags.startsWith('verb.') && solid(y.r))))
        boost(x, 2.5, 'a verb follows: Zoëga s.v. of, "an enclitic particle, chiefly placed before verbs"');
      if (r.tags === 'prep') {
        const gov = ctx.governsOf?.(r);
        const cases = gov?.length ? gov : ['acc', 'dat', 'gen'];
        const obj = [i + 1, i + 2, i + 3].some((j) => P[j] && sameLine(i, j) && P[j].some((y) => ['noun', 'pron', 'adj'].includes(y.p.pos) && cases.includes(y.p.c)));
        if (!obj) boost(x, -1.5, gov?.length
          ? `no word in the ${list(cases, 'or')} follows for it to govern (Zoëga s.v. ${r.lemma} gives it the ${list(cases, 'and')})`
          : 'no noun or pronoun in the accusative, dative or genitive follows for it to govern');
      }
      if (r.via?.some((v) => v.rule === 'enclitic.es') && r.lemma === 'sá')
        boost(x, 0.5, 'Zoëga s.v. er I: es is suffixed to the demonstrative (sás, þats, þeims)');
      if (r.tags === 'compound-split') boost(x, 1.5, `${r.via?.[0]?.note ?? r.lemma}: the two words together are one headword`);
      if (r.lemma === 'hinn' && p.pos === 'pron' && !(P[i + 1] && sameLine(i, i + 1) && P[i + 1].some((y) => y.p.pos === 'adj')))
        boost(x, -1, 'the article stands before an adjective (Noreen §462: "vor einem adjektiv"), and no adjective follows');
      if (r.lemma === 'er' && P[i - 1] && sameLine(i, i - 1)
        && P[i - 1].some((y) => (y.p.pos === 'pron' && RELATIVE_HEADS.has(y.r.lemma)) || (y.p.pos === 'adv' && ['þar', 'þá'].includes(y.r.lemma))))
        boost(x, 1, 'after a pronoun or þar, þá it is the relative particle (Zoëga s.v. er I: "sá es, sú es, þar es, þá es")');

      if (p.mood === 'imp' && P[i - 1] && sameLine(i, i - 1) && !isBoundary(i - 1) && !isCoordinator(i - 1))
        boost(x, -0.5, `an imperative stands first in its clause, and this word does not ${CONVENTION}`);
      // a numeral from two up counts a plural noun
      if (p.pos === 'noun' && p.n === 'pl' && P[i - 1] && sameLine(i, i - 1) && P[i - 1].some((y) => y.r.tags.split('.')[0] === 'num' && y.r.lemma !== 'einn'))
        boost(x, 0.5, `a numeral stands before it, so plural ${CONVENTION}`);
      // a finite verb and its subject
      if (p.finite && p.mood !== 'imp') {
        if (suffixed(i, p.person)) boost(x, 0.5, 'the suffixed pronoun fixes the person');
        const pron = near(i, 3).map((j) => nomPron(j, p.person, p.n)).find(Boolean);
        if (pron) boost(x, 1.5, `agrees in person and number with the pronoun ${pron.r.lemma} beside it (${SWEET_178})`);
        if (p.person === '3') {
          // a noun is the subject of the 3rd-person verb nearest to it
          const subj = near(i, 3).find((j) => nomNoun(j, p.n) && near(j, 3).find((k) => finite3(k, p.n)) === i);
          if (subj !== undefined) boost(x, 1, `agrees in number with its subject, ${P[subj].find((y) => y.p.pos === 'noun' && y.p.c === 'nom').r.lemma} (${SWEET_178})`);
        } else if (p.person === '1' || p.person === '2') {
          const inHalf = P.some((_, j) => sameHalf(i, j) && (nomPron(j, p.person) || suffixed(j, p.person)));
          if (!inHalf) boost(x, -0.25, `no ${p.person === '1' ? 'ek' : 'þú'} in the half-stanza to be its subject ${CONVENTION}`);
        }
      }
      if (p.pos === 'pron' && p.person && p.c === 'nom' && !r.via?.length
        && near(i, 3).some((j) => P[j].some((y) => y.p.finite && y.p.person === p.person && y.p.n === p.n && solid(y.r))))
        boost(x, 1, `subject of the verb beside it, agreeing in person and number (${SWEET_178})`);
      const cv = ctx.cvQuoted?.(r.lemma);
      if (cv) {
        const pos = r.tags.startsWith('verb') ? 'verb' : p.pos === 'noun' ? 'noun' : p.pos;
        if (cv.has(pos)) boost(x, 2, `Cleasby-Vigfusson quotes this stanza under ${r.lemma} as ${{ noun: 'a noun', adv: 'an adverb', adj: 'an adjective', verb: 'a verb', prep: 'a preposition', conj: 'a conjunction', pron: 'a pronoun' }[pos] ?? pos}`);
        else if (cv.has(null)) boost(x, 1, 'Cleasby-Vigfusson quotes this stanza under this headword');
      }
    }
  });

  // ---- step 3, as used inside step 2 (trial) and at the end (for real)
  function agreement(T) {
    const out = [];
    const agreeing = new Map();   // word -> the readings that found a noun
    const canAgree = (x) => ['adj', 'pron'].includes(x.p.pos) && x.p.c && !x.p.person;   // personal pronouns stand for a noun
    const matches = (x, m) => m.p.c === x.p.c && m.p.n === x.p.n && (!m.p.g || !x.p.g || m.p.g === x.p.g);
    P.forEach((rs, i) => {
      for (const x of rs) {
        if (!canAgree(x)) continue;
        // the nearest noun on each side, never one past it ("sinni mána / hendi")
        const side = (d) => {
          for (let j = i + d; Math.abs(j - i) <= 2 && P[j] && sameHalf(i, j); j += d) {
            if (isCoordinator(j)) return undefined;              // "sandr né sær": two nouns, not a noun and its adjective
            if (T[j]?.p.pos !== 'noun') continue;
            if (!sameLine(i, j) && d < 0) return undefined;      // across a line break only before its noun
            return matches(x, T[j]) ? j : undefined;
          }
          return undefined;
        };
        const mate = side(-1) ?? side(1);
        if (mate !== undefined) {
          out.push([x, 1.5, `agrees with ${T[mate].r.lemma} in case, number and gender (${SWEET_178})`]);
          if (!agreeing.has(i)) agreeing.set(i, []);
          agreeing.get(i).push(x);
        }
      }
    });
    // "meiri ok minni mögu": an adjective joined by ok to one that agrees with a noun agrees with it too
    P.forEach((rs, i) => {
      if (agreeing.has(i) || !isCoordinator(i + 1) || !agreeing.has(i + 2)) return;
      const other = agreeing.get(i + 2)[0].r.lemma;
      for (const x of rs) if (canAgree(x) && agreeing.get(i + 2).some((y) => matches(x, y)))
        out.push([x, 1.5, `joined by a conjunction to ${other}, which agrees with the noun after it, and agrees the same way (${SWEET_178})`]);
    });
    P.forEach((rs, i) => {
      for (const x of rs) {
        if (!canAgree(x)) continue;
        if (x.p.pos === 'pron' && POSSESSIVES.has(x.r.lemma) && !agreeing.get(i)?.includes(x))
          out.push([x, -1, `a possessive agrees with its noun (${SWEET_178}), and no noun beside it agrees`]);
        if (x.p.weak && !near(i, 2).some((j) => j < i && T[j]?.p.pos === 'pron' && ARTICLES.has(T[j].r.lemma)))
          out.push([x, -0.75, `weak form with no article or demonstrative before it (${SWEET_181})`]);
      }
    });
    return out;
  }

  // ---- step 2
  // nouns as subjects. Each 3rd-person verb that came out first takes one subject: the
  // nearest word in its line with a nominative of its number, a printed or listed one
  // before a default one, the word before it before the word after it.
  const T1 = tops();
  const verb3 = (t) => t?.p.finite && t.p.mood !== 'imp' && t.p.person === '3';
  const lineHasVerb1 = (l) => T1.some((t, j) => lineOf[j] === l && t?.p.finite);
  const subjectOf = new Map();
  const byStrength = T1.map((t, v) => [t, v]).filter(([t]) => verb3(t)).sort(([a], [b]) => cmp(new Map())(a, b));
  byStrength.forEach(([t, v]) => {
    const nom = (j, firmOnly) => !subjectOf.has(j) && T1[j]?.p.pos === 'noun' && (sameLine(v, j) || !lineHasVerb1(lineOf[j]))
      && P[j].some((y) => y.p.pos === 'noun' && y.p.c === 'nom' && y.p.n === t.p.n && (!firmOnly || solid(y.r)));
    const s = near(v, 3, sameHalf).find((j) => nom(j, true)) ?? near(v, 3, sameHalf).find((j) => nom(j, false));
    if (s !== undefined) subjectOf.set(s, v);
  });
  P.forEach((rs, i) => {
    for (const x of rs) {
      if (x.p.pos !== 'noun' || x.p.c !== 'nom' || !x.p.n) continue;
      const v = subjectOf.get(i);
      if (v !== undefined && T1[v].p.n === x.p.n) {
        boost(x, 1, `subject of ${T1[v].r.lemma} beside it, agreeing in number (${SWEET_178})`);
        if (v === i + 1) boost(x, 0.5, `stands right before its verb, where a subject usually stands ${CONVENTION}`);
      } else if (!P.some((_, j) => j !== i && sameHalf(i, j) && verb3(T1[j]) && T1[j].p.n === x.p.n))
        boost(x, -0.25, `no verb in the half-stanza agrees with it as subject ${CONVENTION}`);
    }
  });

  const trial = new Map();
  const adjOfPhrase = new Set();   // words read (on trial) as an adjective agreeing with a noun
  const T1b = tops();
  for (const [x, n] of agreement(T1b)) trial.set(x, (trial.get(x) ?? 0) + n);
  const T2 = tops(trial);
  T2.forEach((t, i) => { if (t && ['adj', 'pron'].includes(t.p.pos) && (trial.get(t) ?? 0) > 0) adjOfPhrase.add(i); });

  // verbs claim their objects by the dictionary's case frames: every slot of a frame
  // must find its own noun, or the frame does not apply
  const claimed = new Set(subjectOf.keys());
  const lineHasVerb = (l) => T2.some((t, j) => lineOf[j] === l && t?.p.finite);
  const nounIn = (j, c) => !claimed.has(j) && !adjOfPhrase.has(j) && P[j].some((z) => z.p.pos === 'noun' && z.p.c === c);
  T2.forEach((v, i) => {
    if (!v || !(v.p.finite || v.p.form === 'inf') || v.p.middle || !solid(v.r) || !ctx.framesOf) return;
    for (const fr of ctx.framesOf(v.r)) {
      const got = [];
      for (const a of fr.args) {
        const j = near(i, 3, sameHalf).find((j) => !got.some((g) => g.j === j) && nounIn(j, a.case) && (sameLine(i, j) || !lineHasVerb(lineOf[j])));
        if (j === undefined) break;
        got.push({ j, a });
      }
      if (got.length !== fr.args.length) continue;
      for (const { j, a } of got) {
        claimed.add(j);
        const y = P[j].filter((z) => z.p.pos === 'noun' && z.p.c === a.case).sort(cmp(trial))[0];
        boost(y, 1, `${CASE[a.case]} object of ${v.r.lemma} (Zoëga s.v. ${v.r.lemma}: "${fr.on}")`);
        if (a.case !== 'acc') y.role = { verb: v.r.lemma, case: a.case, frame: fr.on, source: 'Zoëga 1910' };
      }
      break;   // one frame per verb: the first that fits
    }
  });

  // prepositions claim their object: the first noun after them in a case they take
  T2.forEach((t, i) => {
    if (!t || t.r.tags !== 'prep') return;
    const gov = ctx.governsOf?.(t.r);
    if (!gov?.length) return;
    const j = [i + 1, i + 2, i + 3].find((j) => P[j] && sameLine(i, j) && !adjOfPhrase.has(j) && P[j].some((z) => z.p.pos === 'noun' && gov.includes(z.p.c)));
    if (j === undefined) return;
    const y = P[j].filter((z) => z.p.pos === 'noun' && gov.includes(z.p.c)).sort(cmp(trial))[0];
    boost(y, 1, `object of the preposition ${t.r.lemma} (Zoëga s.v. ${t.r.lemma} gives it the ${list(gov, 'and')})`);
  });

  // one finite verb to a line, unless a conjunction or relative word starts a second clause
  for (const l of new Set(lineOf)) {
    const T3 = tops(trial);
    const fin = T3.map((t, j) => (lineOf[j] === l && t?.p.finite ? j : -1)).filter((j) => j >= 0);
    for (let a = 0; a < fin.length; a++) for (let b = a + 1; b < fin.length; b++) {
      const [i, j] = [fin[a], fin[b]];
      if (between(i, j).some(isBoundary)) continue;
      // the verb with a subject agreeing with it is the clause's verb; otherwise the stronger one
      const hasSubj = (k) => [...subjectOf.values()].includes(k) || T3[k].why.some((w) => w.startsWith('agrees in person and number') || w.startsWith('the suffixed pronoun'));
      const [keep, drop] = hasSubj(i) !== hasSubj(j) ? (hasSubj(i) ? [i, j] : [j, i]) : cmp(trial)(T3[i], T3[j]) <= 0 ? [i, j] : [j, i];
      for (const y of P[drop]) if (y.p.finite) boost(y, -1, `${T3[keep].r.lemma} is already the line's finite verb${hasSubj(keep) ? ', with its subject' : ''}, and no conjunction stands between ${CONVENTION}`);
    }
    // vera takes no accusative object
    const T4 = tops(trial);
    const verbs = T4.filter((t, j) => lineOf[j] === l && t?.p.finite);
    if (verbs.length === 1 && verbs[0].r.lemma === 'vera')
      P.forEach((rs, j) => {
        if (lineOf[j] === l) for (const y of rs) if (['noun', 'pron', 'adj'].includes(y.p.pos) && y.p.c === 'acc')
          boost(y, -1, 'the line\'s verb is vera "to be", and Zoëga s.v. vera prints no accusative object for it');
      });
  }

  // hafa with a past participle makes the perfect (Sweet §188): "nú hefk dverga ... rétt of talða"
  P.forEach((rs, i) => {
    if (!rs.some((y) => y.r.lemma === 'hafa') || !rs.some((y) => y.r.lemma !== 'hafa' && y.p.finite)) return;
    const pp = P.some((zs, j) => j !== i && sameHalf(i, j) && Math.abs(j - i) <= 6 && zs.some((z) => z.p.pp && solid(z.r))
      && !between(i, j).some((k) => T2[k]?.p.finite && T2[k].r.lemma !== 'hafa'));
    if (pp) for (const y of rs) if (y.r.lemma === 'hafa' && y.p.finite)
      boost(y, 1, 'a past participle follows: hafa with it makes the perfect (Sweet §188: tenses "formed by the auxiliaries skal, hafa, vera with the infin. and ptc. pret.")');
  });

  // words joined by ok, né, eða are alike: "undorn ok aptan", "hörg ok hof"
  {
    const T = tops(trial);
    P.forEach((rs, i) => {
      for (const [a, b] of [[i, i + 2], [i + 2, i]]) {
        if (!P[b] || !isCoordinator(i + 1) || !sameLine(a, b)) continue;
        const m = T[a];
        if (!m || !['noun', 'adj'].includes(m.p.pos) || !m.p.c) continue;
        if (!P[b].some((y) => y.p.pos === m.p.pos && y.p.c === m.p.c)) continue;
        for (const y of P[b]) {
          if (y.p.pos === m.p.pos && y.p.c === m.p.c) boost(y, 1, `joined by a conjunction to ${m.r.lemma}, so read in the same case ${CONVENTION}`);
          else if (y.p.pos !== m.p.pos) boost(y, -0.5, `joined by a conjunction to ${m.r.lemma}, a ${m.p.pos === 'noun' ? 'noun' : 'adjective'} ${CONVENTION}`);
        }
      }
    });
  }

  // a genitive beside a noun depends on it
  const T5 = tops(trial);
  P.forEach((rs, i) => {
    if (adjOfPhrase.has(i) || T5[i]?.p.pos !== 'noun') return;   // it chooses among a noun's cases, not between parts of speech
    for (const x of rs) if (x.p.pos === 'noun' && x.p.c === 'gen' && !x.role && near(i, 2).some((j) => T5[j]?.p.pos === 'noun' && T5[j].p.c !== 'gen'))
      boost(x, 0.5, `a genitive beside a noun, read as depending on it ${CONVENTION}`);
  });

  // ---- step 3, for real: a trial run first, so that each adjective looks past the
  // others to the noun ("allar helgar kindir")
  const pre = new Map();
  for (const [x, n] of agreement(tops())) pre.set(x, (pre.get(x) ?? 0) + n);
  for (const [x, n, why] of agreement(tops(pre))) boost(x, n, why);

  return P.map((rs) => [...rs].sort(cmp(new Map()))
    .map((x) => ({ ...x.r, score: +x.score.toFixed(2), why: x.why.length ? x.why : undefined, role: x.role })));
}
