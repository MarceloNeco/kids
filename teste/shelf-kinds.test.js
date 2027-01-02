// Kinds of game at the top of the shelf and the archive of old versions at its end (spec docs/specs/estante-tipos-e-arquivo.md, CA-1 to CA-8).
// From the repository root: node --test teste/shelf-kinds.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const TV = 'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0 Safari/537.36';
const KINDS = ['fashion', 'care', 'create', 'action', 'think', 'body'], OLD = ['meu-amiguinho', 'purpurina-80s', 'vruuum'];
// where the first card began on a 384 x 730 phone before the row of kinds existed (shelf 257)
const FIRST = 312, ROOM = 64;

// the catalog as the page builds it, without a browser
const w = {}; new Function('window', 'document', fs.readFileSync(path.join(root, 'catalogo.js'), 'utf8'))(w, { querySelectorAll: () => [] });
const C = w.BolinhoCatalogo, GAMES = C.jogos, main = GAMES.filter((j) => !j.archived), ids = (l) => l.map((j) => j.id).sort();
const has = (j, f) => (f === 'off' ? !j.soOnline : (j.rec || []).indexOf(f) >= 0);
const want = (kind, fs_) => ids(main.filter((j) => (!kind || j.kind === kind) && (fs_ || []).every((f) => has(j, f))));

test('CA-1 every game has one of the six kinds, the archived ones are the three old versions, and no kind has a single game', () => {
  assert.deepStrictEqual((C.kinds || []).map((k) => k.id), KINDS, 'the six kinds, in the order of the row');
  assert.deepStrictEqual(GAMES.filter((j) => KINDS.indexOf(j.kind) < 0).map((j) => j.id), [], 'a game without a valid kind');
  assert.deepStrictEqual(ids(GAMES.filter((j) => j.archived)), OLD);
  for (const k of KINDS) assert.ok(main.filter((j) => j.kind === k).length >= 2, k + ' has fewer than 2 games out of the archive');
  for (const k of C.kinds) for (const f of ['pt', 'en', 'es']) assert.ok(k[f] && k[f].length > 3 && k[f].length <= 18, k.id + ' has no name in ' + f);
});

test('CA-8 the picture of each kind is an emoji of 2010 or before: one that a 2021 TV draws', () => {
  // Unicode 6.0 pictographs used by the row; a newer one must be added here on purpose, after seeing it on the old TV
  const SAFE = ['\u{1F484}', '\u{1F497}', '\u{1F3A8}', '\u{1F3C1}', '\u{1F4A1}', '\u{1F3C3}'];
  assert.deepStrictEqual((C.kinds || []).map((k) => k.ic), SAFE);
});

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

async function shelf(o) {
  o = o || {};
  const ctx = await browser.newContext(Object.assign({ viewport: { width: o.w || 1366, height: o.h || 768 }, serviceWorkers: 'block' }, o.tv ? { userAgent: TV } : {}, o.phone ? { isMobile: true, hasTouch: true } : {}));
  await ctx.addInitScript((l) => { localStorage.setItem('bolinho:idioma', l); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); }, o.lang || 'pt');
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(), errors = []; pg.on('pageerror', (e) => errors.push(e.message)); pg.errors = errors;
  await pg.goto(base); await pg.waitForSelector('.filtros .f-todos'); await pg.waitForTimeout(300); return pg;
}
// what a person sees: the games of the list, the games inside the archive, the box of the archive
const look = (pg) => pg.evaluate(() => {
  const seen = (e) => !!e && e.getClientRects().length > 0, id = (c) => c.getAttribute('data-jogo');
  const grid = document.querySelector('[data-catalogo="estante"]'), box = document.querySelector('.arquivo'), bt = box && box.querySelector('.arq-bt');
  const all = [...document.querySelectorAll('.card[data-jogo]')];
  return { list: all.filter((c) => seen(c) && !c.closest('.arquivo')).map(id).sort(), old: all.filter((c) => seen(c) && c.closest('.arquivo')).map(id).sort(),
    stored: all.filter((c) => c.closest('.arquivo')).map(id).sort(), box: seen(bt), open: bt ? bt.getAttribute('aria-expanded') : null,
    count: box && box.querySelector('.arq-n') ? box.querySelector('.arq-n').textContent.trim() : null, label: bt ? bt.innerText.replace(/\s+/g, ' ').trim() : '',
    lit: [...document.querySelectorAll('.tipos .t-bt[aria-pressed="true"]')].map((b) => b.getAttribute('data-kind')), all: document.querySelector('.f-todos').getAttribute('aria-pressed'),
    empty: seen(document.querySelector('.f-vazio')), inGrid: !!box && !!grid && grid.contains(box),
    order: box && grid ? [...document.querySelectorAll('[data-catalogo="estante"] > .card, .arquivo, #todos')].map((e) => (e.id || (e.className.indexOf('arquivo') >= 0 ? 'archive' : 'card'))).join(' ').replace(/(card )+/g, 'cards ') : '' };
});

for (const [lang, width, title] of [['pt', 384, 'Versões antigas'], ['en', 800, 'Older versions'], ['es', 1366, 'Versiones antiguas']])
  test('CA-2 ' + lang + ' ' + width + ': the old versions are out of the list, in a closed box at its end that a tap opens and closes', async () => {
    const pg = await shelf({ lang, w: width, h: 900, phone: width < 900 });
    let s = await look(pg);
    assert.deepStrictEqual(s.list, ids(main), 'the list has every game but the archived ones');
    assert.deepStrictEqual(s.stored, OLD, 'the three old versions are inside the box'); assert.deepStrictEqual(s.old, [], 'and out of sight');
    assert.ok(s.box, 'the box is in sight'); assert.strictEqual(s.open, 'false', 'closed at first'); assert.strictEqual(s.count, '3');
    assert.ok(s.label.indexOf(title) >= 0, 'its name in ' + lang + ': ' + s.label);
    assert.ok(/^cards archive todos$/.test(s.order.trim()), 'after the last game, before "Todos os jogos": ' + s.order);
    await pg.click('.arq-bt'); s = await look(pg);
    assert.strictEqual(s.open, 'true'); assert.deepStrictEqual(s.old, OLD, 'a tap shows the three cards');
    const play = await pg.$$eval('.arquivo .card', (cs) => cs.map((c) => [c.getAttribute('data-jogo'), new URL(c.querySelector('.c-jogar').href).pathname, c.querySelector('.c-jogar').getClientRects().length > 0]));
    for (const [id, href, seen] of play) { assert.strictEqual(href, GAMES.find((j) => j.id === id).url, id + ': Play goes where it went'); assert.ok(seen, id + ': Play in sight'); }
    assert.ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the open box does not widen the page');
    await pg.click('.arq-bt'); s = await look(pg);
    assert.strictEqual(s.open, 'false'); assert.deepStrictEqual(s.old, [], 'another tap hides them');
    assert.deepStrictEqual(pg.errors, []); await pg.context().close();
  });

test('CA-3 an archived game is still kept by "Guardar todos" and still has its switch and its TV address', async () => {
  assert.deepStrictEqual(OLD.filter((id) => !C.instalaveis().some((j) => j.id === id)), [], 'out of "Guardar todos"');
  const pg = await shelf({});
  const got = await pg.$$eval('.arquivo .card', (cs) => cs.map((c) => [c.getAttribute('data-jogo'), c.getAttribute('data-recurso'), c.getAttribute('data-instalar'), c.getAttribute('data-tv')]));
  for (const [id, sw, inst, tv] of got) { const j = GAMES.find((x) => x.id === id); assert.strictEqual(sw, id); assert.strictEqual(inst, j.url); assert.strictEqual(tv, j.tv ? (j.tv.param || '?tv=auto') : null, id + ': TV address'); }
  assert.strictEqual(got.length, 3); await pg.context().close();
});

test('CA-4 a kind shows only its games, one kind at a time, it joins with the filters, and "Todos" puts out both', async () => {
  const pg = await shelf({ w: 384, h: 800, phone: true });
  assert.deepStrictEqual(await pg.$$eval('.tipos .t-bt', (bs) => bs.map((b) => b.getAttribute('data-kind'))), KINDS);
  let s = await look(pg); assert.deepStrictEqual(s.lit, []); assert.strictEqual(s.all, 'true');
  for (const k of KINDS) {
    await pg.click('.t-bt[data-kind="' + k + '"]'); s = await look(pg);
    assert.deepStrictEqual(s.lit, [k], 'one kind lit'); assert.strictEqual(s.all, 'false', k + ': "Todos" goes out'); assert.deepStrictEqual(s.list, want(k), k + ': only its games');
  }
  await pg.click('.t-bt[data-kind="body"]'); s = await look(pg);
  assert.deepStrictEqual(s.lit, [], 'the same kind again puts it out'); assert.strictEqual(s.all, 'true'); assert.deepStrictEqual(s.list, ids(main));
  await pg.click('.t-bt[data-kind="think"]'); await pg.click('.f-dois'); s = await look(pg);
  assert.deepStrictEqual(s.list, want('think', ['dois']), 'kind and filter together'); assert.ok(s.list.length > 0 && s.list.length < want('think').length);
  await pg.click('.f-dois'); s = await look(pg); assert.strictEqual(s.all, 'false', 'a kind alone keeps "Todos" out'); assert.deepStrictEqual(s.list, want('think'));
  await pg.click('.f-dois'); await pg.click('.f-todos'); s = await look(pg);
  assert.deepStrictEqual(s.lit, []); assert.strictEqual(s.all, 'true'); assert.deepStrictEqual(s.list, ids(main), '"Todos" shows everything again');
  for (const [lang, name] of [['pt', 'Moda e beleza'], ['en', 'Fashion & beauty'], ['es', 'Moda y belleza']]) {
    const q = await shelf({ lang }); assert.strictEqual((await q.innerText('.t-bt[data-kind="fashion"]')).replace(/\s+/g, ' ').replace(/^\S+ /, '').trim(), name, lang); await q.context().close();
  }
  assert.deepStrictEqual(pg.errors, []); await pg.context().close();
});

test('CA-5 the box of the archive counts only what passes and leaves when nothing does; the empty phrase waits for the archive too', async () => {
  const pg = await shelf({});
  await pg.click('.t-bt[data-kind="think"]'); let s = await look(pg);
  assert.ok(!s.box, 'no old version is of the kind Pensar: the box leaves'); assert.ok(!s.empty);
  await pg.click('.t-bt[data-kind="action"]'); s = await look(pg);
  assert.ok(s.box); assert.strictEqual(s.count, '1'); await pg.click('.arq-bt'); s = await look(pg); assert.deepStrictEqual(s.old, ['vruuum']);
  // nothing in the list, one game in the archive: the phrase "no game" does not show
  await pg.evaluate(() => { document.querySelectorAll('[data-catalogo="estante"] > .card').forEach((c) => c.setAttribute('data-rec', 'none')); BolinhoCatalogo.filtrar(['incl'], 'action'); });
  s = await look(pg); assert.deepStrictEqual(s.list, []); assert.deepStrictEqual(s.old, ['vruuum']); assert.ok(!s.empty, 'a game is left in the archive');
  await pg.evaluate(() => BolinhoCatalogo.filtrar(['incl', 'cam', 'dois', 'off'], 'create')); s = await look(pg);
  assert.deepStrictEqual(s.list.concat(s.old), []); assert.ok(s.empty, 'nothing left anywhere: the phrase shows'); assert.ok(!s.box);
  // the three switched off in the RootifyONE (recursos.js hides a game with display: none)
  const q = await shelf({});
  await q.evaluate((old) => { const st = document.createElement('style'); st.textContent = old.map((id) => '[data-recurso~="' + id + '"]').join(',') + '{display:none !important}'; document.head.appendChild(st); BolinhoCatalogo.filtrar([]); }, OLD);
  assert.ok(!(await look(q)).box, 'every old version switched off: no empty box');
  await q.evaluate(() => { const st = document.head.lastElementChild; st.textContent = '[data-recurso~="vruuum"]{display:none !important}'; BolinhoCatalogo.filtrar([]); });
  s = await look(q); assert.ok(s.box); assert.strictEqual(s.count, '2');
  await pg.context().close(); await q.context().close();
});

test('CA-6 on the TV the arrows reach the kinds and the archive, and never stop on a hidden button', async () => {
  const pg = await shelf({ tv: true });
  const on = () => pg.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), c = a.closest && a.closest('.card');
    return { kind: a.getAttribute('data-kind'), game: c ? c.getAttribute('data-jogo') : null, archive: a.classList.contains('arq-bt'), old: !!(c && c.closest('.arquivo')), seen: a.getClientRects().length > 0 && r.width > 0,
      href: a.getAttribute('href'), tag: a.tagName + '.' + a.className }; });
  const key = async (k) => { await pg.keyboard.press(k); await pg.waitForTimeout(380); return on(); };
  let a = await on(); assert.strictEqual(a.game, main[0].id, 'the choice begins on the first game');
  a = await key('ArrowUp'); assert.ok(/r-clipe/.test(a.tag), 'up from the first game: the clip, as it always was (' + a.tag + ')');
  a = await key('ArrowUp'); assert.strictEqual(a.kind, 'body', 'one more: the last kind');
  await key('Enter'); let s = await look(pg); assert.deepStrictEqual(s.lit, ['body'], 'OK lights the kind'); assert.deepStrictEqual(s.list, want('body'));
  assert.strictEqual((await on()).kind, 'body', 'the choice stays on the kind');
  a = await key('ArrowUp'); assert.strictEqual(a.kind, 'think', 'the walk goes on from the kind, though the games in sight changed');
  a = await key('ArrowDown'); a = await key('ArrowDown'); assert.ok(/r-clipe/.test(a.tag)); a = await key('ArrowDown');
  assert.strictEqual(a.game, main.filter((j) => j.kind === 'body')[0].id, 'round again: the first game of that kind');
  await key('ArrowUp'); a = await key('ArrowUp'); assert.strictEqual(a.kind, 'body'); await key('Enter'); s = await look(pg); assert.deepStrictEqual(s.lit, [], 'OK again puts it out');
  for (let i = 0; i < 12 && (await on()).game !== main[0].id; i++) await key('ArrowDown');
  assert.strictEqual((await on()).game, main[0].id, 'back on the first game');
  // all the way down and round: every stop is in sight; the archive button is one of them; with the box closed no old game is a stop
  const stops = [];
  for (let i = 0; i < main.length + KINDS.length + 6; i++) { a = await key('ArrowDown'); stops.push(a); assert.ok(a.seen, 'a stop out of sight: ' + a.tag + ' ' + a.game); }
  assert.ok(stops.some((x) => x.archive), 'the button of the archive is a stop'); assert.ok(!stops.some((x) => x.old), 'a closed archive has no stops inside');
  for (const j of main) assert.ok(stops.some((x) => x.game === j.id), j.id + ' is a stop');
  for (let i = 0; i < 60 && !(a = await on()).archive; i++) await key('ArrowDown');
  await key('Enter'); s = await look(pg); assert.strictEqual(s.open, 'true', 'OK opens the archive');
  a = await key('ArrowDown'); assert.ok(a.old && a.seen, 'the next stop is the first old game');
  const j = GAMES.find((x) => x.id === a.game); assert.ok(j.archived);
  if (j.tv) assert.ok(a.href.indexOf((j.tv.param || '?tv=auto').slice(1)) >= 0, 'an old TV game opens as a TV: ' + a.href);
  const olds = [a.game]; for (let i = 0; i < 2; i++) olds.push((await key('ArrowDown')).game);
  assert.deepStrictEqual(olds.slice().sort(), OLD, 'the three old games are stops');
  assert.deepStrictEqual(pg.errors, []); await pg.context().close();
});

for (const width of [320, 384])
  test('CA-7 ' + width + ': on a phone the row of kinds does not widen the page nor stick, and the first card goes down ' + ROOM + ' points at most', async () => {
    const pg = await shelf({ w: width, h: 730, phone: true });
    assert.ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is as wide as the screen');
    const m = await pg.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), t = r('.tipos'), b = [...document.querySelectorAll('.tipos .t-bt')].map((x) => x.getBoundingClientRect());
      return { card: r('[data-catalogo="estante"] > .card').top, row: t.height, tops: b.map((x) => Math.round(x.top)), small: Math.min.apply(null, b.map((x) => x.height)), n: b.length, rowTop: t.top, filters: r('.filtros').top }; });
    assert.strictEqual(m.n, 6); assert.strictEqual(new Set(m.tops).size, 1, 'the six kinds are on one line');
    assert.ok(m.small >= 40, 'a kind is big enough for a finger: ' + m.small); assert.ok(m.rowTop < m.filters, 'the kinds are above the filters');
    if (width === 384) assert.ok(m.card <= FIRST + ROOM, 'the first card begins at ' + Math.round(m.card) + ', more than ' + (FIRST + ROOM));
    // the last kind is reached by sliding the row, and a tap on it works
    await pg.$eval('.tipos', (t) => { t.scrollLeft = t.scrollWidth; }); await pg.click('.t-bt[data-kind="body"]'); assert.deepStrictEqual((await look(pg)).lit, ['body']);
    await pg.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await pg.waitForTimeout(150);
    const after = await pg.evaluate(() => ({ f: document.querySelector('.filtros').getBoundingClientRect().top, t: document.querySelector('.tipos').getBoundingClientRect().bottom }));
    assert.ok(after.f >= 0 && after.f < 24, 'the filters stay at the top: ' + after.f); assert.ok(after.t < 0, 'the kinds scroll away: ' + after.t);
    assert.deepStrictEqual(pg.errors, []); await pg.context().close();
  });
