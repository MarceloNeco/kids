// The shelf on the 2021 LG TV (spec docs/specs/estante-tv-antiga.md).
// From the repository root: node --test teste/shelf-old-tv.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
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
const TV = 'Mozilla/5.0 (Web0S; Linux/SmartTV)' + CHROME, PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' + CHROME, PHONE = 'Mozilla/5.0 (Linux; Android 14; SM-S918B)' + CHROME;
async function shelf(userAgent, w, h, o, before) {
  const ctx = await browser.newContext(Object.assign({ userAgent, viewport: { width: w, height: h }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: 'reduce' }, o && o.news ? {} : o)); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  if (!o || !o.news) await ctx.addInitScript(() => localStorage.setItem('bolinho:novidades-ocultas', '["*"]'));
  if (before) await ctx.addInitScript(before);
  const pg = await ctx.newPage(); await pg.goto(base); await pg.waitForFunction(() => { const b = document.querySelector('.r-letra'); return b && !b.hidden && parseFloat(b.style.bottom) > 0; }); await pg.waitForTimeout(500);
  return pg;
}
const lyrics = (pg) => pg.evaluate(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; }, me = r(document.querySelector('.r-letra')), hit = (o) => me.l < o.r && me.r > o.l && me.t < o.b && me.b > o.t;
  return { me, radio: r(document.querySelector('.radio')), onRadio: hit(r(document.querySelector('.radio'))), on: [...document.querySelectorAll('.grid .card')].filter((c) => hit(r(c))).map((c) => c.dataset.jogo), w: innerWidth, h: innerHeight };
});

test('CA-1: the piece for old browsers comes before every program of the shelf and is kept on the device', () => {
  const all = read('index.html').match(/<script src="[^"]+"/g);
  assert.equal(all[0], '<script src="/kids/old-browser.js"'); assert.ok(read('sw.js').split('self.addEventListener')[0].includes("'old-browser.js'"));
});

test('CA-2: the little arrow of the language button is a drawing, not a letter', async () => {
  const pg = await shelf(TV, 1920, 1080);
  const b = await pg.evaluate(() => { const e = document.querySelector('[data-idiomas] .bi-atual'), s = e.querySelector('.seta svg'), r = s && s.getBoundingClientRect(); return { text: e.textContent.trim(), w: r && r.width, h: r && r.height }; });
  assert.equal(b.text, 'PT'); assert.ok(b.w >= 6 && b.h >= 4, 'the arrow has a size: ' + JSON.stringify(b)); await pg.context().close();
});

test('CA-3: on a TV the lyrics button is at the height of the radio, not over it, and whole on the screen', async () => {
  for (const [w, h] of [[1920, 1080], [1280, 720]]) {
    const pg = await shelf(TV, w, h), v = await lyrics(pg);
    assert.equal(v.onRadio, false, w + ': over the radio'); // since 02/Jan/2027 the games go from side to side on a TV (docs/specs/tv-tela-grande.md): the button stays at the height of the radio, and the
    // chosen game is always brought to the middle of the screen, clear of it (CA-5)
    assert.ok(v.me.t >= v.radio.t - 1, w + ': stays at the height of the radio');
    assert.ok(v.me.l >= 0 && v.me.r <= w && v.me.b <= h, w + ': whole on the screen ' + JSON.stringify(v.me)); await pg.context().close();
  }
});

test('CA-3: on a TV with a small screen the lyrics button stays over the radio, whole on the screen, even with its longest text', async () => {
  for (const [ua, w, h] of [[TV, 960, 540], [PHONE.replace('SM-S918B', 'Hisense A9'), 390, 844]]) {
    const pg = await shelf(ua, w, h); await pg.evaluate(() => { const b = document.querySelector('.r-letra'); (b.querySelector('span') || b.lastChild).textContent = 'Músicas com letra'; });
    const v = await lyrics(pg); assert.ok(v.me.l >= 0 && v.me.r <= w && v.me.b <= h, w + ': whole on the screen ' + JSON.stringify(v.me)); assert.equal(v.onRadio, false); await pg.context().close();
  }
});

test('CA-4: on a phone and on a computer the lyrics button stays over the radio, where it was', async () => {
  for (const [ua, w, h, left, o] of [[PHONE, 390, 844, 1.4 * 16, { hasTouch: true, isMobile: true }], [PC, 1366, 768, 1366 / 2 - 19.9 * 16, {}]]) {
    const pg = await shelf(ua, w, h, o), v = await lyrics(pg);
    assert.ok(Math.abs(v.me.l - left) < 1.5, w + ': left ' + v.me.l + ' for ' + left); assert.ok(Math.abs(v.radio.t - v.me.b - 7) < 1.5, w + ': 7 px over the radio, ' + (v.radio.t - v.me.b)); await pg.context().close();
  }
});

async function walk(pg) {
  const n = await pg.locator('.card .c-jogar:visible').count(), out = [];   // the games in sight: the old versions are in a closed box (docs/specs/estante-tipos-e-arquivo.md)
  for (let i = 0; i < n; i++) {
    out.push(await pg.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { id: (a.closest('.card') || { dataset: {} }).dataset.jogo, seen: !!top && a.contains(top), mid: (r.top + r.height / 2) / innerHeight, y: scrollY }; }));
    // right walks the games in reading order, row after row (down now stays in its column: docs/specs/tv-tela-grande.md, RN-3)
    await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(380);
  }
  return out;
}
test('CA-5: on a TV every game chosen with the arrows is in sight, with nothing over its Play', async () => {
  const pg = await shelf(TV, 1920, 1080), l = await walk(pg);
  assert.ok(l.length > 20); assert.equal(new Set(l.map((x) => x.id)).size, l.length); assert.deepEqual(l.filter((x) => !x.seen).map((x) => x.id), []); await pg.context().close();
});
test('CA-6: on a computer the arrows scroll as before', async () => {
  const pg = await shelf(PC, 1920, 1080), l = await walk(pg);
  assert.ok(l.slice(3, 15).every((x) => x.y === 0), 'the first rows do not scroll: ' + l.map((x) => x.y)); await pg.context().close();
});

// a day with a new game, whatever the day the test runs
const today = async () => { const src = read('catalogo.js'), d = new Date(), day = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); return src.replace(/novo: '[\d-]+'/, "novo: '" + day + "'"); };
test('CA-9: with the news window open the arrows never go to the games behind it; OK closes it and then they walk', async () => {
  const ctx = await browser.newContext({ userAgent: TV, viewport: { width: 1920, height: 1080 }, locale: 'pt-BR', serviceWorkers: 'block' }); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const body = await today(); await ctx.route('**/kids/catalogo.js', (r) => r.fulfill({ contentType: 'text/javascript', body }));
  const pg = await ctx.newPage(); await pg.goto(base); await pg.waitForSelector('.nov:not([hidden])'); await pg.waitForTimeout(300);
  const at = () => pg.evaluate(() => document.activeElement.className);
  assert.equal(await at(), 'ok');
  // the arrows walk the buttons of the window and never leave it (docs/specs/tv-tela-grande.md, RN-5)
  const inside = () => pg.evaluate(() => !!document.activeElement.closest('.nov'));
  for (const k of ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowDown']) { await pg.keyboard.press(k); await pg.waitForTimeout(380); assert.ok(await inside(), k); }
  await pg.evaluate(() => BolinhoTvKeys.choose(document.querySelector('.nov .ok')));
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(400); assert.equal(await pg.locator('.nov:not([hidden])').count(), 0); assert.ok(pg.url().endsWith('/kids/'), 'no game opened');
  const sel = () => pg.evaluate(() => (document.querySelector('.card.sel') || { dataset: {} }).dataset.jogo); await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(380); const one = await sel();
  await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(380); assert.ok(one && one !== await sel()); await ctx.close();
});

test('CA-7: with the styles translated for an old browser the cards keep their places', async () => {
  const OLD = () => { const s = CSS.supports.bind(CSS); CSS.supports = (a, b) => (/^inset/.test(a) ? false : b === undefined ? s(a) : s(a, b)); };
  const places = (pg) => pg.evaluate(() => [...document.querySelectorAll('.card .c-jogar,.card .c-nome,.card .c-q,.f-bt,#btBiblioteca,.radio button,.topo-marca h1')].filter((e) => e.getBoundingClientRect().width > 1).map((e) => { const r = e.getBoundingClientRect(); return [(e.id || e.className) + ' ' + ((e.closest('.card') || { dataset: {} }).dataset.jogo || ''), r.left, r.top]; }));
  const a = await shelf(TV, 1920, 1080), b = await shelf(TV, 1920, 1080, {}, OLD), x = await places(a), y = await places(b);
  assert.ok(await b.evaluate(() => !!window.BolinhoOld), 'the piece ran'); assert.ok(x.length > 60); assert.equal(x.length, y.length);
  // as near as one letter of the page: on a TV the letter is bigger than 16 since 02/Jan/2027 (docs/specs/tv-tela-grande.md, RN-1)
  const near = await a.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  const far = x.map((p, i) => [p[0], Math.round(y[i][1] - p[1]), Math.round(y[i][2] - p[2])]).filter((d) => Math.abs(d[1]) > near || Math.abs(d[2]) > near);
  assert.deepEqual(far, []); await a.context().close(); await b.context().close();
});

test('CA-8: in a real Chromium 79 the shelf opens whole', async (t) => {
  const tv = require('../ferramentas/tv79.js');
  if (!tv.findBrowser()) return t.skip('the old browser is not on this computer: node ferramentas/tv79.js says how to get it');
  const r = (await tv.run(['estante'], { extra: 'getComputedStyle(document.querySelectorAll(".card")[4]).borderTopColor' })).estante;
  assert.deepEqual(r.errors, []); assert.deepEqual(r.squares, []); assert.deepEqual(r.glued, []); assert.deepEqual(r.outside, []);
  // (since 02/Jan/2027 the games go from side to side on a TV, so the lyrics button, like the radio, lies over the row at the bottom; the chosen
  // game always comes to the middle of the screen: CA-5)
  assert.equal(r.extra, 'rgb(58, 47, 115)', 'the border of the cards has its colour, not white');
  const n = (await tv.run(['estante'], { news: true, extra: '(function(){var n=document.querySelector(".nov:not([hidden]) .nov-c");if(!n)return "closed";var r=n.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()' })).estante;
  if (n.extra === 'closed') t.diagnostic('no news this week: the news window was not checked in the old browser'); else assert.equal(n.extra, true, 'the news window opens on the screen, not under the page'); assert.deepEqual(n.squares, []);
});
