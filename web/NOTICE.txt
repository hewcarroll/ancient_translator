# Notices

The code in this repository is Copyright (c) 2026 Hew Carroll and is released under the MIT License in [LICENSE](https://github.com/hewcarroll/ancient_translator/blob/main/LICENSE).

## Dictionary data

The engine is built from two machine-readable dictionaries. `tools/fetch_sources.mjs` downloads them from the npm registry at pinned versions and checks each against its published sha512 hash. The packages themselves are not stored in this repository, but the web data (`web/data/voluspa.json`) contains entries derived from them.

| Package | Version | Digitization of |
| --- | --- | --- |
| [old-icelandic-zoega](https://www.npmjs.com/package/old-icelandic-zoega) | 1.2.5 | Geir T. Zoëga, *A Concise Dictionary of Old Icelandic* (Oxford: Clarendon Press, 1910) |
| [cleasby-vigfusson-dictionary](https://www.npmjs.com/package/cleasby-vigfusson-dictionary) | 1.0.17 | Richard Cleasby and Gudbrand Vigfusson, *An Icelandic-English Dictionary* (Oxford: Clarendon Press, 1874) |

Both packages carry the following license.

```
MIT License

Copyright (c) 2020 Sampo Silvennoinen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Public-domain works

Every printed work the project draws on meets two tests: it was published in 1930 or earlier, and its author or editor died before 1956. A work that meets both is in the public domain in the United States and in countries where copyright lasts for the author's life plus 70 years. [docs/SOURCES.md](https://github.com/hewcarroll/ancient_translator/blob/main/docs/SOURCES.md) gives the scan and the pages used for each.

| Work | Published | Author or editor died | Used for |
| --- | --- | --- | --- |
| Finnur Jónsson, *Sæmundar-Edda. Eddukvæði* | Reykjavík, 1905 | 1934 | The Norse text |
| Geir T. Zoëga, *A Concise Dictionary of Old Icelandic* | Oxford, 1910 | 1928 | Forms and senses |
| Richard Cleasby and Gudbrand Vigfusson, *An Icelandic-English Dictionary* | Oxford, 1874 | 1847 and 1889 | Forms, senses, quotations |
| Henry Sweet, *An Icelandic Primer* | Oxford, 1886 | 1912 | Grammar rules |
| Adolf Noreen, *Altisländische und altnorwegische Grammatik*, 3rd ed. | Halle, 1903 | 1925 | Grammar rules |
| Benjamin Thorpe, *Edda Sæmundar hinns Fróða* | London, 1866 | 1870 | Witness translation |
| Gudbrand Vigfusson and F. York Powell, *Corpus Poeticum Boreale*, vol. 1 | Oxford, 1883 | 1889 and 1904 | Witness translation |
| Henry Adams Bellows, *The Poetic Edda* | New York, 1923 | 1939 | Witness translation and notes |
