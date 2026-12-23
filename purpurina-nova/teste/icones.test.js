// 3D icons of the studio tabs and parts. Spec: docs/specs/purpurina-icones-3d.md
// Run from the repository root: node --test purpurina-nova/teste/icones.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const http = require('http');
const root = path.resolve(__dirname, '..', '..');
const game = path.join(root, 'purpurina-nova');
const P = require('../pecas.js').PurpurinaPecas || require('../pecas.js');
const ids = P.GRUPOS.map(g => 'g-' + g.id).concat(P.CATEGORIAS.map(c => c.id));
const folder = path.join(game, 'icones');
const files = fs.existsSync(folder) ? fs.readdirSync(folder) : [];

test('CA-1: one transparent WebP per tab and per part, none left over', () => {
  assert.equal(ids.length, 47);
  assert.deepEqual(files.slice().sort(), ids.map(i => i + '.webp').sort());
  for (const f of files) {
    const b = fs.readFileSync(path.join(folder, f));
    assert.equal(b.toString('latin1', 8, 12), 'WEBP', f);
    assert.equal(b.toString('latin1', 12, 16), 'VP8X', f + ': extended format');
    assert.ok(b[20] & 0x10, f + ': alpha flag');
  }
});

test('CA-2: the service worker keeps the 47 icons', () => {
  const list = JSON.parse(fs.readFileSync(path.join(game, 'sw.js'), 'utf8').match(/var ARQUIVOS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  for (const i of ids) assert.ok(list.includes('icones/' + i + '.webp'), i);
});

test('CA-3: up to 400 KB in total', () => {
  const total = files.reduce((s, f) => s + fs.statSync(path.join(folder, f)).size, 0);
  assert.ok(files.length && total <= 400 * 1024, Math.round(total / 1024) + ' KB');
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

async function studio(browser, base, viewport, block) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: 'block', hasTouch: true });
  const pg = await ctx.newPage();
  if (block) await pg.route('**/icones/*.webp', r => r.abort());
  await pg.goto(base + 'purpurina-nova/');
  await pg.click('#btEntrar'); await pg.click('#btLivre');
  // "Free play" may first ask whether to continue or start over
  await pg.waitForSelector('.grupo-bt', { state: 'attached' });
  if (!await pg.isVisible('.grupo-bt')) await pg.locator('button.grande:visible').first().click();
  await pg.waitForSelector('.grupo-bt', { state: 'visible' });
  return { ctx, pg };
}

test('CA-4, CA-5 and CA-6: icons in the studio', { timeout: 120000 }, async () => {
  const { chromium } = require('playwright');
  const srv = server(); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/kids/';
  const browser = await chromium.launch();
  try {
    for (const viewport of [{ width: 360, height: 740 }, { width: 740, height: 360 }]) {
      const { ctx, pg } = await studio(browser, base, viewport);
      const seen = new Set();
      for (let g = 0; g < P.GRUPOS.length; g++) {
        await pg.locator('.grupo-bt').nth(g).click();
        await pg.waitForFunction(() => [...document.querySelectorAll('.grupo-bt img, .cat-bt img')].every(i => i.complete));
        const found = await pg.evaluate(() => [...document.querySelectorAll('.grupo-bt, .cat-bt')].map(b => {
          const img = b.querySelector('.i img'), name = b.lastElementChild;
          if (!img) return { name: name.textContent, missing: true };
          const i = img.getBoundingClientRect(), o = b.getBoundingClientRect(), n = name.getBoundingClientRect();
          return { name: name.textContent, file: img.getAttribute('src'), loaded: img.naturalWidth === 128, hidden: !o.width, size: Math.round(i.width),
            inside: i.top >= o.top - 1 && i.bottom <= o.bottom + 1 && i.left >= o.left - 1 && i.right <= o.right + 1,
            clear: !n.height || i.bottom <= n.top + 2, nameInside: !n.height || n.bottom <= o.bottom + 1 };
        }));
        for (const f of found) {
          const where = viewport.width + 'x' + viewport.height + ' ' + JSON.stringify(f);
          assert.ok(!f.missing && f.loaded, where);
          seen.add(f.file);
          if (!f.hidden) assert.ok(f.inside && f.clear && f.nameInside && f.size >= 20, where);
        }
      }
      // the mustache only shows up for the boy
      assert.equal(seen.size, 46, [...seen].join(' '));
      // CA-5: tapping a part opens its options with the same icon next to the name
      await pg.locator('.grupo-bt').nth(1).click();
      await pg.locator('.cat-bt').first().click();
      await pg.waitForSelector('#parteNome', { state: 'visible' });
      assert.equal(await pg.getAttribute('#parteNome img', 'src'), 'icones/base.webp');
      assert.match(await pg.textContent('#parteNome'), /\S/);
      assert.ok(await pg.isVisible('#estilos .op-bt'));
      await ctx.close();
    }
    const { ctx, pg } = await studio(browser, base, { width: 360, height: 740 }, true);
    await pg.waitForFunction(() => !document.querySelector('.grupo-bt img, .cat-bt img'));
    assert.deepEqual(await pg.locator('.grupo-bt .i').allTextContents(), P.GRUPOS.map(g => g.ico));
    await ctx.close();
  } finally { await browser.close(); srv.close(); }
});
