// Third hair proof, files (spec docs/specs/estudio-prova-salao.md, CA-24).
// Run: node --test prova-cabelo/teste/salon-files.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..'), root = path.resolve(dir, '..');
const read = f => fs.readFileSync(f, 'utf8');
const OWN = ['salon.html', 'salon.js', 'salon.css'];
const PICS = ['client-girl-short', 'client-girl-blink', 'face-girl-oh', 'long-front', 'long-back', 'girl-hairline', 'client-boy', 'client-boy-blink', 'face-boy-oh', 'coily-front'];

test('CA-24: a page of its own, off the shelf, with its pictures kept here; the approved proof keeps its files', () => {
  for (const f of OWN) assert.ok(fs.existsSync(path.join(dir, f)), 'missing prova-cabelo/' + f);
  for (const f of OWN) {
    assert.ok(!/peluqueria\//.test(read(path.join(dir, f))), f + ' uses a file of the current game');
    assert.ok(!/purpurina[-a-z0-9]*\//.test(read(path.join(dir, f))), f + ' reaches into the folder of another game');
    assert.ok(!/painted\.(js|css)/.test(read(path.join(dir, f))), f + ' uses a file of the approved proof');
  }
  assert.ok(!/prova-cabelo/.test(read(path.join(root, 'catalogo.js'))) && !/prova-cabelo/.test(read(path.join(root, 'sw.js'))), 'the proof is on the shelf');
  for (const g of fs.readdirSync(root)) { const sw = path.join(root, g, 'sw.js'); if (fs.existsSync(sw)) assert.ok(!/prova-cabelo/.test(read(sw)), g + '/sw.js keeps the proof'); }
  for (const n of PICS) for (const ext of ['.webp', '.png']) {
    const f = path.join(dir, n + ext);
    assert.ok(fs.existsSync(f) && fs.statSync(f).size < 200000, n + ext + ' is missing or heavier than 200 kB');
  }
  const js = read(path.join(dir, 'salon.js'));
  for (const n of PICS) assert.ok(js.indexOf("'" + n + "'") >= 0, 'the page does not use the picture ' + n);
  for (const f of ['painted.html', 'painted.js', 'painted.css', 'client-girl.webp', 'client-girl.png']) assert.ok(fs.existsSync(path.join(dir, f)), 'the approved proof lost ' + f);
  assert.ok(!/salon/.test(read(path.join(dir, 'painted.html'))) && !/salon/.test(read(path.join(dir, 'painted.js'))), 'the approved proof was changed for this one');
  const html = read(path.join(dir, 'salon.html'));
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">/);
  assert.match(html, /<script src="\.\.\/idioma\.js"><\/script>/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'script written inside the page');
  assert.ok(!/\sstyle=|<style/.test(html), 'style written inside the page');
  assert.ok(!/\son[a-z]+=/.test(html), 'event handler written inside the page');
  for (const m of html.matchAll(/data-(?:t|label)="([^"]*)"/g)) assert.equal(m[1].split('|').length, 3, 'text without the three languages: ' + m[1]);
  for (const id of ['scissors', 'tonic', 'undo', 'again', 'swap']) assert.match(html, new RegExp('<button type="button" id="' + id + '"[^>]*data-label="[^"|]+\\|[^"|]+\\|[^"|]+"'), 'the button ' + id + ' has no name in the three languages');
});
