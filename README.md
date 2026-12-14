# Ancient Translator

A rule-based translation workbench for the old Indo-European languages, made for Hew Carroll's series of mythology books. One repository and one app serve every language. It begins with Old Norse and the Völuspá, the poem that opens the Poetic Edda, and it runs at [hewcarroll.com/translate](https://hewcarroll.com/translate/).

For every word of the poem, the workbench lists each grammatical reading the rules allow and every English sense the dictionaries print, and it names the source of each one, down to the dictionary entry or the numbered section of the grammar that states the rule. Beside each stanza it sets the older public-domain translations as witnesses, so you can see how earlier translators handled the same line. The English line under each stanza is chosen by a person from those options, and the workbench keeps a record of which options it was made from.

## Why it is built this way

When a translation comes out of an AI model, nobody can check where a given word choice came from. This program has no model in it and makes no call to one. Everything it shows is either printed in a public-domain dictionary or grammar, which it cites, or produced by a rule written in the code, which anyone can read and test. When it cannot read a word, it says so and lists the word, and it never fills the gap with a guess.

## What it shows

Choosing a word of the Norse text opens a panel with every analysis the engine finds: the dictionary headword, the part of speech, and the case, number, gender, tense, mood and person of the form. Each analysis carries its basis. The form may be printed in the dictionary entry itself, or a paradigm rule may have produced it, in which case the panel names the rule and the sections of Sweet's *Icelandic Primer* (1886) or Noreen's *Altisländische Grammatik* (1903) that state it. It may be a compound split into parts the dictionaries list, or it may carry one of the endings poets attach to a word, like *-k* "I", *-a* "not" and *-s* "which". Below the analysis come the English senses from Zoëga (1910) and Cleasby-Vigfusson (1874), each marked with its dictionary.

Each stanza is shown in Finnur Jónsson's 1905 text, and the lines he printed in small type, because he judged them later additions, are marked. Below it are Thorpe's prose (1866), Bellows's verse (1923) with his notes, and the prose of *Corpus Poeticum Boreale* (1883), each under its own numbering, followed by the places where Cleasby-Vigfusson cites the stanza. A literal line is built by rule from the readings currently chosen. The translator's own line is kept in the browser and can be downloaded as JSON together with the Norse line, the readings and senses chosen for it, and the literal line it was written beside.

## Languages, and which one a text is in

The front page of the app works like the online translators people already use. You type or paste a passage on the left and the translation appears on the right as you type. The bar above the boxes names the language you are translating from, with Detect language as the default, and the language to translate into, with a button between them that swaps the two. Choosing any word of the translation lists what else it could be, each with the dictionary or rule it comes from, and picking one changes the line. Below the boxes, the chosen word's readings and senses are laid out in full with their sources. The address keeps the text and the languages, so a link opens the same translation. Each language the app works in is listed once, in `engine/languages.js`, with the writing system it uses and the directions it can be translated in. Today that is Old Norse and Modern English. Old Norse goes into English with every reading, every sense and the literal line described above. English goes into Old Norse word by word: for each English word, the app lists the Old Norse words whose definitions in Zoëga use it, the ones it is the whole meaning of first. It does not build an Old Norse sentence.

Detection follows two rules, in `engine/detect.js`, and it shows its evidence with the answer. First it counts every letter by its Unicode writing system, and only a language written in the system with the most letters can be the answer. A text in Greek, Gothic or runic letters is named as such and left there until a language written in them is added. Then, for each language that uses that writing system, it counts the words its lexicon knows. For Old Norse that means a form in the index or a listed spelling variant, and for English a word Zoëga uses in a definition, either as written or as the dictionary form the English inflection rules give. Capitalized words that do not begin a sentence are left out as names, since names keep their form from one language to another (Bellows's English keeps the dwarfs' Norse names). A language is called clear when it knows at least 60% of the words, 20 points more than the next, and at least three words the next one does not know. It is called likely at 40%, 10 points ahead and two words of its own. Anything less is reported as unsure, with the counts, and the reader chooses. These thresholds are conventions of this app, and the tests hold them to the texts in the repository. Every stanza of the Völuspá comes out clearly Old Norse except stanzas 11 and 13, which are lists of dwarf names joined by *ok* and come out unsure. No stanza of Thorpe's or Bellows's English is taken for Old Norse, and only their versions of those same two lists come out unsure. Latin, for which the app has no dictionary, is not claimed for either language.

The browser runs the same engine as the build. The form index has some 450,000 forms, so the build cuts it, and both dictionaries, into small files by the first letters of each word, and the page loads a file the first time the analysis asks for a word in it. A run that asked for anything not yet loaded is discarded and run again once the files have arrived, so the result is always the one the full index gives. The tests check this for every word of the Völuspá, and check that dropping one file changes the result. The first stanza of the poem loads about 0.55 MB, compressed, and later stanzas reuse what is already loaded.

### Adding a language

A new language needs its own folder of rules under `engine/` (Old Norse's is `engine/non/`), its dictionaries parsed into `data/`, an entry in `engine/languages.js` with at least one direction, a `knows(word)` test for detection, and its files for the browser written in `tools/web_data.mjs`. Its tests should include the detection of its own texts and of the translations beside them, as `tests/detect.test.mjs` does for the Völuspá. The dictionaries a new language may draw on are listed in [docs/DICTIONARIES.md](docs/DICTIONARIES.md), with the public-domain or license status of each and the evidence for it, and a dictionary should only be imported once its record there is verified.

## How the readings are ordered

The engine finds every reading a word can have, and a set of context rules then puts the likeliest first, so that the literal line starts from a sensible default. Each of these rules is a piece of grammar that can be checked in print. An adjective agrees with its noun in case, number and gender (Sweet §178). A weak adjective wants an article or a demonstrative before it (Sweet §181). A finite verb looks for a subject of its own person and number, and *hafa* with a past participle makes the perfect (Sweet §188). Every reading a rule moves says which rule moved it, and the panel shows that too. The ordering only sets a default, since the translator can choose any reading the engine found.

The ordering is measured against a word-by-word gloss of stanzas 1 to 4 made by hand before the engine existed, with each sense checked in Zoëga and Cleasby-Vigfusson. Of its 77 words, the rules put the gloss's reading first for 68. With the rules turned off, the engine's raw order manages 37. The tests hold both numbers. The floor for the first is raised whenever the ordering improves and is never lowered, and the rules must stay at least 15 ahead of the control.

## Coverage and limits

Finnur Jónsson's text of the poem has 1,462 words, and the engine finds at least one reading for 1,348 of them. The other 114, which come to 97 distinct forms, are listed in [docs/unread-words.txt](docs/unread-words.txt). Sixty of those forms are proper names, about half of them the dwarfs of stanzas 10 to 15, which neither dictionary gives as headwords. The rest are rare words and forms in Finnur Jónsson's deliberately archaic spelling (*køru*, *gollnar*, *ynðis*) that no rule yet connects with the spellings the dictionaries use.

A few more limits are worth knowing before you rely on the output.

- The literal line keeps the Norse word order, so it reads as a gloss. Rules that move it into modern English order have not been written yet.
- *Corpus Poeticum Boreale* prints its own reconstruction of the poem, with passages moved and lines renumbered, so its English has to be aligned with Finnur Jónsson's stanzas by hand. That has been done for stanzas 1 to 8 so far.
- Cleasby-Vigfusson numbers the stanzas by an older edition, which agrees with Finnur Jónsson's only through stanza 8. Past that point the workbench places each quotation under the stanza whose words it quotes, using the dictionary's own numbering as a tiebreaker, and leaves out any it cannot place with confidence. Of 278 citations, 173 are shown. For some entries the parser picks up a note or an example from another text where the Völuspá quotation should be, though the entry does cite that stanza.
- Bellows's verse was proofed stanza by stanza against the page images. His notes were corrected wherever an OCR error was noticed, but they have not been proofed line by line.
- E. V. Gordon's *Introduction to Old Norse* (1927) is not used. No open scan of the 1927 edition could be found, and the open scan that does exist is the 1957 revision, which is still in copyright.

## Running it

You need Node.js (it is developed on version 24) and `tar`. From the top of the repository:

```sh
node tools/fetch_sources.mjs   # download the two dictionaries, checked against their sha512
node tools/parse_zoega.mjs     # writes data/non/zoega.json
node tools/parse_cv.mjs        # writes data/non/cv.json
node tools/build_web.mjs       # writes web/data/, web/lib/, web/voluspa/ and docs/unread-words.txt
node --test tests/*.test.mjs   # run the tests
```

The app in `web/` is a set of static pages, the translator at `web/index.html` and a page for each prepared text, such as `web/voluspa/index.html`. The build writes about 7,900 data files and a copy of `engine/` into `web/`. They are made from the sources, so they are not committed. The pages load their data with `fetch`, so serve the folder over HTTP to open them, for example with `python3 -m http.server --directory web 8000`, and then visit http://localhost:8000. To see the readings for a single text from the command line, use `node tools/analyze_text.mjs texts/non/voluspa/FJ1905.txt --stanzas 1-4`.

## Layout

| Folder | What is in it |
| --- | --- |
| `engine/` | The languages and directions (`languages.js`) and language detection (`detect.js`). The build copies the whole folder into `web/lib/`, and the browser runs it as it is. |
| `engine/non/` | The Old Norse engine: spelling, paradigm rules, the analyzer, the context rules and the stanza reader, with the shard store the browser uses (`shards.js`). Every rule is listed with its citation in `rules.js`. |
| `engine/en/` | The rules that put a chosen reading into English for the literal line, and the English word list from Zoëga's definitions (`lexicon.js`). |
| `tools/` | Scripts that download and parse the dictionaries, analyze a text and build the web data (`build_web.mjs`, with the data files made in `web_data.mjs` and the text pages from `templates/`). |
| `texts/non/voluspa/` | The base text and the witnesses, each with its provenance in its header, a stanza concordance, and in `ocr/` the raw OCR of Bellows with the scripts that correct it. |
| `data/catalog/` | The dictionary catalog as JSON, one record for each dictionary with its status and the evidence for it. `tools/catalog_dictionaries.mjs` builds it, and the Markdown version in `docs/`, from research files that are not committed. |
| `data/non/` | Short hand-made lists with a source given for every entry: three names missing from both dictionaries and four spelling variants. The parsed dictionaries are written here too, but they are not committed. |
| `web/` | The app: the translator page, the stylesheet and the page scripts in `js/`. |
| `tests/` | The test suites, run with `node --test`. |
| `docs/` | [SOURCES.md](docs/SOURCES.md), with the provenance of every source, [DICTIONARIES.md](docs/DICTIONARIES.md), the catalog of dictionaries for the languages still to come, and the list of unread words. |

## The translation itself

Hew Carroll's own English translation, the one his books print, is not in this repository. This is the tool it is made with.

## How the code was written

The code was co-developed with AI and manually reviewed by a human, and the commits note the AI's part. The program itself is the rule system described above, with no model inside it, and its output can be checked against the printed sources it cites.

## License

The code is under the MIT License (see [LICENSE](LICENSE)). The texts in `texts/` are public-domain works; [docs/SOURCES.md](docs/SOURCES.md) gives the edition and the scan for each. The dictionary data comes from digitizations by Sampo Silvennoinen, used under the MIT License; see [NOTICE.md](NOTICE.md).
