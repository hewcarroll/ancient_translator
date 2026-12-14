// Read Zoëga's forms note (the leading parenthesis of an entry) into slots.
//
// Nouns:  "(-s, -ar)"                      gen. sg., nom. pl. as endings
//         "(gen. -s, dat. jötni; pl. jötnar)" labelled cells, endings or full forms
//         "(gen. magar, dat. megi; pl. megir, acc. mögu)"
// Verbs:  "(bið; bað, báðum; beðinn)"       strong: pres. sg.; pret. sg., pret. pl.; past part.
//         "(-ða, -ðr)"  "(-dda, -ddr)"      weak: pret. 1 sg., past part. as endings
//         "(að)"                            weak, -aði class
//         "(man, munda, munaðr)"            pres., pret., past part.
// Alternatives "x or y", "x and y" and "x (y)" are all kept.

const alts = (s) => s.split(/\s+(?:or|and)\s+|\s*\(\s*|\s*\)\s*/).map((x) => x.trim().replace(/[.,;]$/, '')).filter(Boolean);

export function readNounNote(note) {
  const cells = {};          // key "gen.sg" -> [values]; a value starting with "-" is an ending
  let num = 'sg';
  let unlabeled = 0;
  let carry = null;     // "gen., dat. and acc. föður": labels with no value carry to the next part
  for (const group of note.split(';')) {
    for (let part of group.split(',')) {
      part = part.trim();
      if (!part || part === '&c.' || part === '&c') continue;
      let label = null;
      const m = part.match(/^((?:(?:nom|acc|dat|gen)\.(?:\s+and\s+)?|pl\.\s*|sing\.\s*|sg\.\s*)+)\s*(.*)$/);
      if (m) {
        const labels = m[1];
        if (/pl\./.test(labels)) num = 'pl';
        if (/sing\.|sg\./.test(labels)) num = 'sg';
        const cases = [...labels.matchAll(/(nom|acc|dat|gen)\./g)].map((x) => x[1]);
        label = cases.length ? cases : ['nom'];
        if (carry) { label = [...carry, ...label]; carry = null; }
        part = m[2];
        if (!part) { carry = label; continue; }
      } else {
        // Unlabelled endings: first gen. sg., second nom. pl., as the entries show
        // (steinn "(-s, -ar)", unnr "(gen. -ar, pl. -ir)" labels the same two).
        label = [unlabeled === 0 ? 'gen' : 'nom'];
        if (unlabeled === 1) num = 'pl';
        unlabeled++;
      }
      if (!part) continue;
      for (const c of label) (cells[`${c}.${num}`] ??= []).push(...alts(part));
    }
  }
  return cells;
}

export function readVerbNote(note) {
  const n = note.trim();
  const extraPret = [...n.matchAll(/pret\.\s+also\s+([\p{L}]+)/gu)].map((m) => m[1]);
  if (/^að(?!\p{L})/u.test(n)) return { type: 'weak2', extraPret };
  const groups = n.split(';').map((g) => g.split(',').map((x) => x.trim()).filter(Boolean));
  const flat = groups.flat();
  if (flat.every((x) => x.startsWith('-') || x.startsWith('~') || /^að(?!\p{L})/u.test(x)))
    return { type: 'weak', pret: alts(flat[0] ?? ''), pp: alts(flat[1] ?? '') };
  if (groups.length >= 3)
    return { type: 'strong', pres: alts(groups[0][0] ?? ''), pret: alts(groups[1][0] ?? ''),
      pretPl: alts(groups[1][1] ?? ''), pp: alts(groups[2][0] ?? '') };
  if (groups.length === 1 && flat.length >= 3)
    return { type: 'mixed', pres: alts(flat[0]), pret: alts(flat[1]), pp: alts(flat[2]) };
  if (groups.length === 2)
    return { type: 'strong', pres: alts(groups[0][0] ?? ''), pret: alts(groups[1][0] ?? ''),
      pretPl: alts(groups[1][1] ?? ''), pp: [] };
  return { type: 'unread', text: n };
}
