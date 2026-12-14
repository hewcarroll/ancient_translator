// Builds the catalog of public-domain and openly licensed dictionaries for the ancient
// Indo-European languages: data/catalog/dictionaries.json and docs/DICTIONARIES.md.
//
// Inputs, in sources/dictionaries/ (not committed; see docs/DICTIONARIES.md for how they
// were made):
//   codex-candidates.json, gemini-candidates.json   candidates proposed by two AI models
//   verify/lc3-all.json        authors looked up in the Library of Congress name file
//   verify/open-claims.json    each open-license quote looked for on the page it cites
//   verify/licenses-verified.json   licenses read at the source by hand
//   data/MANIFEST.tsv          datasets fetched, with their SHA-256
// Nothing a model proposed is marked verified unless a check here confirms it.
//
// The rule (docs/DICTIONARIES.md): public domain means first published in 1930 or before
// AND every author and editor died before 1956, so the work is free in the United States
// and in countries that count seventy years from death. An open license means CC0, CC BY,
// CC BY-SA, ODbL, GPL or another OSI or public-domain grant; NC and ND are excluded.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'sources/dictionaries');
const read = (p) => JSON.parse(readFileSync(join(SRC, p), 'utf8'));
const LAST_PUB = 1930, DIED_BEFORE = 1956;

// ---- inputs ------------------------------------------------------------------------
const members = { codex: read('codex-candidates.json'), gemini: read('gemini-candidates.json') };
const lc = read('verify/lc3-all.json');
const claims = read('verify/open-claims.json');
const byHand = read('verify/licenses-verified.json');
// The local model ran on a home server; the public catalog names what it was, not the machine.
const publicName = (who) => who?.replace(/\bkala\b/g, 'a local language model') ?? who;
const manifest = existsSync(join(SRC, 'data/MANIFEST.tsv'))
  ? readFileSync(join(SRC, 'data/MANIFEST.tsv'), 'utf8').trim().split('\n').slice(1).map((l) => { const [path, bytes, sha256, license, url] = l.split('\t'); return { path, bytes: +bytes, sha256, license, url }; })
  : [];

// ---- languages, by branch ----------------------------------------------------------
const BRANCHES = [
  ['Proto-Indo-European and comparative', /proto-indo-european|indo-european|multiple|comparative/i],
  ['Anatolian', /hittite|luwian|lycian|lydian|palaic|carian|sidetic|pisidian/i],
  ['Tocharian', /tocharian/i],
  ['Indo-Iranian', /sanskrit|vedic|pali|prakrit|avestan|persian|pahlavi|pazand|iranian|indo-aryan/i],
  ['Hellenic', /greek|mycenaean|homeric|koine/i],
  ['Italic', /latin|oscan|umbrian|italic|faliscan/i],
  ['Celtic', /irish|welsh|cornish|breton|gaulish|celtic|lepontic|celtiberian/i],
  ['Germanic', /norse|icelandic|english|gothic|german|saxon|frisian|germanic|swedish|danish/i],
  ['Balto-Slavic', /slavonic|slavic|prussian|lithuanian|latvian|baltic/i],
  ['Armenian', /armenian|grabar/i],
  ['Albanian', /albanian/i],
];
const branchOf = (lang) => (BRANCHES.find(([, re]) => re.test(lang)) ?? ['Other'])[0];

// ---- merging the two lists ---------------------------------------------------------
const yearOf = (y) => (typeof y === 'number' ? y : (String(y ?? '').match(/\d{4}/) ?? [null])[0] && +String(y).match(/\d{4}/)[0]);
const titleKey = (r) => (/kaikki|wiktextract/i.test(r.title) ? 'kaikki'
  : String(r.title).split(/[(\u2014\u2013]/)[0].toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''));
// Two members' records are one work when one title begins the other and the years agree
// (or one has no year). A member lists each work once, so its own records never merge.
const merged = [];
for (const [who, list] of Object.entries(members)) for (const r of list) {
  const t = titleKey(r), y = yearOf(r.year);
  const m = merged.find((x) => !x.proposed_by.includes(who) && (x.year === y || !x.year || !y)
    && Math.min(x.t.length, t.length) >= 12 && (x.t.startsWith(t) || t.startsWith(x.t)));
  if (m) { m.proposed_by.push(who); m.claims.push({ who, ...r }); m.year ??= y; continue; }
  merged.push({ t, year: y, proposed_by: [who], claims: [{ who, ...r }] });
}

// ---- author dates from the Library of Congress -------------------------------------
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function lcFor(name, year) {
  const v = lc[`${name}|${year}`] ?? Object.values(lc).find((x) => x.name === name);
  if (!v || v.error) return null;
  // A heading counts only when every forename of more than one letter is in it.
  const full = (v.all ?? []).filter((c) => c.died && (v.forenames ?? []).every((f) => fold(c.label).includes(f)));
  return { full, any: v.all ?? [] };
}
function checkAuthor(a, year) {
  const name = (a.name ?? '').trim();
  const claimed = typeof a.died === 'number' ? a.died : null;
  const found = lcFor(name, year);
  const base = { name, claimed_died: claimed, claimed_source: a.died_source ?? null };
  if (!found) return { ...base, check: 'not looked up (an institution, a team or no name)' };
  const same = found.full.filter((c) => c.died === claimed);
  if (claimed && same.length) return { ...base, died: claimed, check: 'Library of Congress agrees', lc: { heading: same[0].label, uri: same[0].uri } };
  const years = [...new Set(found.full.map((c) => c.died))];
  // A different year may be a different person of the same name, so it settles nothing.
  if (years.length === 1 && claimed) return { ...base, check: `conflict: the Library of Congress heading "${found.full[0].label}" gives ${years[0]}, the claim ${claimed}; not settled`, lc_candidates: [{ heading: found.full[0].label, uri: found.full[0].uri }] };
  if (years.length === 1) return { ...base, died: years[0], check: 'Library of Congress gives the date (no claimed date to compare)', lc: { heading: found.full[0].label, uri: found.full[0].uri } };
  if (years.length > 1) return { ...base, check: `Library of Congress has more than one person of this name (died ${years.join(', ')}); not settled`, lc_candidates: found.full.slice(0, 4).map((c) => ({ heading: c.label, uri: c.uri })) };
  return { ...base, check: 'no dated Library of Congress heading found' };
}

// ---- licenses ----------------------------------------------------------------------
const OPEN = /\b(permissive|cc0|cc[- ]by(?![- ]?n[cd])(?:[- ]sa)?|creative commons attribution(?![- ]non)(?:[- ]share ?alike)?|public[- ]domain|gpl|gnu general public|mit|odbl|bsd|apache)\b/i;
const CLOSED = /non-?commercial|\bnc\b|no ?deriv|\bnd\b|all rights reserved/i;
function licenseCheck(c) {
  const hit = claims.find((x) => x.title === c.title && x.who === c.who);
  if (hit?.result === 'quote found') return { check: 'quote found on the cited page', url: hit.url, quote: hit.quote, how: hit.how };
  if (hit) return { check: hit.result, url: hit.url, how: hit.how };
  return null;
}

// Facts read at the source by hand, matched to records by title.
const HAND = [
  [/^an anglo-saxon dictionary/i, 'bosworth-toller-lindat'], [/^a latin dictionary\b/i, 'perseus-lexica'],
  [/^a greek-english lexicon(?!.*(8th|new testament))|\bLSJ\b/i, 'perseus-lexica'], [/whitaker/i, 'whitakers-words'], [/wiktionary|kaikki/i, 'kaikki'],
  [/ediana/i, 'ediana'], [/edil|electronic dictionary of the irish/i, 'edil'], [/lexicon leponticum/i, 'lexlep'], [/cetom|comprehensive edition of tocharian/i, 'cetom'],
  [/nachträge und verbesserungen/i, 'cologne-pwkvn'],
];

// Licenses read at the source for single works, where a member's quote could not be matched.
Object.assign(byHand, {
  'cologne-lrv': { license: 'GNU GPL v3.0', url: 'https://github.com/sanskrit-lexicon/csl-orig/blob/main/v02/lrv/lrvheader.xml', evidence: 'availability: GNU GPL v3.0.', checked_by: 'Claude' },
  'dodson': { license: 'CC0 1.0', url: 'https://github.com/biblicalhumanities/Dodson-Greek-Lexicon', evidence: 'GitHub detects the repository license as CC0-1.0', checked_by: 'Claude' },
  'thayer-cc0': { license: 'CC0 1.0', url: 'https://github.com/nigelmsipa/thayers-greek-lexicon-dataset', evidence: 'This digitized dataset format and the automated extractions herein are released into the public domain under the CC0 1.0 Universal license.', checked_by: 'Claude', note: 'One-person repository, first pushed 2026-06-26; its README calls the data automated extractions, so its accuracy is unchecked.' },
  'cologne-pwkvn': { license: 'CC BY 4.0', url: 'https://github.com/sanskrit-lexicon/csl-orig/blob/main/v02/pwkvn/pwkvnheader.xml', evidence: 'All rights reserved other than those granted under the Creative Commons Attribution 4.0 International License', checked_by: 'Claude' },
  'lanman': { license: 'ambiguous: the header names both CC BY 4.0 and CC BY-NC-SA 3.0', url: 'https://github.com/sanskrit-lexicon/csl-orig/blob/main/v02/lan/lanheader.xml', evidence: 'Creative Commons Attribution 4.0 International License ... Creative Commons Attribution Non-Commercial Share Alike license', checked_by: 'Claude' },
  'grabar': { license: 'CC BY 4.0', url: 'https://github.com/steps-re/grabar-open-data', evidence: 'GitHub detects the repository license as CC-BY-4.0', checked_by: 'Claude' },
});
HAND.push([/sanskrit reader/i, 'lanman'], [/standard sanskrit-english/i, 'cologne-lrv'], [/dodson/i, 'dodson'], [/new testament/i, 'thayer-cc0', (r) => /thayer/i.test(r.license_url ?? '') || r.year === 1889], [/new dictionary armenian-english/i, 'grabar', (r) => /grabar/i.test(r.license_url ?? r.digitization_url ?? '')]);

// ---- one record per work -----------------------------------------------------------
const records = [];
for (const m of merged) {
  const c0 = m.claims.find((c) => c.who === 'codex') ?? m.claims[0];
  const year = yearOf(c0.year);
  const basisVotes = m.claims.map((c) => String(c.basis ?? '').slice(0, 1));
  const authors = (c0.authors ?? []).map((a) => checkAuthor(a, year));
  const lic = m.claims.map(licenseCheck).find((x) => x?.check === 'quote found on the cited page') ?? m.claims.map(licenseCheck).find(Boolean) ?? null;
  const hand = HAND.find(([re, , when]) => re.test(c0.title) && (!when || m.claims.some(when)));
  const handFact = hand ? { id: hand[1], ...byHand[hand[1]] } : null;
  const licText = [c0.license, handFact?.license].filter(Boolean).join(' ');
  const claimedOpen = m.claims.some((c) => String(c.basis ?? '').startsWith('B'));
  const licenseOpen = ((claimedOpen && lic?.check === 'quote found on the cited page') || (handFact && !/^excluded/.test(handFact.license)))
    && OPEN.test(handFact ? handFact.license : licText) && !CLOSED.test(handFact?.license ?? c0.license ?? '');

  let status, why;
  const deaths = authors.filter((a) => a.died);
  const lateDeath = authors.find((a) => a.died && a.died >= DIED_BEFORE);
  if (basisVotes.every((b) => b === 'e')) { status = 'excluded'; why = c0.notes || c0.license || 'excluded by the members'; }
  else if (handFact && /^(excluded|ambiguous)/.test(handFact.license)) { status = /^excluded/.test(handFact.license) ? 'excluded' : 'unverified'; why = `${handFact.license} (${handFact.url})`; }
  else if (licenseOpen) { status = 'open license, verified'; why = `${handFact?.license ?? c0.license}: ${lic?.check ?? 'read at the source'}`; }
  else if (basisVotes.includes('A') && year && year <= LAST_PUB) {
    if (lateDeath) { status = 'excluded'; why = `${lateDeath.name} died in ${lateDeath.died} (Library of Congress), so the work is still in copyright where the term runs seventy years from death`; }
    else if (authors.length && deaths.length === authors.length && authors.every((a) => a.lc)) { status = 'public domain, verified'; why = `published ${year}; every author's death year (${deaths.map((a) => a.died).join(', ')}) is from the Library of Congress`; }
    else { status = 'public domain in the US; author dates not all verified'; why = `published ${year}, before 1931; ${authors.filter((a) => !a.lc).map((a) => a.name).join(', ') || 'no author named'} not confirmed in the Library of Congress`; }
  } else if (basisVotes.includes('A') && year && year > LAST_PUB) { status = 'excluded'; why = `published ${year}, after 1930, with no open license found`; }
  else { status = 'unverified'; why = lic ? `license claim: ${lic.check}` : 'no check could confirm the claim'; }
  if (basisVotes.includes('e') && basisVotes.some((b) => b !== 'e')) why += ' (the two members disagreed)';

  const fetched = manifest.filter((f) => (handFact?.id === 'bosworth-toller-lindat' && f.path.startsWith('bosworth-toller/'))
    || (/nachträge und verbesserungen/i.test(c0.title) && f.path.startsWith('cologne/pwkvn/'))
    || (/gotische bibel/i.test(c0.title) && f.path.startsWith('wulfila/streitberg')));
  // The print is public domain, but Project Wulfila's transcription carries two notices that disagree.
  const wulfilaNote = fetched.some((f) => f.path.startsWith('wulfila/')) ? `Project Wulfila's transcription is not cleared for the app: ${byHand.wulfila.evidence}` : null;
  records.push({
    language: c0.language, branch: branchOf(c0.language), title: c0.title, year, edition: c0.edition ?? null, kind: c0.kind ?? null,
    authors, status, why,
    license: handFact?.license ?? c0.license ?? null,
    license_check: (lic?.check === 'quote found on the cited page' ? lic : null) ?? (handFact ? { check: 'read at the source', url: handFact.url, quote: handFact.evidence, by: publicName(handFact.checked_by) } : lic),
    scans: (c0.scan_urls ?? []).filter((u) => /^https?:/.test(u)), digitization: /^https?:/.test(c0.digitization_url ?? '') ? c0.digitization_url : null,
    format: c0.format ?? null, entries: c0.size_entries ?? null, fetched: fetched.map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 })),
    proposed_by: m.proposed_by, notes: [c0.notes, wulfilaNote].filter(Boolean).join(' ') || null,
  });
}

// Datasets fetched that no member listed as a record of their own: the Wiktionary extracts, one per language.
for (const f of manifest.filter((x) => x.path.startsWith('kaikki/'))) {
  const lang = f.path.replace(/^kaikki\/kaikki\.org-dictionary-|\.jsonl$/g, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^Proto(?=[A-Z])/, 'Proto-');
  records.push({ language: lang, branch: branchOf(lang), title: `Wiktionary entries for ${lang}, extracted by kaikki.org`, year: null, edition: 'kaikki.org extract of the English Wiktionary', kind: 'bilingual to English', authors: [],
    status: 'open license, verified', why: 'CC BY-SA and GFDL, as Wiktionary: stated on kaikki.org. Crowd-sourced: written by Wiktionary editors, not a printed dictionary.',
    license: 'CC BY-SA 4.0 and GFDL', license_check: { check: 'read at the source', url: byHand.kaikki.url, quote: byHand.kaikki.evidence, by: 'Claude' },
    scans: [], digitization: f.url, format: 'JSONL', entries: null, fetched: [{ path: f.path, bytes: f.bytes, sha256: f.sha256 }], proposed_by: ['claude'], notes: 'Crowd-sourced.' });
}

const ORDER = ['open license, verified', 'public domain, verified', 'public domain in the US; author dates not all verified', 'unverified', 'excluded'];
const BR = BRANCHES.map(([b]) => b).concat('Other');
records.sort((a, b) => BR.indexOf(a.branch) - BR.indexOf(b.branch) || a.language.localeCompare(b.language) || ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || (a.year ?? 0) - (b.year ?? 0));

mkdirSync(join(ROOT, 'data/catalog'), { recursive: true });
writeFileSync(join(ROOT, 'data/catalog/dictionaries.json'), JSON.stringify({ built: new Date().toISOString().slice(0, 10), rule: { last_publication_year: LAST_PUB, authors_died_before: DIED_BEFORE }, records }, null, 1) + '\n');

// ---- the readable catalog ----------------------------------------------------------
const count = (s) => records.filter((r) => r.status === s).length;
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const who = (r) => r.authors.map((a) => a.died ? `${a.name} (d. ${a.died})` : a.name).join('; ');
let md = readFileSync(join(ROOT, 'tools/templates/dictionaries-head.md'), 'utf8')
  .replace('{{counts}}', ORDER.map((s) => `- ${s}: ${count(s)}`).join('\n')).replace('{{total}}', String(records.length));
for (const b of BR) {
  const rs = records.filter((r) => r.branch === b && r.status !== 'excluded');
  if (!rs.length) continue;
  md += `\n## ${b}\n\n| Language | Work | Year | Authors | Status | Where |\n|---|---|---|---|---|---|\n`;
  for (const r of rs) md += `| ${esc(r.language)} | ${esc(r.title)} | ${r.year ?? ''} | ${esc(who(r))} | ${esc(r.status)} | ${[r.digitization, ...r.scans].filter(Boolean).slice(0, 2).map((u, i) => `[${i ? 'scan' : 'source'}](${u})`).join(' ')}${r.fetched.length ? ' · fetched' : ''} |\n`;
}
md += `\n## Excluded\n\nThese were proposed and checked, and fall outside the rule. The reason is given for each.\n\n| Language | Work | Year | Why |\n|---|---|---|---|\n`;
for (const r of records.filter((x) => x.status === 'excluded')) md += `| ${esc(r.language)} | ${esc(r.title)} | ${r.year ?? ''} | ${esc(r.why)} |\n`;
writeFileSync(join(ROOT, 'docs/DICTIONARIES.md'), md);
console.log(`${records.length} records:`, Object.fromEntries(ORDER.map((s) => [s, count(s)])));
