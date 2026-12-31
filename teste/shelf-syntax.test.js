// The shelf can be read by the browser: every script of the root parses, every tag of a script in index.html is whole and
// no file of the root keeps marks of a merge. Born on 31/Dec/2026: joining two versions ate the first letter of a line of sw.js
// ("ar PASTA") and the quick tests stayed green (spec docs/specs/testes-pecas-comuns.md).
// Run from the root of the repository: node --test teste/shelf-syntax.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const files = fs.readdirSync(root).filter(f => /\.(js|html|css|json|webmanifest|md)$/.test(f));

test('every script of the root parses', () => {
  const scripts = files.filter(f => f.endsWith('.js')); assert.ok(scripts.length > 20, 'too few scripts found');
  scripts.forEach(f => assert.doesNotThrow(() => new vm.Script(read(f), { filename: f }), f + ' does not parse'));
});

test('every script tag of the shelf page is whole', () => {
  const html = read('index.html'), named = (html.match(/script src=/g) || []).length, whole = (html.match(/<script src="[^"]+"[^>]*><\/script>/g) || []).length;
  assert.ok(whole > 10, 'too few scripts found'); assert.equal(named, whole, 'a script tag lost a piece');
});

test('no file of the root keeps marks of a merge', () => {
  files.forEach(f => assert.doesNotMatch(read(f), /^(<{7}|>{7}) /m, f + ' has marks of a merge'));
});
