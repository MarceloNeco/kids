// Baby care: the living baby in the room (spec docs/specs/bebe-prova-viva.md: CA-1 to CA-3, CA-9, CA-18, CA-22 and CA-23; the rest is in game.test.js).
// Run: node --test nana-nenem/teste/baby.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' };
let server, browser, base;
test.before(async () => {
  server = http.createServer((req, res) => {
    // the switches of RootifyONE are answered here: all on
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.startsWith('/solverone-dados/')) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"recursos":{}}'); return; } if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  base = 'http://localhost:' + server.address().port + '/nana-nenem/?teste';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, hasTouch: !!opts.touch, locale: opts.locale || 'pt-BR', reducedMotion: opts.calm ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage(); pg.errors = []; pg.outside = []; pg.asked = [];
  if (opts.before) await opts.before(pg);
  await pg.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  pg.on('console', m => { if (m.type() === 'error') pg.errors.push(m.text()); });
  pg.on('pageerror', e => pg.errors.push('pageerror: ' + e.message));
  pg.on('request', r => { pg.asked.push(r.url()); if (!/^(http:\/\/localhost:|data:|blob:)/.test(r.url())) pg.outside.push(r.url()); });
  const ready = () => pg.waitForFunction(() => window.__baby && window.__baby.state().ready, null, { timeout: 8000 });
  await pg.goto(base); await ready();
  await pg.evaluate(async () => { const D = window.BabyDay, k = await window.BabyKeep.open(); await k.save(Object.assign(D.wrap(D.born({ id: 'b', who: 'cap', at: 1 })), { day: 2, nights: 1, name: 'Lua' })); });
  await pg.reload(); await ready(); await pg.click('.baby-card'); await pg.waitForFunction(() => window.__game.state().screen === 'room' && !window.__game.state().busy); await wait(500);
  return pg;
}
const state = pg => pg.evaluate(() => window.__baby.state());
const at = (pg, place) => pg.evaluate(p => window.__baby.at(p), place);
const until = (pg, f, a, timeout = 8000) => pg.waitForFunction(f, a, { timeout });
const wait = ms => new Promise(r => setTimeout(r, ms));
// the pixels of the baby as they are on the screen, in a square around a place
const seen = async (pg, place, half) => { const p = await at(pg, place); return pg.evaluate(([x, y, h]) => window.__baby.pixels(x - h, y - h, h * 2, h * 2), [p.x, p.y, half]); };
const apart = (a, b) => { let t = 0; for (let i = 0; i < a.length; i++) t += Math.abs(a[i] - b[i]); return t / a.length; };
test('CA-1: the whole baby in sight on every screen, nothing over it, nothing scrolls', { timeout: 60000 }, async () => {
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1024, 600]]) {
    const pg = await open({ viewport: { width, height } }), tag = width + 'x' + height;
    const r = await pg.evaluate(() => ({ box: window.__baby.box(), scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
      others: ['#tray', '#sky'].map(s => { const b = document.querySelector(s).getBoundingClientRect(); return { s, left: b.left, top: b.top, right: b.right, bottom: b.bottom }; }) }));
    const b = r.box;
    assert.ok(b.left >= 0 && b.top >= 0 && b.right <= width && b.bottom <= height, tag + ' cuts the baby ' + JSON.stringify(b));
    assert.ok(b.bottom - b.top >= height * .42, tag + ' shows a tiny baby');
    assert.ok(r.scroll[0] <= width && r.scroll[1] <= height, tag + ' scrolls ' + r.scroll);
    for (const o of r.others) {
      assert.ok(o.left >= 0 && o.right <= width && o.top >= 0 && o.bottom <= height, tag + ' cuts ' + o.s);
      assert.ok(o.right <= b.left + 1 || o.left >= b.right - 1 || o.bottom <= b.top + 1 || o.top >= b.bottom - 1, tag + ' has ' + o.s + ' over the baby');
    }
    await pg.context().close();
  }
});

test('CA-2: left alone, the baby breathes and blinks; with less motion it still does, gently', { timeout: 60000 }, async () => {
  for (const calm of [false, true]) {
    const pg = await open({ calm });
    const a = await seen(pg, 'belly', 60); await wait(900); const b = await seen(pg, 'belly', 60);
    assert.ok(apart(a, b) > .15, 'the belly does not move (calm ' + calm + ')');
    await until(pg, () => window.__baby.state().blinks > 0, null, 8000);
    await pg.context().close();
  }
});

test('CA-3: the eyes go to the finger, and it shows on the screen', { timeout: 60000 }, async () => {
  const pg = await open({ calm: true }), e = await at(pg, 'nose');
  await pg.mouse.move(6, e.y); await pg.mouse.down(); await until(pg, () => window.__baby.state().gaze[0] < -.6 && window.__baby.state().face === 'awake');
  const left = await seen(pg, 'eye', 14);
  await pg.mouse.up(); await pg.mouse.move(384, e.y); await pg.mouse.down(); await until(pg, () => window.__baby.state().gaze[0] > .6 && window.__baby.state().face === 'awake');
  const right = await seen(pg, 'eye', 14);
  assert.ok(apart(left, right) > 8, 'the drawing of the eye is the same on both sides');
  await pg.mouse.up(); await pg.context().close();
});

test('CA-9: rubbing makes it laugh, and it stops about a second later; one tap does not', { timeout: 60000 }, async () => {
  for (const touch of [false, true]) {
    const pg = await open({ touch }), c = await at(pg, 'belly');
    await pg.mouse.click(c.x, c.y); await wait(300); assert.notEqual((await state(pg)).face, 'laugh', 'one tap made it laugh');
    await pg.mouse.move(c.x - 40, c.y); await pg.mouse.down();
    for (let i = 0; i < 8; i++) await pg.mouse.move(c.x + (i % 2 ? -40 : 40), c.y + 4, { steps: 4 });
    await until(pg, () => window.__baby.state().face === 'laugh'); await pg.mouse.up(); const t = Date.now();
    await until(pg, () => window.__baby.state().face !== 'laugh'); const last = Date.now() - t;
    assert.ok(last > 500 && last < 2200, 'the laugh lasted ' + last + ' ms after the finger left'); await pg.context().close();
  }
});

// a finger of its own, by events: slow ones, which the mouse of the browser cannot do
const rub = (pg, path, ms) => pg.evaluate(async ([path, ms]) => {
  const s = document.querySelector('#stage'), c = window.__baby.at('belly'), go = (type, p) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: c.x + p[0], clientY: c.y + p[1] }));
  go('pointerdown', path[0]); const from = performance.now(); let i = 0, laughed = false;
  await new Promise(ok => { const t = setInterval(() => { const upTo = Math.min(path.length - 1, Math.floor((performance.now() - from) / ms * path.length)); while (i < upTo) go('pointermove', path[++i]); laughed = laughed || window.__baby.state().face === 'laugh'; if (i >= path.length - 1) { clearInterval(t); ok(); } }, 8); });
  go('pointerup', path[path.length - 1]); return laughed;
}, [path, ms]);

test('CA-18: circles and slow rubbing make it laugh too; a straight line does not', { timeout: 60000 }, async () => {
  const pg = await open(), circle = [], slow = [], line = [];
  for (let i = 0; i < 160; i++) circle.push([Math.cos(i / 40 * 6.283) * 35, Math.sin(i / 40 * 6.283) * 35]);
  for (let i = 0; i < 380; i++) slow.push([Math.abs((i * 1.8) % 160 - 80) - 40, 0]);
  for (let i = 0; i < 60; i++) line.push([-120 + i * 4, 0]);
  assert.equal(await rub(pg, line, 700), false, 'a straight line made it laugh');
  assert.equal(await rub(pg, circle, 2400), true, 'circles do not make it laugh'); await until(pg, () => window.__baby.state().face !== 'laugh');
  assert.equal(await rub(pg, slow, 3000), true, 'slow rubbing does not make it laugh'); await pg.context().close();
});

test('CA-22: with less motion, hunger does not swing the head', { timeout: 60000 }, async () => {
  const pg = await open({ calm: true });
  const most = await pg.evaluate(async () => { let m = 0; const t = performance.now(); while (performance.now() - t < 8000) { m = Math.max(m, Math.abs(window.__baby.state().turn)); await new Promise(r => setTimeout(r, 50)); } return m; });
  assert.ok(most < .1, 'the head turned ' + most); await pg.context().close();
});

test('CA-23: the speed is readable on the smallest phone', { timeout: 60000 }, async () => {
  const pg = await open({ viewport: { width: 320, height: 568 } }); await pg.evaluate(() => document.querySelector('#gear').click()); await until(pg, () => document.querySelector('#speed').textContent.length > 3);
  const r = await pg.evaluate(() => { const b = s => document.querySelector(s).getBoundingClientRect(), o = b('#speed'); return { cut: o.left < 0 || o.right > innerWidth || o.top < 0, over: ['#sky', '#tray'].filter(s => { const q = b(s); return !(q.right <= o.left || q.left >= o.right || q.bottom <= o.top || q.top >= o.bottom); }) }; });
  assert.deepEqual(r, { cut: false, over: [] }); await pg.context().close();
});
