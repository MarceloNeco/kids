// On a real TV everything is big, uses the screen, and each arrow goes its own way (spec docs/specs/tv-tela-grande.md).
// From the repository root: node --test teste/tv-big.test.js
const test = require('node:test'), assert = require('node:assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.webp': 'image/webp' };
const TV_NAME = 'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36 WebAppManager';
const TV = { viewport: { width: 1920, height: 1080 }, userAgent: TV_NAME }, TV720 = { viewport: { width: 1280, height: 720 }, userAgent: TV_NAME };
const PC = { viewport: { width: 1280, height: 800 } }, PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, TABLET = { viewport: { width: 800, height: 1280 }, hasTouch: true, isMobile: true };
const CATALOG = read('catalogo.js'), TODAY = Date.parse('2026-12-29T12:00:00');
const phrase = (t) => ({ pt: t + ' em português, com uma frase do tamanho das de verdade para ocupar as linhas', en: t + ' in English', es: t + ' en español' });
// ten pieces of news, as on the owner's TV: two new games and eight updated
const NEWS = { 'nana-nenem': { novo: '2026-12-28', atualizado: { data: '2026-12-28', ...phrase('Nana') } }, aqua: { novo: '2026-12-27' } };
['meu-amiguinho-3d', 'meu-amiguinho', 'purpurina-nova', 'labirinto', 'peluqueria', 'cozinha', 'enigmas', 'campo-minado'].forEach((id, i) => { NEWS[id] = { atualizado: { data: '2026-12-2' + (8 - (i % 5)), ...phrase('Novidade ' + i) } }; });
let server, browser, base;
test.before(async () => {
  server = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/solverone-dados/recursos/kids.json') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"recursos":{}}'); }
    p = p.replace(/^\/kids/, ''); if (p.endsWith('/')) p += 'index.html';
    fs.readFile(path.join(ROOT, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(b); });
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

// the shelf; news = true shows the window with the ten pieces of news, false keeps it away
async function shelf(kind, news) {
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR', serviceWorkers: 'block' }, kind));
  await ctx.addInitScript(([now, hide]) => { Date.now = () => now; try { localStorage.setItem('bolinho:idioma', 'pt'); if (hide) localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); } catch (e) {} }, [TODAY, !news]);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await ctx.route('**/kids/catalogo.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: CATALOG +
    `\n(function (news) { BolinhoCatalogo.jogos.forEach(function (j) { delete j.novo; delete j.atualizado; Object.assign(j, news[j.id] || {}); }); })(${JSON.stringify(NEWS)});` }));
  const pg = await ctx.newPage(); pg.errors = []; pg.on('pageerror', (e) => pg.errors.push(e.message));
  await pg.goto(base); await pg.waitForSelector('.card .c-jogar');
  if (news) await pg.waitForSelector('.nov:not([hidden])', { timeout: 4000 });
  await pg.waitForTimeout(500);
  pg.shut = () => ctx.close();
  return pg;
}
async function maze(kind) {
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR', serviceWorkers: 'block' }, kind));
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(); await pg.goto(base + 'labirinto/?teste');
  await pg.waitForFunction(() => window.LabirintoDebug && LabirintoDebug.pronto);
  await pg.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
  await pg.waitForTimeout(400);
  pg.shut = () => ctx.close();
  return pg;
}
const rootSize = (pg) => pg.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
// the chosen Play of the shelf: its card, the middle of the card and the column it is in
const at = (pg) => pg.evaluate(() => { const c = document.querySelector('.card.sel'); if (!c) return null; const r = c.getBoundingClientRect(); return { game: c.dataset.jogo, x: Math.round(r.left), y: Math.round(r.top + scrollY), focus: c.contains(document.activeElement) }; });
const press = async (pg, key) => { await pg.keyboard.press(key); await pg.waitForTimeout(400); };

test('CA-1: on the TV the shelf is big and goes from side to side, in three columns', async () => {
  let pg = await shelf(TV);
  try {
    const size = await rootSize(pg); assert.ok(Math.abs(size - 26.67) < 0.5, 'base letter of ' + size);
    const m = await pg.evaluate(() => { const cards = [...document.querySelectorAll('.card:not(.filtrado)')].map((c) => c.getBoundingClientRect()); return { left: Math.min(...cards.map((r) => r.left)), right: Math.max(...cards.map((r) => r.right)), cols: new Set(cards.map((r) => Math.round(r.left))).size, w: innerWidth, side: document.documentElement.scrollWidth > innerWidth + 2 }; });
    assert.ok((m.right - m.left) / m.w >= 0.85, 'the cards take ' + Math.round(100 * (m.right - m.left) / m.w) + ' % of the width');
    assert.equal(m.cols, 3); assert.equal(m.side, false, 'no scrolling sideways'); assert.deepEqual(pg.errors, []);
  } finally { await pg.shut(); }
  pg = await shelf(TV720);
  try { const size = await rootSize(pg); assert.ok(Math.abs(size - 17.78) < 0.5, '720: base letter of ' + size); } finally { await pg.shut(); }
});

test('CA-2: off the TV the base letter stays 16, on the shelf and in the Labirinto', async () => {
  for (const kind of [PHONE, TABLET, PC]) {
    let pg = await shelf(kind); try { assert.equal(await rootSize(pg), 16, 'shelf at ' + kind.viewport.width); } finally { await pg.shut(); }
    pg = await maze(kind); try { assert.equal(await rootSize(pg), 16, 'maze at ' + kind.viewport.width); assert.equal(await pg.evaluate(() => document.documentElement.classList.contains('real-tv')), false); } finally { await pg.shut(); }
  }
});

test('CA-3: on the shelf each arrow goes its own way, on the TV and on a computer', async () => {
  for (const kind of [TV, PC]) {
    const pg = await shelf(kind);
    try {
      const a = await at(pg); assert.ok(a && a.focus, 'a Play is chosen at the start');
      await press(pg, 'ArrowDown'); const b = await at(pg);
      assert.equal(b.x, a.x, 'down stays in the column'); assert.ok(b.y > a.y, 'down goes down');
      await press(pg, 'ArrowRight'); const c = await at(pg);
      assert.ok(c.x > b.x, 'right goes right'); assert.ok(Math.abs(c.y - b.y) < 12, 'right stays in the row');
      await press(pg, 'ArrowUp'); const d = await at(pg);
      assert.equal(d.x, c.x); assert.ok(d.y < c.y, 'up goes up');
      await press(pg, 'ArrowLeft'); const e = await at(pg);
      assert.equal(e.game, a.game, 'left comes back to where it began');
      // only down: every step is lower in the same column, until the last one, where it stays on a card
      let last = e, steps = 0;
      for (let i = 0; i < 14; i++) { await press(pg, 'ArrowDown'); const n = await at(pg); if (!n || n.game === last.game) break; assert.equal(n.x, a.x, 'still the first column at step ' + i); assert.ok(n.y > last.y); last = n; steps++; }
      assert.ok(steps >= 4, 'walked down the column: ' + steps);
      const end = await pg.evaluate(() => { const el = document.activeElement; return el && (el.classList.contains('c-jogar') || !!el.closest('.radio, .bc-nova')); });
      assert.ok(end, 'the choice is still on a button of the shelf');
      // the radio can still be reached
      let radio = false; for (let i = 0; i < 40 && !radio; i++) { await press(pg, i % 2 ? 'ArrowRight' : 'ArrowDown'); radio = await pg.evaluate(() => !!(document.activeElement && document.activeElement.closest('.radio'))); }
      assert.ok(radio, 'the clip button of the radio is reached');
    } finally { await pg.shut(); }
  }
});

test('CA-4: the news window is wide on wide screens: three columns on the TV, two on a computer, one on a phone', async () => {
  const look = (pg) => pg.evaluate(() => { const c = document.querySelector('.nov-c'), r = c.getBoundingClientRect(), items = [...document.querySelectorAll('.nov li')].map((l) => Math.round(l.getBoundingClientRect().left)); return { share: r.width / innerWidth, cols: new Set(items).size, n: items.length, scrolls: c.scrollHeight > c.clientHeight + 2, inside: r.top >= 0 && r.bottom <= innerHeight }; });
  let pg = await shelf(TV, true);
  try { const m = await look(pg); assert.equal(m.n, 10); assert.ok(m.share >= 0.6, 'the window takes ' + Math.round(m.share * 100) + ' % of the TV'); assert.equal(m.cols, 3); assert.equal(m.scrolls, false, 'fits without scrolling'); assert.ok(m.inside); } finally { await pg.shut(); }
  pg = await shelf(PC, true); try { const m = await look(pg); assert.equal(m.cols, 2, 'computer'); assert.ok(m.share >= 0.6); assert.ok(m.inside); } finally { await pg.shut(); }
  pg = await shelf(PHONE, true); try { const m = await look(pg); assert.equal(m.cols, 1, 'phone'); } finally { await pg.shut(); }
  pg = await shelf(TABLET, true); try { const m = await look(pg); assert.equal(m.cols, 1, 'tablet upright'); } finally { await pg.shut(); }
});

test('CA-5: on the TV the arrows walk the news window and never leave it; closing gives the choice back to the shelf', async () => {
  const pg = await shelf(TV, true);
  try {
    const here = () => pg.evaluate(() => { const e = document.querySelectorAll('.tvk-on'); return e.length === 1 ? { in: !!e[0].closest('.nov'), name: e[0].getAttribute('data-jogo') || e[0].className.replace(/\s*tvk-on\s*/, '') } : { count: e.length }; });
    const first = await here(); assert.ok(first.in, 'a button of the window is chosen: ' + JSON.stringify(first));
    await pg.evaluate(() => { document.querySelectorAll('.nov a, .nov button').forEach((e, i) => { e.dataset.k = 'k' + i; }); });
    const all = await pg.evaluate(() => [...document.querySelectorAll('.nov [data-k]')].map((e) => e.dataset.k));
    assert.equal(all.length, 13, 'ten games, close, Legal and do not show again');
    const seen = new Set([await pg.evaluate(() => BolinhoTvKeys.chosen().dataset.k)]), todo = [...seen];
    while (todo.length) {
      const from = todo.shift();
      for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
        await pg.evaluate((k) => BolinhoTvKeys.choose(document.querySelector('[data-k="' + k + '"]')), from);
        await pg.keyboard.press(key);
        const now = await here(); assert.ok(now.in, key + ' from ' + from + ' left the window: ' + JSON.stringify(now));
        const k = await pg.evaluate(() => BolinhoTvKeys.chosen().dataset.k); if (!seen.has(k)) { seen.add(k); todo.push(k); }
      }
    }
    assert.equal(seen.size, all.length, 'every button of the window is reached');
    assert.equal(await pg.evaluate(() => !document.querySelector('.card.sel') || !document.querySelector('.card.sel').contains(document.activeElement)), true, 'the shelf behind did not move');
    await pg.evaluate(() => BolinhoTvKeys.choose(document.querySelector('.nov-x')));
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(500);
    assert.equal(await pg.evaluate(() => document.querySelector('.nov').hidden), true, 'closed');
    assert.equal(await pg.evaluate(() => document.querySelectorAll('.tvk-on').length), 0, 'the mark of the window is gone');
    await press(pg, 'ArrowDown');
    assert.ok((await at(pg)).focus, 'the shelf has the choice again');
  } finally { await pg.shut(); }
});

test('CA-6: on the TV the menu of the Labirinto is big, whole, and the version line is clear of Play', async () => {
  const pg = await maze(TV);
  try {
    const size = await rootSize(pg); assert.ok(Math.abs(size - 26.67) < 0.5, 'base letter of ' + size);
    const m = await pg.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect(), opts = [...document.querySelectorAll('#formas button, #niveis button, #modos button')].map((b) => b.getBoundingClientRect());
      return { share: (Math.max(...opts.map((o) => o.right)) - Math.min(...opts.map((o) => o.left))) / innerWidth, gap: r('#versao').top - r('#btJogar').bottom, steps: LabirintoDebug.estado().etapas,
        fits: [...document.querySelectorAll('#menu button, #versao')].filter((b) => b.offsetParent).every((b) => { const q = b.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }),
        scrolls: document.getElementById('menuCorpo').scrollHeight > document.getElementById('menuCorpo').clientHeight + 2, chosen: [...document.querySelectorAll('.tvk-on')].map((e) => e.id) };
    });
    assert.ok(m.share >= 0.4, 'the choices take ' + Math.round(m.share * 100) + ' % of the width');
    assert.ok(m.gap >= 20, 'between Play and the version: ' + m.gap);
    assert.equal(m.steps, false, 'no steps'); assert.ok(m.fits, 'everything on the screen'); assert.equal(m.scrolls, false); assert.deepEqual(m.chosen, ['btJogar']);
  } finally { await pg.shut(); }
});

test('CA-7: the shelf loads the piece before kids.js and keeps it on the device', () => {
  const html = read('index.html');
  assert.ok(html.includes('<script src="/kids/tv-keys.js"></script>'));
  assert.ok(html.indexOf('/kids/tv-keys.js') < html.indexOf('/kids/kids.js'), 'before kids.js');
  assert.match(read('sw.js'), /var BASICO = \[[^\]]*'tv-keys\.js'/);
});
