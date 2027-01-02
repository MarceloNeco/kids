// The box of the shelf that hands out the host app (docs/specs/modo-servidor.md, RN-17 to RN-19, CA-13 to CA-16).
// Run from the repository root: node --test teste/host-app.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.apk': 'application/vnd.android.package-archive' };
const PHONE = 'Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const version = /android:versionName="([^"]+)"/.exec(fs.readFileSync(path.join(root, 'modo-servidor/app/src/main/AndroidManifest.xml'), 'utf8'))[1];
const name = 'bolinho-modo-servidor-' + version + '.apk', file = path.join(root, 'modo-servidor', name);
let srv, base, b, off = {};
test.before(async () => {
  srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p === '/solverone-dados/recursos/kids.json') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ recursos: off })); }
    if (!p.startsWith('/kids/')) { r.writeHead(404); return r.end(); } p = p.slice(6); if (!p || p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Content-Length': fs.statSync(f).size }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + srv.address().port + '/kids/'; b = await chromium.launch();
});
test.after(async () => { await b.close(); srv.close(); });
async function shelf(o) {
  o = Object.assign({ ua: PHONE, touch: true, lang: 'pt', width: 321 }, o);
  const ctx = await b.newContext({ userAgent: o.ua, hasTouch: o.touch, isMobile: o.touch, viewport: { width: o.width, height: 680 }, serviceWorkers: o.worker ? 'allow' : 'block', acceptDownloads: true });
  await ctx.addInitScript((l) => { try { localStorage.setItem('bolinho:idioma', l); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); } catch (e) { /* no storage */ } }, o.lang);
  const pg = await ctx.newPage(); pg.errors = []; pg.on('pageerror', (e) => pg.errors.push(e.message)); pg.on('console', (m) => { if (/Content Security Policy/.test(m.text())) pg.errors.push(m.text()); });
  await pg.goto(base); await pg.waitForSelector('.card'); await pg.waitForTimeout(400);
  return pg;
}
const WORDS = { pt: [/Modo servidor/, /em teste/, /Baixar/, /Instalar/], en: [/Host mode/, /on trial/, /Download/, /Install/], es: [/Modo servidor/, /en pruebas/, /Descargar/, /Instalar/] };

for (const lang of Object.keys(WORDS)) test('CA-13 ' + lang + ': on a small Android phone the box comes after "save them all", fits, and its button brings the file of the app', async () => {
  const pg = await shelf({ lang }), box = pg.locator('#hostApp'); await box.scrollIntoViewIfNeeded();
  const said = await box.innerText(); for (const w of WORDS[lang].slice(0, 3)) assert.match(said, w); assert.ok(!/undefined|null/.test(said));
  const m = await pg.evaluate(() => { const r = (e) => e.getBoundingClientRect(), box = document.getElementById('hostApp'), all = [...box.querySelectorAll('*')].filter((e) => r(e).width);
    return { after: !!(document.getElementById('todos').compareDocumentPosition(box) & 4), right: Math.max(...all.map((e) => r(e).right)), edge: r(box).right, wide: document.documentElement.scrollWidth, tall: r(box.querySelector('a')).height, steps: box.querySelectorAll('ol li').length && r(box.querySelector('ol')).height }; });
  assert.ok(m.after, 'after the box of "save them all"'); assert.ok(m.right <= m.edge && m.edge <= 321 && m.wide <= 321, JSON.stringify(m)); assert.ok(m.tall >= 44); assert.ok(!m.steps, 'no steps before the tap');
  const [d] = await Promise.all([pg.waitForEvent('download'), pg.tap('#hostApp a')]);
  assert.strictEqual(d.suggestedFilename(), name); assert.strictEqual(fs.statSync(await d.path()).size, fs.statSync(file).size);
  assert.strictEqual(await pg.locator('#hostApp ol li').count(), 4); assert.ok(await pg.locator('#hostApp ol').isVisible()); assert.match(await pg.innerText('#hostApp ol'), WORDS[lang][3]);
  assert.ok(await pg.evaluate(() => document.documentElement.scrollWidth) <= 321); assert.deepStrictEqual(pg.errors, []); await pg.context().close();
});

const OTHERS = {
  iPhone: ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', true],
  computer: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36', false],
  'LG TV': ['Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36 WebAppManager', false],
  'Android TV': ['Mozilla/5.0 (Linux; Android 12; BRAVIA 4K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36', false],
  'Fire tablet, its browser': ['Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 (KHTML, like Gecko) Silk/130.1.1 like Chrome/130.0.0.0 Safari/537.36', true],
  'Fire tablet, another browser': ['Mozilla/5.0 (Linux; Android 11; KFTRWI) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36', true],
  'Android 7': ['Mozilla/5.0 (Linux; Android 7.0; SM-G930F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Mobile Safari/537.36', true],
  'Android 5.1': ['Mozilla/5.0 (Linux; Android 5.1.1; SM-J320M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/95.0.0.0 Mobile Safari/537.36', true],
};
test('CA-14 no box on an iPhone, a computer, a TV, a Fire tablet or an Android the app does not run on', async () => {
  const seen = []; for (const k of Object.keys(OTHERS)) { const pg = await shelf({ ua: OTHERS[k][0], touch: OTHERS[k][1], width: 900 }); if (await pg.locator('#hostApp').count()) seen.push(k); await pg.context().close(); }
  const pg = await shelf({ width: 900 }); assert.strictEqual(await pg.locator('#hostApp').count(), 1, 'the measure works: it is there on an Android'); await pg.context().close();
  assert.deepStrictEqual(seen, []);
});
test('CA-14 inside another app it says to open in Chrome, with no link; without the internet nothing is downloaded and it says why', async () => {
  for (const ua of [PHONE.replace('SM-S911B', 'SM-S911B; wv'), PHONE + ' WhatsApp/2.24', PHONE + ' Instagram 300.0', PHONE + ' [FBAN/EMA]', PHONE + ' [FB_IAB/FB4A;FBAV/440.0]', PHONE + ' Line/13.0', PHONE + ' GSA/15.0']) {
    const p = await shelf({ ua }); assert.match(await p.innerText('#hostApp'), /Chrome/, ua); assert.strictEqual(await p.locator('#hostApp a').count(), 0, ua); await p.context().close();
  }
  const pg = await shelf({}); let came = 0; pg.on('download', () => came++); await pg.context().setOffline(true); await pg.tap('#hostApp a'); await pg.waitForTimeout(500);
  assert.match(await pg.innerText('#hostApp'), /precisa de internet/); assert.strictEqual(came, 0); assert.ok(await pg.locator('#hostApp ol').isHidden());
  await pg.context().setOffline(false); const [d] = await Promise.all([pg.waitForEvent('download'), pg.tap('#hostApp a')]); await d.cancel(); assert.ok(!/precisa de internet/.test(await pg.innerText('#hostApp'))); await pg.context().close();
});

test('CA-17 what it needs is written before the tap, and the first tap of a visit on the button does not make the shelf full screen', async () => {
  const pg = await shelf({}), said = await pg.innerText('#hostApp'); assert.match(said, /Android 8/); assert.match(said, /com internet/);
  const [d] = await Promise.all([pg.waitForEvent('download'), pg.tap('#hostApp a')]); await d.cancel(); await pg.waitForTimeout(600);
  assert.strictEqual(await pg.evaluate(() => !!document.fullscreenElement), false); await pg.tap('h1'); await pg.waitForTimeout(600);
  assert.strictEqual(await pg.evaluate(() => !!document.fullscreenElement), true, 'the measure works: a tap elsewhere does it'); await pg.context().close();
});

test('CA-15 one file of the app, of the version of its manifest, under the limit of GitHub, with the size the button says; a switch puts the box out', async () => {
  assert.deepStrictEqual(fs.readdirSync(path.join(root, 'modo-servidor')).filter((f) => f.endsWith('.apk')), [name]);
  const size = fs.statSync(file).size; assert.ok(size > 40e6 && size < 100e6, 'size: ' + size);
  assert.ok(JSON.parse(fs.readFileSync(path.join(root, 'recursos-do-app.json'), 'utf8')).recursos.some((r) => r.id === 'modo-servidor' && r.nome.pt && r.nome.en));
  let pg = await shelf({}); assert.match(await pg.innerText('#hostApp a'), new RegExp('\\b' + Math.round(size / 1e6) + ' MB')); await pg.context().close();
  off = { 'modo-servidor': { ligado: false } }; try { pg = await shelf({}); assert.ok(await pg.locator('#hostApp').isHidden()); await pg.context().close(); } finally { off = {}; }
});

test('CA-16 the shelf does not keep the app in any drawer', async () => {
  const pg = await shelf({ worker: true }); await pg.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
  const kept = await pg.evaluate(async (u) => {
    for (const a of ['novidades.js?x=1', u]) { const r = await fetch(a); if (!r.ok) throw new Error(a + ' ' + r.status); await r.arrayBuffer(); }
    await new Promise((ok) => setTimeout(ok, 1500)); const all = []; for (const n of await caches.keys()) for (const q of await (await caches.open(n)).keys()) all.push(new URL(q.url).pathname); return all;
  }, 'modo-servidor/' + name);
  assert.ok(kept.includes('/kids/novidades.js'), 'the measure works'); assert.deepStrictEqual(kept.filter((u) => /\.apk$/.test(u)), []); await pg.context().close();
});
