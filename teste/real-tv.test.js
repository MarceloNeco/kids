// Only a real TV opens the games as a TV (spec docs/specs/tv-de-verdade.md, CA-1 and CA-2).
// From the repository root: node --test teste/real-tv.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
let srv, base, browser;
test.before(async () => {
  srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, ''); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); base = 'http://127.0.0.1:' + srv.address().port + '/kids/';
  browser = await chromium.launch();
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const CHROME = ' AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
async function plays(userAgent, o) {
  const ctx = await browser.newContext(Object.assign({ userAgent, viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' }, o)); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(); await pg.goto(base); await pg.waitForSelector('.radio');
  const l = await pg.evaluate(() => [...document.querySelectorAll('[data-catalogo="estante"] .card[data-tv]')].map((c) => [c.getAttribute('data-jogo'), c.getAttribute('data-tv'), new URL(c.querySelector('.c-jogar').href).search])); await ctx.close(); assert.ok(l.length > 5); return l;
}
test('CA-1: on a computer, a phone or a tablet, Play opens the game as usual', async () => {
  for (const [ua, o] of [['Mozilla/5.0 (Windows NT 10.0; Win64; x64)' + CHROME], ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' + CHROME], ['Mozilla/5.0 (X11; Linux x86_64)' + CHROME], ['Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)' + CHROME],
    ['Mozilla/5.0 (Linux; Android 14; SM-S918B)' + CHROME, { hasTouch: true, isMobile: true }], ['Mozilla/5.0 (Linux; Android 11; KFTRWI)' + CHROME, { hasTouch: true }]])
    for (const [id, , search] of await plays(ua, o)) assert.equal(search, '', id + ' on ' + ua);
});
test('CA-2: on a TV, known or not, Play opens the game as a TV', async () => {
  for (const ua of ['Mozilla/5.0 (Web0S; Linux/SmartTV)' + CHROME, 'Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0)' + CHROME, 'Mozilla/5.0 (Linux; Android 9; AFTMM)' + CHROME, 'Mozilla/5.0 (Linux; Box)' + CHROME])
    for (const [id, tv, search] of await plays(ua)) if (tv) assert.equal(search, tv, id + ' on ' + ua);
});
