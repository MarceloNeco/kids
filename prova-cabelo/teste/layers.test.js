// Fourth hair proof, the page in Chromium (spec docs/specs/estudio-prova-camadas.md, CA-1 to CA-14 and CA-17).
// Run: node --test prova-cabelo/teste/layers.test.js (from the root of the kids repository)
// Places are in points of the paintings (1040 x 1400), the same as in salon.test.js. The page is salon.html with three
// layers in each strand: one pass of the finger cuts one layer.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
let server, browser, base;

test.before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  base = 'http://localhost:' + server.address().port + '/prova-cabelo/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, hasTouch: !!opts.touch, locale: 'pt-BR' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  await pg.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  await pg.goto(base + (opts.page || 'layers.html') + '?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__salon && window.__salon.ready, null, { timeout: 15000 });
  if (opts.boy) { await pg.click('#swap'); assert.equal(await pg.evaluate(() => window.__salon.who()), 'boy'); }
  pg.errors = errors; pg.outside = outside;
  return pg;
}
const P = (pg, f, a) => pg.evaluate(f, a);
const at = (pg, x, y) => P(pg, ([ux, uy]) => window.__salon.at(ux, uy), [x, y]);
const count = (pg, box) => P(pg, b => window.__salon.count.apply(null, b || []), box);
const alpha = (pg, x, y) => P(pg, ([ux, uy]) => window.__salon.alpha(ux, uy), [x, y]);
const settled = pg => pg.waitForFunction(() => !window.__salon.busy(), null, { timeout: 5000 });
const face = pg => P(pg, () => window.__salon.face());
const ink = pg => P(pg, () => { let t = 0; for (const c of document.querySelectorAll('#client canvas.hair')) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) t += d[i]; } return t; });
// the two hair pictures as they are on the screen, kept in the page under a name; and how far they are from a kept one
const keep = (pg, name) => P(pg, n => { window.__kept = window.__kept || {}; window.__kept[n] = [].map.call(document.querySelectorAll('#client canvas.hair'), c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data); }, name);
const differ = (pg, name) => P(pg, n => { let worst = 0, many = 0; [].forEach.call(document.querySelectorAll('#client canvas.hair'), (c, k) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, o = window.__kept[n][k]; for (let i = 0; i < d.length; i++) { const e = Math.abs(d[i] - o[i]); if (e > worst) worst = e; if (e > 12) many++; } }); return { worst, many }; }, name);
// the mouse goes through the points, in a straight line from each one to the next
async function swipe(pg, points, steps = 14) {
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
  await pg.mouse.up();
}
const around = (r, from, to, n = 8) => { const out = []; for (let i = 0; i <= n; i++) { const a = (from + (to - from) * i / n) * Math.PI / 180; out.push([520 + r * Math.sin(a), 330 - r * Math.cos(a)]); } return out; };   // points around the head, `r` from its middle; 0 degrees is the top
const LEFT_BELOW = [240, 500, 500, 700], LEFT_ABOVE = [240, 100, 500, 420], RIGHT = [540, 100, 800, 720];
const LOCK = [[240, 460], [470, 460]], TOP = [[360, 175], [680, 175]];
const NEAR_HEAD = [440, 170, 600, 240], RIM = [470, 95, 570, 112];

// points inside the left lock, below the line of the cut, where the hair is full at the start
const IN_LOCK = []; for (const y of [520, 560, 600]) for (let x = 320; x <= 390; x += 10) IN_LOCK.push([x, y]);
const alphas = async (pg, pts) => { const out = []; for (const p of pts) out.push(await alpha(pg, p[0], p[1])); return out; };
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
// the share of the values that are 12 or more away from the middle one
const uneven = a => { const m = a.slice().sort((x, y) => x - y)[a.length >> 1]; return a.filter(v => Math.abs(v - m) >= 12).length / a.length; };
const dropped = pg => P(pg, () => window.__salon.stats().dropped);
// hair is falling now: the page is busy and the canvases of what falls have paint
const falling = pg => P(pg, () => { let t = 0; for (const c of document.querySelectorAll('#client canvas.fx')) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) t += d[i]; } return window.__salon.busy() && t > 2000; });
const state = pg => P(pg, () => window.__salon.state());
// how many layers of each strand are cut (three numbers a strand)
const cutLayers = st => { const out = []; for (let s = 0; s < st.cut.length / 3; s++) out.push(st.cut.slice(s * 3, s * 3 + 3).filter(v => v > 0).length); return out; };

test('CA-1: one pass across the left lock leaves the hair below, thinner; a little falls and is gone in 2 s; the rest stays; she is calm', { timeout: 30000 }, async () => {
  const pg = await open();
  const below = await count(pg, LEFT_BELOW), above = await count(pg, LEFT_ABOVE), right = await count(pg, RIGHT), full = mean(await alphas(pg, IN_LOCK));
  assert.ok(full >= 245, 'the lock is not full at the start: ' + full);
  await swipe(pg, LOCK);
  assert.ok(await falling(pg), 'nothing fell');
  await pg.waitForFunction(() => !window.__salon.busy(), null, { timeout: 2000 });
  assert.equal(await falling(pg), false, 'what fell is still on the screen');
  assert.equal(await count(pg, LEFT_BELOW), below, 'hair below the pass is gone after one pass');
  const thin = mean(await alphas(pg, IN_LOCK));
  assert.ok(thin >= 150 && thin <= 235, 'after one pass the lock is not thinner: ' + thin.toFixed(0) + ' (full ' + full.toFixed(0) + ')');
  assert.equal(await count(pg, LEFT_ABOVE), above); assert.equal(await count(pg, RIGHT), right);
  assert.equal(await face(pg), 'calm');
  await pg.context().close();
});

test('CA-2: the second pass thins it more and drops a little more; the third takes away what was below; above and the other side stay', { timeout: 30000 }, async () => {
  const pg = await open();
  const below = await count(pg, LEFT_BELOW), above = await count(pg, LEFT_ABOVE), right = await count(pg, RIGHT);
  await swipe(pg, LOCK); await settled(pg);
  const one = mean(await alphas(pg, IN_LOCK));
  await swipe(pg, LOCK); assert.ok(await falling(pg), 'nothing fell at the second pass'); await settled(pg);
  const two = mean(await alphas(pg, IN_LOCK));
  assert.equal(await count(pg, LEFT_BELOW), below, 'hair below the pass is gone after two passes');
  assert.ok(two <= one - 30 && two >= 70 && two <= 180, 'after two passes: ' + two.toFixed(0) + ' (after one: ' + one.toFixed(0) + ')');
  await swipe(pg, LOCK); assert.ok(await falling(pg) && await dropped(pg) > 0, 'nothing fell at the third pass'); await settled(pg);
  assert.equal(await count(pg, LEFT_BELOW), 0, 'hair is left below after three passes');
  assert.ok(mean(await alphas(pg, IN_LOCK)) < 8, 'paint is left below after three passes');
  assert.equal(await count(pg, LEFT_ABOVE), above); assert.equal(await count(pg, RIGHT), right);
  await pg.context().close();
});

test('CA-3: thin hair is made of wisps, fuller and thinner side by side, with no hole and no dead point in it', { timeout: 30000 }, async () => {
  const pg = await open();
  const wide = [[230, 470], [820, 470]], all = []; for (let x = 232; x <= 820; x += 4) all.push([x, 560]);
  const full = await alphas(pg, all), row = all.filter((p, i) => full[i] >= 245);   // every strand that is full hair at the start, on both sides of her face
  assert.ok(row.length >= 60, 'points of full hair in the row: ' + row.length);
  await swipe(pg, wide); await settled(pg);
  // the hair beside her neck, whose strands pass behind her face at the height of the finger, is not cut: it stays full
  const one = await alphas(pg, row), thin = row.filter((p, i) => one[i] <= 245);
  assert.ok(thin.length >= row.length * 0.8, 'strands that got thinner after one pass: ' + thin.length + ' of ' + row.length);
  const full1 = row.filter((p, i) => one[i] > 245).map(p => p[0]);
  assert.ok(full1.every(x => x >= 436 && x <= 600), 'a strand away from her neck is as full as before after one pass, at x ' + full1.join(' '));
  let a = one.filter(v => v <= 245);
  assert.ok(Math.min(...a) >= 110, 'a hole in the thin hair after one pass: ' + a.join(' '));
  assert.ok(uneven(a) >= 0.3, 'the hair got thinner all the same, like a veil: ' + a.join(' '));
  await swipe(pg, wide); await settled(pg);
  a = await alphas(pg, thin);
  const was = one.filter(v => v <= 245);
  assert.ok(a.every((v, i) => v <= was[i] - 15), 'a strand did not get thinner at the second pass: ' + a.join(' ') + ' after ' + was.join(' '));
  assert.ok(Math.min(...a) >= 50, 'a hole in the thin hair after two passes: ' + a.join(' '));
  assert.ok(uneven(a) >= 0.3, 'after two passes the hair is a veil: ' + a.join(' '));
  await pg.context().close();
});

test('CA-4: going back and forth without lifting the finger counts as passes: two crossings leave hair, the third cuts', { timeout: 30000 }, async () => {
  const pg = await open();
  const below = await count(pg, LEFT_BELOW), A = LOCK[0], B = LOCK[1];
  await swipe(pg, [A, B, A]); await settled(pg);
  assert.equal(await count(pg, LEFT_BELOW), below, 'two crossings cut the lock');
  assert.equal(await P(pg, () => window.__salon.undoable()), 1, 'one gesture');
  await pg.click('#again');
  await swipe(pg, [A, B, A, B]); await settled(pg);
  assert.equal(await count(pg, LEFT_BELOW), 0, 'three crossings in one gesture did not cut the lock');
  await pg.context().close();
});

test('CA-17: the passes need not be at the same height: a little above or below the last one, each still cuts one more layer', { timeout: 30000 }, async () => {
  const pg = await open();
  const below = await count(pg, LEFT_BELOW);
  await swipe(pg, [[240, 460], [470, 460]]); await settled(pg);
  await swipe(pg, [[240, 448], [470, 448]]); await settled(pg);
  assert.equal(await count(pg, LEFT_BELOW), below, 'two passes cut the lock');
  const n = cutLayers(await state(pg));
  const some = n.filter(v => v > 0).length, two = n.filter(v => v === 2).length;
  assert.ok(two >= 20 && two >= some * 0.8, 'a pass a little above the last one did not cut a second layer: ' + two + ' strands with two layers cut, of ' + some);
  await swipe(pg, [[240, 470], [470, 470]]); await settled(pg);
  assert.equal(await count(pg, LEFT_BELOW), 0, 'three passes at about the same height did not cut the lock');
  await pg.context().close();
});

test('CA-5: a finger that stays and trembles on one place cuts one layer there, no more', { timeout: 30000 }, async () => {
  const pg = await open();
  const p = await at(pg, 340, 460);
  await pg.mouse.move(p.x, p.y); await pg.mouse.down();
  for (let i = 0; i < 40; i++) await pg.mouse.move(p.x + (i % 3) - 1, p.y + (i % 2));
  await pg.mouse.up(); await settled(pg);
  const n = cutLayers(await state(pg));
  assert.ok(n.filter(v => v === 1).length >= 8, 'the finger cut nothing: ' + n.filter(v => v > 0).length + ' strands');
  assert.equal(n.filter(v => v > 1).length, 0, 'a finger that did not leave cut more than one layer in ' + n.filter(v => v > 1).length + ' strands');
  await pg.context().close();
});

// found by the independent review: a finger that rocks a little without leaving the place let the strands at the edge of
// the finger go out and come back, and each time they came back they lost one more layer
for (const [wide, moves] of [[6, 5], [8, 4], [8, 8], [12, 6], [20, 6]]) {
  test('CA-18: a finger that rocks ' + wide + ' points from side to side on one place, ' + moves + ' moves each way, cuts one layer there, no more', { timeout: 30000 }, async () => {
    const pg = await open();
    const below = await count(pg, LEFT_BELOW), a = await at(pg, 340, 460), b = await at(pg, 340 + wide, 460);
    await pg.mouse.move(a.x, a.y); await pg.mouse.down();
    for (let i = 0; i < 16; i++) await pg.mouse.move(i % 2 ? a.x : b.x, a.y, { steps: moves });
    await pg.mouse.up(); await settled(pg);
    const n = cutLayers(await state(pg));
    assert.ok(n.filter(v => v === 1).length >= 8, 'the finger cut nothing: ' + n.filter(v => v > 0).length + ' strands');
    assert.equal(n.filter(v => v > 1).length, 0, 'a finger that rocked on one place cut more than one layer in ' + n.filter(v => v > 1).length + ' strands');
    assert.equal(await count(pg, LEFT_BELOW), below, 'a finger that rocked on one place cut the lock');
    await pg.context().close();
  });
}

test('CA-19: a pass 30 points above the last one is a pass at the same place and cuts a second layer; one 90 points above trims the front layer again', { timeout: 30000 }, async () => {
  const pg = await open();
  await swipe(pg, [[240, 470], [470, 470]]); await settled(pg);
  await swipe(pg, [[240, 440], [470, 440]]); await settled(pg);
  let n = cutLayers(await state(pg));
  let some = n.filter(v => v > 0).length, two = n.filter(v => v === 2).length;
  assert.ok(two >= 20 && two >= some * 0.7, 'a pass 30 points above the last one did not cut a second layer: ' + two + ' strands with two layers cut, of ' + some);
  await pg.click('#again');
  await swipe(pg, [[240, 520], [470, 520]]); await settled(pg);
  await swipe(pg, [[240, 430], [470, 430]]); await settled(pg);
  n = cutLayers(await state(pg));
  some = n.filter(v => v > 0).length; two = n.filter(v => v === 2).length;
  assert.ok(some >= 20 && two <= some * 0.2, 'a pass far above the last one cut a second layer in ' + two + ' strands of ' + some);
  await pg.context().close();
});

test('CA-6: three taps on the same place cut the strand there', { timeout: 30000 }, async () => {
  const pg = await open();
  const p = await at(pg, 340, 460);
  assert.ok(await alpha(pg, 340, 620) >= 245);
  for (let i = 1; i <= 3; i++) {
    await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.up(); await settled(pg);
    const a = await alpha(pg, 340, 620);
    if (i < 3) assert.ok(a >= 50 && a <= 245, 'after tap ' + i + ' the strand below is ' + a);
    else assert.ok(a < 8, 'after three taps the strand below is still there: ' + a);
  }
  assert.equal(await P(pg, () => window.__salon.undoable()), 3, 'three gestures');
  await pg.context().close();
});

test('CA-7: each pass around the coily hair makes it smaller; after one there is hair beyond the line of the finger, after three there is none; it never goes see-through', { timeout: 60000 }, async () => {
  const pg = await open({ boy: true });
  const line = around(200, -80, 80), beyond = around(210, -60, 60, 12), inside = around(160, -60, 60, 12);
  const start = await count(pg), seen = [];
  assert.ok(Math.min(...await alphas(pg, beyond)) >= 200, 'no hair beyond the line at the start');
  for (let i = 1; i <= 3; i++) {
    await swipe(pg, line); await settled(pg);
    seen.push(await count(pg));
    assert.ok(seen[i - 1] < (i > 1 ? seen[i - 2] : start) - 150, 'pass ' + i + ' did not make it smaller: ' + start + ' ' + seen.join(' '));
    assert.ok(Math.min(...await alphas(pg, inside)) >= 235, 'pass ' + i + ': the hair inside the line is see-through');
    if (i === 1) assert.ok(mean(await alphas(pg, beyond)) >= 150, 'one pass took all the hair beyond the line');
  }
  assert.ok(Math.max(...await alphas(pg, beyond)) < 40, 'hair is left beyond the line after three passes');
  assert.equal(await face(pg), 'calm');
  await pg.context().close();
});

test('CA-8: three passes leave the hair one stroke leaves in the third proof, girl and boy', { timeout: 60000 }, async () => {
  for (const boy of [false, true]) {
    const line = boy ? around(200, -80, 80) : [[230, 460], [820, 460]];
    const old = await open({ boy, page: 'salon.html' });
    await swipe(old, line); await settled(old);
    const want = await count(old);
    await old.context().close();
    const pg = await open({ boy });
    assert.ok(want < await count(pg) - 400, 'the stroke cut nothing in the third proof');
    for (let i = 0; i < 3; i++) { await swipe(pg, line); await settled(pg); }
    const got = await count(pg);
    assert.ok(Math.abs(got - want) <= want * 0.1, (boy ? 'boy' : 'girl') + ': ' + got + ' cells after three passes, ' + want + ' after one stroke in the third proof');
    await pg.context().close();
  }
});

test('CA-9: on top of her head she is calm while the hair gets thin; when it is gone the short hair shows and she is startled, then calm within 3 s', { timeout: 30000 }, async () => {
  const pg = await open();
  const near = await count(pg, NEAR_HEAD);
  for (let i = 1; i <= 2; i++) {
    await swipe(pg, TOP);
    assert.equal(await face(pg), 'calm', 'startled at pass ' + i);
    await settled(pg);
    assert.equal(await count(pg, NEAR_HEAD), near, 'the hair on top is gone at pass ' + i);
  }
  await swipe(pg, TOP);
  assert.equal(await face(pg), 'oh', 'not startled when the hair on top went');
  assert.ok(await count(pg, NEAR_HEAD) < near * 0.5, 'the hair on top is still there');
  await pg.waitForFunction(() => window.__salon.face() === 'calm', null, { timeout: 3000 });
  await pg.context().close();
});

test('CA-10: undo takes one pass back, then the other: the hair of the start, point by point, and the button goes out', { timeout: 30000 }, async () => {
  const pg = await open();
  await keep(pg, 'start');
  await swipe(pg, LOCK); await settled(pg); await keep(pg, 'one');
  await swipe(pg, LOCK); await settled(pg);
  assert.ok((await differ(pg, 'one')).many > 200, 'the second pass changed nothing');
  await pg.click('#undo');
  assert.equal((await differ(pg, 'one')).worst, 0, 'undo did not bring the hair of one pass back');
  assert.equal(await pg.locator('#undo').isDisabled(), false);
  await pg.click('#undo');
  assert.deepEqual(await differ(pg, 'start'), { worst: 0, many: 0 });
  assert.equal(await pg.locator('#undo').isDisabled(), true);
  await pg.context().close();
});

test('CA-11: Again brings the whole hair back; the tonic grows every layer back little by little and cuts nothing', { timeout: 90000 }, async () => {
  const pg = await open();
  const paint = await ink(pg);
  await keep(pg, 'start');
  await swipe(pg, LOCK); await swipe(pg, LOCK); await settled(pg);
  const thin = await ink(pg);
  assert.ok(thin < paint * 0.97, 'two passes took no paint away');
  await pg.click('#again');
  assert.deepEqual(await differ(pg, 'start'), { worst: 0, many: 0 });
  await pg.click('#undo'); await settled(pg);
  assert.ok(Math.abs(await ink(pg) - thin) <= thin * 0.001, 'undo did not bring the cut back');
  await pg.click('#tonic');
  let last = await ink(pg);
  await swipe(pg, [[330, 450], [330, 480]], 4);
  assert.ok(await ink(pg) > last, 'the tonic made nothing grow');
  assert.ok(await ink(pg) < paint * 0.985, 'the hair came back at once, not little by little');
  for (let k = 0; k < 3; k++) for (const x of [280, 330, 380, 430, 470]) { last = await ink(pg); await swipe(pg, [[x, 440], [x, 720]], 20); assert.ok(await ink(pg) >= last, 'the tonic took hair away'); }
  assert.ok(await ink(pg) >= paint * 0.97 && await ink(pg) <= paint, 'the picture of the hair is not back: ' + await ink(pg) + ' of ' + paint);
  assert.equal(await face(pg), 'calm');
  await pg.context().close();
});

test('CA-12: the hair is drawn again from what is kept of it: three numbers a strand, under 8 kB', { timeout: 30000 }, async () => {
  for (const boy of [false, true]) {
    const pg = await open({ boy });
    await swipe(pg, boy ? around(200, -80, 80) : LOCK); await swipe(pg, boy ? around(175, -40, 40) : [[240, 520], [470, 520]]); await settled(pg);
    await keep(pg, 'cut');
    const st = await state(pg), n = cutLayers(st);
    assert.ok(st.cut.length === (boy ? 256 : 260) * 3, 'numbers kept: ' + st.cut.length);
    assert.ok(n.some(v => v === 1) || n.some(v => v === 2), 'no strand with only some of its layers cut');
    assert.ok(JSON.stringify(st).length < 8000, 'what is kept has ' + JSON.stringify(st).length + ' bytes');
    await pg.click('#again');
    assert.ok((await differ(pg, 'cut')).many > 200);
    assert.equal(await P(pg, s => window.__salon.restore(s), st), true);
    const d = await differ(pg, 'cut');
    assert.ok(d.worst <= 12 && d.many === 0, (boy ? 'boy' : 'girl') + ': the hair drawn again is not the same: ' + JSON.stringify(d));
    assert.equal(await P(pg, s => window.__salon.restore({ who: s.who, cut: s.cut.slice(0, s.cut.length / 3) }), st), false, 'a hair kept with one number a strand was taken');
    await pg.context().close();
  }
});

test('CA-13: the work of a swipe from side to side is at most 8 ms a move on average, and no move takes more than 25 ms', { timeout: 90000 }, async () => {
  for (const boy of [false, true]) for (const tool of ['scissors', 'tonic']) {
    const pg = await open({ boy });
    if (tool === 'tonic') { for (let i = 0; i < 3; i++) await swipe(pg, [[170, boy ? 200 : 300], [870, boy ? 200 : 300]], 40); await settled(pg); await pg.click('#tonic'); }
    const s0 = await P(pg, () => window.__salon.stats());
    for (let i = 0; i < 3; i++) await swipe(pg, [[170, boy ? 220 : 470], [870, boy ? 220 : 470]], 40);
    await settled(pg);
    const s = await P(pg, () => window.__salon.stats()), moves = s.moves - s0.moves, tag = (boy ? 'boy, ' : 'girl, ') + tool + ': ';
    assert.ok(moves >= 60, tag + 'moves seen: ' + moves);
    assert.ok((s.work - s0.work) / moves <= 8, tag + ((s.work - s0.work) / moves).toFixed(1) + ' ms a move (limit 8)');
    assert.ok(s.worst <= 25, tag + 'the slowest move took ' + s.worst + ' ms (limit 25)');
    await pg.context().close();
  }
});

test('CA-14: three languages, the hint asks for several passes, every button has its name and does its work; no error, nothing asked outside the site', { timeout: 60000 }, async () => {
  const names = {}, hint = {};
  for (const lang of ['pt', 'en', 'es']) {
    const pg = await open({ query: '&idioma=' + lang });
    names[lang] = await P(pg, () => ['#scissors', '#tonic', '#undo', '#again', '#swap'].map(s => document.querySelector(s).getAttribute('aria-label')));
    hint[lang] = (await pg.locator('#hint').textContent()).trim();
    assert.equal(await pg.locator('#hint').isVisible(), true, lang + ': no hint');
    const pressed = () => P(pg, () => ['#scissors', '#tonic'].map(s => document.querySelector(s).getAttribute('aria-pressed')));
    assert.deepEqual(await pressed(), ['true', 'false']);
    await swipe(pg, LOCK); await swipe(pg, TOP); await settled(pg);
    assert.equal(await pg.locator('#hint').isVisible(), false, lang + ': the hint stays after the first touch');
    await pg.click('#undo'); assert.equal(await P(pg, () => window.__salon.undoable()), 1, lang + ': undo');
    await pg.click('#tonic'); assert.deepEqual(await pressed(), ['false', 'true']); await swipe(pg, LOCK);
    await pg.click('#scissors'); assert.deepEqual(await pressed(), ['true', 'false']);
    const cut = await ink(pg); await pg.click('#again'); assert.ok(await ink(pg) > cut, lang + ': again');
    await pg.click('#swap'); assert.equal(await P(pg, () => window.__salon.who()), 'boy', lang + ': swap');
    await swipe(pg, [[440, 200], [600, 200]]); await settled(pg);
    assert.deepEqual(pg.errors, [], lang + ': errors');
    assert.deepEqual(await P(pg, () => window.__csp), [], lang + ': security policy');
    assert.deepEqual(pg.outside, [], lang + ': asked outside the site');
    await pg.context().close();
  }
  assert.deepEqual(names.pt, ['Tesoura', 'Tônico para crescer', 'Desfazer', 'De novo', 'Outro cliente']);
  assert.deepEqual(names.en, ['Scissors', 'Grow-back tonic', 'Undo', 'Again', 'Another client']);
  assert.deepEqual(names.es, ['Tijeras', 'Tónico para crecer', 'Deshacer', 'Otra vez', 'Otro cliente']);
  assert.match(hint.pt, /várias vezes/); assert.match(hint.en, /few times/); assert.match(hint.es, /varias veces/);
  assert.equal(new Set(Object.values(hint)).size, 3, 'the hint is the same in two languages: ' + JSON.stringify(hint));
});
