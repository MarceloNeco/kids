// Check-up page diagnostico.html + diagnostico.js (owner, 20/Nov/2026): shows what is saved on the device and fixes one game
// (deletes its service worker and its caches, never the stars, records or preferences in localStorage).
// Run from the repository root: node --test teste/diagnostico.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const root = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };

test('lists the device and the saved games; "Fix" removes only that game copy and keeps its records', async () => {
  const { chromium } = require('playwright');
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (!p.startsWith('/kids/')) { r.writeHead(404); return r.end(); }
    p = p.slice(6); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/kids/';
  const b = await chromium.launch();
  try {
    const ctx = await b.newContext({ locale: 'pt-BR' });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => localStorage.setItem('bolinho:idioma', 'pt'));
    const errors = [];
    pg.on('pageerror', (e) => errors.push(e.message));
    // a game saved on the device: its service worker, its cache and a record in localStorage
    await pg.goto(base + 'campo-minado/');
    await pg.evaluate(async () => {
      await navigator.serviceWorker.register('sw.js');
      // while it becomes active it deletes the older caches of the game: only after that, make the one of the test
      const w = (await navigator.serviceWorker.ready).active;
      if (w.state !== 'activated') await new Promise((ok) => w.addEventListener('statechange', () => { if (w.state === 'activated') ok(); }));
      await (await caches.open('campo-minado-teste')).put('/kids/campo-minado/x', new Response('x'));
      await (await caches.open('outro-jogo-teste')).put('/kids/outro/x', new Response('x'));
      localStorage.setItem('campo-minado.recorde', '42');
    });
    await pg.goto(base + 'diagnostico.html');
    await pg.waitForFunction(() => /campo-minado/.test(document.getElementById('jogos').textContent));
    const ap = await pg.textContent('#aparelho');
    for (const w of ['Navegador', 'Internet', 'Espaço']) assert.ok(ap.includes(w), 'device row ' + w);
    assert.match(await pg.textContent('#jogos'), /campo-minado-teste/, 'the game row names its cache');
    await pg.locator('#jogos .linha', { hasText: 'campo-minado' }).locator('button').click();
    await pg.waitForFunction(() => /Pronto/.test(document.getElementById('jogos').textContent));
    const after = await pg.evaluate(async () => ({
      caches: await caches.keys(),
      regs: (await navigator.serviceWorker.getRegistrations()).map((r) => r.scope),
      rec: localStorage.getItem('campo-minado.recorde')
    }));
    assert.ok(!after.caches.some((k) => k.startsWith('campo-minado-')), 'its caches are gone: ' + after.caches);
    assert.ok(after.caches.includes('outro-jogo-teste'), 'other caches stay');
    assert.ok(!after.regs.some((s) => /campo-minado\/$/.test(s)), 'its service worker is gone');
    assert.equal(after.rec, '42', 'records stay');
    assert.ok(await pg.locator('#jogos a[href="/kids/campo-minado/"]').count(), 'a link to open the game again');
    assert.deepEqual(errors, []);
    await ctx.close();
  } finally { await b.close(); srv.close(); }
});

test('the page speaks the shelf language', async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  try {
    const pg = await b.newPage();
    await pg.route('http://kids.test/**', (r) => {
      const p = new URL(r.request().url()).pathname.replace(/^\/kids\//, '');
      r.fulfill({ contentType: MIME[path.extname(p)] || 'text/html', body: fs.readFileSync(path.join(root, p), 'utf8') });
    });
    await pg.addInitScript(() => localStorage.setItem('bolinho:idioma', 'es'));
    await pg.goto('http://kids.test/kids/diagnostico.html');
    assert.equal(await pg.evaluate(() => window.BolinhoIdioma && BolinhoIdioma.atual()), 'es');
    assert.match(await pg.textContent('h1'), /Diagnóstico de Buñuelos de Lluvia/);
    assert.match(await pg.textContent('#aparelho'), /Espacio/);
  } finally { await b.close(); }
});
