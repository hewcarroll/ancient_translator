// literalParts gives the literal line as parts, each tied to the word it came from.
// literalLine is now built on it, so the line must come out exactly as the old
// function made it: the old one is kept here, and both run on random lines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { literalLine, literalParts } from '../engine/en/english.js';

function oldLiteralLine(items) {
  const parts = items.map((x) => ({ ...x }));
  const split = new Set();
  for (const p of parts) if (p.tags === 'compound-split') { if (split.has(p.lemma)) p.text = ''; else split.add(p.lemma); }
  for (const p of parts) if (p.fromEnding && parts.some((q) => q !== p && new RegExp(`^pron\\.${p.fromEnding.person}\\.nom\\.${p.fromEnding.num}`).test(q.tags ?? '')))
    p.text = p.text.replace(new RegExp(`^${p.fromEnding.word} `), '');
  for (let i = 0; i + 1 < parts.length; i++) {
    const a = parts[i], b = parts[i + 1];
    if (/^(noun|name)\.gen/.test(a.tags ?? '') && /^noun\.(nom|acc|dat)/.test(b.tags ?? '')) {
      const punct = (b.text.match(/[,;.:!?)]+$/) ?? [''])[0];
      parts[i] = { ...b, text: b.text.slice(0, b.text.length - punct.length) }; parts[i + 1] = { ...a, text: a.text + punct }; i++;
    }
  }
  const text = parts.map((p) => p.text).filter(Boolean).join(' ').replace(/\s+([,;.:!?])/g, '$1');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// A small seeded generator, so a failure can be run again.
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
const TAGS = ['noun.gen.sg', 'name.gen.sg', 'noun.nom.pl', 'noun.acc.sg', 'noun.dat.sg', 'verb.pres.ind.1.sg', 'pron.1.nom.sg', 'adj.nom.sg.m', 'compound-split', 'word', 'conj'];
const WORDS = ['hearing', 'I ask', 'all', 'holy', 'sons', 'Heimdall’s', 'gap', 'of', 'tales', 'men', 'where', ''];
const PUNCT = ['', '', '', ',', ';', '.', ':', '!', '?', ')', ',)'];

function randomLine(r) {
  const n = 1 + Math.floor(r() * 8);
  return Array.from({ length: n }, () => {
    const tags = TAGS[Math.floor(r() * TAGS.length)];
    const word = WORDS[Math.floor(r() * WORDS.length)];
    const onlyPunct = r() < 0.08;
    const item = { text: onlyPunct ? PUNCT[3 + Math.floor(r() * 8)] : word + PUNCT[Math.floor(r() * PUNCT.length)], tags, lemma: tags === 'compound-split' ? ['ginnunga', 'gap'][Math.floor(r() * 2)] : word };
    if (r() < 0.2) item.fromEnding = { word: 'I', person: '1', num: 'sg' };
    return item;
  });
}

test('literalLine is unchanged: 5,000 random lines give the same text as the old function', () => {
  const r = rng(20261214);
  for (let k = 0; k < 5000; k++) {
    const items = randomLine(r);
    assert.equal(literalLine(items), oldLiteralLine(items), JSON.stringify(items));
  }
});

test('literalParts ties every part to the word it renders', () => {
  const parts = literalParts([
    { text: 'hearing', tags: 'noun.gen.sg' }, { text: 'sons,', tags: 'noun.nom.pl' }, { text: 'I ask', tags: 'verb', fromEnding: { word: 'I', person: '1', num: 'sg' } },
  ]);
  // The genitive moves after its noun and the punctuation stays at the end; each part keeps its word.
  assert.deepEqual(parts, [{ text: 'Sons', i: 1 }, { text: 'hearing,', i: 0 }, { text: 'I ask', i: 2 }]);
  // A word given once for a compound printed as two words leaves no empty part.
  assert.deepEqual(literalParts([{ text: 'gap', tags: 'compound-split', lemma: 'g' }, { text: 'yawning', tags: 'adj' }, { text: 'gap', tags: 'compound-split', lemma: 'g' }]).map((p) => p.i), [0, 1]);
  // Punctuation alone joins the word before it, as the line prints it.
  assert.deepEqual(literalParts([{ text: 'tales', tags: 'noun.acc.pl' }, { text: '.', tags: 'word' }]), [{ text: 'Tales.', i: 0 }]);
});

test('the control: a line that differs from the old function is caught', () => {
  const items = [{ text: 'hearing', tags: 'noun.gen.sg' }, { text: 'sons', tags: 'noun.nom.pl' }];
  assert.notEqual(oldLiteralLine(items), 'Hearing sons');
  assert.equal(literalLine(items), 'Sons hearing');
});
