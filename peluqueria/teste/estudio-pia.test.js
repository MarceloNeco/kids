// Haircut module of the Peluqueria, seventh slice: washing the hair at the salon basin (spec docs/specs/estudio-fatia-7.md,
// CA-1 to CA-16). Run: node --test peluqueria/teste/estudio-pia.test.js (from the root of the kids repository)
// Places are in points of the basin painting (768 x 1024; the sheet goes on to 1100, room for the finger under the hair).
// What the wash knows is read from the test hook: __studio.wash() (who, tool, step, wet, foam, push, frames, cost,
// running) and __studio.wash(x, y) (how wet and how foamy the hair is at a point). What the person sees is read from
// pictures of the screen.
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
const NAMES = {
  basin: ['Lavar o cabelo na pia', 'Wash the hair at the basin', 'Lavar el pelo en el lavacabezas'],
  shower: ['Chuveirinho', 'Shower head', 'Ducha'],
  shampoo: ['Shampoo', 'Shampoo', 'Champú'],
  chair: ['Voltar para a cadeira', 'Back to the chair', 'Volver al sillón']
};

test('CA-1: a client who has just arrived has the basin button, and it takes them to their basin', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await chair(who);
    await pg.waitForSelector('#basin', { state: 'visible', timeout: 15000 });
    assert.equal(await label(pg, '#basin'), NAMES.basin[0]);
    await toBasin(pg, who);
    assert.ok(await shown(pg, '#sink'), 'the basin is on the screen');
    assert.match(await P(pg, () => document.querySelector('#sink img').getAttribute('src')), new RegExp('basin-' + who + '\\.'));
    assert.ok(!await shown(pg, '#client'), 'the client of the chair is not on the screen');
    clean(pg); await pg.context().close();
  }
  for (const [i, l] of [[1, 'en'], [2, 'es']]) {
    const pg = await chair('girl', lang(l));
    await pg.waitForSelector('#basin', { state: 'visible', timeout: 15000 });
    assert.equal(await label(pg, '#basin'), NAMES.basin[i]);
    await pg.context().close();
  }
});

test('CA-2: no basin button with tidy hair, with a tool in the hand or at the reveal', async () => {
  const pg = await chair('girl');
  await pg.waitForSelector('#basin', { state: 'visible', timeout: 15000 });
  await pg.click('.tool[data-tool="comb"]');
  assert.ok(!await shown(pg, '#basin'), 'with the comb in the hand');
  await pg.click('#putaway');
  assert.ok(await shown(pg, '#basin'), 'back in the drawer');
  await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy());
  assert.ok(!await shown(pg, '#basin'), 'with tidy hair');
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.ok(!await shown(pg, '#basin'), 'at the reveal');
  clean(pg); await pg.context().close();
});

test('CA-3: the basin has the shower head, the shampoo and the way back, named in three languages', async () => {
  for (const [i, l] of [[0, 'pt'], [1, 'en'], [2, 'es']]) {
    const pg = await basin('girl', lang(l));
    const sels = ['.suds[data-suds="shower"]', '.suds[data-suds="shampoo"]', '#chair'], names = [NAMES.shower[i], NAMES.shampoo[i], NAMES.chair[i]], boxes = [];
    for (let k = 0; k < sels.length; k++) {
      assert.ok(await shown(pg, sels[k]), sels[k] + ' is on the screen');
      assert.equal(await label(pg, sels[k]), names[k]);
      const r = await rect(pg, sels[k]); boxes.push(r);
      assert.ok(r.w >= 44 && r.h >= 44, sels[k] + ' is big enough: ' + r.w + ' x ' + r.h);
      assert.ok(r.x >= 0 && r.y >= 0 && r.r <= 390 && r.b <= 844, sels[k] + ' is inside the screen');
    }
    for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) assert.ok(boxes[a].r <= boxes[b].x || boxes[b].r <= boxes[a].x || boxes[a].b <= boxes[b].y || boxes[b].b <= boxes[a].y, 'buttons ' + a + ' and ' + b + ' do not cover each other');
    if (!i) {
      const w = await wash(pg);
      assert.equal(w.tool, 'shower'); assert.equal(w.step, 'wet');
      assert.equal(await P(pg, () => document.querySelector('.suds[data-suds="shower"]').getAttribute('aria-pressed')), 'true');
      assert.ok(!await shown(pg, '#tools .tool'), 'the tools of the chair are not here');
    }
    clean(pg); await pg.context().close();
  }
});

test('CA-4: the water hits above the finger, wets where it passes, and after all the hair the shampoo comes to the hand', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await basin(who), h = HAIR[who], m = h.mid;
    // the shower head is drawn between the finger and the place the water hits (clear of what gets wet), and leaves with the finger
    // (since the ninth slice the water runs down from where it hits and wets the middle of that box: that the shower head
    // left is read on the two edges of the box, beside the way of the water, where the shower head also is)
    const head = [m[0] - 45, m[1] + 62, m[0] + 45, m[1] + 140], rest = await picture(pg, head);
    const edges = [[head[0], head[1], head[0] + 8, head[3]], [head[2] - 8, head[1], head[2], head[3]]], bare = [await picture(pg, edges[0]), await picture(pg, edges[1])];
    await pass(pg, [m], { water: true, hold: 500, stay: true });   // the finger stays REACH under the middle of the hair
    const held = await compare(pg, rest, await picture(pg, head));
    assert.ok(held.diff >= 20, who + ': no shower head on the screen above the finger: ' + held.diff.toFixed(1));
    for (let i = 0; i < 2; i++) { const on = await compare(pg, bare[i], await picture(pg, edges[i])); assert.ok(on.diff >= 10, who + ': the shower head does not reach the edge of its box: ' + on.diff.toFixed(1)); }
    await pg.mouse.up(); await calm(pg);
    for (let i = 0; i < 2; i++) { const gone = await compare(pg, bare[i], await picture(pg, edges[i])); assert.ok(gone.diff <= 2, who + ': the shower head stays on the screen without the finger: ' + gone.diff.toFixed(1)); }
    assert.ok((await wash(pg, m[0], m[1])).wet >= 0.5, 'the hair where the water hits is wet');
    assert.ok((await wash(pg, m[0], m[1] + REACH)).wet < 0.5, 'the hair under the finger is not');
    const some = (await wash(pg)).wet;
    assert.ok(some > 0 && some < 0.5, 'only a part of the hair is wet: ' + some);
    assert.equal((await wash(pg)).step, 'wet');
    for (const y of h.rows) {                                  // the step ends under the finger: the next tool pulses, and comes to the hand when the finger lifts (RN-3)
      await pass(pg, [[h.x0, y], [h.x1, y]], { water: true, stay: true });
      if ((await wash(pg)).step !== 'wet') break;
      await pg.mouse.up();
    }
    let w = await wash(pg);
    assert.equal(w.step, 'foam', 'all the rows did not wet the hair'); assert.equal(w.tool, 'shower', 'the tool changed under the finger');
    assert.ok(await P(pg, () => document.querySelector('.suds[data-suds="shampoo"]').classList.contains('nudge')), who + ': the shampoo does not pulse while the finger is still down');
    await pg.mouse.up();
    w = await wash(pg);
    assert.ok(!await P(pg, () => document.querySelector('.suds[data-suds="shampoo"]').classList.contains('nudge')), 'the shampoo still pulses in the hand');
    assert.equal(w.wet, 1, 'all the hair is wet'); assert.equal(w.tool, 'shampoo', 'the shampoo is in the hand');
    assert.equal(await P(pg, () => document.querySelector('.suds[data-suds="shampoo"]').getAttribute('aria-pressed')), 'true');
    clean(pg); await pg.context().close();
  }
});

test('CA-5: wet hair looks different on the screen; face, towel and basin do not', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await basin(who), h = HAIR[who], inner = [h.mid[0] - 90, h.mid[1] - 40, h.mid[0] + 90, h.mid[1] + 40];
    const dry = [await picture(pg, inner), await picture(pg, h.towel), await picture(pg, h.rim)];
    await soak(pg, who); await calm(pg);
    const hair = await compare(pg, dry[0], await picture(pg, inner)), towel = await compare(pg, dry[1], await picture(pg, h.towel)), rim = await compare(pg, dry[2], await picture(pg, h.rim));
    assert.ok(hair.diff >= 5, who + ': the hair changed on the screen: ' + hair.diff.toFixed(2));
    assert.ok(hair.after < hair.before, who + ': and it is darker: ' + hair.before.toFixed(1) + ' -> ' + hair.after.toFixed(1));
    assert.ok(towel.diff <= 1.5, who + ': the towel did not change: ' + towel.diff.toFixed(2));
    assert.ok(rim.diff <= 1.5, who + ': the basin did not change: ' + rim.diff.toFixed(2));
    clean(pg); await pg.context().close();
  }
});

test('CA-6: where the water hits the hair moves aside, and comes to rest when the water leaves', async () => {
  const pg = await basin('girl'), h = HAIR.girl;
  await pass(pg, [h.bowl], { water: true, hold: 400 });        // water on the bowl, clear of the hair
  let w = await wash(pg);
  assert.equal(w.wet, 0, 'water on the bowl wets nothing'); assert.ok(w.push < 0.5, 'and moves nothing: ' + w.push);
  await soak(pg, 'girl'); await calm(pg);                      // all wet first: what changes from here on is not the wetting
  await take(pg, 'shower');
  // hair beside the place the water hits: beyond the jet, the splash and the shade of the hollow, where only the hair that moves aside changes the screen
  const side = [h.mid[0] - 100, h.mid[1] - 30, h.mid[0] - 84, h.mid[1] + 30], rest = await picture(pg, side);
  assert.ok((await wash(pg, h.mid[0] - 92, h.mid[1])).hair, 'there is hair beside the place of the water');
  await pass(pg, [h.mid], { water: true, stay: true });
  await pg.waitForFunction(() => window.__studio.wash().push >= 6, null, { timeout: 4000 });
  await pg.waitForTimeout(250);
  const moved = await compare(pg, rest, await picture(pg, side));
  assert.ok(moved.diff >= 0.8, 'the hair beside the water does not move on the screen: ' + moved.diff.toFixed(2));
  await pg.mouse.up();
  await pg.waitForTimeout(1500);
  const back = await compare(pg, rest, await picture(pg, side));
  assert.ok(back.diff <= 0.3, 'the hair did not come back to its place on the screen: ' + back.diff.toFixed(2));
  w = await wash(pg);
  assert.ok(w.push < 0.5, 'the hair is at rest: ' + w.push); assert.ok(!w.running, 'and the screen is not drawn again');
  const f = w.frames; await pg.waitForTimeout(400);
  assert.equal((await wash(pg)).frames, f, 'no frame while nothing happens');
  clean(pg); await pg.context().close();
});

test('CA-7: shampoo makes foam only on wet hair, only where the finger rubs, only while it moves', async () => {
  const pg = await basin('girl'), h = HAIR.girl;
  await take(pg, 'shampoo');
  await all(pg, 'girl');
  assert.equal((await wash(pg)).foam, 0, 'no foam on dry hair');
  await soak(pg, 'girl'); await calm(pg);
  assert.equal((await wash(pg)).tool, 'shampoo');
  const box = [250, 620, 520, 680], dry = await picture(pg, box);
  await pass(pg, [[200, 650], [560, 650]]);
  assert.ok((await wash(pg, 384, 650)).foam >= 0.5, 'foam where the finger rubbed');
  assert.ok((await wash(pg, 300, 820)).hair, 'there is hair far from it'); assert.ok((await wash(pg, 300, 820)).foam < 0.5, 'and no foam there');
  await calm(pg);
  const seen = await compare(pg, dry, await picture(pg, box));
  assert.ok(seen.after > seen.before + 25, 'the foam is white on the screen: ' + seen.before.toFixed(1) + ' -> ' + seen.after.toFixed(1));
  await pass(pg, [[300, 820]], { hold: 600 });                  // a finger that does not move
  assert.ok((await wash(pg, 300, 820)).foam < 0.5, 'a still finger makes no foam');
  assert.equal((await wash(pg)).step, 'foam');
  await all(pg, 'girl');
  await pg.waitForFunction(() => window.__studio.wash().step === 'rinse');
  const w = await wash(pg);
  assert.equal(w.foam, 1, 'all the hair has foam'); assert.equal(w.tool, 'shower', 'the shower head is back in the hand');
  clean(pg); await pg.context().close();
});

test('CA-8: the water takes the foam away where it passes; without foam the hair is clean and it is celebrated once', async () => {
  const pg = await basin('boy'), h = HAIR.boy;
  await soak(pg, 'boy'); await lather(pg, 'boy'); await calm(pg);
  const rinsed = [148, 540, 194, 560], kept = [300, 745, 470, 775], white = [await picture(pg, rinsed), await picture(pg, kept)];
  await pass(pg, [[h.x0, 550], [h.x1, 550]], { water: true });
  assert.ok((await wash(pg, 170, 550)).hair && (await wash(pg, 170, 550)).foam < 0.5, 'no foam where the water passed');
  assert.ok((await wash(pg, 384, 760)).foam >= 0.5, 'foam where it did not');
  await calm(pg);
  const off = await compare(pg, white[0], await picture(pg, rinsed)), on = await compare(pg, white[1], await picture(pg, kept));
  assert.ok(off.after < off.before - 60, 'the foam is still on the screen where the water passed: ' + off.before.toFixed(0) + ' -> ' + off.after.toFixed(0));
  assert.ok(on.after > on.before - 15, 'the foam left the screen where the water did not pass: ' + on.before.toFixed(0) + ' -> ' + on.after.toFixed(0));
  assert.equal((await wash(pg)).step, 'rinse');
  assert.ok(!(await heard(pg)).includes('celebration'), 'no celebration yet');
  await all(pg, 'boy', { water: true });
  await pg.waitForFunction(() => window.__studio.wash().step === 'clean');
  assert.equal((await wash(pg)).foam, 0);
  await calm(pg);
  assert.equal((await heard(pg)).filter(s => s === 'celebration').length, 1, 'celebrated once');
  assert.ok(await P(pg, () => document.getElementById('chair').classList.contains('nudge')), 'the way back to the chair pulses');
  await all(pg, 'boy', { water: true });                       // more water on clean hair: nothing new
  assert.equal((await heard(pg)).filter(s => s === 'celebration').length, 1);
  clean(pg); await pg.context().close();
});

test('CA-9: back in the chair the client is the same, still messy, and the hair is as wet as it was made', async () => {
  let pg = await basin('girl');
  await soak(pg, 'girl');
  await pg.click('#chair');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  assert.equal(await S(pg, 'who'), 'girl'); assert.ok(await S(pg, 'messy'), 'still messy');
  assert.equal(await S(pg, 'wet'), 1, 'the hair is wet');
  assert.ok(await shown(pg, '#client'), 'the client is back on the screen'); assert.ok(!await shown(pg, '#sink'));
  assert.ok(await shown(pg, '.tool[data-tool="comb"]'), 'the comb is in the drawer');
  clean(pg); await pg.context().close();
  pg = await basin('boy');
  await pg.click('#chair');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  assert.equal(await S(pg, 'wet'), 0, 'nothing was wet: the hair is dry');
  clean(pg); await pg.context().close();
  pg = await chair('girl');                                     // hair made wet by the spray, then a visit to the basin without water: as wet as before (RN-9)
  await pg.click('.tool[data-tool="spray"]');
  const a = await S(pg, 'at', 300, 520), z = await S(pg, 'at', 740, 620);
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(z.x, z.y, { steps: 12 }); await pg.mouse.up();
  const sprayed = await S(pg, 'wet');
  assert.ok(sprayed >= 0.1 && sprayed < 1, 'the spray did not wet a part of the hair: ' + sprayed);
  await pg.click('#putaway');
  await toBasin(pg, 'girl');
  await pg.click('#chair');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  assert.equal(await S(pg, 'wet'), sprayed, 'a visit without water changed how wet the hair is');
  clean(pg); await pg.context().close();
});

test('CA-10: the water and the shampoo sound; nothing goes on sounding; with the sound off nothing sounds', async () => {
  let pg = await basin('girl');
  const before = (await heard(pg)).filter(s => s === 'water-spray').length;
  await pass(pg, [HAIR.girl.mid], { water: true, hold: 1000 });   // a second of water on the hair: the sound every 250 ms, not at every frame
  const shots = (await heard(pg)).filter(s => s === 'water-spray').length - before;
  assert.ok(shots >= 2 && shots <= 5, 'the water sounded ' + shots + ' times in a second');
  await soak(pg, 'girl');
  assert.ok((await heard(pg)).includes('water-spray'), 'the water sounded');
  await pass(pg, [[200, 650], [560, 650]]);
  assert.ok((await heard(pg)).includes('cream-plop'), 'the shampoo sounded');
  assert.deepEqual((await S(pg, 'sound')).on, [], 'nothing goes on sounding');
  clean(pg); await pg.context().close();
  pg = await chair('girl');
  await pg.click('#sound');
  await toBasin(pg, 'girl');
  const n = (await heard(pg)).length;
  await soak(pg, 'girl'); await pass(pg, [[200, 650], [560, 650]]);
  assert.equal((await heard(pg)).length, n, 'with the sound off nothing sounds');
  clean(pg); await pg.context().close();
});

test('CA-11: on a small phone, a lying phone and a tablet the hair and the place of the finger are on the screen, above the buttons', async () => {
  for (const viewport of [{ width: 320, height: 568 }, { width: 844, height: 390 }, { width: 768, height: 1024 }]) {
    for (const who of ['girl', 'boy']) {
      const pg = await basin(who, { viewport }), b = HAIR[who].box, name = who + ' at ' + viewport.width + ' x ' + viewport.height;
      const top = Math.min((await rect(pg, '.suds[data-suds="shower"]')).y, (await rect(pg, '#chair')).y);
      const a = await sink(pg, b[0], b[1]), z = await sink(pg, b[2], b[3]), finger = await sink(pg, (b[0] + b[2]) / 2, b[3] + REACH);
      assert.ok(a.x >= 0 && a.y >= 0 && z.x <= viewport.width, name + ': the hair is inside the screen');
      assert.ok(z.y <= top, name + ': the hair ends above the buttons: ' + z.y.toFixed(0) + ' / ' + top.toFixed(0));
      assert.ok(finger.y <= top, name + ': the finger that wets the end of the hair is above the buttons: ' + finger.y.toFixed(0) + ' / ' + top.toFixed(0));
      await pass(pg, [[(b[0] + b[2]) / 2 - 60, b[3] - 20]], { water: true, hold: 400 });   // and it does wet there
      assert.ok((await wash(pg)).wet > 0, name + ': the end of the hair can be wet');
      clean(pg); await pg.context().close();
    }
  }
});

test('CA-12: with less motion asked on the device the hair does not move, and the water wets the same', async () => {
  const pg = await basin('girl', { reduce: true }), m = HAIR.girl.mid;
  await pass(pg, [m], { water: true, hold: 500, stay: true });
  const w = await wash(pg);
  await pg.mouse.up();
  assert.equal(w.push, 0, 'the hair does not move');
  assert.ok((await wash(pg, m[0], m[1])).wet >= 0.5, 'the hair is wet');
  clean(pg); await pg.context().close();
});

test('CA-13: without the paintings of the basin there is no basin button, no error, and the comb works', async () => {
  const pg = await chair('girl', { basin: false });
  await pg.waitForTimeout(1200);
  assert.ok(!await shown(pg, '#basin'), 'no basin button');
  await pg.click('.tool[data-tool="comb"]');
  const before = await S(pg, 'mess'), a = await S(pg, 'at', 210, 180), b = await S(pg, 'at', 830, 180);
  // there, back and there again: a place asks for more than one pass of the comb (spec docs/specs/estudio-fatia-18.md)
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); for (const q of [b, a, b]) await pg.mouse.move(q.x, q.y, { steps: 14 }); await pg.mouse.up();
  assert.ok(await S(pg, 'mess') < before, 'the comb tidies');
  clean(pg); await pg.context().close();
});

test('CA-14: leaving the basin for the choice of client hides it and stops the sounds; another visit starts from nothing', async () => {
  const pg = await basin('girl');
  await soak(pg, 'girl');
  await pass(pg, [HAIR.girl.mid], { stay: true });             // the finger is still down
  await S(pg, 'go', 'pick');
  await pg.mouse.up();
  assert.ok(!await shown(pg, '#sink'), 'the basin is gone');
  assert.equal((await wash(pg)).who, null, 'nobody is at the basin'); assert.ok(!(await wash(pg)).running, 'and it is not drawn');
  assert.deepEqual((await S(pg, 'sound')).on, [], 'nothing goes on sounding');
  await sit(pg, 'boy'); await toBasin(pg, 'boy');
  let w = await wash(pg);
  assert.equal(w.wet, 0); assert.equal(w.foam, 0); assert.equal(w.step, 'wet'); assert.equal(w.tool, 'shower');
  await pg.click('#chair'); await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  assert.equal((await wash(pg)).who, null, 'back in the chair nobody is at the basin');
  const still = (await wash(pg)).frames, c = await S(pg, 'at', 520, 300);      // a finger on the client in the chair is not a finger at the basin
  await pg.mouse.move(c.x, c.y); await pg.mouse.down(); await pg.mouse.move(c.x + 40, c.y + 30, { steps: 6 }); await pg.waitForTimeout(200); await pg.mouse.up();
  assert.equal((await wash(pg)).frames, still, 'the basin does not work from the chair');
  await toBasin(pg, 'boy');
  w = await wash(pg);
  assert.equal(w.wet, 0, 'a new visit starts dry'); assert.equal(w.step, 'wet');
  clean(pg); await pg.context().close();
});

test('CA-15: at rest the basin is not drawn again; with the water on, a frame costs little', async () => {
  const pg = await basin('girl'), h = HAIR.girl;
  const f = (await wash(pg)).frames; await pg.waitForTimeout(500);
  assert.equal((await wash(pg)).frames, f, 'no frame at rest');
  for (const y of [520, 640, 760]) {
    const a = await sink(pg, h.x0, y + REACH), b = await sink(pg, h.x1, y + REACH);
    await pg.mouse.move(a.x, a.y); await pg.mouse.down();
    for (let i = 1; i <= 24; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / 24, a.y); await pg.waitForTimeout(20); }
    await pg.mouse.up();
  }
  const w = await wash(pg);
  assert.ok(w.frames > f + 20, 'frames were drawn: ' + (w.frames - f));
  assert.ok(w.cost <= 12, 'mean cost of a frame: ' + w.cost.toFixed(2) + ' ms');
  await calm(pg);                                               // and when all has come to rest, no more frames
  const g = (await wash(pg)).frames; await pg.waitForTimeout(500);
  assert.equal((await wash(pg)).frames, g, 'no frame once the water is off and the hair is still');
  clean(pg); await pg.context().close();
});

test('CA-17: letting go over a button of the bar stops the water: no frame, no sound, and a pointer that only moves wets nothing', async () => {
  const pg = await basin('girl', { viewport: { width: 390, height: 844 } }), h = HAIR.girl;
  const p = await sink(pg, h.mid[0], h.mid[1] + REACH), b = await rect(pg, '.suds[data-suds="shampoo"]');
  await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.waitForTimeout(200);
  assert.ok((await wash(pg)).running, 'the water is not on');
  await pg.mouse.move(b.x + b.w / 2, b.y + b.h / 2, { steps: 10 });
  await pg.mouse.up();
  await pg.waitForTimeout(1500);
  const w = await wash(pg), n = (await heard(pg)).length;
  assert.ok(!w.running, 'the basin goes on being drawn after the pointer was let go');
  assert.equal(w.tool, 'shower', 'letting go over a button is not a tap on it');
  const q = await sink(pg, h.x0 + 80, 520 + REACH), r = await sink(pg, h.x1 - 80, 520 + REACH);
  await pg.mouse.move(q.x, q.y); await pg.mouse.move(r.x, r.y, { steps: 12 }); await pg.waitForTimeout(600);   // the pointer moves, nothing is pressed
  const v = await wash(pg);
  assert.equal(v.frames, w.frames, 'frames were drawn with nothing pressed');
  assert.equal(v.wet, w.wet, 'a pointer that only moves wet the hair');
  assert.equal((await heard(pg)).length, n, 'something sounded with nothing pressed');
  clean(pg); await pg.context().close();
});
