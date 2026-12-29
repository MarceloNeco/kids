// Haircut module of the Peluqueria, ninth slice: the water runs through the hair to the drain (spec
// docs/specs/estudio-fatia-9.md, CA-18 to CA-28). Run: node --test peluqueria/teste/estudio-escorre.test.js (from the
// root of the kids repository). Places are in points of the basin painting (768 x 1024). What the wash knows is read
// from the test hook: __studio.wash() gives, besides what the seventh slice gave, `run` (how far the water runs now,
// in points) and `course` (the points of its way, from where the water hits to the tip of the hair);
// __studio.wash(x, y) says how wet and how foamy the hair is at a point. What the person sees is read from pictures
// of the screen. The helpers are the ones of estudio-pia.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
let server, browser, game;

test.before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  game = 'http://localhost:' + server.address().port + '/peluqueria/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

const P = (pg, f, a) => pg.evaluate(f, a);
const S = (pg, name, ...args) => P(pg, ([n, a]) => window.__studio[n].apply(null, a), [name, args]);
const wash = (pg, ...at) => S(pg, 'wash', ...at);
const sink = (pg, x, y) => S(pg, 'sink', x, y);
const shown = (pg, sel) => P(pg, s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; }, sel);
const label = (pg, sel) => P(pg, s => document.querySelector(s).getAttribute('aria-label'), sel);
const rect = (pg, sel) => P(pg, s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; }, sel);
const heard = async pg => (await S(pg, 'sound')).heard;
const calm = pg => pg.waitForFunction(() => !window.__studio.wash().running, null, { timeout: 8000 });
const lang = l => ({ query: '&idioma=' + l, before: p => p.addInitScript(v => { try { localStorage.setItem('bolinho:idioma', v); } catch (e) {} }, l) });
const clean = pg => { assert.deepEqual(pg.errors, [], 'errors on the page'); assert.deepEqual(pg.outside, [], 'asked something from outside'); };

// the hair of each client in the basin: its box, a point in the middle of it, rows that cover it, a point of the bowl
// clear of the hair, and boxes of what is not hair
const HAIR = {
  girl: { box: [81, 322, 683, 897], mid: [384, 650], x0: 60, x1: 708, rows: [340, 400, 460, 520, 580, 640, 700, 760, 820, 880], bowl: [384, 950], towel: [310, 455, 460, 500], rim: [330, 925, 440, 985] },
  boy: { box: [132, 477, 637, 808], mid: [384, 700], x0: 110, x1: 660, rows: [490, 550, 610, 670, 730, 790], bowl: [384, 900], towel: [310, 455, 460, 500], rim: [330, 900, 440, 960] }
};
const REACH = 150;                                         // the water hits this far above the finger

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  if (opts.basin === false) await pg.route('**/estudio/basin-*', r => r.abort());   // the paintings of the basin never arrive
  // the platform switches (recursos.js) are asked from a folder beside the site, which the test server does not have;
  // a painting this test keeps from arriving is not an error of the page
  pg.on('console', m => { const u = m.location().url; if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(u) && !(opts.basin === false && /\/estudio\/basin-/.test(u))) errors.push(m.text() + ' ' + u); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  pg.errors = errors; pg.outside = outside;
  await pg.goto(game + 'estudio/index.html?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  await pg.waitForFunction(() => window.__studio.sound().loaded, null, { timeout: 15000 });
  return pg;
}
// a client in the chair, messy as it arrives (tidy: true = already combed)
async function chair(who, opts = {}) {
  const pg = await open(opts);
  await sit(pg, who);
  if (opts.tidy) { await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); }
  return pg;
}
async function sit(pg, who) {
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
}
// the same client at the basin (the paintings of the basin come after the game is ready: the button waits for them)
async function toBasin(pg, who) {
  await pg.waitForSelector('#basin', { state: 'visible', timeout: 15000 });
  await pg.click('#basin');
  await pg.waitForFunction(w => window.__studio.screen() === 'wash' && window.__studio.wash().who === w, who);
  await calm(pg);
}
async function basin(who, opts = {}) { const pg = await chair(who, opts); await toBasin(pg, who); return pg; }
const take = (pg, id) => pg.click('.suds[data-suds="' + id + '"]');
// the finger passes over places of the sheet; with the water, a place is where the water hits (the finger is REACH below)
async function pass(pg, points, o = {}) {
  const dy = o.water ? REACH : 0, p = [];
  for (const q of points) p.push(await sink(pg, q[0], q[1] + dy));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps: o.steps || 16 });
  if (o.hold) await pg.waitForTimeout(o.hold);
  if (!o.stay) await pg.mouse.up();
}
// every row of the hair, until the step is over: when it is, the tool of the next step comes to the hand (RN-6), and going
// on would be working with that one
async function all(pg, who, o) {
  const h = HAIR[who], step = (await wash(pg)).step;
  for (const y of h.rows) { await pass(pg, [[h.x0, y], [h.x1, y]], o); if ((await wash(pg)).step !== step) break; }
}
async function soak(pg, who) { await take(pg, 'shower'); await all(pg, who, { water: true }); await pg.waitForFunction(() => window.__studio.wash().step !== 'wet'); }
async function lather(pg, who) { await take(pg, 'shampoo'); await all(pg, who); await pg.waitForFunction(() => window.__studio.wash().step === 'rinse'); }
// a picture of a box of the sheet, and how two pictures differ: mean difference per colour and mean light of each
const picture = async (pg, box) => { const a = await sink(pg, box[0], box[1]), b = await sink(pg, box[2], box[3]); return (await pg.screenshot({ clip: { x: Math.round(a.x), y: Math.round(a.y), width: Math.round(b.x - a.x), height: Math.round(b.y - a.y) } })).toString('base64'); };
const compare = (pg, one, two) => P(pg, async ([one, two]) => {
  const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' })); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const a = await px(one), b = await px(two); let diff = 0, la = 0, lb = 0, n = 0;
  for (let i = 0; i < a.length; i += 4) { diff += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); la += a[i] + a[i + 1] + a[i + 2]; lb += b[i] + b[i + 1] + b[i + 2]; n += 3; }
  return { diff: diff / n, before: la / n, after: lb / n };
}, [one, two]);

// where the water is held in each test: a side of the hair, so that its way to the drain leaves the shower head behind
const SIDE = { girl: [170, 560], boy: [200, 640] };
// porcelain between the tip of the boy's hair and the drain, on the way of the drops
const CHINA = [338, 826, 358, 844];
// the girl: water held on EDGE runs to TIP, and BESIDE is bare metal and porcelain within 9 points of that tip, in the gap
// of the hair over the drain (no paint of the hair within 7 points of the box)
const EDGE = [140, 600], TIP = [350, 845], BESIDE = [350, 842, 358, 850];
// porcelain below the boy's hair, to the left of the way of the drops that go to the drain
const SPLASH = [215, 815, 245, 845], LIMIT = 6;   // (a drop or two of the place the water hits: under 1; the rain: over 30)
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const run = async pg => (await wash(pg)).run || 0;
const course = async pg => (await wash(pg)).course || [];
// the finger holds the water on a place (the finger is REACH below it) and stays there
async function hold(pg, at) { const p = await sink(pg, at[0], at[1] + REACH); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); }
// ... until the water has run to the tip of the hair: its way, as the wash tells it
async function flowing(pg, at, who) {
  await hold(pg, at);
  try { await pg.waitForFunction(() => (window.__studio.wash().run || 0) >= 100, null, { timeout: 1000 }); }
  catch (e) { assert.fail((who || '') + ': the water does not run from where it hits: it ran ' + await run(pg) + ' points in 1 s'); }
  await pg.waitForTimeout(350);
  return course(pg);
}
// a point of the way that is clear of the shower head, of its jet and of the place the water hits
function clear(way, at, who) {
  const q = way.filter(p => far(p, at) >= 120 && Math.abs(p[0] - at[0]) >= 60)[0];
  assert.ok(q, who + ': no point of the way is clear of the shower head: ' + JSON.stringify(way));
  return q;
}
// hair right beside the way: 50 points to one side of a point of it (the way wets 26 points to each side)
async function beside(pg, way, q) {
  const i = way.indexOf(q), a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)], len = far(a, b);
  for (const k of [50, -50]) { const o = [q[0] + (b[1] - a[1]) / len * k, q[1] - (b[0] - a[0]) / len * k]; if (way.every(p => far(p, o) >= 46) && (await wash(pg, o[0], o[1])).hair) return o; }
  assert.fail('no hair right beside the way at ' + JSON.stringify(q));
}
const around = (q, r) => [q[0] - r, q[1] - r, q[0] + r, q[1] + r];
const still = async (pg, ms) => { const f = (await wash(pg)).frames; await pg.waitForTimeout(ms || 400); return (await wash(pg)).frames === f; };
// all the hair wet and the shower head in the hand: from here on, what changes on the screen is not the wetting
async function wetAll(pg, who) { await soak(pg, who); await pg.mouse.up(); await take(pg, 'shower'); await calm(pg); }

test('CA-18: water held on a side of wet hair runs to the tip: light threads on the way, far from the shower head, that leave when the finger does', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await basin(who), at = SIDE[who];
    await wetAll(pg, who);
    const way = await flowing(pg, at, who), q = clear(way, at, who), box = around(q, 14);   // a first time, to learn the way
    assert.ok((await wash(pg, q[0], q[1])).hair, who + ': the way goes over hair');
    await pg.mouse.up(); await pg.waitForTimeout(1500);
    assert.equal(await run(pg), 0, who + ': the water still runs 1.5 s after the finger left');
    assert.ok(await still(pg), who + ': the screen is drawn again with nothing happening');
    const rest = await picture(pg, box);
    await flowing(pg, at, who);
    const seen = await compare(pg, rest, await picture(pg, box));
    assert.ok(seen.diff >= 4, who + ': nothing is seen on the way of the water: ' + seen.diff.toFixed(2));
    assert.ok(seen.after > seen.before + 2, who + ': the way of the water is not lighter: ' + seen.before.toFixed(1) + ' -> ' + seen.after.toFixed(1));
    await pg.mouse.up(); await pg.waitForTimeout(1500);
    const gone = await compare(pg, rest, await picture(pg, box));
    assert.ok(gone.diff <= 0.4, who + ': the threads stay on the screen without the water: ' + gone.diff.toFixed(2));
    assert.ok(await still(pg), who + ': frames go on after the water left');
    clean(pg); await pg.context().close();
  }
});

test('CA-19: water on the bowl or on the towel does not run, and nothing changes on the hair below it', async () => {
  const pg = await basin('girl'), h = HAIR.girl, towel = [300, 470], below = [300, 680, 380, 760];
  await wetAll(pg, 'girl');
  assert.ok(!(await wash(pg, towel[0], towel[1])).hair, 'the towel is not hair');
  const rest = await picture(pg, below);
  for (const at of [towel, h.bowl]) {
    await hold(pg, at); await pg.waitForTimeout(600);
    assert.equal(await run(pg), 0, 'water that hits no hair runs: ' + JSON.stringify(at));
    if (at === towel) { const seen = await compare(pg, rest, await picture(pg, below)); assert.ok(seen.diff <= 0.3, 'the hair below the towel changed on the screen: ' + seen.diff.toFixed(2)); }
    await pg.mouse.up(); await calm(pg);
  }
  clean(pg); await pg.context().close();
});

test('CA-20 and CA-25: with less motion asked on the device the water runs and wets its way, the hair does not move, and nothing shows on the porcelain beyond the tip', async () => {
  const boy = await basin('boy', { reduce: true });
  await wetAll(boy, 'boy');
  const rest = await picture(boy, CHINA);
  const way = await flowing(boy, SIDE.boy, 'boy'), tip = way[way.length - 1];
  assert.ok(far(tip, [CHINA[0], CHINA[1]]) >= 30, 'the porcelain of the test is beyond the tip of the hair: ' + JSON.stringify(tip));
  assert.ok(!(await wash(boy, 348, 835)).hair, 'the porcelain of the test is not hair');
  for (let i = 0; i < 4; i++) { const seen = await compare(boy, rest, await picture(boy, CHINA)); assert.ok(seen.diff <= 0.3, 'something shows on the porcelain beyond the tip: ' + seen.diff.toFixed(2)); await boy.waitForTimeout(120); }
  assert.equal((await wash(boy)).push, 0, 'the hair moves with less motion asked');
  await boy.mouse.up(); clean(boy); await boy.context().close();
  const girl = await basin('girl', { reduce: true }), at = SIDE.girl;   // and on dry hair it wets its way
  const far1 = clear(await flowing(girl, at, 'girl'), at, 'girl');
  await girl.waitForTimeout(1500);
  assert.ok((await wash(girl, far1[0], far1[1])).wet >= 0.5, 'the way of the water is not wet with less motion asked');
  assert.equal((await wash(girl)).push, 0);
  await girl.mouse.up(); await calm(girl);
  const bare = await picture(girl, BESIDE);                  // the threads and their soft sheet end with the paint of the hair
  const edge = await flowing(girl, EDGE, 'girl'), end = edge[edge.length - 1];
  assert.ok(far(end, TIP) <= 4, 'the tip of this way is beside the bare place of the test: ' + JSON.stringify(end));
  for (let i = 0; i < 3; i++) { const seen = await compare(girl, bare, await picture(girl, BESIDE)); assert.ok(seen.diff <= 0.3, 'the water shows beside the tip of the hair, where there is no hair: ' + seen.diff.toFixed(2)); await girl.waitForTimeout(100); }
  await girl.mouse.up(); clean(girl); await girl.context().close();
});

test('CA-21: on dry hair the water wets its way, slower than where it hits, and nothing beside the way; half a second in the middle does not wet the hair under the finger', async () => {
  const pg = await basin('girl'), at = SIDE.girl, m = HAIR.girl.mid;
  const way = await flowing(pg, at, 'girl'), q = clear(way, at, 'girl');
  assert.ok(way.some(p => far(p, [241, 729]) <= 20), 'the fixed point of CA-26 is on this way');
  assert.ok((await wash(pg, at[0], at[1])).wet >= 0.5, 'the hair where the water hits is wet');
  await pg.waitForTimeout(1500);
  assert.ok((await wash(pg, q[0], q[1])).wet >= 0.5, 'the hair on the way of the water is not wet: ' + (await wash(pg, q[0], q[1])).wet);
  const off = await beside(pg, way, q);
  assert.equal((await wash(pg, off[0], off[1])).wet, 0, 'hair right beside the way got wet: ' + JSON.stringify(off));
  await pg.mouse.up(); await calm(pg);
  clean(pg); await pg.context().close();
  const slow = await basin('girl');                          // on dry hair again: when each place gets wet, counted from the first water
  const times = slow.evaluate(([a, b]) => new Promise(done => {
    const t = { start: 0, hit: 0, way: 0 }, end = performance.now() + 4000;
    (function look() {
      const now = performance.now(), h = window.__studio.wash(a[0], a[1]).wet, w = window.__studio.wash(b[0], b[1]).wet;
      if (!t.start && h > 0) t.start = now;
      if (!t.hit && h >= 0.5) t.hit = now;
      if (!t.way && w >= 0.5) t.way = now;
      if ((t.hit && t.way) || now > end) done(t); else requestAnimationFrame(look);
    })();
  }), [at, q]);
  await hold(slow, at);
  const t = await times;
  assert.ok(t.hit && t.way, 'both places get wet: ' + JSON.stringify(t));
  assert.ok(t.way - t.start >= 2 * (t.hit - t.start) && t.way - t.start >= 250, 'the way is wet as fast as where the water hits: ' + Math.round(t.hit - t.start) + ' ms and ' + Math.round(t.way - t.start) + ' ms');
  await slow.mouse.up(); clean(slow); await slow.context().close();
  const two = await basin('girl');                           // CA-4 of the seventh slice still holds
  await hold(two, m); await two.waitForTimeout(500);
  assert.ok((await wash(two, m[0], m[1] + REACH)).wet < 0.5, 'half a second of water wets the hair under the finger');
  await two.mouse.up(); clean(two); await two.context().close();
});

test('CA-22: the water that runs takes the foam of its way, on the screen too, and leaves the foam beside it', async () => {
  const pg = await basin('boy'), at = SIDE.boy;
  await wetAll(pg, 'boy');
  const way = await flowing(pg, at, 'boy'), q = clear(way, at, 'boy'), box = around(q, 10);   // the way, learnt before the foam
  await pg.mouse.up(); await calm(pg);
  const off = await beside(pg, way, q);
  await lather(pg, 'boy'); await calm(pg);
  assert.equal((await wash(pg)).tool, 'shower');
  const white = await picture(pg, box), china = await picture(pg, SPLASH);
  await flowing(pg, at, 'boy'); await pg.waitForTimeout(500);
  let most = 0;                                              // the foam of the way leaves without a rain of white drops over the porcelain
  for (let i = 0; i < 6; i++) { most = Math.max(most, (await compare(pg, china, await picture(pg, SPLASH))).diff); await pg.waitForTimeout(150); }
  assert.ok(most <= LIMIT, 'white drops rain on the porcelain while the way is rinsed: ' + most.toFixed(2));
  await pg.waitForTimeout(400);
  const f = (await wash(pg, q[0], q[1])).foam;
  assert.ok(f < 0.5, 'the foam on the way of the water stays: ' + f);
  assert.ok((await wash(pg, off[0], off[1])).foam >= 0.5, 'the foam right beside the way left: ' + JSON.stringify(off));
  assert.equal((await wash(pg)).step, 'rinse', 'one place of water rinsed all the hair');
  await pg.mouse.up(); await pg.waitForTimeout(1500);
  const seen = await compare(pg, white, await picture(pg, box));
  assert.ok(seen.after < seen.before - 40, 'the foam is still on the screen on the way of the water: ' + seen.before.toFixed(0) + ' -> ' + seen.after.toFixed(0));
  clean(pg); await pg.context().close();
});

test('CA-23: the hair opens only where the water hits: beside the threads, far from there, it stays in its place', async () => {
  const pg = await basin('girl'), at = SIDE.girl;
  await wetAll(pg, 'girl');
  const way = await flowing(pg, at, 'girl'), q = clear(way, at, 'girl'), i = way.indexOf(q), a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)];
  const len = far(a, b), side = [q[0] + (b[1] - a[1]) / len * 36, q[1] - (b[0] - a[0]) / len * 36], box = around(side, 8);   // 36 points to the side of the way: beyond the threads
  assert.ok((await wash(pg, side[0], side[1])).hair, 'there is hair beside the way');
  assert.ok(far(side, at) >= 110, 'and it is far from where the water hits');
  await pg.mouse.up(); await pg.waitForTimeout(1500);
  const rest = await picture(pg, box), open = around([at[0] + 30, at[1] - 26], 8), shut = await picture(pg, open);
  await flowing(pg, at, 'girl'); await pg.waitForTimeout(300);
  const moved = await compare(pg, rest, await picture(pg, box)), parted = await compare(pg, shut, await picture(pg, open));
  assert.ok(moved.diff <= 0.3, 'the hair beside the way of the water moves on the screen: ' + moved.diff.toFixed(2));
  assert.ok(parted.diff >= 2, 'the hair does not open where the water hits: ' + parted.diff.toFixed(2));
  await pg.mouse.up(); await pg.waitForTimeout(1500);
  assert.ok((await wash(pg)).push < 0.5, 'the hair is at rest'); assert.ok(await still(pg), 'and the screen is not drawn again');
  clean(pg); await pg.context().close();
});

test('CA-24: when the water reaches the tip of the hair, drops go from it to the drain over the porcelain, and are gone after the water', async () => {
  const pg = await basin('boy');
  await wetAll(pg, 'boy');
  const rest = await picture(pg, CHINA);
  await flowing(pg, SIDE.boy, 'boy');
  let most = 0;
  for (let i = 0; i < 8; i++) { most = Math.max(most, (await compare(pg, rest, await picture(pg, CHINA))).diff); await pg.waitForTimeout(90); }
  assert.ok(most >= 1.5, 'no drop is seen on the porcelain between the tip of the hair and the drain: ' + most.toFixed(2));
  await pg.mouse.up(); await pg.waitForTimeout(1500);
  const gone = await compare(pg, rest, await picture(pg, CHINA));
  assert.ok(gone.diff <= 0.3, 'drops stay on the porcelain: ' + gone.diff.toFixed(2));
  assert.ok(await still(pg), 'frames go on after the drops');
  clean(pg); await pg.context().close();
});

test('CA-26: a client without a drain, or water that does not say how much of it runs, washes as before: nothing runs, no error', async () => {
  for (const cut of [/drain: \[[^\]]*\],?\s*/g, /flow: [\d.]+,?\s*/g]) {
    const text = fs.readFileSync(path.join(root, 'peluqueria', 'estudio', 'clients.js'), 'utf8'), out = text.replace(cut, '');
    assert.notEqual(out, text, 'the lists say nothing of ' + cut);
    const strip = p => p.route('**/estudio/clients.js', r => r.fulfill({ contentType: 'text/javascript', body: out }));
    const pg = await basin('girl', { before: strip }), at = SIDE.girl;
    await hold(pg, at); await pg.waitForTimeout(1200);
    assert.equal(await run(pg), 0, 'the water runs without ' + cut);
    assert.ok((await wash(pg, at[0], at[1])).wet >= 0.5, 'the water wets where it hits');
    assert.equal((await wash(pg, 241, 729)).wet, 0, 'and nothing on the way to where the drain would be');
    await pg.mouse.up(); await calm(pg);
    clean(pg); await pg.context().close();
  }
});

test('CA-27: with the water running, still and passing, a frame costs little; at rest nothing is drawn', async () => {
  const pg = await basin('girl'), h = HAIR.girl;
  await flowing(pg, SIDE.girl, 'girl'); await pg.waitForTimeout(1200); await pg.mouse.up();
  for (const y of [520, 640, 760]) {
    const a = await sink(pg, h.x0, y + REACH), b = await sink(pg, h.x1, y + REACH);
    await pg.mouse.move(a.x, a.y); await pg.mouse.down();
    for (let i = 1; i <= 24; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / 24, a.y); await pg.waitForTimeout(20); }
    await pg.mouse.up();
  }
  const w = await wash(pg);
  assert.ok(w.frames > 60, 'frames were drawn: ' + w.frames);
  assert.ok(w.cost <= 12, 'mean cost of a frame: ' + w.cost.toFixed(2) + ' ms');
  await calm(pg);
  assert.ok(await still(pg, 500), 'frames at rest');
  clean(pg); await pg.context().close();
});

// the findings of the independent review, each with its test

// places beside the towel and the face: straight on, the way to the drain would cross them
const AROUND = { girl: [[200, 440], [210, 440], [220, 440], [566, 440], [576, 440], [230, 344], [546, 344]], boy: [[204, 484], [564, 484]] };
const NOTCH = [[152, 600], [600, 648]];                     // the boy: straight on, the way crosses a notch in the outline of the hair
const REDONE = 60000;                                      // the hair made again in a frame, in points of area, with the water held still (the whole way is about 110000)
const DRAIN = { girl: [383, 862], boy: [380, 856] }, CLOSE = { girl: 90, boy: 130 }, SLOW = 12.5;   // SLOW: the script of a frame, in ms, with the processor four times slower

test('CA-29: beside the towel and the face the water goes around them and runs to the tip of the hair; it never stops at the cloth', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await basin(who);
    for (const at of AROUND[who]) {
      assert.ok((await wash(pg, at[0], at[1])).hair, who + ': no hair at ' + at);
      const way = await flowing(pg, at, who + ' at ' + at), tip = way[way.length - 1];
      assert.ok(far(tip, DRAIN[who]) <= CLOSE[who], who + ' at ' + at + ': the water stops at ' + tip + ', ' + Math.round(far(tip, DRAIN[who])) + ' points from the drain');
      await pg.mouse.up(); await pg.waitForTimeout(450);
    }
    for (const at of who === 'boy' ? NOTCH : []) {
      const way = await flowing(pg, at, 'boy at ' + at);
      assert.ok(way.length >= 10, 'boy at ' + at + ': a notch in the hair stops the water after ' + way.length + ' points');
      await pg.mouse.up(); await pg.waitForTimeout(450);
    }
    clean(pg); await pg.context().close();
  }
  // the finger goes from the outside towards the face: the water goes on running to the tip all the way
  const pg = await basin('girl');
  await flowing(pg, [180, 440], 'girl');
  for (const x of [190, 200, 210, 220]) {
    const p = await sink(pg, x, 440 + REACH); await pg.mouse.move(p.x, p.y); await pg.waitForTimeout(200);
    assert.ok(await run(pg) >= 300, 'with the water at x = ' + x + ' beside the towel it runs only ' + await run(pg) + ' points');
  }
  clean(pg); await pg.context().close();
});

test('CA-30: the way of the water follows the finger: it starts where the water hits now, not where it hit first', async () => {
  const pg = await basin('girl'), a = SIDE.girl, b = [600, 560];
  const first = await flowing(pg, a, 'girl');
  assert.ok(far(first[0], a) <= 40, 'the way starts at ' + first[0] + ', far from where the water hits');
  const from = await sink(pg, a[0], a[1] + REACH), to = await sink(pg, b[0], b[1] + REACH);
  for (let i = 1; i <= 12; i++) { await pg.mouse.move(from.x + (to.x - from.x) * i / 12, from.y + (to.y - from.y) * i / 12); await pg.waitForTimeout(30); }
  await pg.waitForTimeout(500);
  const then = await course(pg);
  assert.ok(then.length >= 6, 'no water runs at the new place: ' + then.length + ' points');
  assert.ok(far(then[0], b) <= 40, 'the finger went to ' + b + ' and the way still starts at ' + then[0]);
  assert.ok(then.every(p => p[0] > 384), 'the way is still on the side the finger left: ' + JSON.stringify(then.slice(0, 4)));
  clean(pg); await pg.context().close();
});

test('CA-18, the times: the water reaches the tip of the hair in at most half a second, and is gone at most half a second after the finger leaves', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await basin(who);
    await P(pg, () => {
      const T = window.__times = { down: 0, up: 0, runs: [] };
      addEventListener('pointerdown', () => { T.down = performance.now(); }, true);
      addEventListener('pointerup', () => { T.up = performance.now(); }, true);
      (function f() { T.runs.push([performance.now(), window.__studio.wash().run || 0]); requestAnimationFrame(f); })();
    });
    await hold(pg, SIDE[who]); await pg.waitForTimeout(1200); await pg.mouse.up(); await pg.waitForTimeout(1200);
    const t = await P(pg, () => {
      const T = window.__times, full = Math.max.apply(null, T.runs.map(r => r[1]));
      const tip = T.runs.filter(r => r[0] >= T.down && r[1] === full)[0], gone = T.runs.filter(r => r[0] > T.up && r[1] === 0)[0];
      return { full: full, came: tip ? tip[0] - T.down : -1, left: gone ? gone[0] - T.up : -1 };
    });
    assert.ok(t.full >= 100, who + ': the water did not run: ' + t.full);
    assert.ok(t.came >= 0 && t.came <= 500, who + ': the water took ' + Math.round(t.came) + ' ms to reach the tip');
    assert.ok(t.left >= 0 && t.left <= 500, who + ': the water took ' + Math.round(t.left) + ' ms to leave');
    clean(pg); await pg.context().close();
  }
});

test('CA-31: on a device four times slower, a frame of water that runs through dry hair and through foam still costs the script little', async () => {
  const pg = await basin('girl', { viewport: { width: 412, height: 800 } });
  const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  let redone = 0;
  const part = async f => { const a = await wash(pg); await f(); const b = await wash(pg); redone = (b.made - a.made) / Math.max(1, b.frames - a.frames); return (b.cost * b.frames - a.cost * a.frames) / Math.max(1, b.frames - a.frames); };
  const dry = await part(async () => { await hold(pg, SIDE.girl); await pg.waitForTimeout(2000); });
  await pg.mouse.up();
  assert.ok(redone > 0 && redone <= REDONE, 'with the water held still, ' + Math.round(redone) + ' points of hair are made again in each frame: the whole way, every frame');
  assert.ok(dry <= SLOW, 'water held on dry hair: ' + dry.toFixed(1) + ' ms a frame on the slow device');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await soak(pg, 'girl'); await pg.mouse.up(); await lather(pg, 'girl'); await calm(pg);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const foam = await part(async () => { await hold(pg, SIDE.girl); await pg.waitForTimeout(2000); });
  await pg.mouse.up();
  assert.ok(foam <= SLOW, 'water held on foam: ' + foam.toFixed(1) + ' ms a frame on the slow device');
  clean(pg); await pg.context().close();
});
