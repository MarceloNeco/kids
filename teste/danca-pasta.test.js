// Dança na Sala in its own folder, with its CSP (spec docs/specs/danca-na-sala-pasta.md; PENDENCIAS #80 and #86).
// Run from the repository root: node --test teste/danca-pasta.test.js
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const http = require('http');
const fs = require('fs');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };

test('CA-1: the game lives in danca-na-sala/ with a strict CSP, no inline script and no inline handler', () => {
  const html = read('danca-na-sala/index.html');
  const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  assert.ok(m, 'CSP meta tag');
  for (const d of ["default-src 'self'", "script-src 'self' https://www.youtube.com;", "object-src 'none'", "base-uri 'none'", "form-action 'none'"]) assert.ok(m[1].includes(d), 'CSP without ' + d);
  assert.ok(!/unsafe-eval/.test(m[1]), 'no unsafe-eval');
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'inline script');
  assert.ok(!/ on[a-z]+="/.test(html), 'inline event handler');
  assert.ok(!/<style>/.test(html), 'style lives in estilo.css');
  for (const f of ['app.js', 'estilo.css', 'manifest.webmanifest', 'icone-512.png']) assert.ok(fs.existsSync(path.join(root, 'danca-na-sala', f)), 'missing danca-na-sala/' + f);
  const man = JSON.parse(read('danca-na-sala/manifest.webmanifest'));
  assert.equal(man.id, '/kids/danca-na-sala.html', 'same app id as before, so installed icons keep working');
  assert.match(read('catalogo.js'), /url: '\/kids\/danca-na-sala\/'/);
  assert.match(read('tv-lg/index.html'), /kids\/danca-na-sala\/\?tv=auto/);
});

test('CA-2: the old address forwards to the folder keeping the query; TV, phone and solo screens open with nothing blocked', async () => {
  const { chromium } = require('playwright');
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (!p.startsWith('/kids/')) { r.writeHead(404); return r.end(); }
    p = p.slice(5); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/kids/';
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => {
      localStorage.setItem('bolinho:idioma', 'pt');
      window.__csp = [];
      document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
    });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await ctx.route('**/solverone-dados/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"recursos":{}}' }));
    const pg = await ctx.newPage();
    const errors = [];
    pg.on('pageerror', (e) => errors.push(e.message));
    pg.on('console', (m) => { if (m.type() === 'error' && /Content Security Policy|Refused to/.test(m.text())) errors.push(m.text()); });

    await pg.goto(base + 'danca-na-sala.html?teste&sala=ABCDEF#x');
    await pg.waitForURL(/\/kids\/danca-na-sala\/\?teste&sala=ABCDEF#x$/);
    await pg.locator('#btTV').waitFor({ state: 'visible' });
    const check = async (where) => assert.deepStrictEqual(await pg.evaluate(() => window.__csp), [], 'blocked by the CSP (' + where + ')');

    await pg.click('#btTV'); await pg.waitForTimeout(1200); await check('TV');
    await pg.goto(base + 'danca-na-sala/?teste');
    await pg.click('#btCel'); await pg.waitForTimeout(600); await check('phone');
    await pg.goto(base + 'danca-na-sala/?teste');
    await pg.click('#btSolo'); await pg.fill('#nome', 'Lara').catch(() => {}); await pg.click('#btEntrar');
    await pg.waitForSelector('#jogo.solo', { timeout: 15000 }); await pg.waitForTimeout(800); await check('solo');

    assert.deepStrictEqual(errors, [], 'console errors');
    await ctx.close();
  } finally { await b.close(); srv.close(); }
});
