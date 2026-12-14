# Sources

This file records where every text and reference in the workbench comes from: the edition, the scan or file it was taken from, and what was done to it on the way in. Each text file in `texts/` repeats its own provenance in its header. Every source passes two tests, publication in 1930 or earlier and an author or editor who died before 1956, as set out in [NOTICE.md](../NOTICE.md).

## The Norse text

**Finnur Jónsson, *Sæmundar-Edda. Eddukvæði* (Reykjavík: Sigurður Kristjánsson, 1905), pp. 1-19.** Scan: archive.org item `gri_33125000752341`, pages 13 to 31 of the PDF. The text in `texts/non/voluspa/FJ1905.txt` was transcribed from the page images, without use of the OCR layer, and the stanza numbers are Finnur Jónsson's. His typography is kept as plain-text markup, explained in the file's header: lines he printed in small type because he judged them later additions, his parentheses for partial interpolations, his italic refrains and his mark for lost lines. His spelling is a normalized Old Icelandic that is deliberately archaic (*vas* for later *var*, *es* for *er*, *ø* in *ørlög*), and the engine reads it through spelling rules and a short list of variants, `data/non/variants.json`, where each entry quotes the dictionary that gives it.

## The witnesses

The older translations are shown beside the Norse so that a reader can compare. Thorpe and Bellows keep their own stanza numbers, and *Corpus Poeticum Boreale* is cited by its own line numbers. `texts/non/voluspa/concordance.tsv` maps Finnur Jónsson's stanzas to all three, with a note wherever one of them splits, merges or moves a stanza.

**Benjamin Thorpe, *Edda Sæmundar hinns Fróða* (London: Trübner, 1866).** Prose. Taken from Project Gutenberg ebook #14726, a transcription of the Norrœna Society reprint of 1906. `texts/non/voluspa/ocr/extract_thorpe.py` cuts the poem and Thorpe's footnotes out of the Gutenberg plain text and splits it into his numbered stanzas. It joins the lines of each stanza into one paragraph and makes no other change. The Gutenberg header and license text are not part of the extract.

**Henry Adams Bellows, *The Poetic Edda* (New York: American-Scandinavian Foundation, 1923), pp. 1-27.** Verse, with Bellows's notes. Scan: archive.org item `poeticedda00belluoft`, pages 37 to 60 of the PDF. The raw OCR is kept in `texts/non/voluspa/ocr/`. `fix_bellows.py` applies a list of corrections, each one made after reading the stanza against the page image, and every stanza of the verse was proofed that way. `fix_bellows_notes.py` splits notes the extraction had merged and fixes the OCR errors that were noticed, but the notes have not been proofed line by line. Running either script from that folder rebuilds the text file in the folder above it exactly.

**Gudbrand Vigfusson and F. York Powell, *Corpus Poeticum Boreale*, vol. 1 (Oxford: Clarendon Press, 1883), pp. 193-202.** Prose. Scan: archive.org item `corpuspoeticumbo01guuoft`. This edition prints its own reconstruction of the poem: lines are renumbered, passages are moved to follow Snorri's quotations, the name-lists of the dwarfs, Norns and valkyries are cut out to its page 79, and some readings come from the Codex Wormianus of Snorri's Edda. Its English therefore has to be aligned with Finnur Jónsson's stanzas by hand, read from the page images. That alignment covers stanzas 1 to 8 so far. Its footnotes giving manuscript readings are quoted as printed, with the OCR checked against the image.

## The dictionaries

**Geir T. Zoëga, *A Concise Dictionary of Old Icelandic* (Oxford: Clarendon Press, 1910)** and **Richard Cleasby and Gudbrand Vigfusson, *An Icelandic-English Dictionary* (Oxford: Clarendon Press, 1874).** Both are used in the digitizations by Sampo Silvennoinen published on npm as `old-icelandic-zoega` 1.2.5 and `cleasby-vigfusson-dictionary` 1.0.17. `tools/fetch_sources.mjs` downloads exactly these versions and checks their sha512 hashes before unpacking them.

The digitizations keep the printed typography as HTML, with the English in italics, homographs numbered and principal parts in a leading parenthesis. `tools/parse_zoega.mjs` and `tools/parse_cv.mjs` read that typography and nothing else: a part of an entry that does not fit a pattern is kept as it is and flagged, and nothing is filled in. A few glosses in the Zoëga digitization run two senses together without the comma that would separate them, as in "to call give a name to", and they are left as the digitization gives them.

Cleasby-Vigfusson often quotes the Völuspá, but it numbers the stanzas by an older edition, which agrees with Finnur Jónsson's only through stanza 8. Past that point the workbench places each quotation under the stanza whose words it quotes. A quotation goes where it shares the most content words, as long as that is at least two and more than any other stanza has. The dictionary's own number counts as one more word for the stanza it means, and what a number means is learned from the dictionary's other quotations under that number. A quotation that cannot be placed this way is left out. The rule is in `engine/non/stanza.js`, and `tests/cv_placement.test.mjs` checks it against cases read by hand.

Names that neither dictionary gives as a headword are listed in `data/non/names.json`, and each form there names the text where it is attested. There are three so far: Heimdallr, Ymir and Borr.

The app's Modern English has no source of its own. Its word list is every word of the English definitions and phrases in Zoëga, together with the irregular verbs and plurals listed in `engine/en/english.js`, and `engine/en/lexicon.js` builds it at each build. English to Old Norse looks a word up in that list, and language detection counts English words against it, so an English word Zoëga never uses in a definition is unknown to the app.

## The grammars

Every rule in `engine/non/rules.js` cites a numbered section and a printed page of one of the two grammars below, or a dictionary entry. The section numbers were checked in the scans. Where the OCR misreads one, the right number was fixed from the unbroken sequence of sections, and for Sweet also from a second scan.

**Henry Sweet, *An Icelandic Primer, with Grammar, Notes, and Glossary* (Oxford: Clarendon Press, 1886).** Scan: archive.org item `anicelandicprim01sweegoog`, the Oxford English Faculty Library copy, cross-checked against `anicelandicprim00sweegoog` and `anicelandicprim02sweegoog`. Sweet numbers his paragraphs 1 to 193 straight through. Paradigm tables printed between two paragraphs have no number of their own and are cited as "table after §N". His strong conjugations are numbered I to VII in an order of his own (his I is the modern class VII, his VI the modern class I), and the rules use his numbers when they cite him.

**Adolf Noreen, *Altisländische und altnorwegische Grammatik unter Berücksichtigung des Urnordischen*, 3rd ed. (Halle: Max Niemeyer, 1903).** Scan: archive.org item `altislndischeun04noregoog`. Page numbers cited are Noreen's printed pages. In this scan the printed page is the scan leaf minus 21, counting leaves from 0, which was checked against the running heads on 314 leaves. Noreen writes his own normalized spelling (*hane* for *hani*, *huerr* for *hverr*), so a form quoted from him can look different from the same form in the dictionaries. His corrections to the book are printed on pp. 348-349 and on one unnumbered leaf after the index.

## Sources considered and not used

**E. V. Gordon, *An Introduction to Old Norse* (Oxford, 1927)** would pass both tests, but no open scan of the 1927 edition could be found. The two scans catalogued as 1938 reprints are lending-library items whose files cannot be downloaded or checked. The one open scan, `AnIntroductionToOldNorse`, is the second edition revised by A. R. Taylor (1957), whose own preface says the grammar was altered, so it fails the tests. Using Gordon would need a first-edition copy with its title page checked.

Other public-domain editions of Sweet (the second edition of 1895) and of Noreen (the editions of 1884, 1892 and 1923) exist as open scans. They were not used, because their section numbers differ from the editions cited here.
