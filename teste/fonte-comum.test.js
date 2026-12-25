// One shared copy of the Fredoka font at the root (spec docs/specs/fonte-comum.md).
// Run from the repository root: node --test teste/fonte-comum.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const games = fs.readdirSync(root).filter((g) => fs.existsSync(path.join(root, g, 'sw.js')) && fs.existsSync(path.join(root, g, 'estilo.css')));

test('CA-1: the font and its license live once, in fontes/ at the root', () => {
  assert.ok(fs.existsSync(path.join(root, 'fontes/fredoka.woff2')), 'missing fontes/fredoka.woff2');
  assert.ok(fs.existsSync(path.join(root, 'fontes/OFL.txt')), 'missing fontes/OFL.txt');
  const copies = games.filter((g) => fs.existsSync(path.join(root, g, 'fontes', 'fredoka.woff2')));
  assert.deepEqual(copies, [], 'game folders with their own copy: ' + copies.join(', '));
});

test('CA-2: every game that uses Fredoka loads ../fontes/fredoka.woff2 and keeps it on the device', () => {
  let n = 0;
  for (const g of games) {
    const css = read(g + '/estilo.css');
    if (!/fredoka\.woff2/.test(css)) continue;
    n++;
    assert.match(css, /url\(['"]?\.\.\/fontes\/fredoka\.woff2/, g + '/estilo.css must use ../fontes/fredoka.woff2');
    assert.match(read(g + '/sw.js'), /'\.\.\/fontes\/fredoka\.woff2'/, g + '/sw.js must keep ../fontes/fredoka.woff2');
  }
  assert.ok(n >= 20, 'expected at least 20 games with Fredoka, found ' + n);
});

test('CA-3: nobody points to a font inside another game folder or to an old copy', () => {
  const bad = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = dir ? dir + '/' + e.name : e.name;
      if (e.isDirectory()) { if (!['.git', 'node_modules', 'motor-pixel', 'docs'].includes(e.name)) walk(rel); continue; }
      if (!/\.(js|css|html)$/.test(e.name) || rel === 'teste/fonte-comum.test.js') continue;
      let s = read(rel).replace(/\.\.\/fontes\/fredoka\.woff2/g, '');
      if (rel === 'letra.js') s = s.replace("url('/kids/fontes/fredoka.woff2')", '');   // the shelf, one level up, uses the same single copy
      if (rel === 'sw.js') s = s.replace("'fontes/fredoka.woff2'", '');
      if (/fredoka\.woff2/.test(s)) bad.push(rel);
    }
  })('');
  assert.deepEqual(bad, [], 'Fredoka from somewhere other than ../fontes/: ' + bad.join(', '));
});
