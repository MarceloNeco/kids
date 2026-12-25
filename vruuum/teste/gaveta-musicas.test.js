// The songs of Vruuum! and Vruuum! 2.0 live in the common drawer of Bolinho. Spec: docs/specs/vruuum-gaveta-musicas.md. From the root: node --test vruuum/teste/gaveta-musicas.test.js
const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const NEW = 'bolinho-musicas', OLD = 'vruuum-musicas-v1', GAMES = ['vruuum', 'vruuum-3d'], OTHER = '/kids/musicas/cool-rock.mp3';
const SONGS = [...new Set(fs.readFileSync(path.join(ROOT, 'vruuum/sw.js'), 'utf8').match(/musicas\/[a-z0-9-]+\.mp3/g))].map(m => '/kids/vruuum/' + m), TWICE = ['kart-grand-prix', 'heroic-age', 'what-you-want'].map(n => '/kids/vruuum/musicas/' + n + '.mp3');
let browser, server, base, asked = [], prelude = '';   // asked: songs the site was asked for; prelude: what the device does differently, put before the game's sw.js
before(async () => {
  server = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p === '/kids/blank.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<!doctype html><title>blank</title>'); }
    if (/\/musicas\/.+\.mp3$/.test(p)) { asked.push(p); r.writeHead(200, { 'Content-Type': 'audio/mpeg' }); return r.end('from the site ' + p); }
    if (p.startsWith('/motor-pixel/')) p = '/kids' + p; if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    r.end(/^\/kids\/vruuum(-3d)?\/sw\.js$/.test(p) ? prelude + fs.readFileSync(f, 'utf8') : fs.readFileSync(f));
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port; browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); server.close(); });

async function device(filled, before) {   // a device with these songs in these drawers
  asked = []; prelude = before || ''; const ctx = await browser.newContext({ viewport: { width: 412, height: 780 }, locale: 'pt-BR' }), page = await ctx.newPage(); await page.goto(base + '/kids/blank.html');
  await page.evaluate(async filled => { for (const [name, list] of Object.entries(filled)) { const c = await caches.open(name); for (const u of list) await c.put(new URL(u, location.href).href, new Response('from ' + name + ' ' + u, { headers: { 'Content-Type': 'audio/mpeg' } })); } }, filled); return { ctx, page };
}
const install = (page, game) => page.evaluate(async game => { const r = await navigator.serviceWorker.register('/kids/' + game + '/sw.js', { scope: '/kids/' + game + '/' }); for (let i = 0; i < 1200 && !(r.active && r.active.state === 'activated'); i++) await new Promise(ok => setTimeout(ok, 50)); if (!r.active) throw new Error('not installed'); }, game);
// caches.open would make the old drawer again when the game deletes it at that very moment: the old one is only asked about, song by song
const drawers = page => page.evaluate(async ([a, b, songs]) => { const out = {}; out[a] = await caches.has(a) ? (await (await caches.open(a)).keys()).map(k => new URL(k.url).pathname).sort() : null; out[b] = null;
  if (await caches.has(b)) { out[b] = []; for (const u of songs) if (await caches.match(new URL(u, location.href).href, { cacheName: b })) out[b].push(u); out[b].sort(); } return out; }, [NEW, OLD, [...SONGS, OTHER]]);
const until = async (page, ok, what) => { let d; for (let i = 0; i < 150; i++) { d = await drawers(page); if (ok(d)) return d; await page.waitForTimeout(100); } assert.fail(what + ': ' + JSON.stringify({ common: d[NEW] && d[NEW].length, old: d[OLD] && d[OLD].length })); };
const sorted = l => [...new Set(l)].sort();

test('the list of the test is the one of the game', () => { assert.equal(SONGS.length, 35); for (const t of TWICE) assert.ok(SONGS.includes(t), t); });
for (const game of GAMES) {
  test('CA-1 ' + game + ': the songs move to the common drawer, nothing downloads again, one copy of each', async () => {
    const { ctx, page } = await device({ [OLD]: SONGS, [NEW]: [...TWICE, OTHER] }); await install(page, game);
    const d = await until(page, d => !d[OLD], 'the old drawer is gone'); assert.deepEqual(d[NEW], sorted([...SONGS, OTHER])); assert.deepEqual(asked, []);
    assert.equal(await page.evaluate(async ([n, u]) => (await (await caches.open(n)).match(new URL(u, location.href).href)).text(), [NEW, SONGS[0]]), 'from ' + OLD + ' ' + SONGS[0], 'the very file it had'); await ctx.close();
  });
  test('CA-2 ' + game + ': stopped halfway, no song is lost and the next opening finishes it', async () => {
    const { ctx, page } = await device({ [OLD]: SONGS }, "(function () { var put = Cache.prototype.put; Cache.prototype.put = function (k, v) { var c = this; return /musicas/.test(k.url || k) ? new Promise(function (ok) { setTimeout(ok, 120); }).then(function () { return put.call(c, k, v); }) : put.call(c, k, v); }; })();\n"); await install(page, game);
    await until(page, d => d[NEW] && d[NEW].length >= 5, 'the move started'); const cdp = await ctx.newCDPSession(page); await cdp.send('ServiceWorker.enable'); await cdp.send('ServiceWorker.stopAllWorkers'); await page.waitForTimeout(400);
    const half = await drawers(page); await page.waitForTimeout(600); assert.deepEqual(await drawers(page), half, 'it really stopped'); assert.ok(half[OLD] && half[OLD].length > 5, 'halfway'); assert.deepEqual(sorted([...half[NEW], ...half[OLD]]), sorted(SONGS), 'no song lost');
    await page.goto(base + '/kids/' + game + '/?teste'); const d = await until(page, d => !d[OLD], 'the next opening finishes'); assert.deepEqual(d[NEW], sorted(SONGS)); assert.deepEqual(asked, []); await ctx.close();
  });
  test('CA-3 ' + game + ': no room to copy, the song stays where it is, plays from there and is not downloaded', async () => {
    const { ctx, page } = await device({ [OLD]: SONGS }, "(function () { var put = Cache.prototype.put; Cache.prototype.put = function (k, v) { return /musicas/.test(k.url || k) ? Promise.reject(new DOMException('full', 'QuotaExceededError')) : put.call(this, k, v); }; })();\n"); await install(page, game);
    await page.goto(base + '/kids/' + game + '/?teste'); await page.waitForTimeout(1500); await ctx.setOffline(true);
    assert.equal(await page.evaluate(u => fetch(u).then(r => r.text()), SONGS[3]), 'from ' + OLD + ' ' + SONGS[3]); assert.deepEqual((await drawers(page))[OLD], sorted(SONGS)); assert.deepEqual(asked, []); await ctx.close();
  });
  test('CA-4 ' + game + ': a new device keeps the songs in the common drawer: all on Wi-Fi, 6 on mobile data', async () => {
    for (const [type, n] of [['wifi', 35], ['cellular', 6]]) {
      const { ctx, page } = await device({}, "Object.defineProperty(self.navigator, 'connection', { value: { type: '" + type + "', saveData: false } });\n"); await install(page, game);
      await until(page, d => d[NEW] && d[NEW].length >= n, type); await page.waitForTimeout(700); const d = await drawers(page); assert.deepEqual(d[NEW], sorted(SONGS.slice(0, n)), type); assert.equal(d[OLD], null, 'the old drawer is not born'); assert.equal(asked.length, n); await ctx.close();
    }
  });
  test('CA-5 ' + game + ': a song the other edition, still old, put in the old drawer moves at the next opening', async () => {
    const { ctx, page } = await device({ [OLD]: SONGS }); await install(page, game); await until(page, d => !d[OLD], 'first move');
    await page.evaluate(async ([n, u]) => (await caches.open(n)).put(new URL(u, location.href).href, new Response('again')), [OLD, SONGS[7]]);
    await page.goto(base + '/kids/' + game + '/?teste'); const d = await until(page, d => !d[OLD], 'moved again'); assert.deepEqual(d[NEW], sorted(SONGS)); assert.deepEqual(asked, []); await ctx.close();
  });
}
