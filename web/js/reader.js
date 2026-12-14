// The words, readings and senses of an analyzed passage, as the page draws them. Both
// pages use it: the prepared texts (text.js) and typed text (translate.js). It analyses
// nothing: the readings come from the engine, in the build or in this browser.

import { render, literalLine, literalParts, alternatives } from '../lib/en/english.js';

export const $ = (id) => document.getElementById(id);
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// ---- tags in words ---------------------------------------------------------
const CASE = { nom: 'nominative', acc: 'accusative', dat: 'dative', gen: 'genitive' };
const NUM = { sg: 'singular', pl: 'plural', du: 'dual' };
const GEN = { m: 'masculine', f: 'feminine', n: 'neuter' };
const ORD = { 1: '1st', 2: '2nd', 3: '3rd' };
export function tagWords(tags) {
  const t = tags.split('.');
  const k = t[0];
  if (k === 'noun' && t[1] === 'headword') return 'noun, dictionary form';
  if (k === 'noun') return `noun, ${CASE[t[1]] ?? t[1]} ${NUM[t[2]] ?? ''}`;
  if (k === 'name') return `name, ${CASE[t[1]]} ${NUM[t[2]]}`;
  if (k === 'adj') return `adjective, ${CASE[t[1]]} ${NUM[t[2]]} ${GEN[t[3]] ?? ''}${t[4] ? `, ${t[4]}` : ''}${t[5] ? `, ${t[5]}` : ''}`;
  if (k === 'pron') {
    const p = /^\d$/.test(t[1]) ? t.slice(1) : [null, ...t.slice(1)];
    return `pronoun, ${p[0] ? ORD[p[0]] + ' person, ' : ''}${CASE[p[1]] ?? ''} ${NUM[p[2]] ?? ''} ${GEN[p[3]] ?? ''}`.trim();
  }
  if (k === 'verb') {
    if (t[1] === 'inf') return 'verb, infinitive' + (t.includes('middle') ? ', middle voice' : '');
    if (t[1] === 'pp') return `verb, past participle, ${CASE[t[2]] ?? ''} ${NUM[t[3]] ?? ''} ${GEN[t[4]] ?? ''}`.trim();
    if (t[1] === 'prp') return 'verb, present participle';
    const mood = { ind: 'indicative', subj: 'subjunctive', imp: 'imperative' }[t[2]] ?? t[2];
    return `verb, ${t[1] === 'past' ? 'past' : 'present'} ${mood}, ${ORD[t[3]] ?? ''} ${NUM[t[4]] ?? ''}${t.includes('middle') ? ', middle voice' : ''}`;
  }
  return { conj: 'conjunction', adv: 'adverb', prep: 'preposition', num: 'numeral', word: 'particle or word (no part of speech printed)',
    'form-of': 'a form the dictionary lists under another word', 'old-form-of': 'an older spelling the dictionary lists',
    'same-as': 'listed as the same as another word', 'compound-split': 'one word printed as two in this edition' }[tags] ?? tags;
}
export const BASIS = {
  note: 'printed in the dictionary', table: 'listed in the grammar', name: 'attested form of a name',
  class: 'made by the rule for its class; the class is set by forms the dictionary prints',
  shape: 'made by the default rule for its gender and ending; the dictionary prints no forms for this word',
  compound: 'declined like the last part of the compound', 'cv-note': 'made from a form Cleasby-Vigfusson prints',
  headword: 'spelled as the headword the dictionary prints; its class says which cases that spelling fills',
};

// D: { stanzas: [{ n, lines: [{ text, tokens }] }], entries, rules }
// choices: { "n.li.ti": { r, s } } (kept by the page); save(): called after a change;
// changed(): redraw after a choice.
export function createReader({ D, choices, save = () => {}, changed = () => {}, noReading }) {
  let sel = null;  // { si, li, ti }
  const keyOf = (si, li, ti) => `${D.stanzas[si].n}.${li}.${ti}`;

  // Every gloss a reading can take: [{ key, source, entry, label, gloss }]
  function sensesOf(reading) {
    const out = [];
    // A middle-voice form ("hittusk") takes the sense Zoëga prints for the middle
    // ("refl., hittast, to meet one another") first, when there is one.
    if (reading.tags.includes('middle')) for (const id of reading.senses ?? []) {
      const e = D.entries[id];
      (e?.senses ?? []).forEach((s, si) => (s.phrases ?? []).forEach((ph, pi) => {
        if (/^(refl|recipr)\./.test(ph.on) && ph.en) out.push({ key: `${id}#${si}#p${pi}`, source: e.source, entry: id,
          label: `${e.hw}${e.hom ? ' ' + e.hom : ''}, ${ph.on}`, gloss: ph.en, middle: true, phrase: ph.on.replace(/^(refl|recipr)\.,?\s*/, '') });
      }));
    }
    for (const id of reading.senses ?? []) {
      const e = D.entries[id];
      if (!e) continue;
      if (e.senses) e.senses.forEach((s, si) => (s.glosses ?? []).forEach((g, gi) =>
        alternatives(g.en).forEach((alt, ai) => out.push({ key: `${id}#${si}#${gi}#${ai}`, source: e.source, entry: id,
          label: `${e.hw}${e.hom ? ' ' + e.hom : ''}${s.n ? ', sense ' + s.n : ''}`, gloss: alt, usage: g.label }))));
      else if (e.glosses) e.glosses.forEach((g, gi) => out.push({ key: `${id}#g#${gi}`, source: e.source, entry: id, label: e.hw, gloss: g }));
      else if (e.gloss) e.gloss.forEach((g, gi) => out.push({ key: `${id}#n#${gi}`, source: g.source, entry: id, label: e.hw, gloss: g.en }));
    }
    return out;
  }

  function chosen(si, li, ti) {
    const tok = D.stanzas[si].lines[li].tokens[ti];
    const c = choices[keyOf(si, li, ti)] ?? {};
    const r = tok.readings[c.r ?? 0];
    if (!r) return { tok, r: null, sense: null };
    const ss = sensesOf(r);
    const sense = ss.find((s) => s.key === c.s) ?? ss[0] ?? null;
    return { tok, r, sense };
  }

  function itemsFor(si, li) {
    const line = D.stanzas[si].lines[li];
    const items = line.tokens.map((_, ti) => {
      const { tok, r, sense } = chosen(si, li, ti);
      if (!r) return { text: `[${tok.text}]`, tags: '' };
      return { ...render(r, sense?.gloss ?? '', { middleSense: sense?.middle, phrase: sense?.phrase }), tags: r.tags, lemma: r.lemma };
    });
    // keep the line's own punctuation after each word
    items.forEach((it, ti) => { const t = line.tokens[ti]; const next = line.tokens[ti + 1]; const gap = line.text.slice(t.end, next ? next.start : undefined); const p = gap.replace(/\s/g, ''); if (p && it.text) it.text += p; });
    return items;
  }
  const literalFor = (si, li) => literalLine(itemsFor(si, li));
  // The literal line as parts, each with i, the word of the line it renders.
  const partsFor = (si, li) => literalParts(itemsFor(si, li));

  // What a word can be rendered as: each reading with each of its senses, as the
  // literal line would put it, the same rendering given once. [{ r, s, text, label, on }]
  function alternativesFor(si, li, ti, max = 8) {
    const tok = D.stanzas[si].lines[li].tokens[ti];
    const { r: cur, sense: curSense } = chosen(si, li, ti);
    const out = []; const seen = new Set();
    // Taken in turn from each reading, so a word's other readings are not crowded out
    // by the many senses of its first.
    const per = tok.readings.map((r, ri) => { const ss = sensesOf(r); return (ss.length ? ss : [null]).map((s) => ({ r, ri, s })); });
    const turns = [];
    for (let k = 0; per.some((l) => l[k]); k++) per.forEach((l) => { if (l[k]) turns.push(l[k]); });
    for (const { r, ri, s } of turns) {
      const text = render(r, s?.gloss ?? '', { middleSense: s?.middle, phrase: s?.phrase }).text || '(not translated)';
      const on = r === cur && (s?.key ?? null) === (curSense?.key ?? null);
      if (seen.has(text) && !on) continue;
      seen.add(text);
      out.push({ r: ri, s: s?.key ?? null, text, label: `${r.lemma}, ${tagWords(r.tags)}${s ? ` · ${s.source}` : ''}`, on });
    }
    // The chosen rendering first, then the others; one entry per rendering.
    const chosenText = out.find((a) => a.on)?.text;
    const rest = out.filter((a) => !a.on && a.text !== chosenText);
    return [...out.filter((a) => a.on).slice(0, 1), ...rest].slice(0, max);
  }
  function choose(si, li, ti, { r, s }) {
    choices[keyOf(si, li, ti)] = s ? { r, s } : { r };
    save();
  }

  function recordFor(si, li) {
    const st = D.stanzas[si]; const line = st.lines[li];
    return {
      stanza: st.n, line: li + 1, norse: line.text, literal: literalFor(si, li), engine: D.meta?.engine,
      words: line.tokens.map((tok, ti) => {
        const { r, sense } = chosen(si, li, ti);
        return r ? { word: tok.text, lemma: r.lemma, form: tagWords(r.tags), basis: r.basis, rules: [r.rule, ...(r.via ?? []).map((v) => v.rule)].filter(Boolean),
          sense: sense ? { source: sense.source, entry: sense.label, gloss: sense.gloss } : null } : { word: tok.text, lemma: null };
      }),
    };
  }

  // One stanza (or paragraph) into box. lineExtra(si, li, row): what the page adds under a line.
  function drawStanza(box, si, { lineExtra, lang = 'non' } = {}) {
    const st = D.stanzas[si];
    box.replaceChildren();
    let anySmall = false;
    st.lines.forEach((line, li) => {
      const row = el('div', 'line' + (line.small ? ' small' : '') + (line.refrain ? ' refrain' : ''));
      if (line.small) anySmall = true;
      const norse = el('p', 'norse'); norse.lang = lang;
      let pos = 0;
      line.tokens.forEach((tok, ti) => {
        if (tok.start > pos) norse.append(line.text.slice(pos, tok.start));
        const b = el('button', 'w', tok.text); b.type = 'button';
        if (!tok.readings.length) b.classList.add('none');
        const on = sel && sel.si === si && sel.li === li && sel.ti === ti;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) b.classList.add('on');
        b.addEventListener('click', () => { sel = { si, li, ti }; changed({ focus: `w-${si}-${li}-${ti}` }); });
        b.id = `w-${si}-${li}-${ti}`;
        norse.append(b); pos = tok.end;
      });
      norse.append(line.text.slice(pos));
      row.append(norse);
      const lit = el('p', 'literal'); lit.append(el('span', 'tag', 'Literal (rules)'), ' ', literalFor(si, li));
      row.append(lit);
      lineExtra?.(si, li, row);
      box.append(row);
    });
    return { anySmall };
  }

  function cite(rule) {
    const r = D.rules[rule];
    if (!r) return null;
    const p = el('p', 'rule');
    p.append(el('span', 'says', r.says));
    if (r.cite?.length) p.append(' ', el('span', 'cite', r.cite.map((c) => c.sv ? `${c.book} s.v. ${c.sv}` : `${c.book} ${c.sec}, p. ${c.page}`).join('; ')));
    return p;
  }

  function drawDetail(box, title) {
    box.replaceChildren();
    if (!sel) { title.textContent = 'Word'; box.append(el('p', 'muted', 'No word chosen yet.')); return; }
    const tok = D.stanzas[sel.si].lines[sel.li].tokens[sel.ti];
    title.textContent = tok.text;
    if (!tok.readings.length) { box.append(el('p', null, noReading ?? 'No rule or dictionary entry gives a reading for this word yet.')); return; }
    const k = keyOf(sel.si, sel.li, sel.ti);
    const c = choices[k] ?? {};
    box.append(el('p', 'count', `${tok.readings.length} reading${tok.readings.length > 1 ? 's' : ''}. Choose one, then a sense.`));
    const list = el('ol', 'readings');
    tok.readings.forEach((r, ri) => {
      const li = el('li', 'reading' + ((c.r ?? 0) === ri ? ' on' : ''));
      const head = el('div', 'r-head');
      const rb = el('input'); rb.type = 'radio'; rb.name = 'reading'; rb.id = `r-${ri}`; rb.checked = (c.r ?? 0) === ri;
      rb.addEventListener('change', () => { choices[k] = { r: ri }; save(); changed({ focus: `r-${ri}` }); });
      const lab = el('label'); lab.htmlFor = `r-${ri}`;
      lab.append(el('strong', 'lemma', r.lemma), ' ', el('span', 'form', tagWords(r.tags)));
      head.append(rb, lab);
      li.append(head);
      li.append(el('p', 'basis', BASIS[r.basis] ?? r.basis));
      if (r.why) li.append(el('p', 'basis why', `Listed ${ri === 0 ? 'first' : 'here'} because: ${r.why.join('; ')}.`));
      if (r.attested) li.append(el('p', 'basis', `Attested: ${r.attested}`));
      if (r.note) li.append(el('p', 'basis', r.note));
      for (const v of r.via ?? []) { const x = cite(v.rule); if (x) { x.prepend(el('span', 'step', v.note ? `${v.note}. ` : '')); li.append(x); } if (v.source) li.append(el('p', 'cite', v.source)); }
      const rr = cite(r.rule); if (rr) li.append(rr);
      if ((c.r ?? 0) === ri) li.append(drawSenses(r, c, k));
      list.append(li);
    });
    box.append(list);
  }

  // The chosen word's readings, each with its basis and rules; choosing one redraws.
  function drawReadings(box) {
    box.replaceChildren();
    if (!sel) return;
    const tok = D.stanzas[sel.si].lines[sel.li].tokens[sel.ti];
    if (!tok.readings.length) { box.append(el('p', null, noReading ?? 'No rule or dictionary entry gives a reading for this word yet.')); return; }
    const k = keyOf(sel.si, sel.li, sel.ti);
    const c = choices[k] ?? {};
    box.append(el('p', 'count', `${tok.readings.length} reading${tok.readings.length > 1 ? 's' : ''} that the rules allow.`));
    const list = el('ol', 'readings');
    tok.readings.forEach((r, ri) => {
      const li = el('li', 'reading' + ((c.r ?? 0) === ri ? ' on' : ''));
      const head = el('div', 'r-head');
      const rb = el('input'); rb.type = 'radio'; rb.name = 'reading'; rb.id = `r-${ri}`; rb.checked = (c.r ?? 0) === ri;
      rb.addEventListener('change', () => { choices[k] = { r: ri }; save(); changed({ focus: `r-${ri}` }); });
      const lab = el('label'); lab.htmlFor = `r-${ri}`;
      lab.append(el('strong', 'lemma', r.lemma), ' ', el('span', 'form', tagWords(r.tags)));
      head.append(rb, lab);
      li.append(head, el('p', 'basis', BASIS[r.basis] ?? r.basis));
      if (r.why) li.append(el('p', 'basis why', `Listed ${ri === 0 ? 'first' : 'here'} because: ${r.why.join('; ')}.`));
      if (r.attested) li.append(el('p', 'basis', `Attested: ${r.attested}`));
      if (r.note) li.append(el('p', 'basis', r.note));
      for (const v of r.via ?? []) { const x = cite(v.rule); if (x) { x.prepend(el('span', 'step', v.note ? `${v.note}. ` : '')); li.append(x); } if (v.source) li.append(el('p', 'cite', v.source)); }
      const rr = cite(r.rule); if (rr) li.append(rr);
      list.append(li);
    });
    box.append(list);
  }
  // The senses the dictionaries print for the chosen reading.
  function drawSensesCard(box) {
    box.replaceChildren();
    if (!sel) return;
    const { r } = chosen(sel.si, sel.li, sel.ti);
    if (!r) { box.append(el('p', 'muted', 'No sense recorded for this word.')); return; }
    const k = keyOf(sel.si, sel.li, sel.ti);
    box.append(drawSenses(r, choices[k] ?? {}, k));
  }

  function drawSenses(r, c, k) {
    const wrap = el('div', 'senses');
    const ss = sensesOf(r);
    if (!ss.length) { wrap.append(el('p', 'muted', 'No sense recorded for this word.')); return wrap; }
    const cur0 = ss.find((s) => s.key === c.s) ?? ss[0];
    const bySource = new Map();
    for (const s of ss) { if (!bySource.has(s.entry)) bySource.set(s.entry, []); bySource.get(s.entry).push(s); }
    let n = 0;
    for (const [id, list] of bySource) {
      const e = D.entries[id];
      const fs = el('fieldset', 'sense-group');
      fs.append(el('legend', null, `${e.source}: ${e.hw}${e.hom ? ' ' + e.hom : ''}${e.pos ? ` (${e.pos})` : ''}`));
      for (const s of list) {
        const row = el('div', 'sense');
        const rb = el('input'); rb.type = 'radio'; rb.name = 'sense'; rb.id = `s-${n++}`; rb.checked = s.key === cur0.key;
        rb.addEventListener('change', () => { choices[k] = { r: c.r ?? 0, s: s.key }; save(); changed({ focus: rb.id }); });
        const lab = el('label', null, s.gloss); lab.htmlFor = rb.id;
        if (s.usage) lab.append(el('span', 'sn', ` (${s.usage})`));
        if (s.label !== e.hw) lab.prepend(el('span', 'sn', s.label.replace(e.hw, '').replace(/^,\s*/, '') + ': '));
        row.append(rb, lab); fs.append(row);
      }
      if (e.senses) for (const s of e.senses) for (const p of s.phrases ?? []) fs.append(el('p', 'phrase', `${p.on}: “${p.en}”`));
      if (e.poems?.length) for (const q of e.poems) fs.append(el('p', 'phrase', `Quotes Vsp. ${q.stanza}${q.ms ? ` (${q.ms})` : ''}: ${q.on}${q.en ? ` “${q.en}”` : ''}`));
      if (e.raw) {
        const d = el('details', 'raw'); d.append(el('summary', null, 'The whole entry as printed'));
        const p = el('p'); for (const [m, t] of e.raw) p.append(m === 'i' ? el('i', null, t) : m === 'b' ? el('strong', null, t) : t);
        d.append(p); fs.append(d);
      }
      wrap.append(fs);
    }
    const rendered = render(r, cur0.gloss, { middleSense: cur0.middle, phrase: cur0.phrase });
    const how = el('p', 'how');
    how.append(el('span', 'tag', 'In the literal line'), ' ', rendered.text || '(not translated)');
    if (rendered.steps.length) how.append(el('span', 'steps', ` (${rendered.steps.join('; ')})`));
    wrap.append(how);
    return wrap;
  }

  return {
    sensesOf, chosen, literalFor, partsFor, alternativesFor, choose, recordFor, drawStanza, drawDetail, drawReadings, drawSensesCard,
    get sel() { return sel; }, select(s) { sel = s; },
  };
}

// The sources list: { 'Base text': '...', ... } -> <li> items.
export function drawSources(list, entries) {
  list.replaceChildren();
  for (const [k, v] of entries) { const li = el('li'); li.append(el('strong', null, k + ': '), v); list.append(li); }
}
