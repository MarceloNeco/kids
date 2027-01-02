// On a real TV everything is big, uses the screen, and each arrow goes its own way (spec docs/specs/tv-tela-grande.md).
// From the repository root: node --test teste/tv-big.test.js
const test = require('node:test'), assert = require('node:assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' };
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
    // with byte ranges, like the site: without them a song does not play
    const f = path.join(ROOT, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), from = m ? +m[1] : 0, to = m && m[2] ? +m[2] : size - 1, h = { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': to - from + 1 };
    if (m) h['Content-Range'] = 'bytes ' + from + '-' + to + '/' + size;
    r.writeHead(m ? 206 : 200, h); fs.createReadStream(f, { start: from, end: to }).pipe(r);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/';
  browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
});
test.after(async () => { await browser.close(); server.close(); });

// the shelf; news = true shows the window with the ten pieces of news, false keeps it away
async function shelf(kind, news) {
  const ctx = await browser.newContext(Object.assign({ locale: 'pt-BR', serviceWorkers: 'block' }, kind));
  await ctx.addInitScript(([now, hide]) => { Date.now = () => now + performance.now();   /* the day is fixed, the clock still runs (the shelf times its keys) */ window.__sounds = []; const A = window.Audio; window.Audio = function () { const x = new A(...arguments); x.muted = true; window.__sounds.push(x); return x; };
    try { localStorage.setItem('bolinho:idioma', 'pt'); localStorage.setItem('bolinho:radio:pausado', '1'); if (hide) localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); } catch (e) {} }, [TODAY, !news]);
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
    const m = await pg.evaluate(() => { const cards = [...document.querySelectorAll('.card')].filter((c) => c.getClientRects().length).map((c) => c.getBoundingClientRect()); return { left: Math.min(...cards.map((r) => r.left)), right: Math.max(...cards.map((r) => r.right)), cols: new Set(cards.map((r) => Math.round(r.left))).size, w: innerWidth, side: document.documentElement.scrollWidth > innerWidth + 2 }; });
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
      let last = e, steps = 0; const trail = [];
      for (let i = 0; i < 14; i++) { await press(pg, 'ArrowDown'); const n = await at(pg); trail.push(n ? n.game + '@' + n.x + ',' + n.y : 'none'); if (!n || n.game === last.game) break; assert.equal(n.x, a.x, 'still the first column at step ' + i); assert.ok(n.y > last.y); last = n; steps++; }
      assert.ok(steps >= 4, 'walked down the column: ' + steps + ' (' + trail.join(' > ') + ')');
      const end = await pg.evaluate(() => { const el = document.activeElement; return el && ((el.classList.contains('c-jogar') || el.classList.contains('arq-bt')) || !!el.closest('.radio, .bc-nova')); });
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
    const here = () => pg.evaluate(() => { const e = document.querySelectorAll('[data-tvk]'); return e.length === 1 ? { in: !!e[0].closest('.nov'), name: e[0].getAttribute('data-jogo') || e[0].className } : { count: e.length }; });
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
    assert.equal(await pg.evaluate(() => !document.querySelector('.nov:not([hidden])')), true, 'closed');
    assert.equal(await pg.evaluate(() => document.querySelectorAll('[data-tvk]').length), 0, 'the mark of the window is gone');
    await press(pg, 'ArrowDown');
    const back = await pg.evaluate(() => { const a = document.activeElement; return { card: !!(a && a.classList.contains('c-jogar')), what: a ? a.tagName + '.' + a.className : 'none', sel: !!document.querySelector('.card.sel') }; });
    assert.ok(back.card && back.sel, 'the shelf has the choice again: ' + JSON.stringify(back));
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
        scrolls: document.getElementById('menuCorpo').scrollHeight > document.getElementById('menuCorpo').clientHeight + 2, chosen: [...document.querySelectorAll('[data-tvk]')].map((e) => e.id) };
    });
    assert.ok(m.share >= 0.4, 'the choices take ' + Math.round(m.share * 100) + ' % of the width');
    assert.ok(m.gap >= 20, 'between Play and the version: ' + m.gap);
    assert.equal(m.steps, false, 'no steps'); assert.ok(m.fits, 'everything on the screen'); assert.equal(m.scrolls, false); assert.deepEqual(m.chosen, ['btJogar']);
  } finally { await pg.shut(); }
});

test('CA-8 and CA-9: on the TV the arrows reach the filters and Bolinho FM, and walk inside Bolinho FM', async () => {
  const pg = await shelf(TV);
  try {
    const focus = () => pg.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.className.split(' ')[0]) : ''; });
    const seen = new Set();
    for (let i = 0; i < 4; i++) { await press(pg, 'ArrowUp'); seen.add(await focus()); }
    for (let i = 0; i < 8; i++) { await press(pg, 'ArrowRight'); seen.add(await focus()); }
    for (let i = 0; i < 9; i++) { await press(pg, 'ArrowLeft'); seen.add(await focus()); }
    for (let i = 0; i < 3 && await focus() !== 'btBiblioteca'; i++) { await press(pg, 'ArrowUp'); seen.add(await focus()); }
    assert.ok(seen.has('f-bt'), 'the filters are reached: ' + [...seen].join(' '));
    assert.equal(await focus(), 'btBiblioteca', 'Bolinho FM is reached: ' + [...seen].join(' '));
    await press(pg, 'Enter'); await pg.waitForSelector('body.bib-aberta'); await pg.waitForTimeout(600);
    const here = () => pg.evaluate(() => { const e = document.querySelectorAll('[data-tvk]'); return e.length === 1 ? { in: !!e[0].closest('.bib') } : { count: e.length }; });
    assert.ok((await here()).in, 'a button of Bolinho FM is chosen');
    await pg.evaluate(() => { document.querySelectorAll('.bib button, .bib a[href]').forEach((e, i) => { e.dataset.k = 'k' + i; }); });
    const names = new Set([await pg.evaluate(() => BolinhoTvKeys.chosen().dataset.k)]), todo = [...names];
    while (todo.length) {
      const from = todo.shift();
      for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
        await pg.evaluate((k) => BolinhoTvKeys.choose(document.querySelector('[data-k="' + k + '"]')), from);
        await pg.keyboard.press(key);
        const now = await here(); assert.ok(now.in, key + ' from ' + from + ' left Bolinho FM: ' + JSON.stringify(now));
        const k = await pg.evaluate(() => BolinhoTvKeys.chosen().dataset.k); if (k && !names.has(k)) { names.add(k); todo.push(k); }
      }
    }
    const kinds = await pg.evaluate((ks) => ks.map((k) => { const e = document.querySelector('[data-k="' + k + '"]'); return e.classList.contains('bib-x') ? 'close' : e.closest('.bib-abas') ? 'tab' : e.closest('.bib-lista') ? 'song' : 'other'; }), [...names]);
    for (const want of ['close', 'tab', 'song']) assert.ok(kinds.includes(want), 'reached a ' + want + ': ' + kinds.join(' '));
    assert.ok(kinds.filter((k) => k === 'song').length >= 8, 'the songs are reached');
    await pg.evaluate(() => BolinhoTvKeys.choose(document.querySelector('.bib-x')));
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(600);
    assert.equal(await pg.evaluate(() => document.body.classList.contains('bib-aberta')), false, 'closed');
    assert.equal(await pg.evaluate(() => document.querySelectorAll('[data-tvk]').length), 0);
    await press(pg, 'ArrowDown'); await press(pg, 'ArrowDown');
    assert.ok(await pg.evaluate(() => document.activeElement.classList.contains('c-jogar') || document.activeElement.classList.contains('f-bt')), 'the shelf has the choice again');
  } finally { await pg.shut(); }
});

test('CA-10: on the TV the arrows walk the lyrics screen: pause, next, before, shuffle, repeat and close', async () => {
  const pg = await shelf(TV);
  try {
    await pg.click('#btBiblioteca'); await pg.waitForSelector('.bib:not([hidden]) .bib-abas');
    await pg.click('.bib li[data-id] .tocar'); await pg.waitForFunction(() => window.__sounds.some((x) => !x.paused && x.currentTime > 0), null, { timeout: 10000 });
    await pg.click('.bib-agora [data-faz="letra"]', { timeout: 3000 }); await pg.waitForSelector('.let:not([hidden])', { timeout: 4000 }); await pg.waitForTimeout(600);
    const here = () => pg.evaluate(() => { const e = document.querySelectorAll('[data-tvk]'); return e.length === 1 ? { in: !!e[0].closest('.let'), what: e[0].getAttribute('data-let') } : { count: e.length }; });
    assert.ok((await here()).in, 'a button of the lyrics screen is chosen: ' + JSON.stringify(await here()));
    // every button and bar of the screen gets a name, so the walk goes through the ones without one (the time bar, the lines of the lyrics)
    await pg.evaluate(() => { document.querySelectorAll('.let:not([hidden]) button, .let:not([hidden]) input, .let:not([hidden]) a[href]').forEach((e, i) => { e.dataset.k = e.getAttribute('data-let') || 'k' + i; }); });
    const names = new Set([await pg.evaluate(() => BolinhoTvKeys.chosen().dataset.k)]), todo = [...names];
    while (todo.length && names.size < 30) {
      const from = todo.shift();
      for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
        await pg.evaluate((k) => BolinhoTvKeys.choose(document.querySelector('.let:not([hidden]) [data-k="' + k + '"]')), from);
        await pg.keyboard.press(key);
        const now = await here(); assert.ok(now.in, key + ' from ' + from + ' left the lyrics: ' + JSON.stringify(now));
        const k = await pg.evaluate(() => BolinhoTvKeys.chosen().dataset.k); if (k && !names.has(k)) { names.add(k); todo.push(k); }
      }
    }
    for (const want of ['toca', 'prox', 'ant', 'misturar', 'repetir', 'fechar']) assert.ok(names.has(want), 'the arrows reach ' + want + ': ' + [...names].join(' '));
    // OK presses: shuffle turns on
    const was = await pg.getAttribute('.let:not([hidden]) [data-let="misturar"]', 'aria-pressed');
    await pg.evaluate(() => BolinhoTvKeys.choose(document.querySelector('.let:not([hidden]) [data-let="misturar"]')));
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
    assert.notEqual(await pg.getAttribute('.let:not([hidden]) [data-let="misturar"]', 'aria-pressed'), was, 'OK pressed shuffle');
    await pg.evaluate(() => BolinhoTvKeys.choose(document.querySelector('.let:not([hidden]) [data-let="fechar"]')));
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(600);
    assert.equal(await pg.evaluate(() => !!document.querySelector('.let:not([hidden])')), false, 'closed');
    assert.ok((await pg.evaluate(() => { const e = document.querySelector('[data-tvk]'); return !!(e && e.closest('.bib')); })), 'back in Bolinho FM, with a button chosen');
  } finally { await pg.shut(); }
});

// ---- found by the independent review (02/Jan/2027), each one red before its fix ----
test('CA-11: in Bolinho FM on the TV, OK on a song plays it, the search filters, and the OK that opened the window pressed nothing inside', async () => {
  const pg = await shelf(TV);
  try {
    const off = () => pg.evaluate(() => localStorage.getItem('bolinho:musicas-desligadas'));
    const sounding = () => pg.evaluate(() => window.__sounds.some((x) => !x.paused));
    for (let i = 0; i < 12 && await pg.evaluate(() => document.activeElement.id) !== 'btBiblioteca'; i++) await press(pg, i < 9 ? 'ArrowUp' : 'ArrowLeft');
    assert.equal(await pg.evaluate(() => document.activeElement.id), 'btBiblioteca');
    await press(pg, 'Enter'); await pg.waitForSelector('body.bib-aberta'); await pg.waitForTimeout(900);
    assert.equal(await off(), null, 'the OK that opened Bolinho FM switched no song off'); assert.equal(await sounding(), false, 'and played none');
    assert.equal(await pg.evaluate(() => [...document.querySelectorAll('.bib .tocar')].every((b) => b.className === 'tocar')), true, 'the choice leaves the names of the buttons alone');
    // OK on the first song: it plays
    await pg.evaluate(() => BolinhoTvKeys.choose(document.querySelector('.bib li[data-id] .tocar')));
    await pg.keyboard.press('Enter');
    await pg.waitForFunction(() => window.__sounds.some((x) => !x.paused && x.currentTime > 0), null, { timeout: 10000 });
    assert.equal(await off(), null, 'no song was switched off'); assert.equal(await pg.isVisible('.bib-agora'), true, 'the bar of what plays is there');
    // the search filters while its field is the chosen one
    await pg.evaluate(() => BolinhoTvKeys.choose(document.querySelector('.bib-abas [data-vista="todas"]'))); await pg.keyboard.press('Enter'); await pg.waitForSelector('.bib-busca');
    const all = await pg.locator('.bib-res li').count();
    await pg.evaluate(() => BolinhoTvKeys.choose(document.querySelector('.bib-busca'))); await pg.keyboard.type('purpurina'); await pg.waitForTimeout(400);
    const few = await pg.locator('.bib-res li').count();
    assert.ok(few > 0 && few < all, 'the search filtered: ' + few + ' of ' + all);
  } finally { await pg.shut(); }
});

test('CA-12: after a filter the arrows still walk and OK still opens, on the TV and on a computer; a filtered card is never chosen', async () => {
  for (const kind of [TV, PC]) {
    const pg = await shelf(kind);
    try {
      for (let i = 0; i < 4; i++) await press(pg, 'ArrowDown');
      if (kind === TV) {
        for (let i = 0; i < 12 && !await pg.evaluate(() => document.activeElement.classList.contains('f-bt')); i++) await press(pg, 'ArrowUp');
        for (let i = 0; i < 8 && !await pg.evaluate(() => document.activeElement.classList.contains('f-incl')); i++) await press(pg, 'ArrowRight');
        assert.ok(await pg.evaluate(() => document.activeElement.classList.contains('f-incl')), 'the arrows reach the filter');
        await press(pg, 'Enter');
      } else await pg.click('.f-bt.f-incl');
      await pg.waitForTimeout(300);
      const shown = await pg.evaluate(() => [...document.querySelectorAll('.card:not(.filtrado)')].map((c) => c.dataset.jogo));
      assert.ok(shown.length >= 1 && shown.length < 8, 'the filter is on: ' + shown.length);
      const seen = new Set();
      for (const key of ['ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight']) { await press(pg, key); const c = await pg.evaluate(() => { const a = document.activeElement, c = a && a.closest('.card'); return c ? c.dataset.jogo : null; }); if (c) seen.add(c); }
      assert.ok(seen.size >= 1, 'the arrows reach the games that are left');
      for (const g of seen) assert.ok(shown.includes(g), 'a filtered game was chosen: ' + g);
      assert.deepEqual(pg.errors, [], 'no error of the page');
      const go = await pg.evaluate(() => { const a = document.activeElement; return a && a.classList.contains('c-jogar') ? a.getAttribute('href') : null; });
      if (go) { await Promise.all([pg.waitForNavigation({ timeout: 5000 }), pg.keyboard.press('Enter')]); assert.ok(pg.url().includes(go.split('?')[0]), 'OK opens the chosen game'); }
    } finally { await pg.shut(); }
  }
});

test('CA-13: on the TV the lyrics button of the radio is on the screen, the letter follows a new size of the screen, and the clip keeps its own keys', async () => {
  for (const kind of [TV, TV720]) {
    const pg = await shelf(kind);
    try {
      await pg.evaluate(() => { const b = document.querySelector('.r-letra'); b.hidden = false; });
      const r = await pg.evaluate(() => { const q = document.querySelector('.r-letra').getBoundingClientRect(), bar = document.querySelector('.radio').getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom, w: innerWidth, h: innerHeight, over: !(q.right <= bar.left || q.left >= bar.right || q.bottom <= bar.top || q.top >= bar.bottom) }; });
      assert.ok(r.l >= 0 && r.r <= r.w && r.t >= 0 && r.b <= r.h, kind.viewport.width + ': the lyrics button is on the screen: ' + JSON.stringify(r));
      assert.equal(r.over, false, 'and not over the radio bar');
    } finally { await pg.shut(); }
  }
  const pg = await shelf(TV);
  try {
    await pg.setViewportSize({ width: 1280, height: 720 }); await pg.waitForTimeout(300);
    assert.ok(Math.abs(await rootSize(pg) - 17.78) < 0.5, 'the letter follows the new size');
    await pg.setViewportSize({ width: 1920, height: 1080 }); await pg.waitForTimeout(300);
    // with the clip open over Bolinho FM the piece is quiet: no choice of its own, the keys are the clip's
    await pg.click('#btBiblioteca'); await pg.waitForSelector('body.bib-aberta'); await pg.waitForTimeout(500);
    assert.equal(await pg.evaluate(() => document.querySelectorAll('[data-tvk]').length), 1, 'Bolinho FM has a choice');
    await pg.evaluate(() => document.body.classList.add('clipe-aberto')); await pg.waitForTimeout(300);
    await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(200);
    assert.equal(await pg.evaluate(() => document.querySelectorAll('[data-tvk]').length), 0, 'with the clip open the piece lets go');
  } finally { await pg.shut(); }
});

test('CA-7: the shelf loads the piece before kids.js and keeps it on the device', () => {
  const html = read('index.html');
  assert.ok(html.includes('<script src="/kids/tv-keys.js"></script>'));
  assert.ok(html.indexOf('/kids/tv-keys.js') < html.indexOf('/kids/kids.js'), 'before kids.js');
  assert.match(read('sw.js'), /var BASICO = \[[^\]]*'tv-keys\.js'/);
});
