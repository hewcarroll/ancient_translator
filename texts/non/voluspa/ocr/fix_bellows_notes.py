"""Clean Bellows's (1923) notes to Voluspo: split notes the extractor merged, and fix OCR errors
spotted by reading. NOT proofed line by line against the images (the verse was); quote with care.
Run: python3 -I fix_bellows_notes.py  (reads EN_Bellows1923_notes.raw.txt, writes ../EN_Bellows1923_notes.txt)"""
import re, os
here = os.path.dirname(os.path.abspath(__file__))
FIX = [('Rtgsthula', 'Rigsthula'), ('HoflFory', 'Hoffory'), ('Yaivning', 'Yawning'), ('Eddie ', 'Eddic '),
       ('Sigrdriftimol', 'Sigrdrifumol'), ('^"d notes', 'and notes'), ('•world', 'world'), ('In stanza i ', 'In stanza 1 '),
       ('stanza u.', 'stanza 11.'), ('ivarder', 'warder'), ('Honae of the Wind', 'Home of the Wind'), ('tlie ', 'the '),
       ('Gritnnismol', 'Grimnismol'), ("0th' s bride", "Oth's bride"), ("The 'luar:", 'The war:'), ('cf .', 'cf.'),
       ('Mead- Wolf', 'Mead-Wolf'), ('" : ', '": '), (') : ', '): '), (' ; ', '; '), (' ;', ';'), ('Z6, and note', '26, and note')]
raw = open(os.path.join(here, 'EN_Bellows1923_notes.raw.txt'), encoding='utf-8').read()
notes = dict(re.findall(r'^## (\S+)\n(.*?)\n\n', raw, re.S | re.M))
for host, num in (('55', '56'), ('65', '66')):           # merged notes: split at ' N. '
    a, b = notes[host].split(f' {num}. ', 1)
    notes[host], notes[num] = a, b
out = []
for k in sorted(notes, key=lambda k: (k != 'pre', int(k.split('-')[0]) if k[0].isdigit() else 0)):
    t = notes[k]
    for a, b in FIX:
        t = t.replace(a, b)
    out.append(f'## {k}\n{t}\n')
hdr = ("# Bellows (1923), notes to Voluspo, keyed by BELLOWS's stanza numbers (see concordance.tsv).\n"
       "# OCR text; obvious errors fixed in ocr/fix_bellows_notes.py; not proofed line by line.\n"
       "# Bellows wrote no separate note for stanzas 11, 13, 16, 24 (his 10 covers the dwarf-names).\n\n")
open(os.path.join(here, '..', 'EN_Bellows1923_notes.txt'), 'w', encoding='utf-8').write(hdr + '\n'.join(out))
print(' '.join(k for k in notes))
