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

{{total}} records:

{{counts}}
