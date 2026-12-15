// Every page names a tab icon, and the file it names exists. Without one, browsers ask for
// /favicon.ico, which the app does not have, and log a 404 on every page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = join(ROOT, 'web');

// The icon a page's <head> names, resolved against the page's own folder under web/, or null.
function iconOf(html, pageDir) {
  const head = html.split(/<\/head>/i)[0];
  const link = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).find((l) => /\brel="(?:shortcut )?icon"/i.test(l));
  const href = link?.match(/\bhref="([^"]+)"/i)?.[1];
  // A root path or a full address would tie the app to one host, so only a relative href counts.
  if (!href || /^(?:[a-z]+:|\/)/i.test(href)) return null;
  return posix.normalize(posix.join(pageDir, href));
}

// The translator page sits in web/, and the template makes a page one folder down, web/<text>/.
const pages = [
  { name: 'web/index.html', html: readFileSync(join(WEB, 'index.html'), 'utf8'), dir: '.' },
  { name: 'tools/templates/text.html', html: readFileSync(join(ROOT, 'tools/templates/text.html'), 'utf8'), dir: 'voluspa' },
];

for (const p of pages) {
  test(`${p.name} names a tab icon that exists`, () => {
    const icon = iconOf(p.html, p.dir);
    assert.ok(icon, 'no <link rel="icon"> with a relative href in the head');
    assert.ok(!icon.startsWith('..'), `the icon ${icon} is outside web/`);
    const file = join(WEB, icon);
    assert.ok(existsSync(file), `web/${icon} does not exist`);
    const svg = readFileSync(file, 'utf8');
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*viewBox="[^"]+"/, 'not a standalone SVG with a viewBox');
    assert.match(svg, /<\/svg>\s*$/);
  });
}

test('control: a head without an icon, or with one outside the page head, is caught', () => {
  assert.equal(iconOf('<head><link rel="stylesheet" href="app.css"></head>', '.'), null);
  assert.equal(iconOf('<head></head><body><link rel="icon" href="x.svg"></body>', '.'), null);
  assert.equal(iconOf('<head><link rel="icon" href="/favicon.svg"></head>', '.'), null);
  assert.equal(iconOf('<head><link rel="icon" href="../favicon.svg"></head>', 'voluspa'), 'favicon.svg');
});
