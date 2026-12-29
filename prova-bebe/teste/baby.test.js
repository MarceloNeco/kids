// Living baby proof, the page in Chromium (spec docs/specs/bebe-prova-viva.md, CA-1 to CA-15).
// Run: node --test prova-bebe/teste/baby.test.js (from the root of the kids repository)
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
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  base = 'http://localhost:' + server.address().port + '/prova-bebe/';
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
  await pg.goto(base);
  await pg.waitForFunction(() => window.__baby && window.__baby.state().ready, null, { timeout: 8000 });
  return pg;
}
const state = pg => pg.evaluate(() => window.__baby.state());
const at = (pg, place) => pg.evaluate(p => window.__baby.at(p), place);
const until = (pg, f, a, timeout = 8000) => pg.waitForFunction(f, a, { timeout });
const wait = ms => new Promise(r => setTimeout(r, ms));
// the pixels of the baby as they are on the screen, in a square around a place
const seen = async (pg, place, half) => { const p = await at(pg, place); return pg.evaluate(([x, y, h]) => window.__baby.pixels(x - h, y - h, h * 2, h * 2), [p.x, p.y, half]); };
const apart = (a, b) => { let t = 0; for (let i = 0; i < a.length; i++) t += Math.abs(a[i] - b[i]); return t / a.length; };
// takes the bottle and puts its teat at a place
async function bottleTo(pg, x, y, steps = 12) {
  const b = await pg.locator('#bottle').boundingBox(), cx = b.x + b.width / 2, cy = b.y + b.height * .7;
  await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.mouse.move(cx, cy - 6, { steps: 2 });
  const teat = await at(pg, 'teat'); await pg.mouse.move(cx + x - teat.x, cy - 6 + y - teat.y, { steps });
}
async function feed(pg) { const m = await at(pg, 'mouth'); await bottleTo(pg, m.x, m.y); await until(pg, () => window.__baby.state().full); await pg.mouse.up(); }
async function pullSun(pg, to, drop = true) {
  const s = await pg.locator('#sun').boundingBox(), t = await pg.locator('#sky').boundingBox(), y = s.y + s.height / 2, x0 = s.x + s.width / 2;
  const far = t.x + t.width - s.width / 2 - 2, near = t.x + s.width / 2 + 2;
  await pg.mouse.move(x0, y); await pg.mouse.down(); await pg.mouse.move(near + (far - near) * to, y, { steps: 14 }); if (drop) await pg.mouse.up();
}

test('CA-1: the whole baby in sight on every screen, nothing over it, nothing scrolls', { timeout: 60000 }, async () => {
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1024, 600]]) {
    const pg = await open({ viewport: { width, height } }), tag = width + 'x' + height;
    const r = await pg.evaluate(() => ({ box: window.__baby.box(), scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
      others: ['#bar', '#sky', '#gear'].map(s => { const b = document.querySelector(s).getBoundingClientRect(); return { s, left: b.left, top: b.top, right: b.right, bottom: b.bottom }; }) }));
    const b = r.box;
    assert.ok(b.left >= 0 && b.top >= 0 && b.right <= width && b.bottom <= height, tag + ' cuts the baby ' + JSON.stringify(b));
    assert.ok(b.bottom - b.top >= height * .45, tag + ' shows a tiny baby');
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

test('CA-4 and CA-5: the mouth opens before the bottle arrives; then milk, 2 to 5 seconds, a smile', { timeout: 60000 }, async () => {
  const pg = await open(), m = await at(pg, 'mouth');
  assert.equal((await state(pg)).face, 'awake');
  await bottleTo(pg, m.x + 40, m.y + 60); await until(pg, () => window.__baby.state().face === 'open');
  assert.equal((await state(pg)).feeding, false, 'it is already drinking far from the bottle');
  assert.equal((await state(pg)).milk, 1);
  const p = await pg.evaluate(() => window.__baby.pointer()), teat = await at(pg, 'teat');
  await pg.mouse.move(p.x + m.x - teat.x, p.y + m.y - teat.y, { steps: 6 });
  await until(pg, () => window.__baby.state().feeding); const start = Date.now();
  await until(pg, () => window.__baby.state().milk < .6);
  await until(pg, () => window.__baby.state().full); const took = (Date.now() - start) / 1000;
  assert.ok(took >= 1.8 && took <= 5.5, 'the feeding took ' + took + ' s');
  await until(pg, () => window.__baby.state().face === 'smile');
  await pg.mouse.up(); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-6 and CA-7: past 90 % it ends by itself; let go half way, the milk stays where it was', { timeout: 60000 }, async () => {
  const pg = await open(), m = await at(pg, 'mouth');
  await bottleTo(pg, m.x, m.y); await until(pg, () => window.__baby.state().milk < .6); await pg.mouse.up();
  const half = (await state(pg)).milk; await wait(900); let s = await state(pg);
  assert.equal(s.full, false); assert.ok(Math.abs(s.milk - half) < .12, 'the milk went from ' + half + ' to ' + s.milk);
  assert.equal(s.feeding, false); assert.ok(s.milk > .1);
  await bottleTo(pg, m.x, m.y); await until(pg, () => window.__baby.state().feeding); assert.ok((await state(pg)).milk <= s.milk + .001, 'the bottle filled up again');
  await until(pg, () => window.__baby.state().milk <= .1); await pg.mouse.up();
  await until(pg, () => window.__baby.state().full, null, 2000);
  await pg.context().close();
});

test('CA-8: a full baby closes the mouth and turns the face away', { timeout: 60000 }, async () => {
  const pg = await open(), m = await at(pg, 'mouth'); await feed(pg); await wait(1500);
  const b = await at(pg, 'mouth'); await bottleTo(pg, b.x + 30, b.y + 20); await until(pg, () => Math.abs(window.__baby.state().turn) > .6);
  const s = await state(pg); assert.ok(s.turn < 0, 'it turns towards the bottle'); await until(pg, () => window.__baby.state().gaze[0] < -.5); assert.notEqual(s.face, 'open'); assert.equal(s.feeding, false);
  await wait(700); assert.equal((await state(pg)).feeding, false); await pg.mouse.up(); assert.ok(m); await pg.context().close();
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

test('CA-10 and CA-11: the sun becomes the moon, a yawn on the way, sleep at the end; back, it wakes', { timeout: 60000 }, async () => {
  const pg = await open(), light = async () => { const s = await pg.screenshot({ clip: { x: 0, y: 200, width: 390, height: 300 } }); return s.length && pg.evaluate(() => Number(getComputedStyle(document.querySelector('#night')).opacity)); };
  await pullSun(pg, .5); await until(pg, () => window.__baby.state().sun === 0); assert.equal((await state(pg)).asleep, false, 'half way was enough to sleep');
  await pullSun(pg, .7, false); await until(pg, () => window.__baby.state().face === 'yawn'); const day = await light();
  await pg.mouse.up(); await until(pg, () => window.__baby.state().sun === 0);
  await pullSun(pg, .93); await until(pg, () => window.__baby.state().sun === 1 && window.__baby.state().asleep && window.__baby.state().face === 'sleep');
  const night = await light(); assert.ok(night > day && night > .4, 'the night is not dark: ' + night);
  await pullSun(pg, .05); await until(pg, () => !window.__baby.state().asleep && window.__baby.state().sun === 0);
  await until(pg, () => window.__baby.state().face === 'awake');
  await pg.locator('#sun').focus(); await pg.keyboard.press('End'); await until(pg, () => window.__baby.state().asleep);
  await pg.keyboard.press('Home'); await until(pg, () => !window.__baby.state().asleep); await pg.context().close();
});

test('CA-12: hungry and nobody comes: first the balloon, only later the bottle glows', { timeout: 60000 }, async () => {
  const pg = await open(); assert.equal((await state(pg)).balloon, false, 'the balloon is there from the start');
  await until(pg, () => window.__baby.state().balloon, null, 12000); assert.equal((await state(pg)).glow, false, 'both at once'); assert.ok(await pg.locator('#balloon').isVisible());
  await until(pg, () => window.__baby.state().glow, null, 12000); await feed(pg);
  const s = await state(pg); assert.equal(s.balloon, false); assert.equal(s.glow, false); await pg.context().close();
});

test('CA-13: the colour of the clothes and of the skin change apart; cap and eyes stay', { timeout: 60000 }, async () => {
  const pg = await open({ calm: true }), places = { belly: 8, cheek: 6, cap: 8, white: 1 };
  await pg.evaluate(() => window.__baby.still());
  const all = async () => { const o = {}; for (const [k, h] of Object.entries(places)) o[k] = await seen(pg, k, h); return o; };
  const a = await all(); await pg.click('#clothes'); await wait(150); const b = await all(); await pg.click('#skin'); await wait(150); const c = await all();
  const d = (x, y) => Object.fromEntries(Object.keys(places).map(k => [k, Math.round(apart(x[k], y[k]) * 10) / 10])), one = d(a, b), two = d(b, c);
  assert.ok(one.belly > 8 && one.cheek < 2 && one.cap < 2 && one.white < 2, 'clothes: ' + JSON.stringify(one));
  assert.ok(two.cheek > 8 && two.belly < 2 && two.cap < 2 && two.white < 2, 'skin: ' + JSON.stringify(two)); await pg.context().close();
});

test('CA-14: without WebP, and without WebGL, there is a baby and it can be fed', { timeout: 60000 }, async () => {
  const noWebp = await open({ before: pg => pg.route('**/*.webp', r => r.fulfill({ status: 200, contentType: 'image/webp', body: 'x' })) });
  assert.ok(noWebp.asked.some(u => u.endsWith('/baby.png')), 'the PNG copies were not asked'); await feed(noWebp); await noWebp.context().close();
  const noGl = await open({ before: pg => pg.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; }) });
  const px = await seen(noGl, 'belly', 10); assert.ok(px.some(v => v > 0), 'nothing painted'); await feed(noGl);
  await until(noGl, () => window.__baby.state().face === 'smile'); assert.deepEqual(noGl.errors, []); await noGl.context().close();
});

test('CA-15: names of the buttons in three languages; no error, nothing outside, nothing kept', { timeout: 60000 }, async () => {
  const names = new Set();
  for (const locale of ['pt-BR', 'en-US', 'es-ES']) {
    const pg = await open({ locale }); const list = await pg.evaluate(() => [...document.querySelectorAll('button,[role=slider],[role=img]')].map(b => b.getAttribute('aria-label')));
    assert.ok(list.length >= 5 && list.every(Boolean), locale + ' has a button without a name: ' + list); names.add(list.join('|'));
    await feed(pg); assert.deepEqual(pg.errors, []); assert.deepEqual(pg.outside, []); assert.deepEqual(await pg.evaluate(() => window.__csp), []);
    assert.deepEqual(await pg.evaluate(async () => [Object.keys(localStorage).filter(k => !/idioma/.test(k)).length, (await indexedDB.databases()).length]), [0, 0], 'something was kept');
    await pg.context().close();
  }
  assert.equal(names.size, 3);
});

// a finger of its own, by events: several at once, and slow ones, which the mouse of the browser cannot do
const finger = (pg, sel, type, id, x, y) => pg.evaluate(([sel, type, id, x, y]) => document.querySelector(sel).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: y })), [sel, type, id, x, y]);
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

test('CA-19: a finger resting on the mat does not keep the bottle from the hand', { timeout: 60000 }, async () => {
  const pg = await open(); await finger(pg, '#stage', 'pointerdown', 3, 8, 500);
  const b = await pg.locator('#bottle').boundingBox(); await finger(pg, '#bottle', 'pointerdown', 4, b.x + 40, b.y + 50);
  assert.ok(await pg.locator('#held').isVisible(), 'the bottle did not come'); await finger(pg, '#bottle', 'pointerup', 4, b.x + 40, b.y + 50); assert.ok(!await pg.locator('#held').isVisible()); await pg.context().close();
});

test('CA-20: with the bottle in the mouth it neither yawns nor sleeps; after the milk, it sleeps', { timeout: 60000 }, async () => {
  const pg = await open(), m = await at(pg, 'mouth'); await bottleTo(pg, m.x, m.y); await until(pg, () => window.__baby.state().feeding);
  const s = await pg.locator('#sun').boundingBox(), y = s.y + 24;
  await finger(pg, '#sun', 'pointerdown', 9, s.x + 24, y); await finger(pg, '#sun', 'pointermove', 9, s.x + 170, y); await finger(pg, '#sun', 'pointerup', 9, s.x + 170, y);
  const seenThen = await pg.evaluate(async () => { const l = []; while (window.__baby.state().feeding) { const q = window.__baby.state(); l.push(q.asleep ? 'sleep' : q.face); await new Promise(r => setTimeout(r, 40)); } return [...new Set(l)]; });
  assert.deepEqual(seenThen, ['open']); assert.equal((await state(pg)).full, true, 'the feeding did not end'); await pg.mouse.up();
  await until(pg, () => window.__baby.state().asleep); await pg.context().close();
});

test('CA-21: WebGL that fails to start still gives a baby', { timeout: 60000 }, async () => {
  const pg = await open({ before: p => p.addInitScript(() => { WebGLRenderingContext.prototype.getShaderParameter = () => false; }) });
  assert.ok((await seen(pg, 'belly', 10)).some(v => v > 0), 'nothing painted'); await feed(pg); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-22: with less motion, hunger does not swing the head', { timeout: 60000 }, async () => {
  const pg = await open({ calm: true });
  const most = await pg.evaluate(async () => { let m = 0; const t = performance.now(); while (performance.now() - t < 8000) { m = Math.max(m, Math.abs(window.__baby.state().turn)); await new Promise(r => setTimeout(r, 50)); } return m; });
  assert.ok(most < .1, 'the head turned ' + most); await pg.context().close();
});

test('CA-23: the speed is readable on the smallest phone', { timeout: 60000 }, async () => {
  const pg = await open({ viewport: { width: 320, height: 568 } }); await pg.click('#gear'); await until(pg, () => document.querySelector('#speed').textContent.length > 3);
  const r = await pg.evaluate(() => { const b = s => document.querySelector(s).getBoundingClientRect(), o = b('#speed'); return { cut: o.left < 0 || o.right > innerWidth || o.top < 0, over: ['#sky', '#gear', '#bar'].filter(s => { const q = b(s); return !(q.right <= o.left || q.left >= o.right || q.bottom <= o.top || q.top >= o.bottom); }) }; });
  assert.deepEqual(r, { cut: false, over: [] }); await pg.context().close();
});
