"""Corrections to the OCR of Bellows (1923) Voluspo, from a proof of every stanza against the
page images (archive.org poeticedda00belluoft, PDF pp. 37-60), done 2026-12-11.
Run: python3 -I fix_bellows.py  (reads EN_Bellows1923.raw.txt, writes ../EN_Bellows1923.txt)"""
import re, os
here = os.path.dirname(os.path.abspath(__file__))
LAC = '.  .  .  .  .  .  .  .  .     .  .  .  .  .  .  .  .  .'   # Bellows's dotted line: lines lost
EDITS = {  # stanza: [(old, new), ...]; old must occur exactly once in that stanza
 3: [('Of old was the age when', 'Of old was the age   when'), ('Sea nor cool waves nor', 'Sea nor cool waves   nor'),
     ('Earth had not been, nor', 'Earth had not been,   nor'), ('But a yawning gap, and', 'But a yawning gap,   and')],
 4: [('stones of earth.', 'stones of earth,')],
 5: [('might was his.', 'might was his,')],
 6: [('Names then gave they to', 'Names then gave they   to'), ('Morning they named, and the waning moon.', 'Morning they named,   and the waning moon,')],
 8: [('at tables.', 'at tables,'), ('know, —', 'know,—'), ('maids three.', 'maids three,')],
 9: [('council held.', 'council held,')],
 10: [('dwarfs,. ^', 'dwarfs,')],
 12: [('Nyrath, —', 'Nyrath,—'), ('told —', 'told—'), ('Rathsvith —', 'Rathsvith—')],
 13: [('Hombori', 'Hornbori'), ('Fraeg', 'Fræg')],
 14: [('Lof ar', 'Lofar')],
 18: [('motion, nor', 'motion,   nor'), ('Othin, sense gave Honir', 'Othin,   sense gave Hönir'), ('Lothur and', 'Lothur   and')],
 20: [('next, —', 'next,—'), ('scored, —', 'scored,—')],
 21: [('her, —', 'her,—')],
 24: [('tribute give.', 'tribute give,')],
 25: [('assembly-seats.', 'assembly-seats,'), ('air had filled.', 'air had filled,'), ('giants*', "giants'")],
 26: [('Thor, —', 'Thor,—'), ('hears, —', 'hears,—')],
 30: [('magic wisdom;', 'magic wisdom;\n' + LAC)],
 35: [('In the wet', 'in the wet')],
 36: [('river Slith.', 'river Slith.\n' + LAC + '\n' + LAC)],
 39: [('murderers too.', 'murderers too,')],
 42: [('bird-wood crowed.', 'bird-wood crowed,')],
 45: [('earth, with', 'earth,   with'), ('Axe- time', 'Axe-time'), ('men each', 'men   each')],
 46: [('is aloft.', 'is aloft,')],
 47: [('give heed.', 'give heed,')],
 52: [('battle-gods shone', 'battle-gods   shone'), ('sundered, the', 'sundered,   the'), ('Hel-way, and', 'Hel-way,   and')],
 53: [('Hlin yet another hurt.', 'Hlin   yet another hurt,'), ('fares to fight', 'fares   to fight')],
 55: [('heaven above;', 'heaven above;\n' + LAC)],
 56: [('earth, —', 'earth,—'), ('flee; —', 'flee;—')],
 57: [('black, earth', 'black,   earth'), ('steam and', 'steam   and'), ('high about', 'high   about')],
 59: [('see the earth', 'see   the earth'), ('eagle flies.', 'eagle flies,')],
 60: [('meet together.', 'meet together,')],
 61: [('days of old,', 'days of old,\n' + LAC)],
 62: [('unsowed bear ripened fruit.', 'unsowed   bear ripened fruit,'), ('better, and', 'better,   and'),
      ('dwell in', 'dwell   in'), ('gods: would', 'gods:   would')],
 63: [('Honir', 'Hönir'), ('prophetic wand,', 'prophetic wand,\n' + LAC)],
 65: [('lands he rules.', 'lands he rules.\n' + LAC + '\n' + LAC)],
 66: [('Nithho^', 'Nithhogg'), ('NithafjoU', 'Nithafjoll')],
}
raw = open(os.path.join(here, 'EN_Bellows1923.raw.txt'), encoding='utf-8').read()
st = {int(n): b.strip('\n').split('\n') for n, b in re.findall(r'^## (\d+)\n(.*?)(?=^## |\Z)', raw, re.S | re.M)}
for n, lines in st.items():
    out = []
    for ln in lines:
        ln = re.sub(r'\s+([;:?!,])', r'\1', ln).replace(' ,', ',')
        # a wrapped line: lowercase start, one or two words, no caesura -> belongs to the line above
        if out and re.match(r'^[a-z]', ln) and len(ln.split()) <= 2 and '   ' not in ln:
            out[-1] = out[-1] + ' ' + ln
        else:
            out.append(ln)
    text = '\n'.join(out)
    for old, new in EDITS.get(n, []):
        assert text.count(old) == 1, (n, old, text)
        text = text.replace(old, new)
    st[n] = text
hdr = ('# Voluspo, translated by Henry Adams Bellows, The Poetic Edda (New York: American-Scandinavian\n'
       '# Foundation, 1923), pp. 1-27. Scan: archive.org/details/poeticedda00belluoft. Bellows d. 1939;\n'
       '# public domain in the US (pub. 1923) and in life+70 countries.\n'
       '# OCR text, every stanza proofed against the page images; corrections in ocr/fix_bellows.py.\n'
       "# Three spaces = Bellows's caesura gap. A dotted line is Bellows's own mark for lost lines.\n"
       "# Stanza numbers are Bellows's, NOT Finnur Jonsson's: see concordance.tsv.\n\n")
open(os.path.join(here, '..', 'EN_Bellows1923.txt'), 'w', encoding='utf-8').write(hdr + ''.join(f'## {n}\n{st[n]}\n\n' for n in sorted(st)))
print('ok', len(st), 'stanzas')
