// Closed word classes and irregular verbs, listed whole.
//
// These words are too irregular to generate, so the grammar lists their forms in
// full, and so does this file. Each table names the rule id it is cited under in
// rules.js. Older and later spellings both appear where editions differ (þeira /
// þeirra, hon / hón, vas / var).

const C = ['nom', 'acc', 'dat', 'gen'];

// rows: { m: [nom, acc, dat, gen], f: [...], n: [...] } per number; a cell may hold
// alternatives separated by "/".
function gendered(lemma, pos, rule, sg, pl, extra = {}) {
  const out = [];
  for (const [num, t] of [['sg', sg], ['pl', pl]]) {
    if (!t) continue;
    for (const g of Object.keys(t)) t[g].forEach((cell, i) => {
      if (!cell) return;
      for (const form of cell.split('/')) out.push({ form, case: C[i], num, gender: g === 'x' ? undefined : g, ...extra });
    });
  }
  return { lemma, pos, rule, forms: out };
}
function personal(lemma, person, rule, sg, du, pl) {
  const out = [];
  for (const [num, t] of [['sg', sg], ['du', du], ['pl', pl]]) {
    if (!t) continue;
    t.forEach((cell, i) => { if (cell) for (const form of cell.split('/')) out.push({ form, case: C[i], num, person }); });
  }
  return { lemma, pos: 'pron', sub: 'personal', rule, forms: out };
}

export const PRONOUNS = [
  personal('ek', 1, 'pron.personal', ['ek', 'mik', 'mér', 'mín'], ['vit', 'okkr', 'okkr', 'okkar'], ['vér', 'oss', 'oss', 'vár']),
  personal('þú', 2, 'pron.personal', ['þú', 'þik', 'þér', 'þín'], ['þit', 'ykkr', 'ykkr', 'ykkar'], ['þér/ér', 'yðr', 'yðr', 'yðar']),
  personal('sik', 3, 'pron.reflexive', [null, 'sik', 'sér', 'sín'], null, null),
  gendered('hann', 'pron', 'pron.personal', {
    m: ['hann', 'hann', 'honum/hónum/hánum', 'hans'], f: ['hon/hón', 'hana', 'henni', 'hennar'], n: ['þat', 'þat', 'því', 'þess'],   // Noreen §456: "honom (alt auch hónom), ..., hánom"
  }, {
    m: ['þeir', 'þá', 'þeim', 'þeira/þeirra'], f: ['þær', 'þær', 'þeim', 'þeira/þeirra'], n: ['þau', 'þau', 'þeim', 'þeira/þeirra'],
  }, { sub: 'personal', person: 3 }),
  gendered('sá', 'pron', 'pron.demonstrative', {
    m: ['sá', 'þann', 'þeim', 'þess'], f: ['sú', 'þá', 'þeiri/þeirri', 'þeirar/þeirrar'], n: ['þat', 'þat', 'því/þí', 'þess'],
  }, {
    m: ['þeir', 'þá', 'þeim', 'þeira/þeirra'], f: ['þær', 'þær', 'þeim', 'þeira/þeirra'], n: ['þau', 'þau', 'þeim', 'þeira/þeirra'],
  }, { sub: 'demonstrative' }),
  gendered('sjá', 'pron', 'pron.demonstrative', {
    m: ['sjá/þessi', 'þenna', 'þeima/þessum', 'þessa'], f: ['sjá/þessi', 'þessa', 'þessi/þessarri', 'þessar/þessarrar'],
    n: ['þetta', 'þetta', 'þvísa/þessu', 'þessa'],
  }, {
    m: ['þessir', 'þessa', 'þeima/þessum', 'þessa/þessarra'], f: ['þessar', 'þessar', 'þeima/þessum', 'þessa/þessarra'],
    n: ['þessi', 'þessi', 'þeima/þessum', 'þessa/þessarra'],
  }, { sub: 'demonstrative' }),
  // Noreen §462: the article enn, inn is declined like hinn, with neuter et, it.
  gendered('hinn', 'pron', 'pron.article', {
    m: ['hinn/inn/enn', 'hinn/inn/enn', 'hinum/inum/enum', 'hins/ins/ens'], f: ['hin/in/en', 'hina/ina/ena', 'hinni/inni/enni', 'hinnar/innar/ennar'],
    n: ['hit/it/et', 'hit/it/et', 'hinu/inu/enu', 'hins/ins/ens'],
  }, {
    m: ['hinir/inir/enir', 'hina/ina/ena', 'hinum/inum/enum', 'hinna/inna/enna'], f: ['hinar/inar/enar', 'hinar/inar/enar', 'hinum/inum/enum', 'hinna/inna/enna'],
    n: ['hin/in/en', 'hin/in/en', 'hinum/inum/enum', 'hinna/inna/enna'],
  }, { sub: 'demonstrative' }),
  gendered('hverr', 'pron', 'pron.interrogative', {
    m: ['hverr', 'hvern', 'hverjum', 'hvers'], f: ['hver', 'hverja', 'hverri', 'hverrar'], n: ['hvat/hvert', 'hvat/hvert', 'hverju', 'hvers'],
  }, {
    m: ['hverir', 'hverja', 'hverjum', 'hverra'], f: ['hverjar', 'hverjar', 'hverjum', 'hverra'], n: ['hver', 'hver', 'hverjum', 'hverra'],
  }, { sub: 'interrogative' }),
  gendered('engi', 'pron', 'pron.indefinite', {
    m: ['engi', 'engan/engi', 'engum', 'einskis/enskis'], f: ['engi', 'enga', 'engri', 'engrar'], n: ['ekki', 'ekki', 'engu', 'einskis/enskis'],
  }, {
    m: ['engir', 'enga', 'engum', 'engra'], f: ['engar', 'engar', 'engum', 'engra'], n: ['engi', 'engi', 'engum', 'engra'],
  }, { sub: 'indefinite' }),
  gendered('annarr', 'pron', 'pron.indefinite', {
    m: ['annarr', 'annan', 'öðrum', 'annars'], f: ['önnur', 'aðra', 'annarri', 'annarrar'], n: ['annat', 'annat', 'öðru', 'annars'],
  }, {
    m: ['aðrir', 'aðra', 'öðrum', 'annarra'], f: ['aðrar', 'aðrar', 'öðrum', 'annarra'], n: ['önnur', 'önnur', 'öðrum', 'annarra'],
  }, { sub: 'indefinite' }),
];

// Possessives decline like strong adjectives with a few contracted cells.
for (const [lemma, s] of [['minn', 'm'], ['þinn', 'þ'], ['sinn', 's']]) {
  const b = s === 'm' ? 'm' : s === 'þ' ? 'þ' : 's';
  PRONOUNS.push(gendered(lemma, 'pron', 'pron.possessive', {
    m: [`${b}inn`, `${b}inn`, `${b}ínum`, `${b}íns`], f: [`${b}ín`, `${b}ína`, `${b}inni`, `${b}innar`], n: [`${b}itt`, `${b}itt`, `${b}ínu`, `${b}íns`],
  }, {
    m: [`${b}ínir`, `${b}ína`, `${b}ínum`, `${b}inna`], f: [`${b}ínar`, `${b}ínar`, `${b}ínum`, `${b}inna`], n: [`${b}ín`, `${b}ín`, `${b}ínum`, `${b}inna`],
  }, { sub: 'possessive' }));
}

export const NUMERALS = [
  gendered('einn', 'num', 'num.cardinal', {
    m: ['einn', 'einn', 'einum', 'eins'], f: ['ein', 'eina', 'einni', 'einnar'], n: ['eitt', 'eitt', 'einu', 'eins'],
  }, {
    m: ['einir', 'eina', 'einum', 'einna'], f: ['einar', 'einar', 'einum', 'einna'], n: ['ein', 'ein', 'einum', 'einna'],
  }),
  gendered('tveir', 'num', 'num.cardinal', null, {
    m: ['tveir', 'tvá', 'tveim/tveimr', 'tveggja'], f: ['tvær', 'tvær', 'tveim/tveimr', 'tveggja'], n: ['tvau', 'tvau', 'tveim/tveimr', 'tveggja'],
  }),
  gendered('þrír', 'num', 'num.cardinal', null, {
    m: ['þrír', 'þrjá', 'þrim/þrimr', 'þriggja'], f: ['þrjár', 'þrjár', 'þrim/þrimr', 'þriggja'], n: ['þrjú', 'þrjú', 'þrim/þrimr', 'þriggja'],
  }),
  gendered('fjórir', 'num', 'num.cardinal', null, {
    m: ['fjórir', 'fjóra', 'fjórum', 'fjögurra'], f: ['fjórar', 'fjórar', 'fjórum', 'fjögurra'], n: ['fjögur', 'fjögur', 'fjórum', 'fjögurra'],
  }),
  gendered('báðir', 'num', 'num.cardinal', null, {
    m: ['báðir', 'báða', 'báðum', 'beggja'], f: ['báðar', 'báðar', 'báðum', 'beggja'], n: ['bæði', 'bæði', 'báðum', 'beggja'],
  }),
  ...['fimm', 'sex', 'sjau', 'sjö', 'átta', 'níu', 'tíu', 'ellifu', 'tólf'].map((n) => ({ lemma: n, pos: 'num', rule: 'num.cardinal', forms: [{ form: n, indecl: true }] })),
];

// Irregular verbs: [form, tense, mood, person, num].
function verb(lemma, rule, rows) {
  const forms = rows.map(([form, tense, mood, person, num]) => ({ form, tense, mood, person, num }));
  return { lemma, pos: 'v', rule, forms };
}
const ind = (tense, list) => list.map((f, i) => f && [f, tense, 'indicative', (i % 3) + 1, i < 3 ? 'sg' : 'pl']).filter(Boolean);
const subj = (tense, list) => list.map((f, i) => f && [f, tense, 'subjunctive', (i % 3) + 1, i < 3 ? 'sg' : 'pl']).filter(Boolean);
const split = (rows) => rows.flatMap(([f, ...t]) => f.split('/').map((x) => [x, ...t]));

export const IRREGULAR_VERBS = [
  verb('vera', 'verb.vera', split([
    ['vera', undefined, 'infinitive'],
    ...ind('present', ['em', 'ert', 'er/es', 'erum', 'eruð', 'eru']),
    ...subj('present', ['sé/sjá', 'sér/sír', 'sé/sí', 'sém/sím', 'séð/síð', 'sé/sí']),
    ...ind('past', ['var/vas', 'vart/vast', 'var/vas', 'várum/vórum', 'váruð/vóruð', 'váru/vóru']),
    ...subj('past', ['væra', 'værir', 'væri', 'værim', 'værið', 'væri']),
    ['ver', undefined, 'imperative', 2, 'sg'],
    ['verit', 'past', 'participle'],
  ])),
  verb('vilja', 'verb.vilja', split([
    ['vilja', undefined, 'infinitive'],
    ...ind('present', ['vil', 'vilt/vill', 'vill/vil', 'viljum', 'vilið', 'vilja']),
    ...subj('present', ['vilja', 'vilir', 'vili', 'vilim', 'vilið', 'vili']),
    ...ind('past', ['vilda', 'vildir', 'vildi', 'vildum', 'vilduð', 'vildu']),
    ...subj('past', ['vilda', 'vildir', 'vildi', 'vildim', 'vildið', 'vildi']),
    ['viljat/viljað', 'past', 'participle'],
  ])),
  verb('munu', 'verb.preterite-present', split([
    ['munu', undefined, 'infinitive'],
    ...ind('present', ['mun/man', 'munt/mant', 'mun/man', 'munum', 'munuð', 'munu']),
    ...subj('present', ['muna', 'munir', 'muni', 'munim', 'munið', 'muni']),
    ...ind('past', ['munda', 'mundir', 'mundi', 'mundum', 'munduð', 'mundu']),
    ...subj('past', ['mynda', 'myndir', 'myndi', 'myndim', 'myndið', 'myndi']),
  ])),
  verb('skulu', 'verb.preterite-present', split([
    ['skulu', undefined, 'infinitive'],
    ...ind('present', ['skal', 'skalt', 'skal', 'skulum', 'skuluð', 'skulu']),
    ...subj('present', ['skyla/skula', 'skylir', 'skyli', 'skylim', 'skylið', 'skyli']),
    ...ind('past', ['skylda', 'skyldir', 'skyldi', 'skyldum', 'skylduð', 'skyldu']),
  ])),
  verb('hafa', 'verb.weak.3', split([
    ['hafa', undefined, 'infinitive'],
    ...ind('present', ['hefi/hef', 'hefir/hefr', 'hefir/hefr', 'höfum', 'hafið', 'hafa']),
    ...subj('present', ['hafa', 'hafir', 'hafi', 'hafim', 'hafið', 'hafi']),
    ...ind('past', ['hafða', 'hafðir', 'hafði', 'höfðum', 'höfðuð', 'höfðu']),
    ...subj('past', ['hefða', 'hefðir', 'hefði', 'hefðim', 'hefðið', 'hefði']),
    ['haf', undefined, 'imperative', 2, 'sg'],
    ['haft/hafat', 'past', 'participle'],
  ])),
];

export const CLOSED = [...PRONOUNS, ...NUMERALS, ...IRREGULAR_VERBS];
