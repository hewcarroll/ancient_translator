// Rule-built English for one analysed word: the dictionary gloss put into the
// person, number, tense and case the Norse form carries. No model, no guessing:
// every change made to the gloss is listed in `steps` so the app can show it.

export const IRREGULAR = {
  // verb: [past, past participle]
  be: ['was', 'been'], have: ['had', 'had'], do: ['did', 'done'], go: ['went', 'gone'], come: ['came', 'come'],
  see: ['saw', 'seen'], give: ['gave', 'given'], take: ['took', 'taken'], make: ['made', 'made'], know: ['knew', 'known'],
  get: ['got', 'got'], find: ['found', 'found'], think: ['thought', 'thought'], tell: ['told', 'told'], say: ['said', 'said'],
  bear: ['bore', 'borne'], bring: ['brought', 'brought'], buy: ['bought', 'bought'], seek: ['sought', 'sought'],
  stand: ['stood', 'stood'], sit: ['sat', 'sat'], lie: ['lay', 'lain'], lay: ['laid', 'laid'], set: ['set', 'set'],
  fall: ['fell', 'fallen'], hold: ['held', 'held'], run: ['ran', 'run'], ride: ['rode', 'ridden'], rise: ['rose', 'risen'],
  shine: ['shone', 'shone'], grow: ['grew', 'grown'], throw: ['threw', 'thrown'], blow: ['blew', 'blown'], fly: ['flew', 'flown'],
  draw: ['drew', 'drawn'], swear: ['swore', 'sworn'], tear: ['tore', 'torn'], wear: ['wore', 'worn'], break: ['broke', 'broken'],
  speak: ['spoke', 'spoken'], choose: ['chose', 'chosen'], freeze: ['froze', 'frozen'], steal: ['stole', 'stolen'],
  write: ['wrote', 'written'], drive: ['drove', 'driven'], bite: ['bit', 'bitten'], hide: ['hid', 'hidden'], slide: ['slid', 'slid'],
  strike: ['struck', 'struck'], fight: ['fought', 'fought'], bind: ['bound', 'bound'], wind: ['wound', 'wound'], win: ['won', 'won'],
  begin: ['began', 'begun'], drink: ['drank', 'drunk'], sing: ['sang', 'sung'], sink: ['sank', 'sunk'], spring: ['sprang', 'sprung'],
  swim: ['swam', 'swum'], ring: ['rang', 'rung'], shrink: ['shrank', 'shrunk'], stink: ['stank', 'stunk'], burst: ['burst', 'burst'],
  eat: ['ate', 'eaten'], forget: ['forgot', 'forgotten'], shake: ['shook', 'shaken'], slay: ['slew', 'slain'], wake: ['woke', 'woken'],
  feed: ['fed', 'fed'], lead: ['led', 'led'], read: ['read', 'read'], keep: ['kept', 'kept'], sleep: ['slept', 'slept'],
  weep: ['wept', 'wept'], sweep: ['swept', 'swept'], feel: ['felt', 'felt'], deal: ['dealt', 'dealt'], dream: ['dreamt', 'dreamt'],
  leave: ['left', 'left'], lose: ['lost', 'lost'], mean: ['meant', 'meant'], meet: ['met', 'met'], send: ['sent', 'sent'],
  spend: ['spent', 'spent'], build: ['built', 'built'], bend: ['bent', 'bent'], lend: ['lent', 'lent'], rend: ['rent', 'rent'],
  hang: ['hung', 'hung'], dig: ['dug', 'dug'], stick: ['stuck', 'stuck'], strive: ['strove', 'striven'], thrive: ['throve', 'thriven'],
  shoot: ['shot', 'shot'], light: ['lit', 'lit'], hit: ['hit', 'hit'], cut: ['cut', 'cut'], put: ['put', 'put'], shut: ['shut', 'shut'],
  let: ['let', 'let'], cast: ['cast', 'cast'], cost: ['cost', 'cost'], hurt: ['hurt', 'hurt'], quit: ['quit', 'quit'], spread: ['spread', 'spread'],
  teach: ['taught', 'taught'], catch: ['caught', 'caught'], beseech: ['besought', 'besought'], sell: ['sold', 'sold'],
  hear: ['heard', 'heard'], pay: ['paid', 'paid'], flee: ['fled', 'fled'], shed: ['shed', 'shed'], wed: ['wed', 'wed'],
  forbid: ['forbade', 'forbidden'], forsake: ['forsook', 'forsaken'], beget: ['begot', 'begotten'], abide: ['abode', 'abode'],
  awake: ['awoke', 'awoken'], arise: ['arose', 'arisen'], become: ['became', 'become'], behold: ['beheld', 'beheld'],
  understand: ['understood', 'understood'], withstand: ['withstood', 'withstood'], overcome: ['overcame', 'overcome'],
  shape: ['shaped', 'shaped'], can: ['could', 'could'], shall: ['should', 'should'], will: ['would', 'would'], may: ['might', 'might'],
};
export const PLURAL = { man: 'men', woman: 'women', child: 'children', foot: 'feet', tooth: 'teeth', goose: 'geese', mouse: 'mice',
  ox: 'oxen', louse: 'lice', person: 'people', sheep: 'sheep', deer: 'deer', swine: 'swine', men: 'men', people: 'people',
  wolf: 'wolves', life: 'lives', leaf: 'leaves', knife: 'knives', wife: 'wives', half: 'halves', self: 'selves', elf: 'elves',
  thief: 'thieves', loaf: 'loaves', calf: 'calves', shelf: 'shelves', sheaf: 'sheaves', staff: 'staves' };

export function plural(w) {
  if (PLURAL[w]) return PLURAL[w];
  if (/[^su]s$/.test(w) && !/(ss|ous|is|us)$/.test(w)) return w;   // already plural: "tongs", "judgement-seats"
  if (/(s|x|z|ch|sh)$/.test(w)) return w + 'es';
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + 'ies';
  return w + 's';
}
function regularPast(v) {
  if (/e$/.test(v)) return v + 'd';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';
  return v + 'ed';
}
export const past = (v) => IRREGULAR[v]?.[0] ?? regularPast(v);
export const pastParticiple = (v) => IRREGULAR[v]?.[1] ?? regularPast(v);
export function third(v) {
  if (v === 'be') return 'is';
  if (v === 'have') return 'has';
  if (['can', 'shall', 'will', 'may', 'must'].includes(v)) return v;
  if (/(s|x|z|ch|sh|o)$/.test(v)) return v + 'es';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
  return v + 's';
}

// Zoëga gives several English words for one sense ("silence, hearing"); each is a
// choice of its own. A verb's "to" carries over ("to ask, beg" -> "to beg").
export function alternatives(en) {
  const out = []; let depth = 0, cur = '';
  for (const ch of en) { if (ch === '(') depth++; if (ch === ')') depth--; if (depth === 0 && (ch === ',' || ch === ';')) { out.push(cur); cur = ''; } else cur += ch; }
  out.push(cur);
  const alts = out.map((x) => x.trim()).filter(Boolean);
  if (alts[0]?.startsWith('to ')) return alts.map((a) => (a.startsWith('to ') ? a : 'to ' + a));
  return alts;
}

// The first plain alternative of a gloss: "to ask, beg a thing of one" -> "ask".
export function headOf(gloss) {
  let g = (gloss ?? '').replace(/\([^)]*\)/g, '').split(/[;,]/)[0].trim();
  g = g.replace(/[‘’“”"]/g, '').replace(/^(a|an|the)\s+/i, '').trim();
  return g;
}

// The plural of a gloss: "place of abode" -> "places of abode", "one of the old
// heathen gods" -> "old heathen gods", "tongs" stays.
export function pluralGloss(g) {
  const one = g.match(/^one of the (.+)$/);
  if (one) return one[1];
  const of = g.match(/^(.*?)(\S+)( of .+)$/);
  if (of) return of[1] + plural(of[2]) + of[3];
  const w = g.split(' ');
  w[w.length - 1] = plural(w[w.length - 1]);
  return w.join(' ');
}

const PRON = {
  // lemma -> case -> num -> English
  ek: { nom: { sg: 'I', du: 'we two', pl: 'we' }, acc: { sg: 'me', du: 'us two', pl: 'us' }, dat: { sg: 'me', du: 'us two', pl: 'us' }, gen: { sg: 'of me', du: 'of us two', pl: 'of us' } },
  þú: { nom: { sg: 'you', du: 'you two', pl: 'you' }, acc: { sg: 'you', du: 'you two', pl: 'you' }, dat: { sg: 'you', du: 'you two', pl: 'you' }, gen: { sg: 'of you', du: 'of you two', pl: 'of you' } },
};
const THIRD = { m: { nom: 'he', acc: 'him', dat: 'him', gen: 'his' }, f: { nom: 'she', acc: 'her', dat: 'her', gen: 'her' }, n: { nom: 'it', acc: 'it', dat: 'it', gen: 'its' } };
const THIRD_PL = { nom: 'they', acc: 'them', dat: 'them', gen: 'their' };
const SUBJ = { '1.sg': 'I', '2.sg': 'you', '3.sg': null, '1.pl': 'we', '2.pl': 'you', '3.pl': 'they' };

// tags: the analysis tag string ("verb.past.ind.3.pl", "noun.gen.sg", ...)
// opts.middleSense: the gloss is the dictionary's own sense for the middle voice
// ("to meet one another"), so the form is put into English as it stands.
export function render(reading, gloss, opts = {}) {
  const steps = [];
  let fromEnding = null;
  const t = reading.tags.split('.');
  const via = reading.via ?? [];
  const has = (r) => via.some((v) => v.rule === r);
  let out;
  if (t[0] === 'name') {
    out = reading.lemma;
    if (t[1] === 'gen') { out = 'of ' + out; steps.push('genitive: "of"'); }
  } else if (t[0] === 'pron') {
    const person = t[1] && /^\d$/.test(t[1]) ? t[1] : null;
    const [c, n, g] = person ? [t[2], t[3], t[4]] : [t[1], t[2], t[3]];
    if (PRON[reading.lemma]) { out = PRON[reading.lemma][c]?.[n]; steps.push('personal pronoun'); }
    else if (reading.lemma === 'hann' || (reading.lemma === 'sá' && !has('enclitic.es'))) {
      out = reading.lemma === 'sá' ? (n === 'pl' ? 'those' : 'that') : n === 'pl' ? THIRD_PL[c] : THIRD[g]?.[c];
      steps.push(reading.lemma === 'sá' ? 'demonstrative' : 'personal pronoun');
    } else if (reading.lemma === 'sá' && has('enclitic.es')) {
      out = n === 'pl' ? 'those which' : 'that which'; steps.push('sá + es: "that which, those which"');
    } else if (reading.lemma === 'hinn') { out = 'the'; steps.push('the article before an adjective (Noreen §462)'); }
    else if (reading.lemma === 'hverr' && ['nom', 'acc'].includes(c) && n === 'sg') { out = g === 'n' ? 'what' : 'who'; steps.push('interrogative pronoun'); }
    else out = headOf(gloss) || reading.lemma;
  } else if (t[0] === 'noun') {
    const c = t[1], n = t[2];
    out = headOf(gloss) || reading.lemma;
    if (n === 'pl') { out = pluralGloss(out); steps.push('plural'); }
    if (c === 'gen' && reading.role?.case === 'gen') steps.push(`genitive object of ${reading.role.verb} (${reading.role.source} s.v. ${reading.role.verb}: "${reading.role.frame}"), no "of"`);
    else if (c === 'gen') { out = 'of ' + out; steps.push('genitive: "of"'); }
  } else if (t[0] === 'adj') {
    out = headOf(gloss) || reading.lemma;
  } else if (t[0] === 'verb' && opts.middleSense && gloss && !/^to\s/.test(gloss)) {
    // Zoëga translates a whole middle-voice phrase ("ok um þat gættust, and took counsel
    // together"): his English stands as printed, less an "and" the line has as its own ok.
    out = /^ok\s/.test(opts.phrase ?? '') ? gloss.replace(/^and\s+/, '') : gloss;
    steps.push(`middle voice: Zoëga's translation of the phrase "${opts.phrase ?? ''}"`);
  } else if (t[0] === 'verb') {
    let v = headOf(gloss).replace(/^to\s+/, '');
    const words = v.split(' ');
    const base = words[0];
    const rest = words.slice(1).join(' ');
    const middle = t.includes('middle') && !opts.middleSense;
    if (t.includes('middle') && opts.middleSense) steps.push('middle voice: the dictionary\'s sense for it');
    const form = t[1];
    let subj = null;
    if (has('enclitic.ek')) { subj = 'I'; steps.push('-k = "I"'); }
    if (has('enclitic.thu')) { subj = 'you'; steps.push('-du/-tu = "you"'); }
    let verb;
    if (form === 'inf') verb = 'to ' + base;
    else if (form === 'pp') verb = pastParticiple(base);
    else if (form === 'prp') verb = base.replace(/e$/, '') + 'ing';
    else if (form === 'imp') verb = base;
    else {
      const person = `${t[3]}.${t[4]}`;
      if (middle) {
        const be = form === 'past' ? (t[4] === 'pl' ? 'were' : t[3] === '2' ? 'were' : 'was') : (t[4] === 'pl' ? 'are' : t[3] === '1' ? 'am' : t[3] === '2' ? 'are' : 'is');
        verb = `${be} ${pastParticiple(base)}`; steps.push('middle voice as passive');
      } else if (form === 'past') { verb = past(base); steps.push('past tense'); }
      else verb = person === '3.sg' ? third(base) : base;
      if (base === 'be' && !middle) {
        verb = form === 'past' ? (t[4] === 'pl' || t[3] === '2' ? 'were' : 'was') : ({ '1.sg': 'am', '2.sg': 'are', '3.sg': 'is' })[person] ?? 'are';
      }
      if (!subj && SUBJ[person] && t[3] !== '3') { subj = SUBJ[person]; fromEnding = { word: subj, person: t[3], num: t[4] }; steps.push(`subject from the ending: "${subj}"`); }
      if (t[2] === 'subj') steps.push('subjunctive (wish, purpose, or report): read with "may/might/should"');
    }
    if (has('enclitic.neg')) {
      const parts = verb.split(' ');
      verb = parts.length > 1 ? `${parts[0]} not ${parts.slice(1).join(' ')}` : (['was', 'were', 'is', 'are', 'am'].includes(verb) ? `${verb} not` : `did not ${base}`);
      steps.push('-a = "not"');
    }
    out = [subj, verb, rest].filter(Boolean).join(' ');
  } else {
    out = headOf(gloss) || reading.lemma;
  }
  if (reading.tags === 'word' && reading.lemma === 'of') { out = ''; steps.push('of: the verse particle, not translated'); }
  if (reading.lemma === 'er' && t[0] !== 'verb') { out = 'who'; steps.push('er, es: the relative particle "who, which, that" (Zoëga s.v. er I)'); }
  if (has('enclitic.es') && t[0] !== 'pron') { out = `${out} where`.replace(/^there where$/, 'where'); steps.push('-s = es, the relative particle'); }
  return { text: out ?? reading.lemma, steps, ...(fromEnding ? { fromEnding } : {}) };
}

// A literal line: each word rendered, a genitive moved after the noun it stands
// before ("Bors synir" -> "sons of Borr"), a compound printed as two words
// ("gap ... Ginnunga" = ginnungagap) given once, the Norse word order otherwise kept.
export function literalLine(items) {
  return literalParts(items).map((p) => p.text).join(' ').replace(/\s+([,;.:!?])/g, '$1');
}

// The same line as parts, each with i, the index of the word in the line it renders,
// so a page can tie each word of the English to the word it came from.
export function literalParts(items) {
  const parts = items.map((x, i) => ({ ...x, i }));
  const split = new Set();
  for (const p of parts) if (p.tags === 'compound-split') { if (split.has(p.lemma)) p.text = ''; else split.add(p.lemma); }
  // "Ek man": the verb's "I" from its ending is not needed when ek stands in the line
  for (const p of parts) if (p.fromEnding && parts.some((q) => q !== p && new RegExp(`^pron\\.${p.fromEnding.person}\\.nom\\.${p.fromEnding.num}`).test(q.tags ?? '')))
    p.text = p.text.replace(new RegExp(`^${p.fromEnding.word} `), '');
  for (let i = 0; i + 1 < parts.length; i++) {
    const a = parts[i], b = parts[i + 1];
    if (/^(noun|name)\.gen/.test(a.tags ?? '') && /^noun\.(nom|acc|dat)/.test(b.tags ?? '')) {
      const punct = (b.text.match(/[,;.:!?)]+$/) ?? [''])[0];   // the line's punctuation stays at the end
      parts[i] = { ...b, text: b.text.slice(0, b.text.length - punct.length) }; parts[i + 1] = { ...a, text: a.text + punct }; i++;
    }
  }
  const kept = parts.filter((p) => p.text).map((p) => ({ text: p.text, i: p.i }));
  // A part that is only punctuation joins the part before it, as the joined line has it.
  const out = [];
  for (const p of kept) { if (out.length && /^[,;.:!?]+$/.test(p.text)) out[out.length - 1].text += p.text; else out.push(p); }
  if (out.length) out[0].text = out[0].text.charAt(0).toUpperCase() + out[0].text.slice(1);
  return out;
}
