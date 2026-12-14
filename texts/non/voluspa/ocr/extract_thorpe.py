"""Split Thorpe's Voluspa (Project Gutenberg #14726) into numbered stanzas, plus its footnotes.
Run: python3 -I extract_thorpe.py pg14726.txt  (the plain text of gutenberg.org/ebooks/14726; writes ../EN_Thorpe1866.txt)"""
import re, os, sys
here = os.path.dirname(os.path.abspath(__file__))
src = open(sys.argv[1], encoding='utf-8').read()
start = src.index("VÖLUSPÂ. THE VALA'S PROPHECY.")
end = src.index('FOOTNOTES:', start)
body = src[start:end]
paras = re.findall(r'^(\d+)\. (.*?)(?=\n\n|\Z)', body, re.S | re.M)
fstart = end; fend = src.index('\n\n\n', src.index('[Footnote', fstart))
foot = re.findall(r'\[Footnote (\d+): (.*?)\]\n', src[fstart:fend + 1], re.S)
hdr = ("# The Vala's Prophecy, translated by Benjamin Thorpe, Edda Saemundar Hinns Frodha (London: Trubner, 1866).\n"
       "# Text: Project Gutenberg #14726, from the Norroena Society reprint (1906). Thorpe d. 1870; public domain.\n"
       "# Prose. Stanza numbers are THORPE's, from an older edition order: see concordance.tsv. He has no 63.\n"
       "# Bracketed [n] are his footnote markers; the notes follow at the end.\n\n")
out = ''.join(f"## {n}\n{re.sub(r'\s+', ' ', t).strip()}\n\n" for n, t in paras)
out += '# Thorpe\'s footnotes to the poem\n\n' + ''.join(f"[{n}] {re.sub(r'\s+', ' ', t).strip()}\n\n" for n, t in foot)
open(os.path.join(here, '..', 'EN_Thorpe1866.txt'), 'w', encoding='utf-8').write(hdr + out)
print(len(paras), 'stanzas:', ' '.join(n for n, _ in paras)); print(len(foot), 'footnotes:', ' '.join(n for n, _ in foot))
