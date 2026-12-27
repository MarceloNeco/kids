// Painted hair proof, files (spec docs/specs/estudio-prova-cabelo-pintado.md, CA-11).
// Run: node --test prova-cabelo/teste/painted-files.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..'), root = path.resolve(dir, '..');
const read = f => fs.readFileSync(f, 'utf8');

test('CA-11: a page of its own, off the shelf, with its pictures kept here', () => {
  for (const f of ['painted.html', 'painted.js', 'painted.css']) assert.ok(fs.existsSync(path.join(dir, f)), 'missing prova-cabelo/' + f);
  for (const f of ['painted.html', 'painted.js', 'painted.css']) {
    assert.ok(!/peluqueria\//.test(read(path.join(dir, f))), f + ' uses a file of the current game');
    assert.ok(!/purpurina[-a-z0-9]*\//.test(read(path.join(dir, f))), f + ' reaches into the folder of another game');
  }
  assert.ok(!/prova-cabelo/.test(read(path.join(root, 'catalogo.js'))) && !/prova-cabelo/.test(read(path.join(root, 'sw.js'))), 'the proof is on the shelf');
  for (const n of ['long-front', 'long-back', 'client-girl', 'client-girl-blink']) for (const ext of ['.webp', '.png']) {
    const f = path.join(dir, n + ext);
    assert.ok(fs.existsSync(f) && fs.statSync(f).size < 200000, n + ext + ' is missing or heavier than 200 kB');
  }
  const html = read(path.join(dir, 'painted.html'));
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">/);
  assert.match(html, /<script src="\.\.\/idioma\.js"><\/script>/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'script written inside the page');
  assert.ok(!/\sstyle=|<style/.test(html), 'style written inside the page');
  assert.ok(!/\son[a-z]+=/.test(html), 'event handler written inside the page');
  for (const m of html.matchAll(/data-t="([^"]*)"/g)) assert.equal(m[1].split('|').length, 3, 'text without the three languages: ' + m[1]);
});
