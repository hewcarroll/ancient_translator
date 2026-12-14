# Dictionaries for the ancient Indo-European languages

This is the catalog of dictionaries, glossaries and word lists that the app may draw on as it adds languages. Each one is either in the public domain or under an open license. It is built by `tools/catalog_dictionaries.mjs`, and the same records, with the evidence for each, are in `data/catalog/dictionaries.json`.

## The rule

A printed work counts as public domain here when it was first published in 1930 or earlier and every author and editor died before 1956. The first condition makes it free in the United States, and the second in the countries that count seventy years from the author's death. A revised edition is judged by its own date and its own revisers. A digitization of a public-domain book can carry a license of its own, and when it does, that license is the one that applies to the digital text.

An open license means CC0, CC BY, CC BY-SA, ODbL, the GPL or another OSI license, or a public-domain grant. Licenses that forbid commercial use (NC) or changes (ND) are excluded, because the app's code and data are published for any use. Data written by Wiktionary's editors is open, and it is marked as crowd-sourced, since no printed dictionary stands behind it.

## How the list was made, and what "verified" means

Candidates were gathered with the help of two AI research assistants, each given the same written brief and asked to give a source for every claim or to mark it unverified. Their lists were merged, and each claim was then checked by a script or read at its source:

- An author's death year counts as verified when the Library of Congress name authority file has a heading for that person, with every forename matching, that gives the year. The heading and its address are stored with the record.
- An open license counts as verified when the license text was found on the page or in the file the claim cites, or was read there directly.
- The license statements on project websites were read by a local language model, and each quote it gave was checked word for word against the page.

A record the checks could not confirm says so, and it should not be imported until it is confirmed. A record marked "fetched" has a copy kept with the project's source data, and its size and SHA-256 are in the JSON. The status in the table is the printed work's status, and a digital copy can carry terms of its own, so read a record's notes before importing its file. This catalog has not yet been reviewed line by line by a person.

## Totals

250 records:

- open license, verified: 58
- public domain, verified: 82
- public domain in the US; author dates not all verified: 33
- unverified: 3
- excluded: 74

## Proto-Indo-European and comparative

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Ancient Indo-European languages, including Mycenaean Greek | Indo-European Cognate Relationships (IE-CoR) | 2024 | Paul Heggarty; Cormac Anderson; Matthew Scarborough | open license, verified | [source](https://github.com/lexibank/iecor) |
| Multiple ancient Indo-European languages (Old English, Gothic, Old High German, Latin, Ancient Greek, Sanskrit, Old Irish, Hittite, Tocharian A & B, etc.) | Kaikki.org / Wiktextract (Wiktionary JSONL dumps) |  | Wiktionary contributors (extracted by Tatu Ylonen / Wiktextract) | open license, verified | [source](https://kaikki.org/dictionary/) |
| Multiple ancient Indo-European languages; Proto-Indo-European; Proto-Germanic | Wiktionary, through Kaikki/Wiktextract |  | Wiktionary contributors | open license, verified | [source](https://kaikki.org/dictionary/) |
| Proto-Indo-European | Vergleichendes Wörterbuch der indogermanischen Sprachen (4th edition) | 1909 | August Fick (d. 1916); Adalbert Bezzenberger (d. 1922); Whitley Stokes (d. 1909); Alf Torp (d. 1916); Hjalmar Falk (d. 1928) | public domain, verified | [source](https://archive.org/details/vergleichendesw02fick) |
| Proto-Indo-European | Vergleichendes Wörterbuch der indogermanischen Sprachen: Wortschatz der Grundsprache | 1890 | August Fick (d. 1916); Adalbert Bezzenberger, associated revision | public domain in the US; author dates not all verified | [source](https://books.google.com/books?id=nGwSAAAAYAAJ) |

## Anatolian

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Hittite | Wiktionary entries for Hittite, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Hittite/kaikki.org-dictionary-Hittite.jsonl) · fetched |
| Hittite | Hethitologie-Portal Mainz (HPM) / TLHdig & Festival Glossaries |  | Universität Würzburg & Akademie der Wissenschaften und der Literatur Mainz | unverified | [source](https://hethport.net/) |
| Hittite; Tocharian A; Tocharian B; Old Prussian; Old English; Old High German; Gothic; Old Norse; Old Church Slavonic; Sanskrit; Avestan; Latin; Ancient Greek | Intercontinental Dictionary Series: ancient Indo-European dictionaries | 2023 | Mary Ritchie Key, series editor; Bernard Comrie, series editor | open license, verified | [source](https://github.com/intercontinental-dictionary-series/ids) |
| Luwian; Lycian; Lydian; Carian; Palaic; Sidetic; Pisidian | eDiAna: Digital Philological-Etymological Dictionary of the Minor Ancient Anatolian Corpus Languages | 2017 | Jared L. Miller; Elisabeth Rieken; Olav Hackstein; Ilya Yakubovich | open license, verified | [source](https://www.ediana.gwi.uni-muenchen.de/) |
| Lycian | Tituli Asiae Minoris (TAM) I: Tituli Lyciae lingua Lycia conscripti | 1901 | Ernst Kalinka (d. 1946) | public domain, verified |  |

## Tocharian

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Tocharian A | Wiktionary entries for Tocharian A, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Tocharian%20A/kaikki.org-dictionary-TocharianA.jsonl) · fetched |
| Tocharian B | Wiktionary entries for Tocharian B, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Tocharian%20B/kaikki.org-dictionary-TocharianB.jsonl) · fetched |

## Indo-Iranian

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Avestan | A Complete Dictionary of the Avesta Language | 1900 | Kavasji Edalji Kanga | public domain in the US; author dates not all verified | [source](https://www.avesta.org/kanga/dictionary_opf_files/) |
| Avestan; Old Persian | Altiranisches Wörterbuch | 1904 | Christian Bartholomae (d. 1925) | public domain, verified | [source](https://archive.org/details/altiranischeswr00bartgoog) |
| Middle Persian (Pahlavi) | Glossary and Index of the Pahlavi Texts of the Book of Arda Viraf, the Tale of Gosht-i Fryano, the Hadokht Nask, and to some extracts from the Din-Kard and Nirangistan | 1874 | Edward William West (d. 1905); Martin Haug (reviser) (d. 1876); Dastur Hoshangji Jamaspji Asa | public domain in the US; author dates not all verified | [source](https://archive.org/details/glossaryindexofp00west) |
| Middle Persian; Pazand | An Old Pahlavi-Pazand Glossary | 1870 | Hoshangji Jamaspji Asa (d. 1908); Martin Haug (d. 1876) | public domain, verified | [source](https://books.google.com/books?id=wQNHAAAAcAAJ) |
| Old Persian | Wiktionary entries for Old Persian, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20Persian/kaikki.org-dictionary-OldPersian.jsonl) · fetched |
| Old Persian | Ancient Persian Lexicon | 1908 | Herbert Cushing Tolman | public domain in the US; author dates not all verified | [source](https://archive.org/details/ancientpersianl00tolmgoog) |
| Pali | Wiktionary entries for Pali, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Pali/kaikki.org-dictionary-Pali.jsonl) · fetched |
| Pali | A Dictionary of the Pali Language | 1875 | Robert Caesar Childers | public domain in the US; author dates not all verified | [source](https://static.sirimangalo.org/pdf/childersdictionary.pdf) |
| Prakrits | Introduction to Prakrit (with texts and glossary) | 1928 | Alfred C. Woolner (d. 1936) | public domain, verified |  |
| Prakrits | Pāia-sadda-mahaṇṇavo / Prakrit-Hindi Dictionary | 1923 | Hargovind Das Trikamlal Sheth | public domain in the US; author dates not all verified | [source](https://dsal.uchicago.edu/dictionaries/sheth/) [scan](https://dsal.uchicago.edu/dictionaries/sheth/sheth-volume1.pdf) |
| Proto Indo Iranian | Wiktionary entries for Proto Indo Iranian, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Proto-Indo-Iranian/kaikki.org-dictionary-ProtoIndoIranian.jsonl) · fetched |
| Proto Iranian | Wiktionary entries for Proto Iranian, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Proto-Iranian/kaikki.org-dictionary-ProtoIranian.jsonl) · fetched |
| Sanskrit | Wiktionary entries for Sanskrit, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Sanskrit/kaikki.org-dictionary-Sanskrit.jsonl) · fetched |
| Sanskrit | Sanskrit-Wörterbuch in kürzerer Fassung: Nachträge und Verbesserungen | 1879 | Otto Böhtlingk (d. 1904) | open license, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/pwkvn) · fetched |
| Sanskrit | The Standard Sanskrit-English Dictionary | 1889 | Lakshman Ramchandra Vaidya | open license, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/lrv) [scan](https://github.com/sanskrit-lexicon-scans/lrv/tree/main/pdfpages) |
| Sanskrit | Abhidhānacintāmaṇi | 1896 | Hemacandra | open license, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/abch) [scan](https://github.com/sanskrit-lexicon-scans/abch/tree/main/pdfpages) |
| Sanskrit | Abhidhānacintāmaṇipariśiṣṭa | 1896 | Hemacandra | open license, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/acph) [scan](https://github.com/sanskrit-lexicon-scans/acph/tree/main/pdfpages) |
| Sanskrit | Abhidhānacintāmaṇiśiloñcha | 1896 | Jinadeva | open license, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/acsj) [scan](https://github.com/sanskrit-lexicon-scans/acsj/tree/main/pdfpages) |
| Sanskrit | Nyāyakośa | 1928 | Bhīmācārya Jhalakīkar | open license, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/nybj) [scan](https://github.com/sanskrit-lexicon-scans/nybj/tree/main/pdfpages) |
| Sanskrit | Nāmamālikā | 1955 | Bhoja | open license, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/nmmb) [scan](https://github.com/sanskrit-lexicon-scans/nmmb/tree/main/pdfpages) |
| Sanskrit | Halāyudhakośa / Abhidhānaratnamālā | 1958 | Halāyudha; Jayaśaṅkara Jośī, editor | open license, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/armh) [scan](https://github.com/sanskrit-lexicon-scans/armh/tree/main/pdfpages) |
| Sanskrit | A Dictionary in Sanskrit and English | 1846 | William Yates (d. 1845) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/yat) |
| Sanskrit | Glossarium Sanscritum | 1847 | Franz Bopp (d. 1867) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/bop) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/BOPScan/2014/downloads/bop_bookmark.pdf) |
| Sanskrit | A Dictionary, English and Sanskrit | 1851 | Monier Monier-Williams (d. 1899) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/mwe) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/MWEScan/2013/downloads/mwe_bookmark.pdf) |
| Sanskrit | A Sanskrit-English Dictionary | 1866 | Theodor Benfey (d. 1881) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/ben) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/BENScan/2014/downloads/BENFEY.pdf) |
| Sanskrit | Vācaspatyam | 1873 | Tārānātha Tarkavācaspati Bhaṭṭācārya (d. 1885) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/vcp) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/VCPScan/2013/downloads/vcp1_bookmark.pdf) |
| Sanskrit | Sanskrit-Wörterbuch | 1887 | Carl Cappeller (d. 1925) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/ccs) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/CCSScan/2014/downloads/ccs_bookmark.pdf) |
| Sanskrit | Sanskrit-Wörterbuch in kürzerer Fassung | 1889 | Otto von Böhtlingk (d. 1904) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig) |
| Sanskrit | A Sanskrit-English Dictionary | 1891 | Carl Cappeller (d. 1925) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/cae) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/CAEScan/2014/downloads/cae_bookmark.pdf) |
| Sanskrit | A Practical Sanskrit Dictionary | 1893 | Arthur Anthony Macdonell (d. 1930) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/md) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/MDScan/2014/downloads/md_bookmark.pdf) |
| Sanskrit | Nachträge zum Sanskrit-Wörterbuch in kürzerer Fassung | 1928 | Richard Schmidt (d. 1939) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/sch) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/SCHScan/2014/downloads/sch_bookmark.pdf) |
| Sanskrit | A Sanskrit-English Dictionary | 1856 | Theodor Goldstücker (d. 1872); Horace Hayman Wilson, underlying dictionary | public domain in the US; author dates not all verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/gst) |
| Sanskrit | English-Sanskrit Dictionary | 1877 | Anundoram Borooah | public domain in the US; author dates not all verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/bor) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/BORScan/2014/downloads/bor_bookmark.pdf) |
| Sanskrit | The Practical Sanskrit-English Dictionary | 1890 | Vaman Shivram Apte | public domain in the US; author dates not all verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/ap90) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/AP90Scan/2014/downloads/ap90_bookmark.pdf) |
| Sanskrit | An Index to the Names in the Mahabharata | 1904 | Søren Sørensen (d. 1902); Elof Olesen; Dines Andersen (d. 1940) | public domain in the US; author dates not all verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/inm) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/INMScan/2013/downloads/inm_bookmark.pdf) |
| Sanskrit | A Sanskrit Reader: vocabulary | 1906 | Charles Rockwell Lanman | unverified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/lan) [scan](https://github.com/funderburkjim/lanman/tree/master/pdfs) |
| Vedic and Classical Sanskrit | The Roots, Verb-Forms, and Primary Derivatives of the Sanskrit Language | 1885 | William Dwight Whitney (d. 1894) | public domain, verified | [source](https://sanskritlibrary.org/av/whitney.html) [scan](https://archive.org/details/rootsverbformspr00whitrich) |
| Vedic Sanskrit | Wörterbuch zum Rig-Veda | 1873 | Hermann Grassmann (d. 1877) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/gra) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/GRAScan/2014/downloads/gra_bookmark.pdf) |
| Vedic Sanskrit | Vedic Index of Names and Subjects | 1912 | Arthur Anthony Macdonell (d. 1930); Arthur Berriedale Keith (d. 1944) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/vei) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/VEIScan/2013/downloads/vei1_bookmark.pdf) |
| Vedic Sanskrit; Classical Sanskrit | A Sanskrit-English Dictionary | 1832 | Horace Hayman Wilson (d. 1860) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/wil) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/WILScan/2014/downloads/wil_bookmark.pdf) |
| Vedic Sanskrit; Classical Sanskrit | Sanskrit-Wörterbuch | 1855 | Otto Böhtlingk (d. 1904); Rudolf von Roth (d. 1895) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/pwg) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/PWGScan/2013/downloads/pwg1_bookmark.pdf) |
| Vedic Sanskrit; Classical Sanskrit | A Sanskrit-English Dictionary | 1872 | Monier Monier-Williams (d. 1899) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/mw72) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/MW72Scan/2014/downloads/mw72_bookmark.pdf) |
| Vedic Sanskrit; Classical Sanskrit | Sanskrit-Wörterbuch in kürzerer Fassung | 1879 | Otto Böhtlingk (d. 1904) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/pw) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/PWScan/2014/downloads/pw1_bookmark.pdf) |
| Vedic Sanskrit; Classical Sanskrit | A Sanskrit-English Dictionary | 1899 | Monier Monier-Williams (d. 1899); Ernst Leumann (d. 1931); Carl Cappeller (d. 1925) | public domain, verified | [source](https://github.com/sanskrit-lexicon/csl-orig/tree/main/v02/mw) [scan](https://www.sanskrit-lexicon.uni-koeln.de/scans/MWScan/2014/downloads/mw_bookmark.pdf) |

## Hellenic

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Ancient Greek | Wiktionary entries for Ancient Greek, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Ancient%20Greek/kaikki.org-dictionary-AncientGreek.jsonl) · fetched |
| Ancient Greek | A Greek-English Lexicon | 1940 | Henry George Liddell (d. 1898); Robert Scott; Henry Stuart Jones; Roderick McKenzie | open license, verified | [source](https://github.com/PerseusDL/lexica/tree/master/CTS_XML_TEI/perseus/pdllex/grc/lsj) |
| Ancient Greek | An Intermediate Greek-English Lexicon (Middle Liddell) | 1889 | Henry George Liddell (d. 1898); Robert Scott (d. 1887) | public domain, verified | [source](https://github.com/helmadik/MiddleLiddell) |
| Ancient Greek | A Greek-English Lexicon (8th edition) | 1897 | Henry George Liddell (d. 1898); Robert Scott (d. 1887) | public domain, verified | [source](https://archive.org/details/greekenglishlex00lidduoft) [scan](https://archive.org/details/greekenglishlex00liddrich) |
| Ancient Greek | Etymologicum Magnum | 1848 | Anonymous medieval compiler; Thomas Gaisford, editor | public domain in the US; author dates not all verified | [source](https://books.google.com/books?id=InGmv1q0W7cC) |
| Ancient Greek | Suidae Lexicon | 1854 | Anonymous medieval compilers; Immanuel Bekker, editor | public domain in the US; author dates not all verified | [source](https://archive.org/details/suidaelexiconexr00suid) [scan](https://books.google.com/books?id=_pDl7iLsEhUC) |
| Ancient Greek (Homeric) | A Homeric Dictionary for Schools and Colleges | 1891 | Georg Autenrieth (d. 1900); Robert P. Keep (translator) (d. 1904) | public domain, verified |  |
| Ancient Greek (Koine) | Dodson Greek-English Lexicon |  | John Jeffrey Dodson | open license, verified | [source](https://github.com/biblicalhumanities/Dodson-Greek-Lexicon) |
| Homeric Greek | A Lexicon of the Homeric Dialect | 1924 | Richard John Cunliffe | open license, verified | [source](https://github.com/open-greek/lexicon-cunliffe) [scan](https://archive.org/details/mdp.39015005687283) |
| Koine Greek | A Greek-English Lexicon of the New Testament | 1889 | Joseph Henry Thayer (d. 1901); Carl Ludwig Wilibald Grimm; Christian Gottlob Wilke | open license, verified | [source](https://github.com/nigelmsipa/thayers-greek-lexicon-dataset) [scan](https://archive.org/details/thayer-lexicon) |
| Koine Greek | A Manual Greek Lexicon of the New Testament | 1922 | G. Abbott-Smith | open license, verified | [source](https://github.com/translatable-exegetical-tools/Abbott-Smith) [scan](https://archive.org/details/manualgreeklexic00abborich) |
| Koine Greek | A Pocket Lexicon to the Greek New Testament | 1916 | Alexander Souter (d. 1949) | public domain, verified | [source](https://archive.org/details/pocketlexicontog0000alex) |
| Mycenaean Greek | Wiktionary entries for Mycenaean Greek, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Mycenaean%20Greek/kaikki.org-dictionary-MycenaeanGreek.jsonl) · fetched |
| Mycenaean Greek | LiBER (Linear B Electronic Resources) |  | Maurizio Del Freo, Francesco Di Filippo (CNR) | unverified |  |

## Italic

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Latin | Whitaker's WORDS |  | William Whitaker and contributors | open license, verified | [source](https://github.com/mk270/whitakers-words) |
| Latin | Wiktionary entries for Latin, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Latin/kaikki.org-dictionary-Latin.jsonl) · fetched |
| Latin | A Latin Dictionary | 1879 | Charlton T. Lewis (d. 1904); Charles Short (d. 1886) | open license, verified | [source](https://github.com/PerseusDL/lexica/tree/master/CTS_XML_TEI/perseus/pdllex/lat/ls) |
| Latin | An Elementary Latin Dictionary | 1890 | Charlton T. Lewis (d. 1904) | open license, verified | [source](https://latin-dict.github.io/dictionaries/Lewis1890.html) |
| Latin | Totius Latinitatis Lexicon | 1875 | Egidio Forcellini; Vincenzo De Vit (editor) | public domain in the US; author dates not all verified |  |
| Latin | Ausführliches lateinisch-deutsches Handwörterbuch | 1913 | Karl Ernst Georges; Heinrich Georges (d. 1921) | public domain in the US; author dates not all verified | [source](http://www.zeno.org/Georges-1913) |
| Latin | Ausführliches lateinisch-deutsches Handwörterbuch | 1918 | Karl Ernst Georges; Heinrich Georges (d. 1921) | public domain in the US; author dates not all verified | [source](http://www.zeno.org/nid/20002183072) |
| Medieval Latin | Glossarium ad scriptores mediae et infimae Latinitatis | 1678 | Charles du Fresne, sieur du Cange (d. 1688) | public domain, verified | [source](https://books.google.com/books?id=cOxKAAAAcAAJ) [scan](https://books.google.com/books?id=v_lKAAAAcAAJ) |
| Medieval Latin | Glossarium latino-germanicum mediae et infimae aetatis | 1857 | Lorenz Diefenbach (d. 1883) | public domain, verified | [source](https://www.loc.gov/item/02019262/) [scan](https://wellcomecollection.org/works/a64fuc8j) |
| Oscan and Umbrian | The Italic Dialects | 1897 | Robert Seymour Conway (d. 1933) | public domain, verified | [source](https://archive.org/details/italicdialects0000unse) |
| Oscan and Umbrian | Grammatik der oskisch-umbrischen Dialekte | 1897 | Robert von Planta (d. 1937) | public domain, verified |  |
| Oscan; Umbrian | A Grammar of Oscan and Umbrian: glossary | 1904 | Carl Darling Buck (d. 1955) | public domain, verified | [source](https://books.google.com/books?id=YYsNAAAAIAAJ) |
| Proto Italic | Wiktionary entries for Proto Italic, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Proto-Italic/kaikki.org-dictionary-ProtoItalic.jsonl) · fetched |
| Umbrian | Wiktionary entries for Umbrian, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Umbrian/kaikki.org-dictionary-Umbrian.jsonl) · fetched |

## Celtic

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Celtic; Proto-Celtic; Old Irish; continental Celtic | Urkeltischer Sprachschatz | 1894 | Whitley Stokes (d. 1909); Adalbert Bezzenberger (d. 1922) | public domain, verified | [source](https://pure.mpg.de/rest/items/item_2318798_3/component/file_2453361/content) |
| Early Welsh | An Introduction to Early Welsh: glossary | 1909 | John Strachan (d. 1907); Kuno Meyer (d. 1919); Timothy Lewis | public domain in the US; author dates not all verified | [source](https://archive.org/details/introductiontoea00stra_0) |
| Gaulish | La langue gauloise: grammaire, textes et glossaire | 1920 | Georges Dottin (d. 1928); Camille Jullian, preface | public domain in the US; author dates not all verified | [source](https://archive.org/details/lalanguegauloise00dottuoft) |
| Gaulish and Continental Celtic | Alt-celtischer Sprachschatz | 1913 | Alfred Holder (d. 1916) | public domain, verified | [source](https://archive.org/details/bub_gb_62g9AAAAYAAJ) |
| Middle Irish | Wiktionary entries for Middle Irish, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Middle%20Irish/kaikki.org-dictionary-MiddleIrish.jsonl) · fetched |
| Middle Welsh | Wiktionary entries for Middle Welsh, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Middle%20Welsh/kaikki.org-dictionary-MiddleWelsh.jsonl) · fetched |
| Middle Welsh | A Dictionary of the Welsh Language (Geiriadur Cynmraeg a Saesoneg) | 1803 | William Owen Pughe (d. 1835) | public domain, verified |  |
| Middle Welsh | Geiriadur Cymraeg / A Dictionary of the Welsh Language (A–Ennyd) | 1887 | Daniel Silvan Evans (d. 1903) | public domain, verified |  |
| Middle Welsh; Welsh | A Dictionary of the Welsh Language | 1887 | Daniel Silvan Evans (d. 1903) | public domain, verified | [source](https://books.google.com/books?id=3Qe0-hBbyAEC) |
| Old Breton; Old Welsh; Old Cornish | Vocabulaire vieux-breton | 1884 | Joseph Loth (d. 1934) | public domain, verified | [source](https://bibnum.univ-rennes2.fr/items/show/330) |
| Old Cornish | The Ancient Cornish Drama, volume 2: Ancient Cornish Vocabulary | 1859 | Edwin Norris (d. 1872) | public domain, verified | [source](https://archive.org/details/ancientcornishdr02norruoft) |
| Old Cornish | A Cornish Glossary | 1869 | Whitley Stokes (d. 1909) | public domain, verified |  |
| Old Cornish; Middle Cornish | Lexicon Cornu-Britannicum | 1865 | Robert Williams (d. 1881) | public domain, verified | [source](https://www.digitale-sammlungen.de/en/details/bsb10524162) |
| Old Irish | Wiktionary entries for Old Irish, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20Irish/kaikki.org-dictionary-OldIrish.jsonl) · fetched |
| Old Irish | Handbuch des Alt-Irischen (II. Teil: Texte mit Wörterbuch) | 1909 | Rudolf Thurneysen (d. 1940) | public domain, verified |  |
| Old Irish; Middle Irish | Three Irish Glossaries | 1862 | Whitley Stokes (d. 1909) | public domain, verified | [source](https://books.google.com/books?id=e5VJAAAAcAAJ) |
| Old Irish; Middle Irish | Irische Texte mit Wörterbuch | 1880 | Ernst Windisch (d. 1918) | public domain, verified | [source](https://wikisource.org/wiki/Irische_Texte/1) [scan](https://archive.org/details/irischetextemitw01winduoft) |
| Old Irish; Middle Irish | Contributions to Irish Lexicography | 1906 | Kuno Meyer (d. 1919) | public domain, verified |  |
| Proto Celtic | Wiktionary entries for Proto Celtic, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Proto-Celtic/kaikki.org-dictionary-ProtoCeltic.jsonl) · fetched |

## Germanic

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Gothic | Wiktionary entries for Gothic, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Gothic/kaikki.org-dictionary-Gothic.jsonl) · fetched |
| Gothic | A Comparative Glossary of the Gothic Language | 1887 | Gerhard Hubert Balg (d. 1933) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/goth_balg_about.html) [scan](https://www.germanic-lexicon-project.org/texts/goth_balg_about.html) |
| Gothic | A Gothic Grammar: glossary | 1895 | Wilhelm Braune (d. 1926); Gerhard Hubert Balg (d. 1933) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/goth_braune_en_about.html) [scan](https://www.germanic-lexicon-project.org/texts/goth_braune_en_about.html) |
| Gothic | Grammar of the Gothic Language: glossary | 1910 | Joseph Wright (d. 1930) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/goth_wright_about.html) [scan](https://www.germanic-lexicon-project.org/texts/goth_wright_about.html) |
| Gothic | Die gotische Bibel (Part 2: Gotisch-griechisch-deutsches Wörterbuch) | 1910 | Wilhelm Streitberg (d. 1925) | public domain, verified | [source](https://www.wulfila.be) [scan](https://archive.org/details/diegotischebibel01heid) · fetched |
| Gothic | Gotische Grammatik: Wörterverzeichnis | 1912 | Wilhelm Braune (d. 1926) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/goth_braune_about.html) [scan](https://www.germanic-lexicon-project.org/texts/goth_braune_about.html) |
| Gothic | Etymologisches Wörterbuch der gotischen Sprache | 1923 | Sigmund Feist (d. 1943) | public domain, verified |  |
| Gothic | Ulfilas: Wörterbuch | 1896 | Friedrich Ludwig Stamm; Moritz Heyne; Ferdinand Wrede | public domain in the US; author dates not all verified | [source](https://www.germanic-lexicon-project.org/texts/goth_heyne_about.html) [scan](https://www.germanic-lexicon-project.org/texts/goth_heyne_about.html) |
| Middle English | Wiktionary entries for Middle English, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Middle%20English/kaikki.org-dictionary-MiddleEnglish.jsonl) · fetched |
| Middle High German | Wiktionary entries for Middle High German, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Middle%20High%20German/kaikki.org-dictionary-MiddleHighGerman.jsonl) · fetched |
| Middle High German | Mittelhochdeutsches Wörterbuch | 1854 | Georg Friedrich Benecke (d. 1844); Wilhelm Müller (d. 1890); Friedrich Zarncke (d. 1891) | public domain, verified | [source](https://www.digitale-sammlungen.de/de/details/bsb10583422) |
| Middle High German | Mittelhochdeutsches Handwörterbuch | 1872 | Matthias Lexer (d. 1892) | public domain, verified | [source](https://woerterbuchnetz.de/Lexer) [scan](https://archive.org/details/mittelhochdeutsc01lexeuoft) |
| Middle High German | Mittelhochdeutsches Handwörterbuch | 1878 | Matthias Lexer (d. 1892) | public domain, verified | [source](https://archive.org/details/mittelhochdeutsc01lexeuoft) [scan](https://archive.org/details/mittelhochdeutsc02lexeuoft) |
| Middle High German | A Middle High-German Primer: glossary | 1917 | Joseph Wright (d. 1930) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/mhg_wright_about.html) [scan](https://www.germanic-lexicon-project.org/texts/mhg_wright_about.html) |
| Old English | Wiktionary entries for Old English, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20English/kaikki.org-dictionary-OldEnglish.jsonl) · fetched |
| Old English | An Anglo-Saxon Dictionary, with Supplement | 1898 | Joseph Bosworth; Thomas Northcote Toller (d. 1930) | open license, verified | [source](https://www.germanic-lexicon-project.org/texts/oe_bosworthtoller_about.html) [scan](https://www.germanic-lexicon-project.org/texts/oe_bosworthtoller_about.html) · fetched |
| Old English | The Student's Dictionary of Anglo-Saxon | 1896 | Henry Sweet (d. 1912) | public domain, verified | [source](https://archive.org/details/studentsdictiona00swee) |
| Old English | An Anglo-Saxon Reader: glossary | 1912 | James Wilson Bright (d. 1926) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/oe_bright_about.html) [scan](https://www.germanic-lexicon-project.org/texts/oe_bright_about.html) |
| Old English | A Concise Anglo-Saxon Dictionary | 1916 | John Richard Clark Hall | public domain in the US; author dates not all verified | [source](https://www.germanic-lexicon-project.org/texts/oe_clarkhall_about.html) [scan](https://www.germanic-lexicon-project.org/texts/oe_clarkhall_about.html) |
| Old Frisian | Wiktionary entries for Old Frisian, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20Frisian/kaikki.org-dictionary-OldFrisian.jsonl) · fetched |
| Old Frisian | Altfriesisches Wörterbuch | 1786 | Tileman Dothias Wiarda (d. 1826) | public domain, verified | [source](https://books.google.nl/books?id=eBdZAAAAcAAJ) [scan](https://archive.org/details/bub_gb_nIcCAAAAQAAJ) |
| Old Frisian | Altfriesisches Wörterbuch | 1840 | Karl von Richthofen (d. 1888) | public domain, verified | [source](https://wellcomecollection.org/works/gmjztghf) [scan](https://books.google.de/books?id=cQMITacTBDkC) |
| Old High German | Wiktionary entries for Old High German, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20High%20German/kaikki.org-dictionary-OldHighGerman.jsonl) · fetched |
| Old High German | Althochdeutscher Sprachschatz | 1834 | Eberhard Gottlieb Graff (d. 1841) | public domain, verified | [source](https://books.google.com/books?id=b1BNAAAAcAAJ) |
| Old High German | Althochdeutscher Sprachschatz oder Wörterbuch der althochdeutschen Sprache | 1846 | Eberhard Gottlieb Graff (d. 1841); Hans Ferdinand Massmann (Index) (d. 1874) | public domain, verified |  |
| Old High German | Altdeutsches Wörterbuch | 1882 | Oskar Schade (d. 1906) | public domain, verified | [source](https://archive.org/details/altdeutscheswr01schauoft) [scan](https://archive.org/details/altdeutscheswr02schauoft) |
| Old High German | An Old High-German Primer: glossary | 1888 | Joseph Wright (d. 1930) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/ohg_wright_about.html) [scan](https://www.germanic-lexicon-project.org/texts/ohg_wright_about.html) |
| Old High German | Tatian, lateinisch und althochdeutsch: glossary | 1892 | Eduard Sievers (d. 1932) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/ohg_sievers_tatian_about.html) [scan](https://www.germanic-lexicon-project.org/texts/ohg_sievers_tatian_about.html) |
| Old High German; other early German | Altdeutsches Wörterbuch | 1872 | Oskar Schade (d. 1906) | public domain, verified | [source](http://resolver.staatsbibliothek-berlin.de/SBB0000373400000000) |
| Old Norse | Wiktionary entries for Old Norse, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20Norse/kaikki.org-dictionary-OldNorse.jsonl) · fetched |
| Old Norse | An Icelandic Primer: glossary | 1895 | Henry Sweet (d. 1912) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/oi_sweet_about.html) [scan](https://www.germanic-lexicon-project.org/texts/oi_sweet_about.html) |
| Old Norse | Ordbog over det gamle norske Sprog (Vols 1–3) | 1896 | Johan Fritzner (d. 1893); Carl Rikard Unger (editor) (d. 1897) | public domain, verified |  |
| Old Norse | Gamalnorsk ordbok med nynorsk tyding | 1909 | Marius Hægstad (d. 1927); Alf Torp (d. 1916) | public domain, verified |  |
| Old Norse | Ordbog over det gamle norske Sprog | 1886 | Johan Fritzner (d. 1893); Carl Richard Unger | public domain in the US; author dates not all verified | [source](https://no.wikisource.org/wiki/Ordbog_over_det_gamle_norske_Sprog/a) [scan](https://books.google.com/books?id=bYUrAAAAMAAJ) |
| Old Saxon | Wiktionary entries for Old Saxon, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20Saxon/kaikki.org-dictionary-OldSaxon.jsonl) · fetched |
| Old Saxon | Glossarium Saxonicum (Heliand Vol. 2) | 1840 | Johann Andreas Schmeller (d. 1852) | public domain, verified |  |
| Old Saxon | Vorstudien zu einem altniederdeutschen Wörterbuche | 1903 | Johan Hendrik Gallée (d. 1908) | public domain, verified |  |
| Old Saxon | Kleinere altniederdeutsche Denkmäler: Mit ausführlichem Glossar | 1867 | Moritz Heyne | public domain in the US; author dates not all verified |  |
| Old Swedish | Wiktionary entries for Old Swedish, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20Swedish/kaikki.org-dictionary-OldSwedish.jsonl) · fetched |
| Proto Germanic | Wiktionary entries for Proto Germanic, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Proto-Germanic/kaikki.org-dictionary-ProtoGermanic.jsonl) · fetched |
| Proto West Germanic | Wiktionary entries for Proto West Germanic, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Proto-West%20Germanic/kaikki.org-dictionary-ProtoWestGermanic.jsonl) · fetched |
| Proto-Germanic | Wortschatz der germanischen Spracheinheit | 1909 | August Fick (d. 1916); Hjalmar Falk (d. 1928); Alf Torp (d. 1916) | public domain, verified | [source](https://www.germanic-lexicon-project.org/texts/pgmc_torp_about.html) [scan](https://www.germanic-lexicon-project.org/texts/pgmc_torp_about.html) |

## Balto-Slavic

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Church Slavonic | Slovar' tserkovnoslavianskogo iazyka | 1858 | Alexander Vostokov | public domain in the US; author dates not all verified | [source](https://slavistik-portal.de/en/dicthub.html) |
| Old Church Slavonic | Wiktionary entries for Old Church Slavonic, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20Church%20Slavonic/kaikki.org-dictionary-OldChurchSlavonic.jsonl) · fetched |
| Old Church Slavonic | Lexicon palaeoslovenico-graeco-latinum | 1862 | Franz Miklosich (d. 1891); Vladimir Neumann, digital conversion | open license, verified | [source](https://github.com/StabiBerlin/msd-convert/tree/main/lexiconpgl) [scan](https://djvu.online/file/Pj3Mlbmo5GFPa) |
| Old Church Slavonic | Lexicon Palaeoslovenico-Graeco-Latinum | 1865 | Franz Miklosich (d. 1891) | public domain, verified |  |
| Old East Slavic | Wiktionary entries for Old East Slavic, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20East%20Slavic/kaikki.org-dictionary-OldEastSlavic.jsonl) · fetched |
| Old East Slavic | Materialy dlia slovaria drevnerusskogo iazyka po pis'mennym pamiatnikam | 1893 | Izmail Sreznevsky; Olga Sreznevskaya; Vsevolod Sreznevsky | public domain in the US; author dates not all verified | [source](https://imwerden.de/pdf/sreznevsky_slovar_drevnerusskogo_jazyka_tom1_a-k.pdf) |
| Old East Slavic | Материалы для словаря древне-русского языка по письменным памятникам | 1912 | Izmail Sreznevsky | public domain in the US; author dates not all verified |  |
| Old Latvian | Lettus | 1638 | Georg Mancelius (d. 1654) | public domain, verified | [source](https://books.google.com/books?id=OMZiAAAAcAAJ) |
| Old Latvian | Lettisches Lexikon | 1789 | Gotthard Friedrich Stender | public domain in the US; author dates not all verified | [source](https://www.digitale-sammlungen.de/de/view/bsb10589442) |
| Old Lithuanian | Dictionarium trium linguarum | 1642 | Konstantinas Sirvydas (d. 1631) | public domain, verified |  |
| Old Lithuanian | Beiträge zur Geschichte der litauischen Sprache auf Grund litauischer Texte des XVI. und XVII. Jahrhunderts | 1877 | Adalbert Bezzenberger (d. 1922) | public domain, verified |  |
| Old Lithuanian | Dictionarium trium lingvarum | 1713 | Konstantinas Sirvydas; Jonas Jaknavičius, associated preface | public domain in the US; author dates not all verified | [source](https://elibrary.mab.lt/items/d03aae8c-0c85-4518-9b99-1756bcc511d3) |
| Old Lithuanian | Vocabularium Litthuanico-Germanicum et Germanico-Litthuanicum | 1730 | Friedrich Wilhelm Haack | public domain in the US; author dates not all verified | [source](https://books.google.de/books?id=wxcJAAAAQAAJ) |
| Old Lithuanian | Wörterbuch der littauischen Sprache (II. Theil: Littauisch-deutsches Wörterbuch) | 1883 | Friedrich Kurschat | public domain in the US; author dates not all verified | [source](https://archive.org/details/worterbuchderli00kursgoog) |
| Old Prussian | Thesaurus linguae Prussicae | 1873 | Georg Heinrich Ferdinand Nesselmann (d. 1881) | public domain, verified | [source](https://books.google.com/books?id=xv_BWClWnvwC) |
| Old Prussian | Die altpreußischen Sprachdenkmäler: Wörterverzeichnis | 1910 | Reinhold Trautmann (d. 1951) | public domain, verified | [source](https://books.google.com/books?id=XDcTAQAAMAAJ) |
| Old Prussian | Die altpreussischen Sprachdenkmäler: Einleitung, Texte, Grammatik, Wörterbuch | 1910 | Reinhold Trautmann (d. 1951) | public domain, verified | [source](https://archive.org/details/diealtpreussisch00trau) |
| Proto Balto Slavic | Wiktionary entries for Proto Balto Slavic, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Proto-Balto-Slavic/kaikki.org-dictionary-ProtoBaltoSlavic.jsonl) · fetched |
| Proto Slavic | Wiktionary entries for Proto Slavic, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Proto-Slavic/kaikki.org-dictionary-ProtoSlavic.jsonl) · fetched |

## Armenian

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Classical Armenian | A New Dictionary Armenian-English | 1875 | Matthias Bedrossian | open license, verified | [source](https://github.com/steps-re/grabar-open-data) [scan](https://archive.org/details/ANewDictionaryArmenian-english) |
| Classical Armenian | Armenische Grammatik, I: Armenische Etymologie | 1897 | Heinrich Hübschmann (d. 1908) | public domain, verified | [source](https://archive.org/details/ArmenischeGrammatik/) |
| Classical Armenian | Nor baṙgirkʿ haykazean lezui | 1836 | Gabriēl Awetikʿean; Xačʿatur Siwrmēlean; Mkrticʿ Awgerean | public domain in the US; author dates not all verified | [source](http://nayiri.com/imagedDictionaryBrowser.jsp?dictionaryId=26&pageNumber=23) |
| Classical Armenian | Dictionnaire arménien-français | 1861 | Ambroise Calfa | public domain in the US; author dates not all verified |  |
| Classical Armenian (Grabar) | Armenische Grammatik. I. Theil: Armenische Etymologie | 1897 | Heinrich Hübschmann (d. 1908) | public domain, verified |  |
| Classical Armenian (Grabar) | A Dictionary, English and Armenian / Armenian and English | 1825 | Paschal Aucher (Haroutiun Awgerean); John Brand (d. 1856) | public domain in the US; author dates not all verified |  |
| Classical Armenian (Grabar) | Nor Bargirk‘ Haykazean Lezui (Նոր բառգիրք Հայկազեան լեզուի) | 1837 | Gabriel Avetikian; Khachatur Siurmelian; Mkrtich Avgerian | public domain in the US; author dates not all verified |  |
| Old Armenian | Wiktionary entries for Old Armenian, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Old%20Armenian/kaikki.org-dictionary-OldArmenian.jsonl) · fetched |

## Albanian

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Albanian | Lexikon tēs Alvanikēs glōssēs (Λεξικόν τῆς ἀλβανικῆς γλώσσης) | 1904 | Kostandin Kristoforidhi | public domain in the US; author dates not all verified |  |
| Albanian, including historical material | Etymologisches Wörterbuch der albanesischen Sprache | 1891 | Gustav Meyer (d. 1900) | public domain, verified | [source](https://archive.org/details/etymologischesw00meyegoog) |
| Old Albanian | Dictionarium Latino-Epiroticum | 1635 | Frang Bardhi (d. 1643) | public domain, verified | [source](https://books.google.com/books?id=EPtJAAAAcAAJ) |

## Other

| Language | Work | Year | Authors | Status | Where |
|---|---|---|---|---|---|
| Proto Indo European | Wiktionary entries for Proto Indo European, extracted by kaikki.org |  |  | open license, verified | [source](https://kaikki.org/dictionary/Proto-Indo-European/kaikki.org-dictionary-ProtoIndoEuropean.jsonl) · fetched |

## Excluded

These were proposed and checked, and fall outside the rule. The reason is given for each.

| Language | Work | Year | Why |
|---|---|---|---|
| Proto-Indo-European | UT Austin LRC Indo-European Lexicon (IELEX) / Gerhard Köbler Indogermanisches Wörterbuch / StarLing PIE |  | Excluded: none of IELEX (UT Austin), Köbler's Indogermanisches Wörterbuch, or StarLing (Tower of Babel) carry an OSI/CC0/CC BY open license. |
| Proto-Indo-European | Vergleichendes Wörterbuch der indogermanischen Sprachen | 1927 | Later volumes exceed 1930; Pokorny died in 1970. Bibliographic and death evidence: https://www.dib.ie/biography/pokorny-julius-a7401 |
| Proto-Indo-European | Indogermanisches etymologisches Wörterbuch | 1959 | Fails both A cutoffs. Online accessibility and adaptations do not establish an open license for the underlying dictionary. |
| Hittite | A Hittite Glossary | 1931 | Excluded under rule A: published in 1931/1936 (after the 1930 cutoff), even though Sturtevant died in 1952. |
| Hittite | The Hittite Dictionary of the Oriental Institute of the University of Chicago | 1989 | Free PDFs, but NC and ND exclude B. Editors vary by volume; complete roster and death years UNVERIFIED. |
| Lycian | Die einheimischen Namen der Lykier | 1913 | Excluded: Sundwall died in 1966 (not before 1956). |
| Lydian | Sardis VI.1: Lydian Inscriptions (Part I) | 1916 | Excluded: Littmann died in 1958 (not before 1956). |
| Tocharian A | Dictionary and Thesaurus of Tocharian A | 2023 | Modern publisher dictionary; no qualifying reuse grant verified. |
| Tocharian A and B | CEToM (A Comprehensive Edition of Tocharian Manuscripts) |  | Excluded: University of Vienna site explicitly reserves all rights. |
| Avestan | Old Avestan Dictionary | 2024 | Free-access publication located, but an explicit qualifying reuse license was not verified. |
| Buddhist Hybrid Sanskrit | Buddhist Hybrid Sanskrit Dictionary | 1953 | Fails A's publication cutoff; NC excludes B. |
| Middle Persian | A Concise Pahlavi Dictionary | 1971 | Fails A's publication cutoff; no qualifying B grant found. |
| Old Persian | Old Persian: Grammar, Texts, Lexicon | 1950 | Excluded: published in 1950/1953 (after the 1930 cutoff), even though Kent died in 1952. |
| Pali | Digital Pāḷi Dictionary |  | SQLite, MDict, GoldenDict and other distributions. NC excludes B. |
| Pali | The Pali Text Society's Pali-English Dictionary | 1921 | Stede's 1958 death fails A; NC fails B. Some secondary references give an inconsistent death year; the linked biographical source supports 1958. |
| Pali | The Pali Text Society's Pali-English Dictionary | 1925 | Excluded: William Stede died in 1958 (not before 1956), and digital versions (DSAL, Buddhadust, DPD bundles) carry Pali Text Society copyright or CC BY-NC restrictions. |
| Prakrits | Pāia-sadda-mahaṇṇavo | 1928 | Excluded under rule A pending verification: Hargovind Das T. Sheth's death year could not be confirmed (UNVERIFIED), so pre-1956 death is unconfirmed; DSAL online version has no explicit open license. |
| Sanskrit | Wilson Sanskrit-English Dictionary: Cologne encoding | 1832 | Encoding excluded; printed book separately qualifies under A. |
| Sanskrit | Yates Sanskrit-English Dictionary: Cologne encoding | 1846 | Encoding excluded; printed book separately qualifies under A. |
| Sanskrit | Bopp Glossarium Sanscritum: Cologne encoding | 1847 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Monier-Williams English-Sanskrit Dictionary: Cologne encoding | 1851 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Böhtlingk–Roth Sanskrit-Wörterbuch: Cologne encoding | 1855 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Goldstücker Sanskrit-English Dictionary: Cologne encoding | 1856 | Encoding excluded; printed book separately qualifies under A. |
| Sanskrit | Benfey Sanskrit-English Dictionary: Cologne encoding | 1866 | Encoding excluded; printed book separately qualifies under A. |
| Sanskrit | Dictionnaire classique sanscrit-français | 1866 | Encoding is NC; printed edition not cleared under A because contributor death evidence is incomplete. Author is Émile, not Eugène Burnouf. |
| Sanskrit | Monier-Williams 1872 Sanskrit-English Dictionary: Cologne encoding | 1872 | Encoding excluded; printed book separately qualifies under A. |
| Sanskrit | Vācaspatyam: Cologne encoding | 1873 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Borooah English-Sanskrit Dictionary: Cologne encoding | 1877 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Böhtlingk Sanskrit-Wörterbuch in kürzerer Fassung: Cologne encoding | 1879 | Do not confuse with the separately licensed PWKVN additions. |
| Sanskrit | Śabdakalpadruma | 1886 | Original work appeared 1821–1851, but the digitized revised edition requires the revisers' death dates. Remaining volume links are in the header. |
| Sanskrit | Cappeller Sanskrit-Wörterbuch: Cologne encoding | 1887 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Apte 1890 Practical Sanskrit-English Dictionary: Cologne encoding | 1890 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Cappeller Sanskrit-English Dictionary: Cologne encoding | 1891 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Macdonell Practical Sanskrit Dictionary: Cologne encoding | 1893 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Monier-Williams 1899 Sanskrit-English Dictionary: Cologne encoding | 1899 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Śabdasāgara | 1900 | Encoding is NC; author death and complete posthumous editorial responsibility UNVERIFIED. |
| Sanskrit | Index to Names in the Mahabharata: Cologne encoding | 1904 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Schmidt Nachträge: Cologne encoding | 1928 | Encoding excluded; printed edition separately qualifies under A. |
| Sanskrit | Dictionnaire sanskrit-français | 1932 | Fails A's publication cutoff; NC excludes B. |
| Sanskrit | The Purāṇa Index | 1951 | Specialized names/subjects reference, not a general dictionary. Exact scan and death year UNVERIFIED. |
| Sanskrit | The Practical Sanskrit-English Dictionary, revised edition | 1957 | Not interchangeable with the 1890 AP90 edition; the header records publisher restrictions. |
| Sanskrit | The Student's English-Sanskrit Dictionary | 1964 | The actual source header identifies 1964; do not infer an early edition from the author's death date. |
| Sanskrit | Kṛdantarūpamālā | 1965 | Lexical/grammatical reference for derived forms; exact scans and death years UNVERIFIED. |
| Sanskrit | Sanskrit Names of Plants | 1974 | Specialized botanical vocabulary; exact scans and death years UNVERIFIED. |
| Sanskrit | Personal and Geographical Names in the Gupta Inscriptions | 1978 | Specialized onomastic lexicon; exact scan and death year UNVERIFIED. |
| Sanskrit; Indian epigraphic languages | Indian Epigraphical Glossary | 1966 | Exact scan and author death year UNVERIFIED; NC excludes B. |
| Vedic Sanskrit | Grassmann Wörterbuch zum Rig-Veda: Cologne encoding | 1873 | Encoding excluded; printed edition separately qualifies under A. |
| Vedic Sanskrit | Vedic Index: Cologne encoding | 1912 | Encoding excluded; printed edition separately qualifies under A. |
| Ancient Greek | Bailly 2020 | 2020 | PDF and dictionary conversions. This exclusion concerns the modern digital edition; an earlier printed Bailly edition needs its own contributor and scan audit. |
| Mycenaean Greek | DAMOS: Database of Mycenaean at Oslo |  | Corpus with lexical annotations, not a full dictionary. Content's NC restriction excludes B; GPL licensing of software does not license the data. Project description: https://damos.hf.uio.no/about/database/ |
| Mycenaean Greek | DĀMOS (Database of Mycenaean at Oslo) |  | Excluded: licensed under CC BY-NC-SA 4.0 (non-commercial restriction). |
| Latin | Dictionnaire illustré latin-français (Gaffiot 2016) | 1934 | Excluded: 1934 print edition is after 1930, and Gréco's 2016 digitization is licensed under CC BY-NC-ND 4.0 (non-commercial, no-derivatives). |
| Latin | Gaffiot 2016 | 2016 | NC and ND exclude this edition. License corroboration: https://www.raycast.com/davidyannick/gaffiot . Exact primary wording and death years UNVERIFIED. |
| Medieval Latin | Du Cange: École nationale des chartes electronic edition | 1883 | NC/ND transcription excluded. Exact license wording and complete revised-edition contributor audit UNVERIFIED; original 1678 edition is separately listed under A. |
| Medieval Latin | Glossarium mediae et infimae latinitatis (École nationale des chartes edition) | 1887 | The ENC digital edition (ducange.enc.sorbonne.fr) is excluded due to CC BY-NC-ND. Note that the 1710 CAMENA edition (uni-mannheim.de) and SourceForge 'ducange' XML project exist, though exact license details for the SourceForge XML and Favre's death year were not fully verified. |
| Lepontic; Cisalpine Celtic | Lexicon Leponticum |  | Provisional exclusion pending clarification of contradictory terms. Third-party images have separate rights. |
| Middle Welsh | Geiriadur Prifysgol Cymru (GPC) |  | Excluded: proprietary copyright; commercial reproduction or redistribution prohibited without prior permission. |
| Old Cornish; Middle Cornish | Lexicon Cornu-Britannicum: BSB hosted scan | 1865 | Underlying book separately qualifies under A. |
| Old Irish | Lexique étymologique de l'irlandais ancien | 1959 | Excluded: published after 1930 and Vendryes died in 1960 (not before 1956). |
| Old Irish | eDIL (Electronic Dictionary of the Irish Language) | 1976 | Excluded: covers Old and Middle Irish, but print fascicles continued until 1976 (copyright held by Royal Irish Academy) and digital subsets carry non-commercial (NC) terms. |
| Old Irish; Middle Irish | Electronic Dictionary of the Irish Language (eDIL) |  | Free consultation does not establish an open data license. Current edition, complete editorial roster and qualifying reuse grant UNVERIFIED; bibliographic description: https://libguides.tcd.ie/az/databases |
| Middle High German | Mittelhochdeutsches Wörterbuch, volume 1: BSB hosted scan | 1854 | Excludes this delivery's terms from B; the underlying printed edition remains listed under A. |
| Old Frisian | Altfriesisches Lesebuch: glossary | 1903 | Provisional exclusion: the project's public-domain assertion does not supply the author death evidence required by A. |
| Old Frisian | Altfriesisches Wörterbuch | 1925 | Author died in 1956, not before 1956, so fails the specified A test. Later revisions require their own assessment. |
| Old High German | Althochdeutsches Wörterbuch (online) |  | Excluded: living/contemporary author copyright with no open license stated; free for personal/academic consultation only. |
| Old Norse | Dictionary of Old Norse Prose (ONP / Ordbog over det norrøne prosasprog) |  | Excluded: ongoing academic project (onp.ku.dk) without an OSI/CC0/CC BY open-data license. |
| Old Saxon | Altsächsisches Elementarbuch / Altsächsisches Wörterbuch | 1921 | Excluded: Holthausen died in 1956 (not before 1956), so his works fail the life+70 public domain threshold; the 1954 Wörterbuch also fails the pre-1930 rule. |
| Old Saxon | Vollständiges Wörterbuch zum Heliand und zur altsächsischen Genesis | 1925 | Excluded: Sehrt died in 1986 (not before 1956). |
| Old Church Slavonic | GORAZD (Digital Portal of Old Church Slavonic / Slovník jazyka staroslověnského) |  | Excluded: licensed under CC BY-NC 3.0 (non-commercial). |
| Old Latvian | Lettisch-deutsches Wörterbuch (Latviešu valodas vārdnīca) | 1932 | Excluded: Endzelīns died in 1961 (not before 1956), and Vols 3–4 appeared in 1927–1932 (after 1930). |
| Old Latvian | Latviešu valodas vēsturiskā vārdnīca | 2016 | Sixteenth- and seventeenth-century Latvian. Website's 24 January 2025 count. An open license for other Tēzaurs resources does not establish this dictionary's license. |
| Old Lithuanian | Dictionarium trium lingvarum: hosted 1713 scan | 1713 | Hosted reproduction excluded from B; underlying printed edition separately listed under A. |
| Classical Armenian (Grabar) | New Dictionary Armenian-English | 1879 | Excluded under rule A pending verification: Matthias Bedrossian's death year could not be confirmed in search results (do not confuse with Soviet writer Madat Petrosian, 1867–1944). Scans confirmed on archive.org. |
| Classical Armenian; Modern Armenian | Calfa enriched Armenian lexical databases |  | Includes material from NBHL, Bedrossian, Calfa, Jaxjaxean and Acharian. Modern encoding is NC even where source books are public domain; exact release date UNVERIFIED. |
