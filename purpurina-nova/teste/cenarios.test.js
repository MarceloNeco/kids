// Painted scenes. Spec: docs/specs/purpurina-cenarios-pintados.md
// Run from the repository root: node --test purpurina-nova/teste/cenarios.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const http = require('http');
const root = path.resolve(__dirname, '..', '..');
const game = path.join(root, 'purpurina-nova');
const P = require('../pecas.js'), V = require('../visual.js'), B = require('../boneca.js');
const ids = P.categoria('cenario').opcoes.map(o => o.id);
const folder = path.join(game, 'fundos');
const files = fs.readdirSync(folder);

test('CA-1: one painted WebP per scene, none left over', () => {
  assert.equal(ids.length, 13);
  assert.deepEqual(files.slice().sort(), ids.map(i => i + '.webp').sort());
  for (const f of files) assert.equal(fs.readFileSync(path.join(folder, f)).toString('latin1', 8, 12), 'WEBP', f);
});

test('CA-2: the service worker keeps the 13 scenes', () => {
  const list = JSON.parse(fs.readFileSync(path.join(game, 'sw.js'), 'utf8').match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  for (const i of ids) assert.ok(list.includes('fundos/' + i + '.webp'), i);
});

test('CA-3: up to 900 KB in total, 110 KB each', () => {
  const sizes = files.map(f => fs.statSync(path.join(folder, f)).size);
  assert.ok(sizes.reduce((a, b) => a + b, 0) <= 900 * 1024, Math.round(sizes.reduce((a, b) => a + b, 0) / 1024) + ' KB');
  assert.ok(Math.max(...sizes) <= 110 * 1024);
});

test('CA-4: every scene is the painting, covering the whole picture', () => {
  for (const i of ids) {
    const s = B.svg(V.aplicar(V.novo(), 'cenario', i), { id: 'c' });
    const img = s.match(/<image [^>]*>/g) || [];
    assert.equal(img.length, 1, i);
    assert.match(img[0], new RegExp('href="fundos/' + i + '\\.webp" x="0" y="0" width="400" height="720"'), i);
  }
});

function server() {
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  return http.createServer((q, r) => {
    const p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, '').replace(/\/$/, '/index.html');
    const f = path.join(root, p);
    if (/\.mp3$/.test(p) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
}

test('CA-5 and CA-6: scenes in the studio and in the photo', { timeout: 90000 }, async () => {
  const { chromium } = require('playwright');
  const srv = server(); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', hasTouch: true });
    const pg = await ctx.newPage();
    const got = new Set();
    pg.on('response', r => { const m = r.url().match(/fundos\/([a-z]+)\.webp$/); if (m && r.ok()) got.add(m[1]); });
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/purpurina-nova/');
    await pg.click('#btEntrar'); await pg.click('#btLivre');
    await pg.waitForSelector('.grupo-bt', { state: 'attached' });
    if (!await pg.isVisible('.grupo-bt')) await pg.locator('button.grande:visible').first().click();
    await pg.waitForSelector('.grupo-bt', { state: 'visible' });
    await pg.locator('.grupo-bt').nth(P.GRUPOS.findIndex(g => g.id === 'fundo')).click();
    if (!await pg.isVisible('#estilos .op-bt.fundo')) await pg.locator('.cat-bt').first().click();
    await pg.waitForSelector('#estilos .op-bt.fundo', { state: 'visible' });
    const thumbs = await pg.evaluate(() => [...document.querySelectorAll('#estilos .op-bt.fundo')].map(b => { const i = b.querySelector('image'); return i && i.getAttribute('href'); }));
    assert.deepEqual(thumbs, ids.map(i => 'fundos/' + i + '.webp'));
    await pg.locator('#estilos .op-bt.fundo').nth(ids.indexOf('praia')).click();
    await pg.waitForFunction(() => [...document.querySelectorAll('image')].some(i => i.getAttribute('href') === 'fundos/praia.webp' && !i.closest('.op-bt')));
    // CA-6: the photo is a closed picture, so the painting must be inside it
    await pg.waitForFunction(list => list.every(i => /^href="data:image\/webp/.test(window.PurpurinaFundos.embutir('href="fundos/' + i + '.webp"'))), ids, { timeout: 15000 });
    assert.deepEqual([...got].sort(), ids.slice().sort());
    await ctx.close();
  } finally { await browser.close(); srv.close(); }
});
