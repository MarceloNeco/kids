// Vruuum! 2.0: page generated from the one of Vruuum!, files kept on the device. Spec: docs/specs/vruuum-3d.md (CA-8).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..', '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const tool = require('../../ferramentas/vruuum-3d.js'), { arquivosDe } = require('../../ferramentas/pecas-comuns.js');

test('CA-8 the page is the generated one', () => { assert.equal(read('vruuum-3d/index.html'), tool.page(), 'run: node ferramentas/vruuum-3d.js'); });
test('CA-8 the fingerprint of the Vruuum! files is up to date', () => { assert.ok(read('vruuum-3d/sw.js').includes("var PIECES = '" + tool.print() + "'"), 'run: node ferramentas/vruuum-3d.js and bump the version'); });
test('CA-8 every file kept exists, and every script and style of the page is kept', () => {
  const files = arquivosDe('vruuum-3d'); for (const f of files) if (f !== './') assert.ok(fs.existsSync(path.join(ROOT, 'vruuum-3d', f)), f);
  for (const m of read('vruuum-3d/index.html').matchAll(/(?:src|href)="([^"#:]+\.(?:js|css|png|webmanifest))"/g)) assert.ok(files.includes(m[1]), m[1] + ' is not in ARQUIVOS');
  for (const f of files.filter(f => /^[a-z0-9-]+\.js$/.test(f))) for (const m of read('vruuum-3d/' + f).matchAll(/from '(\.\/[^']+)'/g)) assert.ok(files.includes(m[1].slice(2)), m[1]);
});
test('CA-8 the three versions are equal', () => { const v = JSON.parse(read('vruuum-3d/versoes.json')).versoes[0].versao; assert.ok(read('vruuum-3d/sw.js').includes("VERSAO = '" + v + "'")); assert.ok(read('vruuum-3d/index.html').includes('name="versao" content="' + v + '"')); });
test('Three.js comes only from the image engine', () => { for (const f of fs.readdirSync(path.join(ROOT, 'vruuum-3d')).filter(f => f.endsWith('.js'))) for (const m of read('vruuum-3d/' + f).matchAll(/from '([^']+)'/g)) assert.ok(m[1].startsWith('./') || m[1] === '/motor-pixel/1.0/libs/three.module.js', f + ': ' + m[1]); });
