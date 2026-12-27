// Hair proof, files (spec docs/specs/estudio-prova-do-cabelo.md, CA-16).
// Run: node --test prova-cabelo/teste/files.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..'), root = path.resolve(dir, '..');
const read = f => fs.readFileSync(f, 'utf8');
const own = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /\.(html|js|css)$/.test(f)) : [];

test('CA-16: the proof is a page of its own, off the shelf, and uses nothing of the current game', () => {
  for (const f of ['index.html', 'hair.js', 'draw.js', 'proof.js', 'style.css']) assert.ok(own.includes(f), 'missing prova-cabelo/' + f);
  assert.ok(!/prova-cabelo/.test(read(path.join(root, 'catalogo.js'))), 'the proof is in the shelf list');
  assert.ok(!/prova-cabelo/.test(read(path.join(root, 'sw.js'))), 'the proof is in the files the shelf keeps');
  for (const f of own) assert.ok(!/peluqueria\//.test(read(path.join(dir, f))), f + ' uses a file of the current game');
  for (const f of own) assert.ok(!/purpurina[-a-z0-9]*\//.test(read(path.join(dir, f))), f + ' reaches into the folder of another game (the client pictures are copies kept here)');
  for (const f of ['client-girl.webp', 'client-girl-blink.webp', 'client-boy.webp', 'client-boy-blink.webp']) assert.ok(fs.existsSync(path.join(dir, f)) && fs.statSync(path.join(dir, f)).size < 200000, f + ' is missing or heavier than 200 kB');
  const html = read(path.join(dir, 'index.html'));
  // styles written by a script are allowed only because the shared language piece (../idioma.js) writes its own
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">/);
  assert.match(html, /<script src="\.\.\/idioma\.js"><\/script>/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'script written inside the page');
  assert.ok(!/\sstyle=|<style/.test(html), 'style written inside the page');
  assert.ok(!/\son[a-z]+=/.test(html), 'event handler written inside the page');
  for (const m of html.matchAll(/data-t="([^"]*)"/g)) assert.equal(m[1].split('|').length, 3, 'text without the three languages: ' + m[1]);
  assert.ok([...html.matchAll(/data-t="/g)].length >= 8);
});
