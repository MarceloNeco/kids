// Shelf page security policy (CSP) — PENDENCIAS #80, spec docs/specs/seguranca-estante.md.
// Run from the repository root: node --test teste/csp-estante.test.js
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const http = require('http');
const fs = require('fs');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json' };

test('CA-1: the shelf has a strict CSP and no inline script or inline event handler', () => {
  const html = read('index.html');
  const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  assert.ok(m, 'CSP meta tag');
  const csp = m[1];
  for (const d of ["default-src 'self'", "script-src 'self';", "object-src 'none'", "base-uri 'none'", "form-action 'none'"]) assert.ok(csp.includes(d), 'CSP without ' + d);
  assert.ok(!/unsafe-eval/.test(csp), 'no unsafe-eval');
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'inline script');
  assert.ok(!/ on[a-z]+="/.test(html), 'inline event handler');
});

test('CA-2: shelf, radio, clip screen, music library and install help open with nothing blocked by the CSP', async () => {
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
  const b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => {
      localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); localStorage.setItem('bolinho:idioma', 'pt');
      window.__csp = [];
      document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
    });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await ctx.route('**/solverone-dados/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"recursos":{}}' }));
    const pg = await ctx.newPage();
    const errors = [];
    pg.on('pageerror', (e) => errors.push(e.message));
    pg.on('console', (m) => { if (m.type() === 'error' && /Content Security Policy|Refused to/.test(m.text())) errors.push(m.text()); });

    await pg.goto(base);
    await pg.locator('.radio .r-play').waitFor({ state: 'visible' });
    assert.ok(await pg.locator('.cartao, [data-recurso]').count() > 5, 'game cards drawn');
    await pg.click('.radio .r-play'); await pg.waitForTimeout(400);
    await pg.click('.radio .r-clipe'); await pg.waitForSelector('.clp.aberto canvas'); await pg.waitForTimeout(500);
    await pg.click('.clp-x');
    await pg.click('#btBiblioteca'); await pg.waitForSelector('.bib:not([hidden])'); await pg.click('.bib-x');
    const install = pg.locator('.bc-btn').first();
    if (await install.isVisible()) { await install.click(); await pg.waitForTimeout(300); await pg.keyboard.press('Escape'); }
    await pg.waitForTimeout(300);

    assert.deepStrictEqual(await pg.evaluate(() => window.__csp), [], 'blocked by the CSP');
    assert.deepStrictEqual(errors, [], 'console errors');
    await ctx.close();
  } finally { await b.close(); srv.close(); }
});
