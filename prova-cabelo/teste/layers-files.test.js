// Fourth hair proof, files (spec docs/specs/estudio-prova-camadas.md, CA-15).
// Run: node --test prova-cabelo/teste/layers-files.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..'), root = path.resolve(dir, '..');
const read = f => fs.readFileSync(f, 'utf8');

test('CA-15: a page of its own on the engine of the third proof, marked with three layers; the third proof has no mark; off the shelf', () => {
  assert.ok(fs.existsSync(path.join(dir, 'layers.html')), 'missing prova-cabelo/layers.html');
  const html = read(path.join(dir, 'layers.html')), salon = read(path.join(dir, 'salon.html'));
  assert.match(html, /<body data-layers="3">/);
  assert.ok(!/data-layers/.test(salon), 'the third proof is marked with layers');
  assert.match(html, /<link rel="stylesheet" href="salon\.css">/);
  assert.match(html, /<script src="salon\.js"><\/script>/);
  assert.match(html, /<script src="\.\.\/idioma\.js"><\/script>/);
  assert.equal((html.match(/<script/g) || []).length, 2, 'a script of its own');
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'script written inside the page');
  assert.ok(!/\sstyle=|<style/.test(html), 'style written inside the page');
  assert.ok(!/\son[a-z]+=/.test(html), 'event handler written inside the page');
  for (const m of html.matchAll(/data-(?:t|label)="([^"]*)"/g)) assert.equal(m[1].split('|').length, 3, 'text without the three languages: ' + m[1]);
  for (const id of ['scissors', 'tonic', 'undo', 'again', 'swap']) assert.match(html, new RegExp('<button type="button" id="' + id + '"[^>]*data-label="[^"|]+\\|[^"|]+\\|[^"|]+"'), 'the button ' + id + ' has no name in the three languages');
  // everything but the title, the mark, the comment and the hint is the page of the third proof
  const strip = s => s.replace(/<title>[^<]*<\/title>/, '').replace(/<body[^>]*>/, '<body>').replace(/<!--[^>]*-->/, '').replace(/<p id="hint"[^>]*><\/p>/, '');
  assert.equal(strip(html), strip(salon), 'the page is not the page of the third proof');
  assert.ok(!/layers\.html/.test(read(path.join(root, 'catalogo.js'))) && !/prova-cabelo/.test(read(path.join(root, 'sw.js'))), 'the proof is on the shelf');
  for (const f of ['painted.html', 'painted.js', 'painted.css', 'salon.html', 'salon.js', 'salon.css']) assert.ok(fs.existsSync(path.join(dir, f)), 'an earlier proof lost ' + f);
  assert.ok(!/layers/.test(read(path.join(dir, 'painted.html'))) && !/layers/.test(read(path.join(dir, 'painted.js'))), 'the approved proof was changed for this one');
});
