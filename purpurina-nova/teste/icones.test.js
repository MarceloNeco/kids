// 3D icons of the studio tabs and parts. Spec: docs/specs/purpurina-icones-3d.md
// Run from the repository root: node --test purpurina-nova/teste/icones.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const game = path.join(root, 'purpurina-nova');
const { open, studio } = require('./apoio/pagina.js');
const ids = ['pele', 'vestido', 'blusa', 'saia', 'cabelo', 'acessorios', 'maquiagem', 'cenario'];   // the parts that already exist painted; the others come back with them
const folder = path.join(game, 'icones');
const extra = ['batom', 'sombra', 'blush'];   // the three make-up products, inside the make-up tab
const files = fs.existsSync(folder) ? fs.readdirSync(folder) : [];

test('CA-1: one transparent WebP per tab and per make-up product, none left over', () => {
  assert.deepEqual(files.slice().sort(), ids.concat(extra).map(i => i + '.webp').sort());
  for (const f of files) {
    const b = fs.readFileSync(path.join(folder, f));
    assert.equal(b.toString('latin1', 8, 12), 'WEBP', f);
    assert.equal(b.toString('latin1', 12, 16), 'VP8X', f + ': extended format');
    assert.ok(b[20] & 0x10, f + ': alpha flag');
  }
});

test('CA-2: the service worker keeps them', () => {
  const list = JSON.parse(fs.readFileSync(path.join(game, 'sw.js'), 'utf8').match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  for (const i of ids.concat(extra)) assert.ok(list.includes('icones/' + i + '.webp'), i);
});

test('CA-3: up to 90 KB in total', () => {
  const total = files.reduce((s, f) => s + fs.statSync(path.join(folder, f)).size, 0);
  assert.ok(files.length && total <= 90 * 1024, Math.round(total / 1024) + ' KB');
});

test('CA-4 to CA-6: icons on the tabs, with the name; the name alone when a picture does not arrive', { timeout: 120000 }, async () => {
  for (const [width, height, block] of [[360, 740], [740, 360], [360, 740, true]]) await open({ ctx: { viewport: { width, height } }, route: block ? pg => pg.route('**/icones/*.webp', r => r.abort()) : null }, async pg => {
    await studio(pg); if (block) { await pg.waitForFunction(() => !document.querySelector('#tabs img')); assert.ok((await pg.locator('#tabs .i').allTextContents()).every(t => t.trim())); return; }
    await pg.waitForFunction(() => [...document.querySelectorAll('#tabs img')].every(i => i.complete));
    const found = await pg.evaluate(() => [...document.querySelectorAll('#tabs button')].map(b => { const img = b.querySelector('img'), i = img.getBoundingClientRect(), o = b.getBoundingClientRect(), n = b.lastElementChild.getBoundingClientRect(); return { file: img.getAttribute('src'), loaded: img.naturalWidth === 128, size: Math.round(i.width), inside: i.top >= o.top - 1 && i.bottom <= o.bottom + 1 && i.left >= o.left - 1 && i.right <= o.right + 1, clear: !n.height || i.bottom <= n.top + 2, nameInside: !n.height || n.bottom <= o.bottom + 1 }; }));
    assert.deepEqual(found.map(f => f.file), ids.map(i => 'icones/' + i + '.webp')); for (const f of found) assert.ok(f.loaded && f.inside && f.clear && f.nameInside && f.size >= 20, width + ' ' + JSON.stringify(f));
  });
});
