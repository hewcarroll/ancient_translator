// Every rule the Old Norse engine applies, in plain words, with the public-domain
// grammar sections that state it. Each generated form and each analysis carries
// one of these ids, so the app can show where a reading comes from.
//
// Grammars (both public domain; scans and a verified section index are listed in
// docs/SOURCES.md):
//   Sweet  = Henry Sweet, An Icelandic Primer (Oxford, 1886).
//   Noreen = Adolf Noreen, Altisländische und altnorwegische Grammatik, 3rd ed. (Halle, 1903).
// Section and page numbers are the books' own. Sweet numbers his strong-verb and
// weak-verb classes differently from the modern scheme, and Noreen numbers the
// weak classes differently again; the notes say which is which.

const S = (sec, page) => ({ book: 'Sweet 1886', sec, page });
const N = (sec, page) => ({ book: 'Noreen 1903', sec, page });
const Z = (sv) => ({ book: 'Zoëga 1910', sv });

export const RULES = {
  // Nouns
  'noun.m.a': { says: 'Strong masculine, plural in -ar (armr, armar; steinn, steinar).', cite: [S('table after §41, §§42–44', '8'), N('§§347–348', '216–219')] },
  'noun.m.ja': { says: 'Strong masculine with j in the plural (niðr, niðjar) or -ir in the singular (hirðir, hirðar).', cite: [S('§47', '9'), N('§§357–362', '224–227')] },
  'noun.m.wa': { says: 'Strong masculine with v before vowel endings (söngr, söngvar; sær, sævar).', cite: [S('§45', '9'), N('§§354–355', '223')] },
  'noun.m.i': { says: 'Strong masculine, plural in -ir, genitive singular in -s or -ar (gestr, gests; staðr, staðar).', cite: [S('table after §48, §§49–50', '9'), N('§§376–379', '233–236')] },
  'noun.m.u': { says: 'Strong masculine, plural -ir with i-umlaut, accusative plural -u (völlr, vellir, völlu; sonr, synir).', cite: [S('table after §51, §52', '9–10'), N('§§384–386', '239–241')] },
  'noun.m.n': { says: 'Weak masculine in -i (tími, tíma).', cite: [S('Weak Masculines, §§74–78', '13'), N('§§389–391', '242–244')] },
  'noun.m.nd': { says: 'Masculine in -andi; plural -endr (gefandi, gefendr; bóndi, bœndr).', cite: [S('§§55–56', '10'), N('§412', '252–254')] },
  'noun.f.o': { says: 'Strong feminine, plural in -ar, u-umlaut in the nominative (gjöf, gjafar).', cite: [S('Strong Feminines (1), §61', '11'), N('§§363–365', '227–228')] },
  'noun.f.i': { says: 'Strong feminine, plural in -ir (höfn, hafnir; sól, sólir); some have nominative -r (brúðr, unnr).', cite: [S('Strong Feminines (2), §§66–68', '12'), N('§§380–382', '236–238')] },
  'noun.f.c': { says: 'Feminine root stem, plural -r with i-umlaut (bók, bœkr; hönd, hendr).', cite: [S('Strong Feminines (3), §§69–72', '12–13'), N('§§402, 406–408', '248–252')] },
  'noun.f.n': { says: 'Weak feminine in -a (tunga, tungu, tungur).', cite: [S('Weak Feminines, §80', '14'), N('§§396–399', '245–247')] },
  'noun.f.in': { says: 'Feminine abstract in -i, the same in every case (elli, gleði).', cite: [S('§§81–82', '14'), N('§§400–401', '247–248')] },
  'noun.n.a': { says: 'Strong neuter; nominative/accusative plural without ending, with u-umlaut (land, lönd).', cite: [S('Strong Neuters, §57', '11'), N('§351', '221–222')] },
  'noun.n.ja': { says: 'Strong neuter in -i (kvæði, kvæðis).', cite: [S('table after §59, §60', '11'), N('§§360–362', '225–227')] },
  'noun.n.wa': { says: 'Strong neuter with v before vowel endings (högg, höggvi).', cite: [S('§58', '11'), N('§354, §356', '223–224')] },
  'noun.n.n': { says: 'Weak neuter in -a; plural -u (auga, augu; hjarta, hjörtu).', cite: [S('Weak Neuters, §79', '13'), N('§395', '245')] },
  // Adjectives
  'adj.strong': { says: 'Strong adjective declension (spakr, spakan, spökum, spaks).', cite: [S('§83 and table, §§84–88', '14–15'), N('§§416–419', '256–260')] },
  'adj.strong.participle': { says: 'Past participle in -inn, declined as a strong adjective; neuter -it (borinn, borit).', cite: [S('§90', '15'), N('§418', '258–260')] },
  'adj.weak': { says: 'Weak adjective declension, after the article or as a noun (spaki, spaka).', cite: [S('Weak Adjectives, §92', '16'), N('§§422–424', '262–263')] },
  'adj.comparative': { says: 'Comparative declension (meiri, meira).', cite: [S('table after §92, §93', '16'), N('§425', '263')] },
  'adj.comparison': { says: 'Regular comparison in -ari, -astr. Many adjectives use -ri, -str with umlaut instead; those are separate dictionary entries.', cite: [S('§§94–97', '16–17'), N('§§426–430', '263–266')] },
  // Verbs
  'verb.strong': { says: 'Strong verb: present, preterite and participle from the principal parts the dictionary prints, with the regular endings.', cite: [S('§§131–136 (Sweet numbers the strong classes out of modern order)', '25–27'), N('§§470–471, §§517–528', '288, 314–326')] },
  'verb.pret2sg': { says: 'Preterite 2nd singular in -t; after ð, d, t it is -zt (bað, bazt).', cite: [S('§135', '27')] },
  'verb.weak.1': { says: 'Weak verb with -ði/-di/-ti in the preterite and no -a- before it (telja, taldi; fœða, fœddi).', cite: [S('§§150–157 ("Hear"-conjugation)', '31–33'), N('§§502–508 (his 2nd and 3rd weak conjugations)', '305–310')] },
  'verb.weak.2': { says: 'Weak verb with -aði in the preterite (kalla, kallaði).', cite: [S('"Call"-conjugation, §165', '34–35'), N('§§499–501 (his 1st weak conjugation)', '304–305')] },
  'verb.weak.3': { says: 'Weak verb with present -i, -ir and an irregular preterite (hafa, hafði; segja, sagði).', cite: [S('§§161–164 ("Have"-conjugation)', '33–34'), N('§§509–510 (his 4th weak conjugation)', '310–311')] },
  'verb.weak': { says: 'Weak preterite endings: -a, -ir, -i; -um, -uð, -u.', cite: [S('§150', '31'), N('§523', '321–323')] },
  'verb.preterite-present': { says: 'Preterite-present verb: the present has the form of a strong preterite (muna, man; vita, veit).', cite: [S('§§166–167', '36'), N('§§511–515', '311–314')] },
  'verb.mediopassive': { says: 'Middle voice: -sk added to the active form (finnr -> finnsk), 1st singular -mk; a dental before s is written z.', cite: [S('§§130–131', '25–26'), N('§§532–535', '327–333')] },
  'verb.participle': { says: 'Participles: present in -andi; past in -inn (strong) or -ðr/-dr/-tr (weak), declined as adjectives.', cite: [S('§131', '26'), N('§§529–531', '326–327')] },
  'verb.infinitive': { says: 'Infinitive in -a.', cite: [N('§518', '315')] },
  'verb.vera': { says: 'vera (older vesa) "be", irregular.', cite: [S('§169', '36–37'), N('§522.3, §527', '320, 325')] },
  'verb.vilja': { says: 'vilja "will", irregular present (vil, vill).', cite: [S('§168', '36'), N('§522.7, §503', '321, 306')] },
  // Pronouns and numerals
  'pron.personal': { says: 'Personal pronouns (ek, þú, hann, hon, þat; dual and plural).', cite: [S('§108', '19–20'), N('§454, §456', '273–276')] },
  'pron.reflexive': { says: 'Reflexive pronoun sik.', cite: [S('§108', '19–20'), N('§454', '273–274')] },
  'pron.demonstrative': { says: 'Demonstratives sá "that, the" and sjá/þessi "this".', cite: [S('§114, §116', '21–22'), N('§§459–460', '277–279')] },
  'pron.article': { says: 'hinn and the article inn/enn.', cite: [S('§115, §117', '21–22'), N('§§461–462', '279–281')] },
  'pron.interrogative': { says: 'Interrogative hverr, hvat.', cite: [S('§§120–122', '23–24'), N('§464', '282–284')] },
  'pron.indefinite': { says: 'Indefinite pronouns (engi, annarr, nökkurr).', cite: [S('§91, §§123–127', '15–16, 24–25'), N('§§465–466', '284–286')] },
  'pron.possessive': { says: 'Possessives minn, þinn, sinn.', cite: [S('§§110–113', '20–21'), N('§457', '276–277')] },
  'num.ordinal': { says: 'Ordinal numbers other than fyrstr and annarr are declined as weak adjectives; þriði inserts j before a and u (þriðja, þriðju).', cite: [S('§107', '19')] },
  'num.cardinal': { says: 'Cardinal numerals; 1–4 decline, 5 and up do not.', cite: [S('table after §97, §§98–103', '17–19'), N('§§434–439', '268–270')] },
  // Sound rules
  'sound.u-umlaut': { says: 'u-umlaut: a becomes ö before an ending in u; an unstressed a becomes u (land, löndum; kallaðu, kölluðu).', cite: [S('§§24–25', '5'), N('§§73–78', '56–67')] },
  'sound.i-umlaut': { says: 'i-umlaut: a > e, á > æ, o > ø, ó > œ, u > y, ú > ý, au > ey (bók, bœkr).', cite: [S('§22', '4–5'), N('§§59–64', '45–51')] },
  'sound.syncope': { says: 'A short vowel in a second syllable before l, n, r drops before a vowel ending (hamarr, hamri; jötunn, jötnar).', cite: [S('§43', '8'), N('§§147–151', '114–117')] },
  'sound.j-before-a-u': { says: 'A noun whose stem ends in g or k and whose genitive is printed with -jar puts j before every ending in a or u (bekkr, bekkjar, bekkjum, bekkja). The ending itself comes from the class.', cite: [S('§51', '9')] },
  'sound.r-assimilation': { says: 'Nominative -r: after a long vowel + l, n, s it becomes l, n, s (steinn, íss); after a consonant + l, n, r, s it drops (karl, jarl); after a short vowel + l, n it stays (salr).', cite: [S('§§32–35', '6–7'), N('§267', '174–175')] },
  'sound.t-assimilation': { says: 'Neuter -t: doubled after a long vowel (blátt); ð, d + t give tt or t (breitt, hart).', cite: [S('§37, §87', '7, 15'), N('§259, §263', '171–173')] },
  'sound.z': { says: 'z is written for ðs, ts (bazk).', cite: [S('§36', '7')] },
  // Enclitics
  'enclitic.ek': { says: 'ek "I" suffixed to its verb as -k (or -g after an unstressed syllable): biðk = bið ek.', cite: [S('§109', '20'), N('§455.1', '274')] },
  'enclitic.thu': { says: 'þú "you" suffixed to its verb as -tu, -du, -þu: viltu = vilt þú.', cite: [S('§109', '20'), N('§455', '274–275')] },
  'enclitic.neg': { says: 'The negative suffix -a, -at "not" on a verb: vasa = vas + a "was not".', cite: [N('§455.1', '274'), Z('a'), S('§109 (example sá-k-a-k "I saw not")', '20')] },
  'enclitic.es': { says: 'The relative particle es (later er) suffixed as -s: þaus = þau es "those which".', cite: [Z('er I'), S('§119', '23'), N('§463', '281–282')] },
  // Spelling and lookup
  'spelling.geminate': { says: 'A double consonant before another consonant is written single in many manuscripts and editions (fannsk, fansk).', cite: [N('§274', '181')] },
  'spelling.variant': { says: 'A spelling the edition prints for a word listed under another form (fyr = fyrir); the source of each pair is in data/non/variants.json.', cite: [] },
  'spelling.length': { says: 'Not a rule of the grammar: shown only when nothing else matched, and only because the letters match once vowel length is ignored.', cite: [] },
  'compound': { says: 'A compound not in the dictionary: a known first element + a known word.', cite: [S('§§170–176', '37–39')] },
  'compound.split': { says: 'A compound printed as two words in this edition (gap Ginnunga = Ginnungagap).', cite: [] },
  'dictionary.headword': { says: 'The word as Cleasby-Vigfusson prints it as a headword (Zoëga has no entry).', cite: [] },
  'dictionary.xref': { says: 'The dictionary lists this form as its own entry and names the word it belongs to.', cite: [] },
  'indeclinable': { says: 'A word that does not inflect.', cite: [] },
  'name': { says: 'A proper name, from the names list (data/non/names.json), each with its own source.', cite: [] },
};

export function ruleText(id) {
  const r = RULES[id];
  if (!r) return { says: id, cite: [] };
  return r;
}
