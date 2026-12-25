// A key that closes a window never presses a game behind it (spec docs/specs/tecla-da-estante.md, CA-1 to CA-3).
// From the repository root: node --test teste/shelf-keys.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const TV = 'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0 Safari/537.36';
let srv, base, browser;
test.before(async () => {
  srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, ''); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); base = 'http://127.0.0.1:' + srv.address().port + '/kids/';
  browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

async function shelf(o) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' }, o && o.tv ? { userAgent: TV } : {}));
  await ctx.addInitScript(() => { localStorage.setItem('bolinho:idioma', 'pt'); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  if (o && o.newer) await ctx.route('**/kids/sw.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: 'var VERSAO = 99999;' }));
  const pg = await ctx.newPage(); await pg.goto(base); await pg.waitForSelector('.radio'); await pg.waitForTimeout(400); return pg;
}
const enter = async (pg, sel, hold) => {
  await pg.focus(sel); await pg.keyboard.down('Enter');
  if (hold) { await pg.waitForTimeout(500); await pg.keyboard.down('Enter'); await pg.waitForTimeout(500); await pg.keyboard.down('Enter'); }   // the same key held: it repeats
  await pg.keyboard.up('Enter'); await pg.waitForTimeout(700);
};
const home = (pg) => pg.evaluate(() => location.pathname + ' ' + ['.clp.aberto', '.let:not([hidden])', '.bib:not([hidden])'].filter((s) => document.querySelector(s)).join(' '));
// each window, how it opens and the button that closes it
const WINDOWS = {
  clip: { open: async (pg) => { await pg.click('.radio .r-clipe'); await pg.waitForSelector('.clp.aberto'); }, x: '.clp-x' },
  music: { open: async (pg) => { await pg.click('#btBiblioteca'); await pg.waitForSelector('.bib:not([hidden])'); }, x: '.bib-x' },
  lyrics: { open: async (pg) => {
    await pg.waitForFunction(() => window.BolinhoRadio && !BolinhoRadio.audio.paused);
    for (let i = 0; i < 21 && !await pg.isVisible('.r-letra.tem'); i++) await pg.click('.radio .r-prox');
    await pg.click('.r-letra'); await pg.waitForSelector('.let:not([hidden])'); }, x: '.let:not([hidden]) [data-let="fechar"]' },
  notice: { newer: true, open: (pg) => pg.waitForSelector('.bc-nova-nao', { timeout: 9000 }), x: '.bc-nova-nao' }
};
for (const [name, w] of Object.entries(WINDOWS)) for (const tv of name === 'clip' ? [false, true] : [false]) for (const hold of [false, true])
  test((hold ? 'CA-2 ' : 'CA-1 ') + name + (tv ? ' on the TV' : '') + (hold ? ': the key held' : ': Enter closes it') + ' and no game opens', async () => {
    const pg = await shelf({ tv, newer: w.newer }); await w.open(pg); await enter(pg, w.x, hold);
    assert.strictEqual(await home(pg), '/kids/ '); assert.strictEqual(await pg.locator(w.x + ':visible').count(), 0, 'closed'); await pg.context().close();
  });
test('CA-3 after closing, the arrows walk and Enter opens the game', async () => {
  const pg = await shelf({ tv: true }); await WINDOWS.clip.open(pg); await enter(pg, '.clp-x');
  const on = () => pg.evaluate(() => { const c = document.querySelector('.card.sel .c-jogar'); return c && c.getAttribute('href'); });
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(400); const one = await on(); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(400); const two = await on();
  assert.ok(two && one !== two, one + ' ' + two); await pg.keyboard.press('Enter'); await pg.waitForFunction(() => location.pathname !== '/kids/', null, { timeout: 5000 });
  assert.ok(pg.url().includes(two.split('?')[0].replace(/^(\.\/|\/kids\/)/, ''))); await pg.context().close();
});
