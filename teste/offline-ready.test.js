// The "ready without internet" badge at the top of the shelf (spec docs/specs/estante-pronto-sem-internet.md, CA-1 to CA-16).
// From the repository root: node --test teste/offline-ready.test.js
// The keeper (sw.js) of every game is a stand-in that is ready at once: this file is about what the shelf counts and says,
// not about the download of a game (teste/guardar-atualiza.test.js and teste/sw-jogos.test.js are about that).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const TV = 'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0 Safari/537.36';
// it keeps the first page of the game, as the real ones do
const READY = 'self.addEventListener("install", function (e) { self.skipWaiting(); e.waitUntil(caches.open("stand-in").then(function (c) { return c.add("./"); })); }); self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });';
// a keeper whose game never finishes arriving: it is registered and never active
const STUCK = 'self.addEventListener("install", function (e) { e.waitUntil(new Promise(function () {})); });';

// a keeper that says it is active with nothing kept (the one of Gera Sonhos does, when its download fails)
const HOLLOW = 'self.addEventListener("install", function () { self.skipWaiting(); });';

// the catalog as the page builds it, without a browser
const w = {}; new Function('window', 'document', fs.readFileSync(path.join(root, 'catalogo.js'), 'utf8'))(w, { querySelectorAll: () => [] });
const GAMES = w.BolinhoCatalogo.jogos, KEPT = GAMES.filter((j) => j.instalar), ONLINE = GAMES.filter((j) => j.soOnline), N = KEPT.length;

let srv, base, browser; const stuck = new Set(), hollow = new Set(), gone = new Set(); let noShelf = false, slowSongs = 0;   // gone: the keeper answers 404; noShelf: the download of a program of the shelf fails
test.before(async () => {
  srv = http.createServer((q, r) => {
    const url = decodeURIComponent(q.url.split('?')[0]);
    if (noShelf && url === '/kids/catalogo.js' && q.headers['sec-fetch-dest'] === 'empty') { r.writeHead(503); return r.end(); }
    // the keeper of the shelf itself is the real one
    if (/\/sw\.js$/.test(url) && url !== '/kids/sw.js') { const game = url.split('/').slice(-2)[0]; if (gone.has(game)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }); return r.end(stuck.has(game) ? STUCK : hollow.has(game) ? HOLLOW : READY); }
    if (!url.startsWith('/kids/')) { r.writeHead(url.endsWith('/') ? 200 : 404, { 'Content-Type': 'text/html' }); return r.end(url.endsWith('/') ? '<!doctype html><title>game</title>' : ''); }
    let p = url.slice(6); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    setTimeout(() => { r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r); }, /\.mp3$/.test(f) ? slowSongs : 0);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); base = 'http://127.0.0.1:' + srv.address().port + '/kids/';
  browser = await chromium.launch();
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

async function device(o) {
  o = o || {};
  const ctx = await browser.newContext(Object.assign({ viewport: { width: o.w || 384, height: o.h || 730 } }, o.tv ? { userAgent: TV } : { isMobile: true, hasTouch: true }));
  await ctx.addInitScript(([l, off, none, always]) => {
    if (always) localStorage.setItem('bolinho:guardar-todos', '1');
    localStorage.setItem('bolinho:idioma', l); localStorage.setItem('bolinho:novidades-ocultas', '["*"]');
    if (off) localStorage.setItem('dgo:kids:central:recursos/kids.json', JSON.stringify({ recursos: off }));
    if (none) delete Navigator.prototype.serviceWorker;
  }, [o.lang || 'pt', o.off || null, !!o.none, !!o.always]);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(); pg.errors = []; pg.on('pageerror', (e) => pg.errors.push(e.message));
  pg.open = async (q) => { await pg.goto(base + (q || '')); await pg.waitForSelector('.filtros .f-todos'); await pg.waitForTimeout(600); };
  await pg.open(o.q); return pg;
}
// what the person sees: the badge, its little box, and the panel at the end of the page
const look = (pg) => pg.evaluate(() => {
  const seen = (e) => !!e && e.getClientRects().length > 0, txt = (e) => (e ? e.innerText.replace(/\s+/g, ' ').trim() : '');
  const b = document.getElementById('pronto'), box = document.getElementById('prontoInfo'), panel = document.querySelector('#todos .st');
  return { badge: seen(b), state: b ? b.getAttribute('data-state') : null, text: txt(b), label: b ? b.getAttribute('aria-label') : null, open: b ? b.getAttribute('aria-expanded') : null,
    box: seen(box), said: txt(box), names: box ? [...box.querySelectorAll('.pi-lista li')].map(txt) : [], save: seen(box && box.querySelector('.pi-guardar')), panel: txt(panel) };
});
const until = async (pg, state, ms) => { await pg.waitForFunction((s) => { const b = document.getElementById('pronto'); return b && b.getClientRects().length && b.getAttribute('data-state') === s; }, state, { timeout: ms || 60000 }); return look(pg); };
// the badge is ready as soon as the games are; the panel goes on with the songs until the button is free again
const ended = async (pg) => { await pg.waitForFunction(() => !document.querySelector('#todos button.forte').disabled, null, { timeout: 40000 }); return look(pg); };
const names = (list, lang) => list.map((j) => (lang === 'en' && j.nomeEn) || (lang === 'es' && j.nomeEs) || j.nome).sort();
const keep = (pg, ids) => pg.evaluate(async (l) => {
  for (const id of l) { const c = document.querySelector('.card[data-jogo="' + id + '"]'), sw = c.getAttribute('data-sw'); const r = await navigator.serviceWorker.register(sw, { scope: sw.replace(/[^/]*$/, '') });
    await new Promise((ok) => { const go = () => (r.active ? ok() : setTimeout(go, 30)); go(); }); }
}, ids);
const drop = (pg, id) => pg.evaluate(async (i) => { const c = document.querySelector('.card[data-jogo="' + i + '"]'), scope = new URL(c.getAttribute('data-sw').replace(/[^/]*$/, ''), location.href).href;
  for (const r of await navigator.serviceWorker.getRegistrations()) if (r.scope === scope) await r.unregister(); }, id);

test('CA-1, CA-4, CA-2, CA-5, CA-7 a new device: the badge says how many are missing, a tap explains, "Guardar agora" saves, and the next visit is ready', async () => {
  stuck.clear();
  const pg = await device();
  let s = await until(pg, 'missing');
  assert.match(s.text, new RegExp('^\\S* ?Faltam ' + N + '$'), 'the badge: ' + s.text); assert.match(s.label, /sem internet/i, 'the whole phrase for a screen reader');
  assert.ok(!s.box, 'the little box is closed'); assert.strictEqual(s.open, 'false');
  assert.match(s.panel, new RegExp('Faltam ' + N + ' de ' + N + '\\b'), 'the panel says the same number: ' + s.panel);
  // a tap explains and does not start anything (the shelf has a keeper of its own: the count is of the ones of the games)
  const keepers = () => pg.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).filter((r) => !/\/kids\/$/.test(r.scope)).length);
  assert.strictEqual(await keepers(), 0);
  await pg.click('#pronto'); s = await look(pg);
  assert.ok(s.box); assert.strictEqual(s.open, 'true'); assert.strictEqual(s.state, 'missing', 'a tap on the badge starts no download');
  assert.deepStrictEqual(s.names.slice().sort(), names(KEPT), 'the names of what is missing'); assert.ok(s.save, 'the button "Guardar agora"');
  await pg.waitForTimeout(400); assert.strictEqual(await keepers(), 0, 'nothing was registered by the tap');
  // "Guardar agora"
  await pg.click('#prontoInfo .pi-guardar');
  await pg.waitForFunction(() => /^(saving|ready)$/.test(document.getElementById('pronto').getAttribute('data-state')));
  s = await until(pg, 'ready', 120000);
  assert.match(s.text, /Pronto/); assert.match(s.label, new RegExp('Pronto para jogar sem internet: os ' + N + ' jogos'));
  s = await ended(pg); assert.match(s.panel, new RegExp('\\b' + N + ' jogos'), 'the panel: ' + s.panel); assert.ok(!/Faltam/.test(s.panel));
  // the next visit: ready without a tap
  await pg.open(); s = await until(pg, 'ready');
  assert.ok(!s.box); assert.match(s.panel, new RegExp('\\b' + N + ' jogos')); assert.ok(!/Faltam/.test(s.panel), 'the panel does not ask again: ' + s.panel);
  await pg.click('#pronto'); s = await look(pg);
  assert.ok(s.box && !s.save, 'nothing to save'); assert.match(s.said, new RegExp('\\b' + N + ' jogos'));
  for (const j of ONLINE) assert.ok(s.said.indexOf(j.nome) >= 0, 'the box names what needs the internet: ' + j.nome + ' in "' + s.said + '"');
  // a second tap, or a tap outside, closes
  await pg.click('#pronto'); assert.ok(!(await look(pg)).box); await pg.click('#pronto'); assert.ok((await look(pg)).box);
  await pg.click('h1'); assert.ok(!(await look(pg)).box, 'a tap outside closes the box');
  assert.deepStrictEqual(pg.errors, []); await pg.context().close();
});

test('CA-3 a game whose keeper is registered but never finished arriving counts as missing', async () => {
  stuck.clear(); stuck.add('aqua');
  const pg = await device();
  await keep(pg, KEPT.filter((j) => j.id !== 'aqua').map((j) => j.id));
  await pg.evaluate(() => { const c = document.querySelector('.card[data-jogo="aqua"]'), sw = c.getAttribute('data-sw'); return navigator.serviceWorker.register(sw, { scope: sw.replace(/[^/]*$/, '') }).then(() => 1); });
  await pg.waitForFunction(async () => (await navigator.serviceWorker.getRegistrations()).some((r) => /\/aqua\/$/.test(r.scope) && !r.active));
  await pg.open(); const s = await until(pg, 'missing');
  assert.match(s.text, /Falta 1$/, s.text); assert.match(s.panel, new RegExp('Falta 1 de ' + N + '\\b'), s.panel);
  await pg.click('#pronto'); assert.deepStrictEqual((await look(pg)).names, ['AQUA']);
  stuck.clear(); await pg.context().close();
});

test('CA-6 without the internet the badge is grey, offers no saving, and comes back yellow with the internet', async () => {
  stuck.clear();
  const pg = await device();
  // almost everything kept: the shelf saves the rest by itself after a moment. Here that game cannot come, so it stays missing
  gone.add('labirinto'); await keep(pg, KEPT.filter((j) => j.id !== 'labirinto').map((j) => j.id));
  await pg.open(); await until(pg, 'saving', 15000); let s = await until(pg, 'missing'); assert.match(s.text, /Falta 1$/);
  await pg.context().setOffline(true); s = await until(pg, 'offline');
  assert.match(s.text, /Falta 1$/); await pg.click('#pronto'); s = await look(pg);
  assert.ok(s.box && !s.save, 'no "Guardar agora" without the internet'); assert.deepStrictEqual(s.names, ['Labirinto']); assert.match(s.said, /internet/i);
  await pg.context().setOffline(false); s = await until(pg, 'missing'); assert.ok(s.save, 'with the internet back the open box offers to save');
  // everything kept: ready also without the internet
  gone.clear(); await keep(pg, ['labirinto']); await pg.evaluate(() => window.dispatchEvent(new Event('focus'))); s = await until(pg, 'ready');
  await pg.context().setOffline(true); await pg.waitForTimeout(500); s = await look(pg); assert.strictEqual(s.state, 'ready', 'ready stays ready without the internet');
  // one game gone (the browser cleared it): the badge says so when the person comes back to the shelf
  await pg.context().setOffline(false); await drop(pg, 'campo-minado');
  await pg.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); s = await until(pg, 'missing'); assert.match(s.text, /Falta 1$/);
  await pg.context().close();
});

for (const [lang, missing, ready] of [['pt', 'Faltam', 'Pronto'], ['en', 'missing', 'Ready'], ['es', 'Faltan', 'Listo']]) for (const width of [320, 344, 384, 800])
  test('CA-8 ' + lang + ' ' + width + ': the badge fits the top strip on one line, the page is not wider and the first card does not go down', async () => {
    stuck.clear();
    const pg = await device({ lang, w: width, h: 800 });
    const fit = async (state, word) => {
      const s = await until(pg, state); if (width >= 384) assert.ok(s.text.indexOf(word) >= 0, lang + ' ' + state + ': ' + s.text); else if (state === 'missing') assert.match(s.text, new RegExp('\\b' + N + '\\b'));
      // the words of a button never pass its own edge (they went under the badge: "Rainy Day FM" at 320)
      const out = await pg.evaluate(() => [...document.querySelectorAll('.barra-topo button')].filter((e) => e.getClientRects().length).map((e) => { const g = document.createRange(); g.selectNodeContents(e); return { t: e.innerText.trim(), over: Math.round(g.getBoundingClientRect().right - e.getBoundingClientRect().right) }; }).filter((x) => x.over > 0));
      assert.deepStrictEqual(out, [], 'words out of their button');
      const m = await pg.evaluate(() => { const r = (e) => e.getBoundingClientRect(), b = document.getElementById('pronto'), bar = document.querySelector('.barra-topo'), k = [...bar.children].filter((e) => e.getClientRects().length).map(r);
        const card = () => r(document.querySelector('[data-catalogo="estante"] > .card')).top + scrollY, with_ = card(); b.style.display = 'none'; const without = card(); b.style.display = '';
        return { wide: document.documentElement.scrollWidth - innerWidth, tops: k.map((x) => Math.round(x.top + x.height / 2)), overlap: k.some((a, i) => k.some((c, j) => j > i && a.right > c.left + 1 && c.right > a.left + 1)),
          inside: r(b).left >= r(bar).left - 1 && r(b).right <= r(bar).right + 1, lines: Math.round(r(b).height / parseFloat(getComputedStyle(b).lineHeight) || 1), h: r(b).height, with_, without, cut: b.scrollWidth > b.clientWidth + 1 }; });
      assert.ok(m.wide <= 1, 'the page is wider than the screen by ' + m.wide); assert.ok(m.inside, 'the badge is inside the top strip');
      assert.ok(Math.max(...m.tops) - Math.min(...m.tops) <= 2, 'the top strip is one line: ' + m.tops); assert.ok(!m.overlap, 'two things of the top strip overlap');
      assert.ok(!m.cut && m.h <= 48, 'the badge is cut or has two lines (' + m.h + ')'); assert.ok(m.h >= 40, 'big enough for a finger: ' + m.h);
      assert.ok(Math.abs(m.with_ - m.without) <= 1, 'the first card went down ' + (m.with_ - m.without));
    };
    await fit('missing', missing);
    await keep(pg, KEPT.map((j) => j.id)); await pg.open(); await fit('ready', ready);
    await pg.context().close();
  });

test('CA-4 on a small phone with every game missing, "Guardar agora" is in sight when the box opens: nothing is over it', async () => {
  stuck.clear();
  const pg = await device({ w: 320, h: 568 }); await until(pg, 'missing'); await pg.click('#pronto');
  const top = await pg.evaluate(() => { const b = document.querySelector('#prontoInfo .pi-guardar'), r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { on: !!e && (e === b || b.contains(e)), y: Math.round(r.bottom), h: innerHeight }; });
  assert.ok(top.on && top.y < top.h, 'the button is covered or off the screen: ' + JSON.stringify(top));
  await pg.context().close();
});

test('CA-9 no badge on a real TV nor in a browser that keeps no games', async () => {
  stuck.clear();
  let pg = await device({ tv: true, w: 1366, h: 768 }); await pg.waitForTimeout(1200);
  assert.ok(!(await look(pg)).badge, 'a TV shows no badge'); await pg.context().close();
  pg = await device({ none: true }); await pg.waitForTimeout(1200);
  assert.ok(!(await look(pg)).badge, 'no service worker: no badge'); assert.deepStrictEqual(pg.errors, []); await pg.context().close();
});

test('CA-10 a game switched off in the RootifyONE is not counted as missing', async () => {
  stuck.clear();
  const pg = await device({ off: { 'tijolaco': { ligado: false } } });
  let s = await until(pg, 'missing'); assert.match(s.text, new RegExp('Faltam ' + (N - 1) + '$'), s.text);
  await pg.click('#pronto'); s = await look(pg); assert.ok(s.names.indexOf('TIJOLAÇO') < 0 && s.names.length === N - 1, 'the switched-off game is not in the list');
  await keep(pg, KEPT.filter((j) => j.id !== 'tijolaco').map((j) => j.id)); await pg.open(); s = await until(pg, 'ready');
  await pg.context().close();
});

test('CA-11 a game with an active keeper and no page kept counts as missing, and "Guardar agora" keeps it again', async () => {
  stuck.clear(); hollow.add('contador-de-historias');
  const pg = await device();
  await keep(pg, KEPT.map((j) => j.id)); await pg.open(); let s = await until(pg, 'missing');
  assert.match(s.text, /Falta 1$/, s.text); await pg.click('#pronto'); assert.deepStrictEqual((await look(pg)).names, ['Gera Sonhos']);
  // the download works now: the same keeper, this time with the page
  hollow.clear(); await pg.click('#prontoInfo .pi-guardar'); s = await until(pg, 'ready', 30000);
  assert.ok(await pg.evaluate(() => caches.match(new URL('/contador-de-historias/', location.href).href).then((r) => !!r)), 'the page of the game is on the device');
  await pg.context().close();
});

test('CA-11 when the download fails again, neither the badge nor the panel says it is ready', async () => {
  stuck.clear(); hollow.add('contador-de-historias');
  const pg = await device();
  await until(pg, 'missing'); await pg.click('#pronto'); await pg.click('#prontoInfo .pi-guardar');
  await pg.waitForFunction(() => document.getElementById('pronto').getAttribute('data-state') === 'saving'); await until(pg, 'missing', 30000); const s = await ended(pg); hollow.clear();
  assert.match(s.text, /Falta 1$/); assert.match(s.panel, new RegExp('\\b' + (N - 1) + ' de ' + N + '\\b'), s.panel); assert.ok(!/Pronto/.test(s.panel), s.panel);
  await pg.context().close();
});

test('CA-12 with a game switched off, the progress, the badge and the panel speak of the same total, and it is not downloaded', async () => {
  stuck.clear();
  const pg = await device({ off: { 'tijolaco': { ligado: false } } }); await until(pg, 'missing');
  await pg.evaluate(() => { window.said = []; new MutationObserver(() => window.said.push(document.getElementById('pronto').getAttribute('aria-label'))).observe(document.getElementById('pronto'), { attributes: true }); });
  await pg.click('#pronto'); await pg.click('#prontoInfo .pi-guardar'); await until(pg, 'ready', 30000); const s = await ended(pg);
  const steps = (await pg.evaluate(() => window.said)).filter((t) => /\d+ de \d+/.test(t)); assert.ok(steps.length > 3, 'the progress was seen');
  for (const t of steps) assert.match(t, new RegExp(' de ' + (N - 1) + '$'), t);
  assert.match(s.label, new RegExp('os ' + (N - 1) + ' jogos')); assert.ok(s.panel.indexOf(String(N) + ' ') < 0, s.panel);
  assert.match(s.panel, new RegExp('\\b' + (N - 1) + ' '));
  assert.ok(!(await pg.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).some((r) => /\/tijolaco\/$/.test(r.scope)))), 'the switched-off game was downloaded');
  await pg.context().close();
});

test('CA-6 coming back to the shelf: games kept meanwhile are counted', async () => {
  stuck.clear();
  const pg = await device(); await until(pg, 'missing'); await keep(pg, KEPT.slice(0, 10).map((j) => j.id));
  await pg.evaluate(() => window.dispatchEvent(new Event('focus')));
  await pg.waitForFunction((n) => new RegExp('Faltam ' + n + '$').test(document.getElementById('pronto').innerText.trim()), N - 10, { timeout: 5000 });
  assert.match((await look(pg)).panel, new RegExp('Faltam ' + (N - 10) + ' de ' + N)); await pg.context().close();
});

test('CA-13 every game kept but a program of the shelf is not: not ready, and "Guardar agora" completes the shelf', async () => {
  stuck.clear(); noShelf = true;
  try {
    const pg = await device(); await until(pg, 'missing'); await keep(pg, KEPT.map((j) => j.id)); await pg.waitForTimeout(800);
    await pg.evaluate(() => window.dispatchEvent(new Event('focus'))); await pg.waitForTimeout(1500);
    let s = await look(pg); assert.notStrictEqual(s.state, 'ready', 'the shelf would not open: ' + s.label); assert.ok(!/\d/.test(s.text), 'no game is missing: ' + s.text); assert.ok(!/✓/.test(s.panel), s.panel);
    await pg.click('#pronto'); s = await look(pg); assert.match(s.said, /estante/); assert.ok(s.save);
    noShelf = false; await pg.click('#prontoInfo .pi-guardar'); await until(pg, 'ready', 30000);
    assert.ok(await pg.evaluate(() => caches.match(new URL('catalogo.js', location.href).href).then((r) => !!r)), 'the program of the shelf is on the device');
    await pg.context().close();
  } finally { noShelf = false; }
});

test('CA-14 when most games cannot be saved, the progress counts only the saved ones and the end is not "ready"', async () => {
  stuck.clear(); KEPT.slice(3).forEach((j) => gone.add(j.url.replace(/\/$/, '').split('/').pop()));
  try {
    const pg = await device(); await until(pg, 'missing');
    await pg.evaluate(() => { window.said = []; new MutationObserver(() => window.said.push(document.getElementById('pronto').getAttribute('aria-label'))).observe(document.getElementById('pronto'), { attributes: true }); });
    await pg.click('#pronto'); await pg.click('#prontoInfo .pi-guardar');
    await pg.waitForFunction(() => window.said.some((t) => / de \d+$/.test(t)) && document.getElementById('pronto').getAttribute('data-state') === 'missing', null, { timeout: 30000 });
    const s = await look(pg), steps = (await pg.evaluate(() => window.said)).map((t) => +(/(\d+) de \d+$/.exec(t) || [])[1]).filter((n) => n >= 0);
    assert.strictEqual(Math.max(...steps), 3, 'the progress said ' + steps); assert.match(s.text, /Faltam 20$/);
    await pg.waitForFunction(() => !document.querySelector('#todos button.forte').disabled, null, { timeout: 40000 });
    assert.match((await look(pg)).panel, new RegExp('\\b3 de ' + N + '\\b')); await pg.context().close();
  } finally { gone.clear(); }
});

test('CA-15 the shelf saving by itself shows the progress, and the badge is ready before the songs end', async () => {
  stuck.clear(); slowSongs = 1500;
  try {
    const pg = await device({ always: true }); await until(pg, 'saving', 15000); await until(pg, 'ready', 20000);
    const songs = await pg.evaluate(() => caches.open('bolinho-musicas').then((c) => c.keys()).then((k) => k.length)); assert.ok(songs < 20, 'the songs had already ended: ' + songs);
    assert.ok(!/Faltam/.test((await look(pg)).panel)); await pg.context().close();
  } finally { slowSongs = 0; }
});

test('CA-16 coming back from "Instalar um por um": the notice of the icons and the same count as the badge', async () => {
  stuck.clear();
  const pg = await device({ q: '?fila=fim' }); let s = await until(pg, 'missing');
  assert.match(s.panel, /ícones/); assert.match(s.panel, new RegExp('Faltam ' + N + ' de ' + N)); assert.ok(!/Pronto/.test(s.panel), s.panel);
  await keep(pg, KEPT.map((j) => j.id)); await pg.open('?fila=fim'); s = await until(pg, 'ready');
  assert.match(s.panel, /ícones/); assert.match(s.panel, new RegExp('\\b' + N + ' jogos')); assert.match(await pg.innerText('#todos button.forte'), /Todos guardados/);
  await pg.context().close();
});

test('CA-6 the internet goes before the shelf starts saving by itself: it does not try, and the badge is grey', async () => {
  stuck.clear();
  const pg = await device({ always: true }); await pg.context().setOffline(true); await until(pg, 'offline', 5000);
  await pg.evaluate(() => { window.seen = []; new MutationObserver(() => window.seen.push(document.getElementById('pronto').getAttribute('data-state'))).observe(document.getElementById('pronto'), { attributes: true }); });
  await pg.waitForTimeout(3000); assert.ok((await pg.evaluate(() => window.seen)).indexOf('saving') < 0, 'it said it was saving with no internet'); assert.strictEqual((await look(pg)).state, 'offline');
  await pg.context().close();
});
