// The analysis of a passage in the form the app draws: lines, words, readings with
// the dictionary entries their senses come from. The build writes it for a prepared
// text (tools/build_web.mjs); the browser makes it for text typed into the page.

// Dictionary markup -> segments the browser builds with text nodes only.
export function segments(html) {
  const out = [];
  let mode = '';
  for (const part of html.split(/(<\/?(?:i|strong)>)/)) {
    if (part === '<i>') mode = 'i'; else if (part === '<strong>') mode = 'b';
    else if (part === '</i>' || part === '</strong>') mode = '';
    else if (part) out.push([mode, part.replace(/<[^>]+>/g, '')]);
  }
  return out;
}

// An entry as the app shows it. poem: the abbreviation whose quotations to keep
// from Cleasby-Vigfusson ('Vsp.'), or null to keep none.
export function entryForApp(src, e, { poem = null } = {}) {
  if (src.startsWith('Zoëga')) {
    return { source: src, hw: e.hw, hom: e.hom, pos: e.posPrinted, forms: e.forms,
      senses: (e.senses ?? []).map((s) => ({ n: s.n, glosses: (s.glosses ?? []).map((g) => (g.label ? { en: g.en, label: g.label } : { en: g.en })),
        phrases: s.phrases, frames: s.frames?.map((f) => f.on) })),
      raw: segments(e.raw) };
  }
  if (src.startsWith('Cleasby')) {
    return { source: src, hw: e.printed, pos: e.grammar, glosses: e.glosses ?? [], poems: poem ? (e.poems ?? []).filter((p) => p.abbr === poem) : [],
      raw: segments(e.raw.length > 6000 ? e.raw.slice(0, 6000) + ' …' : e.raw) };
  }
  return { source: src, hw: e.name, gloss: e.gloss, note: e.note, forms: e.forms };
}

const entryId = (e) => e.id ?? `name:${e.name}`;

// read: the result of a stanza reader's read(n, lines) for these lines.
// entries: the object the entries are collected into (id -> entry for the app).
export function presentStanza(eng, n, read, texts, entries, opts = {}) {
  const lines = texts.map((text, li) => {
    const { toks, readings: all } = read.lines[li];
    return { text, tokens: toks.map((t, ti) => {
      const readings = all[ti].map((r) => {
        const senses = eng.sensesFor(r);
        for (const s of senses) { const id = entryId(s.entry); if (!entries[id]) entries[id] = entryForApp(s.source, s.entry, opts); }
        return { id: r.id, lemma: r.lemma, tags: r.tags, basis: r.basis, rule: r.rule, via: r.via, attested: r.attested, note: r.note,
          head: r.head, why: r.why, role: r.role, score: r.score, senses: senses.map((s) => entryId(s.entry)) };
      });
      return { text: t.text, start: t.start, end: t.end, readings };
    }) };
  });
  return { n, lines };
}
