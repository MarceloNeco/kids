// LG TV shortcuts (tv-lg*/): each folder is a small webOS app that only opens a page of the site.
// Run from the repository root: node --test teste/tv-lg.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const APPS = fs.readdirSync(root).filter((d) => /^tv-lg/.test(d) && fs.statSync(path.join(root, d)).isDirectory()).sort();

test('there are LG TV shortcuts', () => {
  assert.ok(APPS.length >= 4, 'tv-lg folders: ' + APPS.join(', '));
});

test('each shortcut is a valid webOS app: appinfo.json, its page and both icons exist; ids are unique', () => {
  const ids = new Set();
  for (const d of APPS) {
    const info = JSON.parse(read(d + '/appinfo.json'));
    assert.match(info.id, /^br\.com\.solverone\./, d + ': id');
    assert.ok(!ids.has(info.id), d + ': repeated id ' + info.id); ids.add(info.id);
    assert.equal(info.type, 'web', d + ': type');
    assert.match(info.version, /^\d+\.\d+\.\d+$/, d + ': version');
    assert.ok(info.title && info.title.length > 2, d + ': title');
    for (const k of ['main', 'icon', 'largeIcon']) assert.ok(fs.existsSync(path.join(root, d, info[k])), d + ': ' + k + ' ' + info[k]);
    assert.ok(fs.existsSync(path.join(root, d, 'LEIA-ME.md')), d + ': LEIA-ME.md');
  }
});

test('each shortcut opens a page that exists in this repository (or the Portal TV shortcuts)', () => {
  for (const d of APPS) {
    const html = read(d + '/' + JSON.parse(read(d + '/appinfo.json')).main);
    const m = /location\.replace\(\s*['"]([^'"]+)['"]/.exec(html);
    assert.ok(m, d + ': opens a page with location.replace');
    const u = new URL(m[1]);
    assert.equal(u.protocol + '//' + u.host, 'https://solverone.com.br', d + ': opens the platform address');
    assert.ok(!/[?&](key|token|senha)=/i.test(u.search), d + ': nothing secret in the address');
    if (!u.pathname.startsWith('/kids/')) continue;
    let p = u.pathname.slice('/kids/'.length);
    if (!p || p.endsWith('/')) p += 'index.html';
    assert.ok(fs.existsSync(path.join(root, p)), d + ': ' + u.pathname + ' exists here');
  }
});
