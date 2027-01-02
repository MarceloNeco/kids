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
  // the names are written here: the catalog cannot be its own proof
  const NAMES = { pt: ['Moda e beleza', 'Cuidar', 'Criar', 'Corrida e ação', 'Pensar', 'Mexer o corpo'], en: ['Fashion & beauty', 'Caring', 'Create', 'Racing & action', 'Thinking', 'Move your body'],
    es: ['Moda y belleza', 'Cuidar', 'Crear', 'Carreras y acción', 'Pensar', 'Mover el cuerpo'] };
  for (const lang of ['pt', 'en', 'es']) {
    const q = await shelf({ lang }); assert.deepStrictEqual(await q.$$eval('.tipos .t-bt .t-txt', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim())), NAMES[lang], lang); await q.context().close();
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
  // every filter with every kind: the box counts the old games that pass both, and leaves with none
  const old = GAMES.filter((j) => j.archived); let differ = 0;
  for (const f of ['off', 'dois', 'cam', 'tv', 'incl']) for (const k of [''].concat(KINDS)) {
    const n = old.filter((j) => (!k || j.kind === k) && has(j, f)).length; if (n !== old.filter((j) => !k || j.kind === k).length) differ++;
    await pg.evaluate(([f_, k_]) => BolinhoCatalogo.filtrar([f_], k_), [f, k]); s = await look(pg);
    assert.strictEqual(s.box, n > 0, f + ' + ' + (k || 'no kind') + ': the box'); if (n) assert.strictEqual(s.count, String(n), f + ' + ' + (k || 'no kind') + ': the count');
  }
  assert.ok(differ >= 3, 'the filters change what the archive holds in some cases, or this proves nothing');
  // the three switched off in the RootifyONE (recursos.js hides a game with display: none)
  const q = await shelf({});
  await q.evaluate((old) => { const st = document.createElement('style'); st.textContent = old.map((id) => '[data-recurso~="' + id + '"]').join(',') + '{display:none !important}'; document.head.appendChild(st); BolinhoCatalogo.filtrar([]); }, OLD);
  assert.ok(!(await look(q)).box, 'every old version switched off: no empty box');
  await q.evaluate(() => { const st = document.head.lastElementChild; st.textContent = '[data-recurso~="vruuum"]{display:none !important}'; BolinhoCatalogo.filtrar([]); });
  s = await look(q); assert.ok(s.box); assert.strictEqual(s.count, '2');
  await pg.context().close(); await q.context().close();
});

// walks with the arrows, as a person does: each arrow goes its own way (docs/specs/tv-tela-grande.md, RN-3)
const seek = async (key, on, ok, way, most, what) => { let a = await on(); for (let i = 0; i < most && !ok(a); i++) a = await key(way); assert.ok(ok(a), 'the arrows reach ' + what + ': ' + JSON.stringify(a)); return a; };
const toKind = async (key, on, kind) => {
  let a = await seek(key, on, (x) => !!x.kind, 'ArrowUp', 30, 'the row of kinds');
  const way = KINDS.indexOf(a.kind) < KINDS.indexOf(kind) ? 'ArrowRight' : 'ArrowLeft';
  return seek(key, on, (x) => x.kind === kind, way, KINDS.length, kind);
};
test('CA-6 on the TV the arrows reach the kinds and the archive, and never stop on a hidden button', async () => {
  const pg = await shelf({ tv: true });
  const on = () => pg.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), c = a.closest && a.closest('.card');
    return { kind: a.getAttribute('data-kind'), game: c ? c.getAttribute('data-jogo') : null, archive: a.classList.contains('arq-bt'), old: !!(c && c.closest('.arquivo')), seen: a.getClientRects().length > 0 && r.width > 0,
      href: a.getAttribute('href'), tag: a.tagName + '.' + a.className }; });
  const all = [], key = async (k) => { await pg.keyboard.press(k); await pg.waitForTimeout(380); const a = await on(); assert.ok(a.seen, 'a stop out of sight: ' + a.tag + ' ' + a.game); all.push(a); return a; };
  let a = await on(); assert.strictEqual(a.game, main[0].id, 'the choice begins on the first game');
  a = await key('ArrowUp'); assert.ok(/f-bt/.test(a.tag), 'up from the first game: the filters (' + a.tag + ')');
  a = await key('ArrowUp'); assert.ok(a.kind, 'one more: the kinds (' + a.tag + ')');
  const kinds = new Set(); await toKind(key, on, KINDS[0]); kinds.add((await on()).kind); for (let i = 1; i < KINDS.length; i++) kinds.add((await key('ArrowRight')).kind);
  assert.deepStrictEqual([...kinds], KINDS, 'right walks the six kinds in their order');
  await key('Enter'); let s = await look(pg); assert.deepStrictEqual(s.lit, ['body'], 'OK lights the kind'); assert.deepStrictEqual(s.list, want('body'));
  assert.strictEqual((await on()).kind, 'body', 'the choice stays on the kind');
  a = await key('ArrowLeft'); assert.strictEqual(a.kind, 'think', 'the walk goes on from the kind, though the games in sight changed');
  a = await seek(key, on, (x) => !!x.game, 'ArrowDown', 3, 'a game below the kinds'); assert.ok(want('body').includes(a.game), 'down: a game of that kind');
  await toKind(key, on, 'body'); await key('Enter'); s = await look(pg); assert.deepStrictEqual(s.lit, [], 'OK again puts it out');
  // from the first game, right walks every game in reading order; with the box closed no old game is a stop
  await pg.evaluate(() => document.querySelector('.grid > .card:not(.filtrado) .c-jogar').focus());
  const games = [(await on()).game]; for (let i = 1; i < main.length; i++) games.push((await key('ArrowRight')).game);
  const shown = await pg.evaluate(() => [...document.querySelectorAll('.grid > .card')].filter((c) => c.getClientRects().length).map((c) => c.getAttribute('data-jogo')));
  assert.deepStrictEqual(shown.slice().sort(), ids(main).slice().sort()); assert.deepStrictEqual(games, shown, 'every game is a stop, in the order of the screen');
  a = await seek(key, on, (x) => x.archive, 'ArrowDown', 12, 'the button of the archive'); assert.ok(!all.some((x) => x.old), 'a closed archive has no stops inside');
  await key('Enter'); s = await look(pg); assert.strictEqual(s.open, 'true', 'OK opens the archive');
  a = await key('ArrowDown'); assert.ok(a.old, 'the next stop is an old game');
  a = await seek(key, on, (x) => x.archive, 'ArrowUp', 2, 'the archive again');
  const olds = new Map(); for (let i = 0; i < OLD.length; i++) { a = await key('ArrowRight'); assert.ok(a.old, 'right goes on inside the archive: ' + a.tag); olds.set(a.game, a); }
  assert.deepStrictEqual([...olds.keys()].sort(), OLD, 'the three old games are stops');
  let asTv = 0;
  for (const x of olds.values()) { const j = GAMES.find((g) => g.id === x.game); assert.ok(j.archived); if (j.tv) { asTv++; assert.ok(x.href.indexOf((j.tv.param || '?tv=auto').slice(1)) >= 0, j.id + ' opens as a TV: ' + x.href); } }
  assert.ok(asTv >= 2, 'at least two old games have a TV address, or this proves nothing');
  // and the clip of the radio is still a stop
  await pg.evaluate(() => document.querySelector('.arq-bt').focus()); let clip = false;
  for (let i = 0; i < 24 && !clip; i++) clip = /r-clipe/.test((await key(i % 2 ? 'ArrowRight' : 'ArrowDown')).tag);
  assert.ok(clip, 'the clip is a stop');
  assert.deepStrictEqual(pg.errors, []); await pg.context().close();
});

// --- the independent review (02/Jan/2027): CA-9 to CA-11 ---
const tvOn = (pg) => pg.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), c = a.closest && a.closest('.card'), x = r.left + r.width / 2;
  // really in sight: at its middle, near its top and near its bottom, the thing on top is the chosen one
  const top = (y) => { const e = document.elementFromPoint(x, y); return !!e && (a === e || a.contains(e)); };
  return { kind: a.getAttribute('data-kind'), game: c ? c.getAttribute('data-jogo') : null, archive: a.classList.contains('arq-bt'), clip: a.classList.contains('r-clipe'),
    clear: r.height > 0 && top(r.top + r.height / 2) && top(r.top + 4) && top(r.bottom - 4), at: Math.round(r.top) + '-' + Math.round(r.bottom) + ' of ' + innerHeight, tag: a.tagName + '.' + a.className }; });
const tvKey = async (pg, k) => { await pg.keyboard.press(k); await pg.waitForTimeout(380); return tvOn(pg); };

for (const ms of [120, 500, 900])
  test('CA-9 on the TV an OK held for ' + ms + ' ms presses once: the kind stays lit and the archive stays open', async () => {
    const pg = await shelf({ tv: true });
    const key = (k) => tvKey(pg, k), on = () => tvOn(pg); let a = await toKind(key, on, 'body');
    await pg.keyboard.press('Enter', { delay: ms }); await pg.waitForTimeout(500);
    assert.deepStrictEqual((await look(pg)).lit, ['body'], 'one press, one change');
    await pg.keyboard.press('Enter', { delay: ms }); await pg.waitForTimeout(500);
    assert.deepStrictEqual((await look(pg)).lit, [], 'the next press puts it out');
    a = await seek(key, on, (x) => x.archive, 'ArrowDown', 20, 'the archive'); await pg.keyboard.press('Enter', { delay: ms }); await pg.waitForTimeout(500);
    assert.strictEqual((await look(pg)).open, 'true', 'one press opens the archive and leaves it open');
    // a remote that sends only the key going up still presses (some TVs do)
    await pg.evaluate(() => window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', keyCode: 13, bubbles: true, cancelable: true }))); await pg.waitForTimeout(500);
    assert.strictEqual((await look(pg)).open, 'false', 'a key that only goes up counts as a press');
    await pg.context().close();
  });

for (const [w, h] of [[1366, 768], [1280, 720], [1920, 1080]])
  test('CA-10 on a ' + w + ' x ' + h + ' TV every stop of the walk is really in sight, with a kind lit and with the archive open', async () => {
    const pg = await shelf({ tv: true, w, h }), hidden = [];
    const on = () => tvOn(pg), check = (a, what) => { if (!a.clear && !a.clip) hidden.push(what + ': ' + (a.kind || a.game || a.tag) + ' at ' + a.at); return a; };
    let what = 'start'; const key = async (k) => check(await tvKey(pg, k), what);
    // down each column and back along the rows
    const round = async (n, name) => { what = name; for (const way of ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft']) for (let i = 0; i < n; i++) await key(way); };
    // a short list: the kind "Pensar"
    await toKind(key, on, 'think'); await key('Enter'); await round(5, 'think');
    // a kind with an old version, the archive open
    await toKind(key, on, 'action'); await key('Enter');
    await seek(key, on, (x) => x.archive, 'ArrowDown', 12, 'the archive'); await key('Enter'); assert.strictEqual((await look(pg)).open, 'true');
    await round(5, 'action, archive open');
    // no kind, the whole list, down and up again
    await toKind(key, on, 'action'); await key('Enter'); assert.deepStrictEqual((await look(pg)).lit, []);
    what = 'all'; for (let i = 0; i < 12; i++) await key('ArrowDown'); for (let i = 0; i < 12; i++) await key('ArrowUp');
    assert.deepStrictEqual(hidden, []); await pg.context().close();
  });

test('CA-11 the mark of the chosen kind is whole: the row of kinds cuts none of its four sides', async () => {
  const pg = await shelf({ tv: true });
  for (const kind of KINDS) {
    const a = await toKind((k) => tvKey(pg, k), () => tvOn(pg), kind); assert.strictEqual(a.kind, kind);
    const m = await pg.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e), r = e.getBoundingClientRect(), row = e.closest('.tipos'), b = row.getBoundingClientRect();
      const out = parseFloat(c.outlineWidth) + parseFloat(c.outlineOffset);   // how far the mark goes beyond the button (negative: it is inside)
      return { style: c.outlineStyle, width: parseFloat(c.outlineWidth), out, top: r.top - b.top, bottom: b.bottom - r.bottom, left: r.left - Math.max(b.left, 0), right: Math.min(b.right, innerWidth) - r.right }; });
    assert.ok(m.style !== 'none' && m.width >= 2, a.kind + ' has a mark');
    for (const side of ['top', 'bottom', 'left', 'right']) assert.ok(m[side] >= m.out, a.kind + ': the mark is cut on the ' + side + ' (room ' + m[side].toFixed(1) + ', mark ' + m.out + ')');
  }
  await pg.context().close();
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
