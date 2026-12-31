// Nana Neném: what the tests of the screen share: the little server, the browser, the page, the finger and a baby put on the device.
// Used by every test of the screen (game, moves, help, drop, grow, mouth): `test.before(S.start); test.after(S.stop);`
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const SIZES = [[320, 568], [390, 844], [844, 390], [1024, 600]];
let server, browser, base;
async function start() {
  server = http.createServer((req, res) => {
    // the switches of RootifyONE are answered here: all on
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.startsWith('/solverone-dados/')) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"recursos":{}}'); return; } if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r)); base = 'http://localhost:' + server.address().port + '/nana-nenem/?teste'; browser = await chromium.launch();
}
async function stop() { await browser.close(); server.close(); }

// Every page a test opened is closed when the test ends, whatever happened in it: a page left open keeps drawing, and the last tests
// of a file then run too slowly and fail for no reason (it looked like a defect of the game once)
let opened = [];
require('node:test').afterEach(async () => { const all = opened; opened = []; for (const c of all) await c.close().catch(() => {}); });
async function open(opts = {}) {
  const ctx = opts.ctx || await browser.newContext({ hasTouch: !!opts.touch, viewport: opts.viewport || { width: 390, height: 844 }, locale: opts.locale || 'pt-BR', reducedMotion: opts.calm ? 'reduce' : 'no-preference' }); if (!opts.ctx) opened.push(ctx);
  const pg = await ctx.newPage(); pg.errors = []; pg.outside = [];
  if (opts.before) await opts.before(pg);
  await pg.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  pg.on('console', m => { if (m.type() === 'error') pg.errors.push(m.text()); }); pg.on('pageerror', e => pg.errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!/^(http:\/\/localhost:|data:|blob:)/.test(r.url())) pg.outside.push(r.url()); });
  await pg.goto(base + (opts.music ? '&musica' : '')); await ready(pg); return pg;
}
const ready = pg => pg.waitForFunction(() => window.__game && window.__game.state().ready, null, { timeout: 9000 });
const state = pg => pg.evaluate(() => window.__game.state());
const until = (pg, f, a, timeout = 9000) => pg.waitForFunction(f, a, { timeout });
// for a question the page takes time to answer: waitForFunction takes the promise itself for a yes
const untilKept = async (pg, f, a) => { const t = Date.now(); while (!await pg.evaluate(f, a)) { assert.ok(Date.now() - t < 9000, 'not kept: ' + f); await wait(100); } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const at = (pg, n) => pg.evaluate(x => window.__game.at(x), n);
const tap = async (pg, p) => { await pg.mouse.click(p.x, p.y); };
const drag = async (pg, a, b, drop = true) => { await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 5 }); await pg.mouse.move(b.x, b.y, { steps: 6 }); if (drop) await pg.mouse.up(); };
const saved = pg => pg.evaluate(async () => { const k = await window.BabyKeep.open(); const l = await k.list(); return Promise.all(l.map(async x => (await k.load(x.id)).baby)); });
// only the Tab key takes the focus there
async function tabTo(pg, sel) { for (let i = 0; i < 30; i++) { if (await pg.evaluate(q => document.activeElement === document.querySelector(q), sel)) return; await pg.keyboard.press('Tab'); } assert.fail('Tab never reaches ' + sel); }
// puts a baby on the device and opens him
async function withBaby(news, opts = {}) {
  const pg = await open(opts);
  await pg.evaluate(async news => {
    const D = window.BabyDay, k = await window.BabyKeep.open(), all = Array.isArray(news) ? news : [news];
    for (const [i, n] of all.entries()) { await new Promise(ok => setTimeout(ok, 5)); await k.save(Object.assign(D.wrap(D.born({ id: 'b' + i, who: 'cap', at: 1 })), n)); }        // never two in the same instant: the order is by the last visit
  }, news);
  await pg.reload(); await ready(pg); if (!opts.stay) { await pg.click('.baby-card'); await until(pg, () => window.__game.state().screen !== 'start'); } return pg;
}
const SECOND = { day: 2, nights: 1, plant: 2, name: 'Lua' };                     // a second morning, with a name: every care in the drawer
async function arrive(pg) {
  await pg.click('#new'); await until(pg, () => window.__game.state().screen === 'arrive');
  for (let i = 0; i < 3; i++) { await until(pg, n => window.__game.state().tips === n && !window.__game.state().busy, i); await tap(pg, await at(pg, 'tip')); }
  await until(pg, () => window.__game.state().screen === 'colors');
}
async function toRoom(pg) { await arrive(pg); await pg.click('#ok'); await until(pg, () => window.__game.state().screen === 'room'); }
// one care from the drawer to the end, one step at a time, the way `how` says
async function doCare(pg, id, how, seen) {
  await until(pg, i => window.__game.state().tray.includes(i), id); let step = 0, guard = 0;
  while (guard++ < 12) {
    const s = await state(pg); if (s.care === null && step > 0) break; if (seen) seen(s);
    if (how === 'keys') { await tabTo(pg, s.care ? '#go' : '#care-' + id); await pg.keyboard.press('Enter'); }
    else if (how === 'tap') await tap(pg, s.care ? await at(pg, 'thing') : await at(pg, 'care-' + id));
    else await finger(pg, s, id);
    await until(pg, ([c, n]) => { const s = window.__game.state(); return !s.busy && (s.care === null || s.step !== n || !c) && !s.alone; }, [s.care, s.step], 12000);
    step++;
  }
  assert.ok(guard < 12, id + ' never ends (' + how + ')');
}
async function finger(pg, s, id) {
  const from = s.care ? await at(pg, 'thing') : await at(pg, 'care-' + id), to = s.care ? await at(pg, 'goal') : await pg.evaluate(() => window.__game.at('baby')), g = s.gesture;
  if (s.care && (g === 'rub' || g === 'swing' || g === 'hold' || g === 'pat')) {
    await pg.mouse.move(to.x, to.y); await pg.mouse.down(); const n = s.step, t = Date.now();
    while (Date.now() - t < 11000) { const q = await state(pg); if (q.care === null || q.step !== n) break; if (g === 'pat' || g === 'hold') await wait(60); else { const a = (Date.now() - t) / (g === 'swing' ? 480 : 240); await pg.mouse.move(to.x + Math.sin(a) * 50, to.y); } }
    await pg.mouse.up(); return;
  }
  await drag(pg, from, to, false); const n = s.step, c = s.care; await until(pg, ([c, n]) => { const q = window.__game.state(); return c ? q.care === null || q.step !== n : q.care && (q.step > 0 || q.gesture !== 'drag'); }, [c, n], 9000); await pg.mouse.up();
}

module.exports = { start, stop, SIZES, open, ready, state, until, untilKept, wait, at, tap, drag, saved, tabTo, withBaby, SECOND, arrive, toRoom, doCare, finger };
