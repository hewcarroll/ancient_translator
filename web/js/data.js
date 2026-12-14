// Loading the built data. Every file is fetched with the build's version, so a page
// never mixes files from two builds while the server's five-minute cache turns over.

import { makeShardLexicon } from '../lib/non/shards.js';
import { makeEnglishLexicon } from '../lib/en/lexicon.js';

const base = new URL('../data/', import.meta.url);
let registry = null;

async function get(path, version) {
  const url = new URL(path, base);
  if (version) url.searchParams.set('v', version);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status}).`);
  return res.json();
}

export async function languages() {
  if (!registry) registry = await get('languages.json', String(Date.now()).slice(0, -5));
  return registry;
}

const cache = new Map();
async function once(key, make) { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); }

export const fetchData = async (path) => get(path, (await languages()).version);

// The Old Norse lexicon, loading shards as the analysis asks for them.
export const oldNorse = () => once('non', async () => {
  const meta = await fetchData('non/meta.json');
  const lex = makeShardLexicon({ meta, load: (kind, name) => fetchData(`non/${kind}/${name}.json`) });
  lex.meta = meta;
  return lex;
});

// The English word list from Zoëga's definitions.
export const english = () => once('en', async () => {
  const meta = await fetchData('en/meta.json');
  return makeEnglishLexicon({ meta, load: (name) => fetchData(`en/words/${name}.json`) });
});
