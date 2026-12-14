// The languages the app works in, and the directions it translates. One repository
// holds every language: a language is added by giving it an engine folder
// (engine/<code>/), its data, an entry here, and at least one direction.
//
// script: the Unicode script its texts are written in, as language detection
// counts letters (detect.js).

export const LANGUAGES = [
  { code: 'non', name: 'Old Norse', script: 'Latin',
    about: 'The language of the Eddic poems and the sagas, in the normalized spelling of the editions.',
    lexicon: 'the forms the grammar rules make from Zoëga (1910) and Cleasby-Vigfusson (1874), and the forms they print' },
  { code: 'en', name: 'Modern English', script: 'Latin',
    about: 'Present-day English.',
    lexicon: 'the words of the English definitions in Zoëga (1910)' },
];

export const DIRECTIONS = [
  { from: 'non', to: 'en', kind: 'readings',
    about: 'Every reading the rules allow for each word, the senses the dictionaries give it, and a literal line built by rules.' },
  { from: 'en', to: 'non', kind: 'dictionary',
    about: 'For each English word, the Old Norse words whose definitions in Zoëga use it. Word by word: no Old Norse sentence is built.' },
];

export const languageOf = (code) => LANGUAGES.find((l) => l.code === code) ?? null;
export const directionOf = (from, to) => DIRECTIONS.find((d) => d.from === from && d.to === to) ?? null;
export const targetsOf = (from) => DIRECTIONS.filter((d) => d.from === from).map((d) => d.to);
