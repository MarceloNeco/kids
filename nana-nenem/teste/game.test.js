// Baby care, slice 1, the game on the screen (spec docs/specs/bebe-fatia-1.md, CA-21 to CA-40).
// Run: node --test nana-nenem/teste/game.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const SIZES = [[320, 568], [390, 844], [844, 390], [1024, 600]];
let server, browser, base;
test.before(async () => {
  server = http.createServer((req, res) => {
    // the switches of RootifyONE are answered here: all on
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.startsWith('/solverone-dados/')) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"recursos":{}}'); return; } if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r)); base = 'http://localhost:' + server.address().port + '/nana-nenem/?teste'; browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function open(opts = {}) {
  const ctx = opts.ctx || await browser.newContext({ hasTouch: !!opts.touch, viewport: opts.viewport || { width: 390, height: 844 }, locale: opts.locale || 'pt-BR', reducedMotion: opts.calm ? 'reduce' : 'no-preference' });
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

test('CA-21 and CA-22: the first visit, the blanket folded by three tips, kept at once, and back to him', { timeout: 60000 }, async () => {
  const pg = await open(); assert.equal(await pg.locator('.baby-card').count(), 0); assert.equal(await pg.locator('#new:visible').count(), 1);
  await pg.click('#new'); await until(pg, () => window.__game.state().screen === 'arrive'); assert.deepEqual(await saved(pg), []);
  await drag(pg, await at(pg, 'tip'), await at(pg, 'baby')); await until(pg, () => window.__game.state().tips === 1 && !window.__game.state().busy); assert.equal((await state(pg)).screen, 'arrive');
  await tap(pg, await at(pg, 'tip')); await until(pg, () => window.__game.state().tips === 2 && !window.__game.state().busy); assert.deepEqual(await saved(pg), [], 'kept before he is wrapped');
  await pg.locator('#go').focus(); await pg.keyboard.press('Enter'); await until(pg, () => window.__game.state().screen === 'colors');
  await untilKept(pg, async () => (await (await window.BabyKeep.open()).list()).length === 1); const b = (await saved(pg))[0]; assert.equal(b.want, 'feed'); assert.equal(b.album[0].mark, 'arrival');
  await pg.click('#ok'); await until(pg, () => window.__game.state().screen === 'room'); await doCare(pg, 'feed', 'tap'); const want = (await state(pg)).want; assert.equal(want, 'lap');
  await untilKept(pg, async () => { const k = await window.BabyKeep.open(), l = await k.list(); return (await k.load(l[0].id)).baby.want === 'lap'; });
  await pg.reload(); await ready(pg); assert.equal(await pg.locator('.baby-card').count(), 1); await pg.click('.baby-card'); await until(pg, () => window.__game.state().screen === 'room');
  assert.equal((await state(pg)).want, want); assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-23: blanket and skin change on the screen and are kept; the dice changes them too', { timeout: 60000 }, async () => {
  const pg = await open({ calm: true }); await arrive(pg); const spot = async (dx, dy) => { const f = await pg.evaluate(() => window.__game.face()), x = f.left + (f.right - f.left) * dx, y = f.top + (f.bottom - f.top) * dy; return (await pg.screenshot({ clip: { x: x - 4, y: y - 4, width: 8, height: 8 } })).toString('base64'); };
  const color = async (dx, dy) => { const png = await spot(dx, dy); return pg.evaluate(async src => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 1, 1); return Array.from(g.getImageData(0, 0, 1, 1).data).slice(0, 3); }, png); };
  const far = (a, b) => a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0), cheek = [.3, .72], cloth = [.5, 1.6];
  const a = [await color(...cheek), await color(...cloth)]; await pg.click('.blanket >> nth=2'); await wait(250); const b = [await color(...cheek), await color(...cloth)]; await pg.click('.skin >> nth=2'); await wait(250); const c = [await color(...cheek), await color(...cloth)];
  assert.ok(far(a[1], b[1]) > 30 && far(a[0], b[0]) < 12, 'blanket: ' + JSON.stringify([a, b])); assert.ok(far(b[0], c[0]) > 60 && far(b[1], c[1]) < 12, 'skin: ' + JSON.stringify([b, c]));
  await pg.click('#ok'); await untilKept(pg, async () => { const k = await window.BabyKeep.open(), l = await k.list(), b = (await k.load(l[0].id)).baby; return b.blanket === 2 && b.skin === 2; });
  await pg.context().close();
  const two = await open(); await arrive(two); const seen = new Set(); for (let i = 0; i < 12; i++) { await two.click('#dice'); const s = await state(two); seen.add(s.baby.blanket + '.' + s.baby.skin); } assert.ok(seen.size >= 3, 'the dice gives ' + [...seen]); await two.context().close();
});

test('CA-24 and CA-36: a whole day by touching only what is asked, from the bundle to the next morning', { timeout: 120000 }, async () => {
  const pg = await open(); await toRoom(pg); let s = await state(pg); assert.deepEqual(s.tray, ['feed']); const sizes = [1];
  for (let i = 0; i < 5; i++) { s = await state(pg); assert.ok(s.tray.includes(s.want), s.want + ' is not in the drawer ' + s.tray); await doCare(pg, s.want, 'tap'); const q = await state(pg); if (q.place === 'mat' && q.want !== 'rock') sizes.push(q.tray.length); }
  s = await state(pg); assert.equal(s.want, 'rock'); assert.deepEqual(s.tray, ['rock']); assert.ok(s.sun > .9 || await until(pg, () => window.__game.state().sun > .9), 'the night did not come');
  assert.deepEqual(sizes.filter((v, i) => sizes.indexOf(v) === i).slice(0, 3), [1, 2, 3], 'on the mat the drawer went ' + sizes); assert.ok(sizes.every((v, i) => !i || v >= sizes[i - 1]));
  await doCare(pg, 'rock', 'tap'); await until(pg, () => window.__game.state().screen === 'night'); await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'name'); assert.equal((await state(pg)).baby.day, 2);
  await wait(800); await pg.click('#later'); await until(pg, () => window.__game.state().screen === 'room'); assert.equal((await state(pg)).tray.length, 3); assert.deepEqual(pg.errors, []); await pg.context().close();
});

for (const how of ['finger', 'tap', 'keys']) test('CA-25: every care, by ' + how, { timeout: 120000 }, async () => {
  for (const id of ['feed', 'lap', 'diaper', 'rock']) {
    const pg = await withBaby(Object.assign({}, SECOND, { want: id, today: 1, feeds: 1 })); await doCare(pg, id, how);
    if (id === 'rock') { await until(pg, () => window.__game.state().screen === 'night'); assert.equal((await state(pg)).baby.day, 3); } else { const s = await state(pg); assert.equal(s.baby.today, 2, id + ' did not count'); assert.notEqual(s.want, id); }
    assert.deepEqual(pg.errors, []); await pg.context().close();
  }
});

test('CA-25: a tap while the scene is still changing is not lost', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'lap' })); await doCare(pg, 'lap', 'tap'); await until(pg, () => window.__game.state().tray.includes('diaper'));
  const r = await pg.evaluate(() => { const go = (e, t) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 5, clientX: 50, clientY: 50 })), one = s => { go(document.querySelector(s), 'pointerdown'); go(document.querySelector('#stage'), 'pointerup'); }; one('#care-diaper'); return new Promise(ok => setTimeout(() => { const busy = window.__game.state().busy; one('#go'); ok([busy, window.__game.state().alone]); }, 60)); });
  assert.deepEqual(r, [true, true]); await pg.context().close();
});

test('CA-26: let go in the middle, it stays, and goes on from there', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().care === 'diaper' && !window.__game.state().busy);
  await tap(pg, await at(pg, 'thing')); await until(pg, () => window.__game.state().step === 1 && !window.__game.state().busy); const rub = async stop => { const a = await at(pg, 'thing'), g = await at(pg, 'goal'); await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(g.x, g.y, { steps: 6 }); for (let i = 0; i < 80 && !await stop(); i++) await pg.mouse.move(g.x + (i % 2 ? 14 : -14), g.y, { steps: 2 }); await pg.mouse.up(); };
  await rub(async () => (await state(pg)).at > .35); await wait(100); const s = await state(pg); assert.ok(s.step === 1 && s.at > .3 && s.at < .9, 'stopped at ' + s.at); await wait(900); const t = await state(pg); assert.ok(Math.abs(t.at - s.at) < .001, 'it moved by itself');
  await rub(async () => { const q = await state(pg); return q.step === 2 || q.at > s.at + .1; }); const u = await state(pg); assert.ok(u.step === 2 || u.at > s.at + .1); await pg.context().close();
});

test('CA-27: the cloth or the bottle, always in the lap; then the burp, still in the lap', { timeout: 60000 }, async () => {
  for (const thing of ['thing', 'other']) {
    const pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' })), places = new Set(); await tap(pg, await at(pg, 'care-feed')); await until(pg, () => window.__game.state().step === 1 && !window.__game.state().busy);
    assert.equal((await state(pg)).place, 'lap'); await tap(pg, await at(pg, thing)); await until(pg, () => window.__game.state().step === 2); places.add((await state(pg)).place); assert.equal((await state(pg)).place, thing === 'thing' ? 'nurse' : 'suckle');
    await tap(pg, await at(pg, 'goal')); await until(pg, () => window.__game.state().care === null && !window.__game.state().busy); const s = await state(pg); assert.equal(s.want, 'lap'); assert.equal(s.place, 'lap'); assert.deepEqual(s.tray, ['lap']);
    await tap(pg, await at(pg, 'care-lap')); await until(pg, () => window.__game.state().place === 'shoulder'); await tap(pg, await at(pg, 'goal')); await until(pg, () => window.__game.state().burp > .8); await until(pg, () => window.__game.state().care === null && window.__game.state().place === 'mat'); await pg.context().close();
  }
});

test('CA-28: the diaper: a cloth over him from the first step to the last', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })), covers = []; await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().care === 'diaper');
  await pg.evaluate(() => { window.__c = []; const f = () => { const s = window.__game.state(); if (s.care) { const c = document.querySelector('#cover'), r = c.getBoundingClientRect(); const q = window.__baby.box(), h = q.bottom - q.top, x = (q.left + q.right) / 2, over = r.left < x - h * .15 && r.right > x + h * .15 && r.top < q.top + h * .6 && r.bottom > Math.min(innerHeight, q.top + h * .8); window.__c.push([s.step, s.at, Number(getComputedStyle(c).opacity), over && !c.hidden, s.place]); requestAnimationFrame(f); } }; f(); });
  for (let i = 0; i < 4; i++) { const s = await state(pg); if (!s.care) break; await tap(pg, await at(pg, 'thing')); await until(pg, n => window.__game.state().care === null || window.__game.state().step > n, s.step); }
  await until(pg, () => window.__game.state().care === null); const list = await pg.evaluate(() => window.__c); assert.ok(list.length > 60); assert.ok(new Set(list.map(l => l[0])).size === 4);
  const bad = list.find(l => l[2] < .99 || !l[3] || l[4] !== 'changer'); assert.equal(bad, undefined, 'not covered: ' + JSON.stringify(bad)); assert.equal(covers.length, 0); await pg.context().close();
});

test('CA-29: rocking slowly puts him to sleep; fast only opens his eyes', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'rock', today: 5 })); await until(pg, () => window.__game.state().place === 'arms'); await tapStart(pg); const g = await at(pg, 'goal');
  await pg.mouse.move(g.x, g.y); await pg.mouse.down(); for (let i = 0; i < 40; i++) await pg.mouse.move(g.x + (i % 2 ? 120 : -120), g.y, { steps: 2 }); let s = await state(pg); assert.ok(s.at < .2, 'fast rocking went to ' + s.at); assert.ok(s.eyes < .3, 'the eyes are closed');
  const t = Date.now(); while (Date.now() - t < 9000) { await pg.mouse.move(g.x + Math.sin((Date.now() - t) / 480) * 45, g.y); s = await state(pg); if (s.at > .75 || s.step > 0) break; } assert.ok(s.at > .75 || s.step > 0, 'slow rocking stopped at ' + s.at); assert.ok(s.eyes > .5, 'the eyes stay open'); await pg.mouse.up(); await pg.context().close();
});
async function tapStart(pg) { const s = await state(pg); if (!s.care) { const b = await at(pg, 'care-rock'), a = await at(pg, 'baby'); await drag(pg, b, a, true); await until(pg, () => window.__game.state().care === 'rock'); } }

test('CA-30 and CA-31: asleep in an empty crib, no cap; nothing goes on by itself; closed and opened, the same night', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'rock', today: 5 })); await doCare(pg, 'rock', 'tap'); await until(pg, () => window.__game.state().screen === 'night'); const look = async () => { const s = await state(pg); return [s.screen, s.place, s.drawn, s.baby.day, s.baby.asleep]; };
  assert.deepEqual(await look(), ['night', 'crib', 'bare', 3, true]); await wait(5000); assert.deepEqual(await look(), ['night', 'crib', 'bare', 3, true]);
  const [a, b] = [await pg.locator('#bye').boundingBox(), await pg.locator('#more').boundingBox()]; assert.ok(Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1 && a.width >= 72);
  await untilKept(pg, async () => { const k = await window.BabyKeep.open(), l = await k.list(); return (await k.load(l[0].id)).baby.asleep; });
  await pg.reload(); await ready(pg); await pg.click('.baby-card'); await until(pg, () => window.__game.state().screen === 'night'); assert.deepEqual(await look(), ['night', 'crib', 'bare', 3, true]);
  await pg.click('#bye'); await until(pg, () => window.__game.state().screen === 'start'); await pg.click('.baby-card'); await until(pg, () => window.__game.state().screen === 'night');
  await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'room'); const s = await state(pg); assert.equal(s.want, 'feed'); assert.equal(s.place, 'mat'); assert.equal(s.baby.day, 3); await until(pg, () => window.__game.state().sun < .1); await pg.context().close();
});

test('CA-32: the name on the second morning: a nickname, a typed name, or later', { timeout: 60000 }, async () => {
  const morning = async () => { const pg = await withBaby({ day: 2, nights: 1, plant: 2, asleep: true, want: null }); await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'name'); return pg; };
  const kept = (pg, name) => untilKept(pg, async n => { const k = await window.BabyKeep.open(), l = await k.list(); return l[0].name === n; }, name);
  let pg = await morning(); const nick = await pg.locator('.nick >> nth=1').innerText(); await pg.click('.nick >> nth=1'); await pg.click('#nameok'); await until(pg, () => window.__game.state().screen === 'room'); await kept(pg, nick);
  await pg.reload(); await ready(pg); assert.match(await pg.locator('.baby-card').innerText(), new RegExp(nick)); await pg.context().close();
  pg = await morning(); await pg.fill('#name', '  Zuzu <b>x</b> '); await pg.keyboard.press('Enter'); await until(pg, () => window.__game.state().screen === 'room'); await kept(pg, 'Zuzu <b>x</b>'); await pg.reload(); await ready(pg); assert.match(await pg.locator('.baby-card').innerText(), /Zuzu <b>x<\/b>/); assert.equal(await pg.locator('.baby-card b').count(), 0); await pg.context().close();
  pg = await morning(); await wait(800); await pg.click('#later'); await until(pg, () => window.__game.state().screen === 'room'); assert.equal((await state(pg)).baby.name, null); await pg.context().close();
  pg = await withBaby({ day: 3, nights: 2, plant: 3, asleep: true, want: null }); await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'name'); await pg.context().close();
  pg = await withBaby(Object.assign({}, SECOND, { asleep: true, want: null })); await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'room'); await pg.context().close();
});

test('CA-33: waiting: the body, the balloon, the glow, the hand, and nothing more', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })), order = []; const t = Date.now();
  while (Date.now() - t < 19000) { const s = await state(pg), k = [s.balloon, s.glow, s.hand].join(); if (order[order.length - 1] !== k) order.push(k); if (s.hand && Date.now() - t > 17000) break; await wait(120); }
  assert.deepEqual(order.filter((k, i) => order.indexOf(k) === i), ['false,false,false', 'true,false,false', 'true,true,false', 'true,true,true']); const s = await state(pg); assert.equal(s.screen, 'room'); assert.equal(s.want, 'diaper');
  await tap(pg, await at(pg, 'balloon')); await until(pg, () => window.__game.state().care === 'diaper'); await pg.context().close();
});

test('CA-34: milk he did not ask for: he turns away, the thing goes back, the request is the same', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })), m = await at(pg, 'baby'); await drag(pg, await at(pg, 'care-feed'), m, false); await until(pg, () => Math.abs(window.__baby.state().turn) > .5); await pg.mouse.up(); await wait(700);
  const s = await state(pg); assert.equal(s.care, null); assert.equal(s.want, 'diaper'); assert.equal(s.place, 'mat'); assert.equal(await pg.locator('#held:visible').count(), 0);
  await tap(pg, await at(pg, 'care-feed')); await until(pg, () => Math.abs(window.__baby.state().turn) > .5); assert.equal((await state(pg)).care, null); await pg.context().close();
});

test('CA-35: the sun to the moon and back', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); await pullSun(pg, 1); await until(pg, () => window.__game.state().want === 'rock'); assert.deepEqual((await state(pg)).tray, ['rock']);
  await pullSun(pg, 0); await until(pg, () => window.__game.state().want === 'diaper' && window.__game.state().sun < .1); assert.equal((await state(pg)).tray.length, 3); assert.equal((await state(pg)).place, 'mat');
  await pg.locator('#sun').focus(); await pg.keyboard.press('End'); await until(pg, () => window.__game.state().want === 'rock'); await pg.context().close();
  const two = await withBaby(Object.assign({}, SECOND, { want: 'lap', feeds: 1 })); await pullSun(two, 1); await until(two, () => window.__game.state().sun > .9); assert.equal((await state(two)).want, 'lap', 'the burp was lost'); await doCare(two, 'lap', 'tap'); await until(two, () => window.__game.state().want === 'rock'); await two.context().close();
});
async function pullSun(pg, to) {
  const s = await pg.locator('#sun').boundingBox(), t = await pg.locator('#sky').boundingBox(), y = s.y + s.height / 2, far = t.x + t.width - s.width / 2 - 2, near = t.x + s.width / 2 + 2;
  await pg.mouse.move(s.x + s.width / 2, y); await pg.mouse.down(); await pg.mouse.move(near + (far - near) * to, y, { steps: 12 }); await pg.mouse.up();
}

for (const [width, height] of SIZES) test('CA-37: ' + width + ' x ' + height + ': every screen fits, nothing over his face, every button big enough', { timeout: 180000 }, async () => {
  const check = async (pg, tag) => {
    await wait(700); const r = await pg.evaluate(() => {
      const seen = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > .05; };
      const box = e => { const b = e.getBoundingClientRect(); return { n: e.id || e.className, l: b.left, t: b.top, r: b.right, b: b.bottom }; };
      return { list: [...document.querySelectorAll('button, #sky, input')].filter(e => seen(e) && e.id !== 'go' && e.id !== 'sun').map(box), face: window.__game.face(), W: innerWidth, H: innerHeight, scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight] };
    });
    const over = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1; assert.ok(r.scroll[0] <= r.W && r.scroll[1] <= r.H, tag + ' scrolls'); assert.ok(r.list.length >= 2, tag + ' has no buttons');
    for (const b of r.list) { assert.ok(b.l >= -1 && b.t >= -1 && b.r <= r.W + 1 && b.b <= r.H + 1, tag + ' cuts ' + JSON.stringify(b)); assert.ok(b.r - b.l >= 43 && b.b - b.t >= 43 || /bn-|bolinho/.test(b.n), tag + ' small ' + JSON.stringify(b)); for (const c of r.list) if (c !== b) assert.ok(!over(b, c), tag + ': ' + b.n + ' over ' + c.n); }
    if (r.face) { const f = { l: r.face.left, t: r.face.top, r: r.face.right, b: r.face.bottom }; assert.ok(f.l >= 0 && f.t >= 0 && f.r <= r.W && f.b <= r.H, tag + ' cuts the face ' + JSON.stringify(f)); assert.ok(f.r - f.l >= 56, tag + ' tiny face ' + (f.r - f.l)); for (const b of r.list) assert.ok(!over(b, f), tag + ': ' + b.n + ' over the face'); }
  };
  {
    const v = { viewport: { width, height }, calm: true }, tag = width + 'x' + height + ' '; let pg = await open(v); await check(pg, tag + 'first'); await pg.click('#new'); await until(pg, () => window.__game.state().screen === 'arrive'); await check(pg, tag + 'arrive'); await pg.reload(); await ready(pg); await arrive(pg); await check(pg, tag + 'colors'); await pg.context().close();
    pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' }), v); await check(pg, tag + 'room');
    for (const id of ['feed', 'lap', 'diaper', 'rock']) { const q = await withBaby(Object.assign({}, SECOND, { want: id, today: id === 'rock' ? 5 : 1 }), v); await q.locator('#care-' + id).focus(); await q.keyboard.press('Enter'); for (let n = 0; n < 4; n++) { await until(q, n => { const s = window.__game.state(); return s.care === null && !s.busy || s.step >= n && !s.alone && !s.busy; }, n, 9000); const s = await state(q); if (!s.care) break; if (s.place !== 'nurse') await check(q, tag + id + ' ' + n); await q.locator('#go').focus(); await q.keyboard.press('Enter'); await wait(200); } if (id === 'rock') { await until(q, () => window.__game.state().screen === 'night'); await check(q, tag + 'night'); } await q.context().close(); }
    await pg.context().close(); pg = await withBaby({ day: 2, nights: 1, asleep: true, want: null }, v); await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'name'); await check(pg, tag + 'name'); await pg.context().close();
    pg = await withBaby([SECOND, Object.assign({}, SECOND, { name: 'Estrelinha da Manhã ' }), SECOND], Object.assign({ stay: true }, v)); await check(pg, tag + 'three'); await pg.context().close();
  }
});

test('CA-37: his name at night never covers his face nor a button, and is whole on the screen', { timeout: 60000 }, async () => {
  for (const [width, height] of SIZES) for (const name of ['Lua', 'Estrelinha da Manhã']) {
    const pg = await withBaby({ day: 2, nights: 1, asleep: true, want: null, name }, { viewport: { width, height }, calm: true }); await wait(700);
    const r = await pg.evaluate(() => { const b = e => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; }; return { who: b(document.querySelector('#who')), face: window.__game.face(), rest: [...document.querySelectorAll('#tray, #sky, .bn-casa')].map(b), W: innerWidth }; });
    const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1, tag = width + 'x' + height + ' ' + name;
    assert.ok(!over(r.who, r.face), tag + ' over the face'); for (const x of r.rest) assert.ok(!over(r.who, x), tag + ' over a button'); assert.ok(r.who.left >= 0 && r.who.right <= r.W && r.who.right - r.who.left > 30, tag + ' cut'); await pg.context().close();
  }
});

test('CA-38: no WebP, no WebGL, no place to keep: a care still ends', { timeout: 90000 }, async () => {
  const cases = { webp: pg => pg.route('**/*.webp', r => r.fulfill({ status: 200, contentType: 'image/webp', body: 'x' })),
    webgl: pg => pg.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; }),
    keep: pg => pg.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { throw new Error('blocked'); } }); }) };
  for (const [n, before] of Object.entries(cases)) { const pg = await open({ before }); await toRoom(pg); await doCare(pg, 'feed', 'tap'); assert.equal((await state(pg)).want, 'lap', n); assert.equal(await pg.locator('#nokeep:visible').count(), n === 'keep' ? 1 : 0, n); assert.deepEqual(pg.errors.filter(e => !/webp/i.test(e)), [], n); await pg.context().close(); }
  // the place to keep is lost in the middle of the game: the cloud appears then, and the game goes on
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); assert.equal(await pg.locator('#nokeep:visible').count(), 0);
  await pg.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; }); await doCare(pg, 'diaper', 'tap'); await pg.waitForSelector('#nokeep', { state: 'visible', timeout: 5000 }); assert.notEqual((await state(pg)).want, 'diaper'); await pg.context().close();
});

test('CA-39: three languages, nothing outside, no error', { timeout: 60000 }, async () => {
  const all = {};
  for (const locale of ['pt-BR', 'en-US', 'es-ES']) {
    const pg = await withBaby({ day: 2, nights: 1, asleep: true, want: null }, { locale }), list = all[locale] = [];
    const names = async sel => list.push(...await pg.evaluate(s => [...document.querySelectorAll(s)].map(b => b.getAttribute('aria-label') || b.textContent.trim()), sel));
    await names('#tray button'); await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'name'); await names('#tray button, #tray input, #sun, [role=img]'); assert.match(await pg.title(), /^Nana Neném — /);
    await wait(800); await pg.click('#later'); await until(pg, () => window.__game.state().screen === 'room'); await names('#tray button'); assert.ok(list.every(Boolean), locale + ' has a button without a name: ' + list);
    assert.deepEqual(pg.errors, []); assert.deepEqual(pg.outside, []); assert.deepEqual(await pg.evaluate(() => window.__csp), []); await pg.context().close();
  }
  const [pt, en, es] = Object.values(all); assert.ok(pt.length >= 15 && en.length === pt.length && es.length === pt.length, [pt.length, en.length, es.length].join());
  pt.forEach((n, i) => assert.ok(en[i] !== n && es[i] !== en[i], 'the same in two languages: ' + [n, en[i], es[i]]));
});

test('CA-40: three babies: three cards and no room for another', { timeout: 60000 }, async () => {
  const pg = await withBaby([SECOND, SECOND, Object.assign({}, SECOND, { want: 'diaper' })], { stay: true }); assert.equal(await pg.locator('.baby-card').count(), 3); assert.equal(await pg.locator('#new:visible').count(), 0);
  await pg.click('.baby-card >> nth=0'); await until(pg, () => window.__game.state().screen === 'room'); assert.equal((await state(pg)).baby.id, 'b2', 'the last visited is not the first'); await pg.context().close();
});

// --- found by the review of the screen ---
test('CA-42: the name being written survives the keyboard and the turning of the device', { timeout: 60000 }, async () => {
  const pg = await withBaby({ day: 2, nights: 1, plant: 2, asleep: true, want: null }); await pg.click('#more'); await until(pg, () => window.__game.state().screen === 'name'); await wait(800);
  await pg.click('#name'); await pg.keyboard.type('Zu'); await pg.setViewportSize({ width: 390, height: 520 }); await wait(300); await pg.keyboard.type('zu'); assert.equal(await pg.inputValue('#name'), 'Zuzu');
  const cut = () => pg.evaluate(() => ['#name', '#nameok'].some(q => { const b = document.querySelector(q).getBoundingClientRect(); return b.top < 0 || b.bottom > innerHeight || b.left < 0 || b.right > innerWidth; })); assert.equal(await cut(), false, 'the field is out of the screen');
  await pg.setViewportSize({ width: 844, height: 390 }); await wait(300); assert.equal(await pg.inputValue('#name'), 'Zuzu'); assert.equal(await cut(), false); await pg.click('#nameok'); await until(pg, () => window.__game.state().baby.name === 'Zuzu'); await pg.context().close();
});

test('CA-43: on a low screen lying down the drawer never covers the sun nor his face', { timeout: 90000 }, async () => {
  for (const [width, height] of [[568, 320], [740, 300], [844, 340], [667, 375]]) {
    const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' }), { viewport: { width, height }, calm: true }); await wait(500);
    const q = await pg.evaluate(() => { const b = e => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; }; return { sky: b(document.querySelector('#sky')), tray: b(document.querySelector('#tray')), face: window.__game.face(), all: [...document.querySelectorAll('#tray button')].map(b), H: innerHeight }; });
    const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0, tag = width + 'x' + height; assert.equal(q.all.length, 3);
    assert.ok(!over(q.sky, q.tray), tag + ' the drawer is over the sun'); assert.ok(!over(q.face, q.tray), tag + ' the drawer is over his face'); assert.ok(q.tray.bottom <= q.H); for (const b of q.all) assert.ok(b.right - b.left >= 60 && b.bottom - b.top >= 60 && b.bottom <= q.tray.bottom && b.top >= q.tray.top, tag + ' button'); await pg.context().close();
  }
});

test('CA-44: a finger resting on the screen stops neither the game nor the help', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' }), { touch: true }), cdp = await pg.context().newCDPSession(pg), rest = { x: 12, y: 500, id: 1 };
  const go = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints }); await go('touchStart', [rest]);
  await until(pg, () => window.__game.state().balloon, null, 11000); await until(pg, () => window.__game.state().hand, null, 11000);
  const p = await at(pg, 'care-diaper'); await go('touchStart', [rest, { x: p.x, y: p.y, id: 2 }]); await wait(80); await go('touchEnd', [{ x: p.x, y: p.y, id: 2 }]); await until(pg, () => window.__game.state().care === 'diaper', null, 3000);
  await until(pg, () => !window.__game.state().busy); const t = await at(pg, 'thing'); await go('touchStart', [rest, { x: t.x, y: t.y, id: 3 }]); await wait(80); await go('touchEnd', [{ x: t.x, y: t.y, id: 3 }]); await until(pg, () => window.__game.state().step === 1, null, 5000); await go('touchEnd', []); await pg.context().close();
});

test('CA-45: each of the three folds shows on him', { timeout: 60000 }, async () => {
  const pg = await open({ calm: true }); await pg.click('#new'); await until(pg, () => window.__game.state().screen === 'arrive'); await wait(900); const shots = [];
  const shot = async () => { const q = await pg.evaluate(() => window.__baby.box()); shots.push((await pg.screenshot({ clip: { x: q.left, y: q.top, width: q.right - q.left, height: q.bottom - q.top } })).toString('base64')); };
  await pg.evaluate(() => { document.head.insertAdjacentHTML('beforeend', '<style>#under, #hand, #tray { visibility: hidden !important; }</style>'); }); await shot();
  for (let i = 0; i < 3; i++) { await pg.evaluate(() => document.querySelector('#go').click()); await until(pg, n => window.__game.state().tips === n || window.__game.state().screen === 'colors', i + 1); await wait(700); await shot(); }
  const part = await pg.evaluate(async list => {
    const all = []; for (const s of list) { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 100; c.height = 180; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 100, 180); all.push(g.getImageData(0, 0, 100, 180).data); }
    return [1, 2, 3].map(k => { let n = 0; for (let i = 0; i < all[k].length; i += 4) if (Math.abs(all[k][i] - all[k - 1][i]) + Math.abs(all[k][i + 1] - all[k - 1][i + 1]) + Math.abs(all[k][i + 2] - all[k - 1][i + 2]) > 24) n++; return n / 18000; });
  }, shots);
  assert.ok(part.every(v => v > .1), 'how much of him changes at each fold: ' + part.map(v => v.toFixed(3))); await pg.context().close();
});

test('CA-46: two quick taps on the sun of the morning do not skip the name', { timeout: 60000 }, async () => {
  for (const [width, height] of SIZES) { const pg = await withBaby({ day: 2, nights: 1, plant: 2, asleep: true, want: null }, { viewport: { width, height } }), p = await at(pg, 'more'); await tap(pg, p); await wait(120); await tap(pg, p); await wait(500); assert.equal((await state(pg)).screen, 'name', width + 'x' + height); await wait(400); await pg.click('#later'); await until(pg, () => window.__game.state().screen === 'room'); await pg.context().close(); }
});

// --- part C: the small findings of the review ---
test('CA-47: every colour is kept at once, the dice too', { timeout: 60000 }, async () => {
  const pg = await open(); await arrive(pg); await pg.click('.blanket >> nth=2'); await untilKept(pg, async () => { const k = await window.BabyKeep.open(), l = await k.list(), b = (await k.load(l[0].id)).baby; return b.blanket === 2 && b.skin === 0; }); await pg.click('.skin >> nth=1');
  const kept = want => untilKept(pg, async w => { const k = await window.BabyKeep.open(), l = await k.list(), b = (await k.load(l[0].id)).baby; return w ? b.blanket === w[0] && b.skin === w[1] : b.blanket + '.' + b.skin; }, want); await kept([2, 1]);
  await pg.click('.bn-casa'); await until(pg, () => window.__game.state().screen === 'start'); assert.equal(await pg.locator('.baby-card').count(), 1); await pg.context().close();
  const two = await open(); await arrive(two); let seen = null; for (let i = 0; i < 12 && !seen; i++) { await two.click('#dice'); const s = await state(two); if (s.baby.blanket + s.baby.skin > 0) seen = [s.baby.blanket, s.baby.skin]; } assert.ok(seen);
  await untilKept(two, async w => { const k = await window.BabyKeep.open(), l = await k.list(), b = (await k.load(l[0].id)).baby; return b.blanket === w[0] && b.skin === w[1]; }, seen); await two.context().close();
});

test('CA-48: on the first day the drawer has 1, 2, 3 cares on the mat, whatever he asks', { timeout: 60000 }, async () => {
  for (const [today, want, feeds, size] of [[0, 'feed', 0, 1], [2, 'feed', 1, 2], [2, 'diaper', 1, 2], [3, 'feed', 0, 3], [3, 'diaper', 2, 3], [4, 'feed', 1, 3], [4, 'diaper', 2, 3]]) {
    const pg = await withBaby({ today, want, feeds }), s = await state(pg); assert.equal(s.place, 'mat'); assert.equal(s.tray.length, size, 'asks ' + today + ', wants ' + want + ': ' + s.tray); assert.ok(s.tray.includes(want)); await pg.context().close();
  }
});

test('CA-49: a long name is whole on the card and at night', { timeout: 120000 }, async () => {
  const whole = () => { const e = [...document.querySelectorAll('.baby-card span, #who')].filter(x => x.getBoundingClientRect().width > 0)[0], b = e.getBoundingClientRect(), c = (e.closest('.baby-card') || document.documentElement).getBoundingClientRect(), s = getComputedStyle(e); return { fits: e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1, dots: s.textOverflow === 'ellipsis' && s.whiteSpace === 'nowrap', inside: b.left >= c.left - 1 && b.right <= c.right + 1 && b.top >= c.top - 1 && b.bottom <= c.bottom + 1, size: parseFloat(s.fontSize), lines: Math.round((e.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)) / (parseFloat(s.fontSize) * 1.15)), box: { left: b.left, top: b.top, right: b.right, bottom: b.bottom }, text: e.textContent }; };
  for (const [width, height] of SIZES.concat([[568, 320]])) for (const name of ['Maria Eduarda', 'Estrelinha da Manhã', 'M'.repeat(20), '🦄'.repeat(10)]) {
    const pg = await withBaby({ day: 2, nights: 1, asleep: true, want: null, name }, { viewport: { width, height }, calm: true, stay: true }), tag = width + 'x' + height + ' ' + name + ': '; await wait(300);
    let r = await pg.evaluate(whole); assert.equal(r.text, name); assert.ok(r.fits && !r.dots && r.inside && r.size >= 10 && r.lines <= (/^[M🦄]/u.test(name) ? 3 : 2), tag + 'card ' + JSON.stringify(r));
    await pg.click('.baby-card'); await until(pg, () => window.__game.state().screen === 'night'); await wait(600); r = await pg.evaluate(whole); const f = await pg.evaluate(() => window.__game.face());
    assert.equal(r.text, name); assert.ok(r.fits && !r.dots && r.inside && r.size >= 12 && r.lines <= (/^🦄/u.test(name) ? 3 : 2), tag + 'night ' + JSON.stringify(r)); assert.ok(!(Math.min(r.box.right, f.right) - Math.max(r.box.left, f.left) > 1 && Math.min(r.box.bottom, f.bottom) - Math.max(r.box.top, f.top) > 1), tag + 'over the face'); await pg.context().close();
  }
});

test('CA-50: without WebGL the skin chosen shows on the mat', { timeout: 60000 }, async () => {
  const pg = await open({ calm: true, before: p => p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; }) }); await arrive(pg);
  const cheek = async () => { const f = await pg.evaluate(() => window.__game.face()), x = f.left + (f.right - f.left) * .3, y = f.top + (f.bottom - f.top) * .72, png = (await pg.screenshot({ clip: { x: x - 4, y: y - 4, width: 8, height: 8 } })).toString('base64'); return pg.evaluate(async src => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 1, 1); return Array.from(g.getImageData(0, 0, 1, 1).data).slice(0, 3); }, png); };
  const a = await cheek(); await pg.click('.skin >> nth=2'); await wait(300); const b = await cheek(); assert.ok(a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0) > 60, 'the cheek: ' + JSON.stringify([a, b]));
  await pg.click('#ok'); await until(pg, () => window.__game.state().screen === 'room'); await wait(700); const c = await cheek(); assert.ok(b.reduce((t, v, i) => t + Math.abs(v - c[i]), 0) < 40, 'in the room: ' + JSON.stringify([b, c])); await pg.context().close();
  const two = await withBaby(Object.assign({}, SECOND, { want: 'diaper', skin: 2 }), { calm: true, before: p => p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; }) });
  await tap(two, await at(two, 'care-diaper')); await until(two, () => window.__game.state().care === 'diaper' && !window.__game.state().busy); await wait(900); const f = await two.evaluate(() => window.__game.face()), x = f.left + (f.right - f.left) * .3, y = f.top + (f.bottom - f.top) * .72, png = (await two.screenshot({ clip: { x: x - 4, y: y - 4, width: 8, height: 8 } })).toString('base64');
  const d = await two.evaluate(async src => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 1, 1); return Array.from(g.getImageData(0, 0, 1, 1).data).slice(0, 3); }, png); assert.ok(d[0] < 190 && d[0] > d[2], 'on the changer the cheek is ' + d); await two.context().close();
});

for (const [width, height] of SIZES.concat([[568, 320]])) test('CA-51: ' + width + ' x ' + height + ': the cloud of "not keeping" covers nothing', { timeout: 120000 }, async () => {
  const boxes = () => { const b = e => { const r = e.getBoundingClientRect(); return { n: e.id || e.className, left: r.left, top: r.top, right: r.right, bottom: r.bottom }; }, seen = e => e && !e.hidden && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden'; const f = window.__game.face(); return { cloud: b(document.querySelector('#nokeep')), shown: seen(document.querySelector('#nokeep')), rest: ['#tray', '#sky', '#balloon', '#who', '.bn-casa', '.bn-sair', '.bolinho-nav'].map(q => document.querySelector(q)).filter(seen).map(b).concat(f ? [Object.assign({ n: 'face' }, f)] : []), W: innerWidth, H: innerHeight }; };
  const check = (r, tag) => { assert.ok(r.shown, tag + 'no cloud'); const c = r.cloud; assert.ok(c.left >= 0 && c.top >= 0 && c.right <= r.W && c.bottom <= r.H, tag + 'cut'); for (const x of r.rest) assert.ok(!(Math.min(c.right, x.right) - Math.max(c.left, x.left) > 0 && Math.min(c.bottom, x.bottom) - Math.max(c.top, x.top) > 0), tag + 'over ' + x.n); return r.rest.map(x => x.n); };
  {
    const tag = width + 'x' + height + ' ', v = { viewport: { width, height }, calm: true }; let pg = await withBaby(Object.assign({}, SECOND, { want: 'feed', name: 'Estrelinha da Manhã' }), v);
    await pg.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; }); await doCare(pg, 'feed', 'tap'); await pg.waitForSelector('#nokeep', { state: 'visible', timeout: 5000 });
    await until(pg, () => window.__game.state().balloon, null, 12000); let seen = check(await pg.evaluate(boxes), tag + 'lap: '); assert.ok(seen.includes('balloon') && seen.includes('tray') && seen.includes('face'), tag + seen);
    await doCare(pg, 'lap', 'tap'); await until(pg, () => window.__game.state().balloon && window.__game.state().place === 'mat', null, 12000); seen = check(await pg.evaluate(boxes), tag + 'mat: '); assert.ok(seen.includes('balloon') && seen.includes('sky'), tag + seen); await pg.context().close();
    pg = await withBaby(Object.assign({}, SECOND, { want: 'rock', today: 5, name: 'Estrelinha da Manhã' }), v); await pg.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    await doCare(pg, 'rock', 'tap'); await until(pg, () => window.__game.state().screen === 'night'); await pg.waitForSelector('#nokeep', { state: 'visible', timeout: 5000 }); await wait(500); seen = check(await pg.evaluate(boxes), tag + 'night: '); assert.ok(seen.includes('who') && seen.includes('tray'), tag + seen); await pg.context().close();
  }
});

test('CA-52: two windows never make a fourth baby', { timeout: 60000 }, async () => {
  const one = await withBaby([SECOND, SECOND], { stay: true }), two = await open({ ctx: one.context() }); assert.equal(await two.locator('.baby-card').count(), 2);
  for (const pg of [one, two]) { await pg.bringToFront(); await pg.click('#new'); await until(pg, () => window.__game.state().screen === 'arrive'); }
  await one.bringToFront(); for (let i = 0; i < 3; i++) { await until(one, n => window.__game.state().tips === n && !window.__game.state().busy, i); await tap(one, await at(one, 'tip')); } await until(one, () => window.__game.state().screen === 'colors'); await untilKept(one, async () => (await (await window.BabyKeep.open()).list()).length === 3);
  await two.bringToFront(); await two.evaluate(() => { window.__seen = []; setInterval(() => { const s = window.__game.state().screen; if (window.__seen.indexOf(s) < 0) window.__seen.push(s); }, 10); }); for (let i = 0; i < 3; i++) { await until(two, n => window.__game.state().tips === n && !window.__game.state().busy, i); await tap(two, await at(two, 'tip')); } await until(two, () => window.__game.state().screen === 'start');
  assert.ok(!(await two.evaluate(() => window.__seen)).includes('colors'), 'the colours of a baby that was not kept'); assert.equal((await saved(two)).length, 3); assert.equal(await two.locator('.baby-card').count(), 3); assert.equal(await two.locator('#new').count(), 0); await one.context().close();
  // a baby of a newer game has his place too
  const pg = await withBaby([SECOND, SECOND], { stay: true }); await pg.evaluate(() => new Promise((ok, bad) => { const r = indexedDB.open(window.BabyKeep.NAME); r.onsuccess = () => { const d = r.result, tx = d.transaction('babies', 'readwrite'); tx.objectStore('babies').put({ id: 'new', format: 99, seen: 1 }); tx.oncomplete = () => { d.close(); ok(); }; tx.onerror = bad; }; }));
  await pg.reload(); await ready(pg); assert.equal(await pg.locator('.baby-card').count(), 2); assert.equal(await pg.locator('#new').count(), 0); assert.equal(await pg.locator('#renew:visible').count(), 1, 'no way out'); await pg.context().close();
});

test('CA-53: cloth or bottle is chosen at the start of the step; let go, the step goes back', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' })); await tap(pg, await at(pg, 'care-feed')); await until(pg, () => window.__game.state().step === 1 && !window.__game.state().busy);
  await drag(pg, await at(pg, 'thing'), await at(pg, 'goal'), false); await until(pg, () => window.__game.state().at > .45); await pg.mouse.up(); await until(pg, () => window.__game.state().at === 0, null, 1000); let s = await state(pg); assert.equal(s.step, 1); assert.equal(s.place, 'lap');
  await tap(pg, await at(pg, 'thing')); await until(pg, () => window.__game.state().at > .3); const o = await at(pg, 'other'); await pg.mouse.move(o.x, o.y); await pg.mouse.down(); await wait(60); s = await state(pg); await pg.mouse.up();
  assert.ok(s.at > .3, 'the step went back to ' + s.at); await until(pg, () => window.__game.state().step === 2); assert.equal((await state(pg)).place, 'nurse'); await pg.context().close();
  const feed = async () => { const q = await withBaby(Object.assign({}, SECOND, { want: 'feed' })); await tap(q, await at(q, 'care-feed')); await until(q, () => window.__game.state().step === 1 && !window.__game.state().busy); return q; };
  let q = await feed(); await tap(q, await at(q, 'other')); await until(q, () => window.__game.state().at > .3); const c = await at(q, 'thing'); await q.mouse.move(c.x, c.y); await q.mouse.down(); await wait(60); await q.mouse.up(); await until(q, () => window.__game.state().step === 2); assert.equal((await state(q)).place, 'suckle', 'the bottle was chosen first'); await q.context().close();
  q = await feed(); await q.evaluate(() => { document.querySelector('#go').click(); document.querySelector('#other').click(); }); await until(q, () => window.__game.state().step === 2); assert.equal((await state(q)).place, 'nurse', 'both in the same instant: the first one'); await q.context().close();
  q = await feed(); await drag(q, await at(q, 'other'), await at(q, 'goal'), false); await until(q, () => window.__game.state().at > .5); await q.mouse.up(); await wait(120); assert.ok((await state(q)).at > 0, 'it is not on its way back'); await tap(q, await at(q, 'thing')); await until(q, () => window.__game.state().step === 2, null, 5000); assert.equal((await state(q)).place, 'nurse', 'the tap on the way back'); await q.context().close();
});

test('CA-54: by keys alone the focus follows the folds to the colours', { timeout: 60000 }, async () => {
  const pg = await open(); await tabTo(pg, '#new'); await pg.keyboard.press('Enter'); await until(pg, () => window.__game.state().screen === 'arrive'); await tabTo(pg, '#go');
  for (let i = 0; i < 3; i++) { await pg.keyboard.press('Enter'); await until(pg, n => (window.__game.state().tips === n || window.__game.state().screen === 'colors') && !window.__game.state().busy, i + 1); await wait(100); const f = await pg.evaluate(() => { const e = document.activeElement; return e.id || e.className; }); if (i < 2) assert.equal(f, 'go', 'after fold ' + (i + 1) + ' the focus is on ' + f); else assert.ok(await pg.evaluate(() => document.querySelector('#tray').contains(document.activeElement)), 'at the colours the focus is on ' + f); }
  await pg.context().close();
});

test('CA-55: what glows is what he asks for, and then the thing of the step', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'diaper' })); await until(pg, () => window.__game.state().glow, null, 16000); assert.deepEqual(await pg.evaluate(() => [...document.querySelectorAll('#tray .glow')].map(e => e.id)), ['care-diaper']);
  await tap(pg, await at(pg, 'care-diaper')); await until(pg, () => window.__game.state().care === 'diaper' && !window.__game.state().busy); await until(pg, () => !!document.querySelector('#go.glow'), null, 4000); assert.equal(await pg.evaluate(() => getComputedStyle(document.querySelector('#go')).backgroundColor), 'rgba(0, 0, 0, 0)', 'a yellow square behind the nappy');
  await tap(pg, await at(pg, 'thing')); await until(pg, () => window.__game.state().step === 1 && !window.__game.state().busy);
  await until(pg, () => !!document.querySelector('#go.glow'), null, 4000); assert.equal(await pg.locator('.glow').count(), 1); await pg.context().close();
});

test('CA-56: to the shoulder, let go halfway: back to the start, still in the lap', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'lap' })); await until(pg, () => window.__game.state().place === 'lap' && !window.__game.state().busy); await drag(pg, await at(pg, 'care-lap'), await at(pg, 'goal'), false);
  await until(pg, () => window.__game.state().at > .4); let s = await state(pg); assert.equal(s.care, 'lap'); assert.equal(s.step, 0); await pg.mouse.up(); await until(pg, () => window.__game.state().at === 0, null, 1500); s = await state(pg); assert.equal(s.place, 'lap'); assert.equal(s.want, 'lap'); assert.equal(s.care, null); await pg.context().close();
});

// --- slice 2, part A: the blanket really folds (spec docs/specs/bebe-fatia-2.md, CA-57 to CA-61) ---
const fold = pg => pg.evaluate(() => window.__game.fold());
const toArrive = async opts => { const pg = await open(opts); await pg.click('#new'); await until(pg, () => window.__game.state().screen === 'arrive'); await wait(900); await pg.evaluate(() => { document.head.insertAdjacentHTML('beforeend', '<style>#under, #hand { opacity: 0 !important; }</style>'); }); return pg; };        // out of the pictures, still under the finger
// how much of a small square of the screen changed between two pictures, and the colour in the middle of another
const square = async (pg, p, side = 56) => (await pg.screenshot({ clip: { x: Math.round(p.x - side / 2), y: Math.round(p.y - side / 2), width: side, height: side } })).toString('base64');
const changed = (pg, a, b) => pg.evaluate(async ([a, b]) => { const data = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; }; const p = await data(a), q = await data(b); let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 30) n++; return n / (p.length / 4); }, [a, b]);
const colour = (pg, a) => pg.evaluate(async a => { const i = new Image(); i.src = 'data:image/png;base64,' + a; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 1, 1); return Array.from(g.getImageData(0, 0, 1, 1).data).slice(0, 3); }, a);
// a point of the corner of the blanket that the tip button sits on, a little towards him
const inCorner = async pg => { const t = await at(pg, 'tip'), g = await at(pg, 'baby'), d = Math.hypot(g.x - t.x, g.y - t.y); return { x: t.x + (g.x - t.x) / d * 34, y: t.y + (g.y - t.y) / d * 34 }; };
const legs = async pg => { const q = await pg.evaluate(() => window.__baby.box()); return { x: (q.left + q.right) / 2, y: q.top + (q.bottom - q.top) * 1060 / 1400 }; };
const green = c => c[1] > c[0] + 12 && c[1] > c[2];

test('CA-57: in the middle of a fold the corner has left the mat and his legs still show; at the end the blanket covers them', { timeout: 60000 }, async () => {
  const pg = await toArrive(), c = await inCorner(pg), l = await legs(pg), before = await square(pg, c); assert.ok(green(await colour(pg, await square(pg, l, 8))), 'his legs are not green at the start');
  const t = await at(pg, 'tip'), g = await at(pg, 'baby'); await pg.mouse.move(t.x, t.y); await pg.mouse.down(); await pg.mouse.move(t.x + (g.x - t.x) * .35, t.y + (g.y - t.y) * .35, { steps: 8 }); await wait(250);
  const f = await fold(pg); assert.ok(f.angle > 60 && f.angle < 115, 'with the tip standing the angle is ' + f.angle); assert.ok(await changed(pg, before, await square(pg, c)) > .02, 'the corner is still lying on the mat'); assert.ok(green(await colour(pg, await square(pg, l, 8))), 'his legs are covered before the tip gets there');
  await pg.mouse.move(g.x, g.y, { steps: 8 }); await until(pg, () => window.__game.state().tips === 1 && !window.__game.state().busy); await pg.mouse.up(); await wait(200);
  assert.ok(await changed(pg, before, await square(pg, c)) > .02, 'the corner came back to the mat'); assert.ok(!green(await colour(pg, await square(pg, l, 8))), 'his legs still show after the fold'); await pg.context().close();
});

test('CA-58: each fold turns the tip from lying to landed, and the new drawing waits for it', { timeout: 60000 }, async () => {
  const pg = await toArrive();
  for (let n = 0; n < 3; n++) {
    await until(pg, k => window.__game.state().tips === k && !window.__game.state().busy, n);
    const r = await pg.evaluate(k => new Promise(ok => { const list = [], t0 = performance.now(); document.querySelector('#go').click(); const f = () => { const s = window.__game.state(), q = window.__game.fold(); if (s.tips !== k) { ok({ list, ms: performance.now() - t0 }); return; } list.push([q.angle, q.next, q.flap]); requestAnimationFrame(f); }; f(); }), n);
    const angles = r.list.map(x => x[0]); assert.ok(angles.length > 20, 'only ' + angles.length + ' frames'); assert.ok(angles.every((a, i) => !i || a >= angles[i - 1] - .01), 'fold ' + (n + 1) + ' went back'); assert.ok(Math.max(...angles) > 170, 'fold ' + (n + 1) + ' reached ' + Math.max(...angles));
    assert.ok(r.list.every(x => x[0] >= 90 || x[1] === 0), 'the new drawing came before the tip was over him'); assert.ok(r.list.some(x => x[2] > .9 && x[0] > 30 && x[0] < 150), 'no tip in the air'); assert.ok(r.ms > 900 && r.ms < 1600, 'fold ' + (n + 1) + ' took ' + Math.round(r.ms) + ' ms');
  }
  await pg.context().close();
});

test('CA-59: the tip follows the finger, stays with it, and lies down again when let go', { timeout: 60000 }, async () => {
  const pg = await toArrive(), t = await at(pg, 'tip'), g = await at(pg, 'baby'); await pg.mouse.move(t.x, t.y); await pg.mouse.down(); await pg.mouse.move(t.x + (g.x - t.x) * .5, t.y + (g.y - t.y) * .5, { steps: 8 }); await wait(200);
  const a = (await fold(pg)).angle; await wait(400); const b = (await fold(pg)).angle; assert.ok(a > 40 && a < 140, 'half way: ' + a); assert.ok(Math.abs(a - b) < 2, 'it moved alone: ' + [a, b]);
  await pg.mouse.move(t.x + (g.x - t.x) * .25, t.y + (g.y - t.y) * .25, { steps: 4 }); await wait(150); assert.ok((await fold(pg)).angle < a - 10, 'it does not come back with the finger');
  await pg.mouse.up(); await until(pg, () => window.__game.fold().angle === 0, null, 1000); const s = await state(pg); assert.equal(s.tips, 0); assert.equal(s.screen, 'arrive'); assert.deepEqual(await saved(pg), []); await pg.context().close();
});

test('CA-60: with less motion asked the tip does not turn and the drawing fades in', { timeout: 60000 }, async () => {
  const pg = await toArrive({ calm: true });
  const r = await pg.evaluate(() => new Promise(ok => { const list = [], t0 = performance.now(); document.querySelector('#go').click(); const f = () => { const s = window.__game.state(), q = window.__game.fold(); if (s.tips !== 0) { ok({ list, ms: performance.now() - t0 }); return; } list.push([q.angle, q.next, q.flap]); requestAnimationFrame(f); }; f(); }));
  assert.ok(r.list.every(x => x[0] === 0 && x[2] === 0), 'the tip turned'); assert.ok(new Set(r.list.map(x => x[1]).filter(v => v > .05 && v < .95)).size >= 3, 'no fading: ' + r.list.map(x => x[1].toFixed(2))); assert.ok(r.ms < 500, 'it took ' + Math.round(r.ms)); await pg.context().close();
});

test('CA-61: a folded corner is no longer on the mat, and the next one still is', { timeout: 60000 }, async () => {
  const pg = await toArrive(), first = [];
  for (let n = 0; n < 3; n++) { await until(pg, k => window.__game.state().tips === k && !window.__game.state().busy, n); await wait(350); const c = await inCorner(pg); first.push([c, await square(pg, c)]); if (n) assert.ok(await changed(pg, first[n][1], await square(pg, c)) < .01); await pg.evaluate(() => document.querySelector('#go').click()); if (n < 2) { await until(pg, k => window.__game.state().tips === k && !window.__game.state().busy, n + 1); await wait(350); assert.ok(await changed(pg, first[n][1], await square(pg, first[n][0])) > .02, 'corner ' + (n + 1) + ' is still on the mat'); } }
  await until(pg, () => window.__game.state().screen === 'colors'); await wait(500); const f = await fold(pg); assert.equal(f.n, 3); assert.equal(f.flap, 0); assert.equal(f.angle, 0); await pg.context().close();
});

// --- found by the review of the fold ---
test('CA-72: after the arrival the open blanket of the room is whole', { timeout: 60000 }, async () => {
  const pg = await open(); await toRoom(pg); await wait(600);
  const r = await pg.evaluate(() => ({ clip: getComputedStyle(document.querySelector('#blanket')).clipPath, tips: [...document.querySelectorAll('.flap')].filter(e => getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > 0).length, baby: getComputedStyle(document.querySelector('#baby')).clipPath }));
  assert.deepEqual(r, { clip: 'none', tips: 0, baby: 'none' }); await pg.context().close();
});

test('CA-73: no tip ever passes over his face or his fists', { timeout: 120000 }, async () => {
  for (const [width, height] of [[320, 568], [390, 844], [568, 320], [768, 1024]]) {
    const pg = await toArrive({ viewport: { width, height } });
    for (let n = 0; n < 3; n++) {
      await until(pg, k => window.__game.state().tips === k && !window.__game.state().busy, n);
      const worst = await pg.evaluate(k => new Promise(ok => { let low = 1e9; const face = window.__game.face(); document.querySelector('#go').click(); const f = () => { if (window.__game.state().tips !== k) { ok(low - face.bottom); return; } for (const e of document.querySelectorAll('#flap0, #flap1, #flap2')) if (getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > .05) { const r = e.getBoundingClientRect(); if (r.width > 2 && r.left < face.right + 40 && r.right > face.left - 40) low = Math.min(low, r.top); } requestAnimationFrame(f); }; f(); }), n);
      assert.ok(worst >= -1, width + 'x' + height + ', fold ' + (n + 1) + ': a tip goes ' + Math.round(-worst) + ' points into his face');
    }
    await pg.context().close();
  }
});

test('CA-74: dragged fast, the tip still lands and the drawing still fades in', { timeout: 60000 }, async () => {
  const pg = await toArrive(), t = await at(pg, 'tip'), g = await at(pg, 'baby');
  await pg.evaluate(() => { window.__f = []; const f = () => { const s = window.__game.state(), q = window.__game.fold(); window.__f.push([performance.now(), s.tips, q.angle, q.next]); if (window.__f.length < 400) requestAnimationFrame(f); }; f(); });
  await pg.mouse.move(t.x, t.y); await pg.mouse.down(); await pg.mouse.move(g.x, g.y, { steps: 3 }); await until(pg, () => window.__game.state().tips === 1); await pg.mouse.up();
  const list = (await pg.evaluate(() => window.__f)).filter(x => x[1] === 0 && x[2] > 0), fades = new Set(list.map(x => x[3].toFixed(2)).filter(v => v > .03 && v < .97)), angles = new Set(list.map(x => Math.round(x[2] / 10)));
  assert.ok(angles.size >= 8, 'the tip jumped: ' + [...angles]); assert.ok(fades.size >= 5, 'the drawing popped in: ' + [...fades]); assert.ok(list[list.length - 1][0] - list[0][0] > 380, 'the fold took ' + Math.round(list[list.length - 1][0] - list[0][0]) + ' ms');
  assert.ok(list.every((x, i) => !i || x[2] >= list[i - 1][2] - .01), 'the tip went back'); await pg.context().close();
});

test('CA-75: while the drawing fades in nothing turns darker than before and after', { timeout: 90000 }, async () => {
  for (const calm of [false, true]) {
    const pg = await toArrive({ calm }), l = await legs(pg), lum = c => .3 * c[0] + .59 * c[1] + .11 * c[2], before = lum(await colour(pg, await square(pg, l, 8))), seen = [];
    await pg.evaluate(() => document.querySelector('#go').click()); for (let i = 0; i < 40 && (await state(pg)).tips === 0; i++) seen.push(lum(await colour(pg, await square(pg, l, 8))));
    await wait(500); const after = lum(await colour(pg, await square(pg, l, 8))); assert.ok(seen.length >= 3, 'only ' + seen.length + ' pictures'); assert.ok(Math.min(...seen) >= Math.min(before, after) - 10, (calm ? 'calm: ' : '') + 'it got dark: ' + seen.map(Math.round) + ' between ' + Math.round(before) + ' and ' + Math.round(after)); await pg.context().close();
  }
});

test('CA-76: the tip really turns on the screen, and at the end only the bundle is left', { timeout: 60000 }, async () => {
  const pg = await toArrive();
  for (let n = 0; n < 3; n++) {
    await until(pg, k => window.__game.state().tips === k && !window.__game.state().busy, n);
    const r = await pg.evaluate(k => new Promise(ok => { const e = document.querySelector('#flap' + k), list = []; document.querySelector('#go').click(); const f = () => { if (window.__game.state().tips !== k) { ok(list); return; } const b = e.getBoundingClientRect(), q = window.__game.fold(); if (q.flap > .9) list.push([q.angle, k ? b.width : b.height]); requestAnimationFrame(f); }; f(); }), n);
    const flat = r.filter(x => x[0] < 8).map(x => x[1]), edge = r.filter(x => x[0] > 75 && x[0] < 105).map(x => x[1]); assert.ok(flat.length && edge.length, 'fold ' + (n + 1) + ': no pictures of the tip lying and standing'); assert.ok(Math.min(...edge) < Math.max(...flat) * .45, 'fold ' + (n + 1) + ': standing, the tip is as big as lying: ' + [Math.round(Math.max(...flat)), Math.round(Math.min(...edge))]);
  }
  await until(pg, () => window.__game.state().screen === 'colors'); await wait(500);
  assert.deepEqual(await pg.evaluate(() => [[...document.querySelectorAll('.flap, #wrap2')].filter(e => getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > 0).length, getComputedStyle(document.querySelector('#wrap')).clipPath]), [0, 'none']); await pg.context().close();
});

// --- slice 2, part C: the music follows the sky (CA-69, CA-70) ---
test('CA-69 and CA-70: songs of the day by day, lullabies when the sun has turned into the moon, and back', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' }), { music: true }), now = () => pg.evaluate(() => { const m = window.Trilha.musica(); return m && [m.g, m.a]; });
  assert.equal((await now())[0], 'day'); assert.equal((await state(pg)).music, 'day'); assert.equal(await pg.locator('.trilha').count(), 1, 'no player of the house');
  await pg.focus('#sun'); await pg.keyboard.press('End'); await until(pg, () => window.__game.state().want === 'rock'); await until(pg, () => window.Trilha.musica().g === 'night', null, 4000); const a = await now(); assert.match(a[1], /musicas\//);
  await pg.keyboard.press('Home'); await until(pg, () => window.__game.state().want !== 'rock'); await until(pg, () => window.Trilha.musica().g === 'day', null, 4000);
  await until(pg, () => window.Trilha._audio.volume > .38, null, 5000);        // the song of the day is whole again
  const quiet = await pg.evaluate(() => new Promise(ok => { const list = []; const f = () => { list.push(window.Trilha._audio.volume); if (list.length < 90) requestAnimationFrame(f); else ok(list); }; document.querySelector('#sun').focus(); document.querySelector('#sun').dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })); f(); }));
  const low = quiet.indexOf(Math.min(...quiet)), top = Math.max(...quiet), mid = l => new Set(l.map(v => v.toFixed(2)).filter(v => v > top * .08 && v < top * .92)).size;
  assert.ok(Math.min(...quiet) < .05 && mid(quiet.slice(0, low)) >= 3 && mid(quiet.slice(low)) >= 3, 'the song does not go down and come up softly: ' + quiet.map(v => v.toFixed(2)).join(' ')); await pg.context().close();
});

// --- found by the review of the shelf and the music ---
test('CA-77: back at the start in the middle of a change of song, the song is whole again', { timeout: 60000 }, async () => {
  const pg = await withBaby({ day: 2, nights: 1, asleep: true, want: null, name: 'Lua' }, { music: true, stay: true }); await until(pg, () => window.Trilha._audio.volume > .38, null, 5000);
  await pg.click('.baby-card'); await until(pg, () => window.__game.state().screen === 'night'); await wait(350); assert.ok(await pg.evaluate(() => window.Trilha._audio.volume) < .38, 'the song is not changing yet'); await pg.click('#bye'); await until(pg, () => window.__game.state().screen === 'start');
  await until(pg, () => window.Trilha._audio.volume > .38, null, 4000).catch(async () => assert.fail('on the first screen the song stays at ' + await pg.evaluate(() => window.Trilha._audio.volume))); await pg.context().close();
});

test('CA-78: when the songs do not arrive, the favourite kept on the device plays, with its name and its author', { timeout: 60000 }, async () => {
  const pg = await withBaby(Object.assign({}, SECOND, { want: 'feed' }), { music: true }); assert.equal(await pg.evaluate(() => window.Trilha.offline.guardar(['nana-nenem'])), 1, 'the favourite was not kept');
  await pg.route('**/*.mp3', r => r.abort()); await pg.evaluate(() => { document.querySelector('.trilha .tr-prox').click(); });
  await until(pg, () => /^blob:/.test(window.Trilha._audio.src), null, 8000); const m = await pg.evaluate(() => { const x = window.Trilha.musica(); return [x.t, x.au, x.lic]; }); assert.deepEqual(m, ['Merfolk Music Box', 'Komiku', 'CC0']);
  assert.match(await pg.locator('.trilha').innerText(), /Merfolk Music Box · Komiku · CC0/); await pg.focus('#sun'); await pg.keyboard.press('End'); await wait(2500); assert.match(await pg.evaluate(() => window.Trilha._audio.src), /^blob:/); assert.equal(await pg.locator('.trilha:visible').count(), 1); assert.deepEqual(pg.errors.filter(e => !/mp3|ERR_FAILED|Failed to load/i.test(e)), []); await pg.context().close();
});

