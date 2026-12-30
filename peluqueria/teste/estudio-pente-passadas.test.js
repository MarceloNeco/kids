// Haircut module of the Peluqueria, slice 18: the comb asks for more than one pass
// (spec docs/specs/estudio-fatia-18.md, CA-143 to CA-161).
// Run: node --test peluqueria/teste/estudio-pente-passadas.test.js (from the root of the kids repository)
// Places are in points of the paintings (1040 x 1400).
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
let server, browser, base;

test.before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  base = 'http://localhost:' + server.address().port + '/peluqueria/estudio/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  if (opts.lists) await pg.route(/estudio\/clients\.js/, async r => { const res = await r.fetch(); await r.fulfill({ response: res, body: opts.lists(await res.text()) }); });
  // the platform switches (recursos.js) are asked from a folder beside the site, which the test server does not have
  pg.on('console', m => { if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(m.location().url)) errors.push(m.text()); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  pg.errors = errors; pg.outside = outside;
  await pg.goto(base + 'index.html?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  return pg;
}
const P = (pg, f, a) => pg.evaluate(f, a);
const S = (pg, name, ...args) => P(pg, ([n, a]) => window.__studio[n].apply(null, a), [name, args]);
const at = (pg, x, y) => S(pg, 'at', x, y);
const still = async pg => {
  await pg.evaluate(() => { window.__k = null; });
  await pg.waitForFunction(() => { const r = document.getElementById('client').getBoundingClientRect(), k = [r.left, r.top, r.width].map(v => v.toFixed(2)).join(); const same = window.__k === k; window.__k = k; return same; }, null, { polling: 120, timeout: 5000 });
};
const rest = pg => pg.waitForFunction(() => !window.__studio.busy());
// the client in the chair, as it arrives, with the comb in the hand
async function sit(who, opts) {
  const pg = await open(opts);
  if (opts && opts.sounds) await pg.waitForFunction(() => window.__studio.sound().loaded, null, { timeout: 15000 });
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
  await still(pg);
  await pg.click('.tool[data-tool="comb"]'); await still(pg);
  return pg;
}
async function again(pg, who) {
  await S(pg, 'go', 'pick'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who); await still(pg); await rest(pg);
  await pg.click('.tool[data-tool="comb"]'); await still(pg);
}
// how much of the mess is seen at a point of the painting, 0 to 1 (the messy painting is solid at the places of these tests)
const dot = (pg, x, y) => P(pg, ([x, y]) => document.querySelector('#client canvas.messy').getContext('2d').getImageData(x, y, 1, 1).data[3] / 255, [x, y]);
const whole = pg => P(pg, () => { const c = document.querySelector('#client canvas.messy'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let t = 0; for (let i = 3; i < d.length; i += 4) t += d[i]; return t; });
const inBox = (pg, r) => P(pg, r => { const d = document.querySelector('#client canvas.messy').getContext('2d').getImageData(r[0], r[1], r[2] - r[0], r[3] - r[1]).data; let t = 0; for (let i = 3; i < d.length; i += 4) t += d[i]; return t; }, r);
async function swipe(pg, points, steps = 14) {
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
  await pg.mouse.up(); await rest(pg);
}
const clean = pg => { assert.deepEqual(pg.errors, [], 'errors on the page'); assert.deepEqual(pg.outside, [], 'asked something from outside'); };
const pct = v => Math.round(v * 100) + ' %';
// a place over the tidy hair where the messy painting is solid and the mess asks for as many passes as the test wants,
// with the same number all along the middle of the pass: looked for in the boxes given, since the knots are drawn each time
const BOXES = {
  girl: [[300, 320, 380, 640], [680, 320, 750, 640], [420, 110, 620, 200]],
  boy: [[400, 110, 660, 260]]
};
const HALF = 100;                                          // a pass goes this far to each side of the place (the camera is close: the pass stays on the screen)
const spot = (pg, who, asks) => P(pg, ([boxes, asks]) => {
  const x = document.querySelector('#client canvas.messy').getContext('2d'), S = window.__studio;
  for (const b of boxes) for (let py = b[1]; py <= b[3]; py += 10) for (let px = b[0]; px <= b[2]; px += 10) {
    if (x.getImageData(px, py, 1, 1).data[3] < 242) continue;
    if ([-60, -40, -20, 0, 20, 40, 60].every(dx => [-12, 0, 12].every(dy => S.asks(px + dx, py + dy) === asks))) return [px, py];   // the same all around: the screen blends a cell with the ones beside it
  }
  return null;
}, [BOXES[who], asks]);
// the knots are drawn each time a client sits: when this draw has no such place among the places of the test, the
// client sits again, messy, for another draw
async function place(pg, who, asks) {
  for (let k = 0; k < 8; k++) { const s = await spot(pg, who, asks); if (s) return s; await again(pg, who); }
  return null;
}
const pass = (pg, s, steps) => swipe(pg, [[s[0] - HALF, s[1]], [s[0] + HALF, s[1]]], steps);
const ROWS = { girl: { rows: [60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720], x0: 210, x1: 830 }, boy: { rows: [60, 130, 200, 270, 340], x0: 290, x1: 780 } };   // 60 to 70 points between the rows: less than the width of the comb
async function sweep(pg, who) { const m = ROWS[who]; for (const y of m.rows) { if (!await S(pg, 'messy')) break; await swipe(pg, [[m.x0, y], [m.x1, y]], 10); } }

test('CA-143: the comb that touches the hair and lifts without moving changes nothing', async () => {
  const pg = await sit('girl'), was = await whole(pg);
  for (const s of [[330, 450], [520, 150], [720, 450]]) { const p = await at(pg, s[0], s[1]); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.up(); }
  await rest(pg);
  assert.equal(await whole(pg), was, 'a touch without a move took mess away');
  assert.equal(await S(pg, 'mess'), 1);
  clean(pg); await pg.context().close();
});

test('CA-144: a place that asks for two passes keeps about half of its mess after one, and none after two', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who), s = await place(pg, who, 2);
    assert.ok(s, who + ': no place that asks for two passes among the places of the test');
    await pass(pg, s);
    let v = await dot(pg, s[0], s[1]);
    assert.ok(v > 0.35 && v < 0.65, who + ': after one pass ' + pct(v) + ' of the mess is left there');
    assert.equal(await S(pg, 'messy'), true);
    await pass(pg, s);
    v = await dot(pg, s[0], s[1]);
    assert.ok(v < 0.08, who + ': after two passes ' + pct(v) + ' of the mess is left there');
    clean(pg); await pg.context().close();
  }
});

test('CA-145: a knot asks for three passes: two thirds, one third, nothing', async () => {
  const pg = await sit('girl'), s = await place(pg, 'girl', 3);
  assert.ok(s, 'no knot among the places of the test');
  const want = [[0.52, 0.80], [0.20, 0.47], [-1, 0.08]];
  for (let n = 0; n < 3; n++) {
    await pass(pg, s);
    const v = await dot(pg, s[0], s[1]);
    assert.ok(v > want[n][0] && v < want[n][1], 'after ' + (n + 1) + ' pass(es) ' + pct(v) + ' of the knot is left');
  }
  clean(pg); await pg.context().close();
});

test('CA-146: going and coming back over a place in one gesture counts twice', async () => {
  const pg = await sit('girl'), s = await place(pg, 'girl', 2);
  assert.ok(s, 'no place that asks for two passes');
  await swipe(pg, [[s[0] - HALF, s[1]], [s[0] + HALF, s[1]], [s[0] - HALF, s[1]]]);
  const v = await dot(pg, s[0], s[1]);
  assert.ok(v < 0.08, 'there and back left ' + pct(v) + ' of the mess');
  clean(pg); await pg.context().close();
});

test('CA-147: the comb that stands still on a place does not go on tidying it', async () => {
  const pg = await sit('girl'), s = await place(pg, 'girl', 2);
  assert.ok(s, 'no place that asks for two passes');
  await pass(pg, s);
  const was = await dot(pg, s[0], s[1]), all = await whole(pg), p = await at(pg, s[0], s[1]);
  assert.ok(was > 0.35, 'one pass left only ' + pct(was));
  await pg.mouse.move(p.x, p.y); await pg.mouse.down();
  for (let i = 0; i < 12; i++) { await pg.mouse.move(p.x, p.y); await pg.waitForTimeout(20); }
  await pg.mouse.up(); await rest(pg);
  assert.equal(await dot(pg, s[0], s[1]), was, 'the comb standing still tidied the place');
  assert.equal(await whole(pg), all, 'the comb standing still took mess away');
  clean(pg); await pg.context().close();
});

test('CA-148: the same pass, slow or fast, takes the same mess', async () => {
  const left = [];
  for (const steps of [3, 30]) {
    const pg = await sit('girl'), s = await place(pg, 'girl', 2);
    assert.ok(s, 'no place that asks for two passes');
    await pass(pg, s, steps);
    left.push(await dot(pg, s[0], s[1]));
    clean(pg); await pg.context().close();
  }
  assert.ok(left[0] > 0.35 && left[0] < 0.65, 'the fast pass left ' + pct(left[0]));
  assert.ok(Math.abs(left[0] - left[1]) <= 0.04, 'fast left ' + pct(left[0]) + ', slow left ' + pct(left[1]));
});

test('CA-149: about a third of the mess is knots, the rest asks for two passes, and the knots are somewhere else when the client sits again', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who), k = await S(pg, 'knots');
    assert.ok(k && k.few > 0 && k.many > 0, who + ': ' + JSON.stringify(k));
    assert.equal(k.other, 0, who + ': places that ask for another number of passes');
    const share = k.many / (k.few + k.many);
    assert.ok(share >= 0.15 && share <= 0.45, who + ': ' + pct(share) + ' of the mess is knots');
    await again(pg, who);
    const k2 = await S(pg, 'knots');
    assert.notEqual(k2.mark, k.mark, who + ': the knots are in the same places when the client sits again');
    clean(pg); await pg.context().close();
  }
});

test('CA-150: a sweep of rows all over the hair, once, leaves it messy; repeated, it tidies in three sweeps at most', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who);
    await sweep(pg, who);
    assert.equal(await S(pg, 'messy'), true, who + ': one sweep tidied the hair');
    assert.ok(await S(pg, 'mess') > 0.5, who + ': one sweep left only ' + pct(await S(pg, 'mess')) + ' of the mess to comb');
    let n = 1;
    while (n < 3 && await S(pg, 'messy')) { await sweep(pg, who); n++; }
    assert.equal(await S(pg, 'messy'), false, who + ': three sweeps did not tidy the hair: ' + pct(await S(pg, 'mess')) + ' left');
    await pg.waitForFunction(() => { const c = document.querySelector('#client canvas.messy'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; }, null, { timeout: 3000 }).catch(() => assert.fail(who + ': the tidy hair still shows mess'));
    clean(pg); await pg.context().close();
  }
});

test('CA-151: a place with half of its mess does not count as combed, and the wisps that hang from it are fainter, not gone', async () => {
  // one pass inside the hair on the top of the head: the wisps above it hang from there
  const pg = await sit('girl'), above = [300, 0, 740, 60], was = await inBox(pg, above);
  assert.ok(was > 100000, 'no wisps above the top of the head: ' + was);
  await swipe(pg, [[300, 110], [740, 110]], 12);
  assert.ok(await dot(pg, 520, 110) < 0.85, 'the pass took nothing on the top of the head');
  assert.equal(await S(pg, 'mess'), 1, 'a place with mess left counts as combed');
  const now = await inBox(pg, above) / was;
  assert.ok(now > 0.25, 'the wisps above went whole with a place that is not combed yet: ' + now.toFixed(2) + ' of their paint is left');
  assert.ok(now < 0.8, 'the wisps above stay as strong as before over a place half combed: ' + now.toFixed(2) + ' of their paint is left');
  clean(pg); await pg.context().close();
});

test('CA-152: the comb sounds while it takes mess away, also when no place is done yet; a touch without a move is silent', async () => {
  const pg = await sit('girl', { sounds: true });
  const p = await at(pg, 330, 450);
  await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.up(); await rest(pg);
  assert.deepEqual((await S(pg, 'sound')).heard, [], 'a touch without a move sounded');
  const s = await place(pg, 'girl', 2);
  assert.ok(s, 'no place that asks for two passes');
  await pass(pg, s);
  assert.equal(await S(pg, 'mess'), 1, 'one pass finished a place');
  assert.ok((await S(pg, 'sound')).heard.includes('+comb-brush'), 'the first pass was silent: ' + (await S(pg, 'sound')).heard.join());
  clean(pg); await pg.context().close();
});

test('CA-153: wet hair is combed in a wider band', async () => {
  const drop = {};
  for (const wet of [0, 0.6]) {
    const pg = await sit('girl');
    await S(pg, 'wet', wet);
    const s = [330, 450], off = [s[0], s[1] + 85], was = await dot(pg, off[0], off[1]);
    await pass(pg, s);
    drop[wet] = was - await dot(pg, off[0], off[1]);
    clean(pg); await pg.context().close();
  }
  assert.ok(drop[0] < 0.01, 'dry hair lost mess 85 points beside the pass: ' + pct(drop[0]));
  assert.ok(drop[0.6] > 0.04, 'wet hair lost only ' + pct(drop[0.6]) + ' of its mess 85 points beside the pass');
});

test('CA-154: the numbers of the comb are in its line of the lists, not in the engine', async () => {
  const lists = fs.readFileSync(path.join(root, 'peluqueria', 'estudio', 'clients.js'), 'utf8');
  const line = lists.split('\n').filter(l => /id: 'comb'/.test(l))[0] || '';
  assert.match(line, /asks: 2\b/); assert.match(line, /knots: 3\b/); assert.match(line, /knotted: 0\.3\b/);
  // with other numbers in the line, the comb obeys them: one pass everywhere, no knots
  let pg = await sit('girl', { lists: t => t.replace(/asks: 2\b/, 'asks: 1').replace(/knotted: 0\.3\b/, 'knotted: 0') });
  let k = await S(pg, 'knots');
  assert.ok(k.few > 0 && k.many === 0 && k.other === 0, 'the engine did not read the line: ' + JSON.stringify(k));
  await pass(pg, [330, 450]);
  assert.ok(await dot(pg, 330, 450) < 0.08, 'with one pass asked, one pass left ' + pct(await dot(pg, 330, 450)));
  clean(pg); await pg.context().close();
  // four passes, five in a knot, half of the mess in knots
  pg = await sit('girl', { lists: t => t.replace(/asks: 2\b/, 'asks: 4').replace(/knots: 3\b/, 'knots: 5').replace(/knotted: 0\.3\b/, 'knotted: 0.5') });
  k = await S(pg, 'knots');
  assert.ok(k.few > 0 && k.many > 0 && k.other === 0, 'four and five passes asked: ' + JSON.stringify(k));
  assert.ok(Math.abs(k.many / (k.few + k.many) - 0.5) < 0.15, pct(k.many / (k.few + k.many)) + ' of the mess is knots, with half asked');
  const s = await place(pg, 'girl', 5);
  assert.ok(s, 'no knot that asks for five passes');
  await pass(pg, s);
  const left = await dot(pg, s[0], s[1]);
  assert.ok(left > 0.72 && left < 0.88, 'one pass of five left ' + pct(left));
  clean(pg); await pg.context().close();
});

// the pieces of mess on the screen that touch no tidy hair and have 40 points of clear paint (above 60 of 255) or more.
// What makes one piece is paint above 20 that touches: the faint paint the eye still sees between two clear parts
const loose = pg => P(pg, () => {
  const W = 1040, H = 1400, q = s => document.querySelector(s), al = cv => cv.getContext('2d').getImageData(0, 0, W, H).data;
  const m = al(q('#client canvas.messy')), f = al(q('#client canvas.hair.front')), b = al(q('#client canvas.hair.back'));
  const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(q('#figure img'), 0, 0, W, H); const body = al(t);
  const N = W * H, mess = new Uint8Array(N), hair = new Uint8Array(N), seen = new Uint8Array(N), stack = new Int32Array(N), big = [];
  for (let i = 0; i < N; i++) { if (m[i * 4 + 3] > 20) mess[i] = m[i * 4 + 3] > 60 ? 2 : 1; if (f[i * 4 + 3] > 128 || (b[i * 4 + 3] > 128 && body[i * 4 + 3] < 128)) hair[i] = 1; }
  for (let i = 0; i < N; i++) {
    if (!mess[i] || seen[i]) continue;
    let n = 0, top = 0, held = false, at = [i % W, Math.floor(i / W)]; stack[top++] = i; seen[i] = 1;
    while (top) {
      const j = stack[--top], x = j % W, y = (j - x) / W; if (mess[j] === 2) n++; if (hair[j]) held = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy, k = yy * W + xx; if (xx >= 0 && yy >= 0 && xx < W && yy < H && mess[k] && !seen[k]) { seen[k] = 1; stack[top++] = k; } }
    }
    if (!held && n >= 40) big.push({ n, at });
  }
  return big.sort((a, b) => b.n - a.n);
});
test('CA-155: after single passes drawn at random, with the hair half combed, no piece of mess is left without paint that joins it to the hair', async () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // always the same passes
  const BOX = { girl: [208, 31, 828, 751], boy: [292, 46, 778, 367] }, ROUNDS = 10;   // where the mess of each one is
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who), b = BOX[who];
    assert.deepEqual(await loose(pg), [], who + ': the painting itself has a loose piece as the client arrives');
    for (let t = 0; t < ROUNDS; t++) {
      if (t) await again(pg, who);
      const passes = [], pt = () => [Math.round(b[0] + rnd() * (b[2] - b[0])), Math.round(b[1] + rnd() * (b[3] - b[1]))];
      for (let k = 1 + Math.floor(rnd() * 4); k > 0 && await S(pg, 'messy'); k--) {   // one to four passes: a short one near where it starts, or a long one across; now and then the same way twice
        const a = pt(), z = rnd() < 0.5 ? [a[0] + Math.round(rnd() * 200 - 100), a[1] + Math.round(rnd() * 300 - 50)] : pt();
        passes.push([a, z]); await swipe(pg, [a, z], 10);
        if (rnd() < 0.3) { passes.push([z, a]); await swipe(pg, [z, a], 10); }
      }
      if (!await S(pg, 'messy')) continue;                 // all tidy: nothing is left to be loose
      const left = await loose(pg);
      assert.deepEqual(left, [], who + ', round ' + t + ', passes ' + JSON.stringify(passes) + ': ' + left.length + ' loose piece(s) of mess; the biggest has ' + (left[0] || {}).n + ' points, at ' + (left[0] || {}).at);
    }
    clean(pg); await pg.context().close();
  }
});

test('CA-156: the little hand of the comb stays after a short move over the mess and leaves after a whole pass, with the finger still down', async () => {
  const pg = await sit('girl');
  const seen = () => P(pg, () => { const e = document.getElementById('guide'), r = e.getBoundingClientRect(); return !e.hidden && r.width > 0 && +getComputedStyle(e).opacity > 0.05; });
  assert.equal(await seen(), true, 'no little hand with the comb in the hand');
  const a = await at(pg, 340, 380), b = await at(pg, 340, 420), z = await at(pg, 340, 540);   // down the lock beside the face: mess all the way
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y, { steps: 4 });
  assert.ok(await dot(pg, 340, 400) < 0.98, 'the short move took no mess: this test needs it to');
  assert.equal(await seen(), true, 'the little hand left with a move of 40 points');
  await pg.mouse.up();
  assert.equal(await seen(), true, 'the little hand left when the finger lifted after a move of 40 points');
  await pg.mouse.move(b.x, b.y); await pg.mouse.down(); await pg.mouse.move(z.x, z.y, { steps: 8 });
  assert.equal(await seen(), false, 'the little hand stayed after a whole pass of the comb');
  await pg.mouse.up();
  clean(pg); await pg.context().close();
});

test('CA-157: wisps made fainter through the place they hang from answer the comb that passes over them', async () => {
  const pg = await sit('girl'), above = [300, 0, 740, 36], was = await inBox(pg, above);
  await swipe(pg, [[300, 110], [740, 110]], 12);          // the pass the little hand teaches: the wisps above get fainter
  const faint = await inBox(pg, above) / was;
  assert.ok(faint > 0.25 && faint < 0.8, 'this test needs the wisps above fainter, not gone: ' + faint.toFixed(2));
  await swipe(pg, [[300, 4], [740, 4]], 12);              // and a pass right over them, clear of the hair they hang from
  const now = await inBox(pg, above) / was;
  assert.ok(now < faint - 0.2, 'a pass right over the faint wisps took ' + pct(faint - now) + ' of their paint: ' + faint.toFixed(2) + ' -> ' + now.toFixed(2));
  clean(pg); await pg.context().close();
});

test('CA-158: a finger that rests on a place and trembles does not comb it', async () => {
  const pg = await sit('girl'), s = await place(pg, 'girl', 2);
  assert.ok(s, 'no place that asks for two passes');
  await pass(pg, s);
  const was = await dot(pg, s[0], s[1]), all = await whole(pg), p = await at(pg, s[0], s[1]);
  assert.ok(was > 0.35, 'one pass left only ' + pct(was));
  await pg.mouse.move(p.x, p.y); await pg.mouse.down();
  for (let i = 0; i < 120; i++) await pg.mouse.move(p.x + (i % 2 ? 1 : -1), p.y + (i % 4 < 2 ? 1 : -1));   // two points of the screen, to and fro
  await pg.mouse.up(); await rest(pg);
  assert.equal(await dot(pg, s[0], s[1]), was, 'the trembling finger tidied the place');
  assert.equal(await whole(pg), all, 'the trembling finger took mess away');
  clean(pg); await pg.context().close();
});

test('CA-159: the little hand stays while the comb only brushes the edge of the hair', async () => {
  const pg = await sit('girl');
  const seen = () => P(pg, () => { const e = document.getElementById('guide'), r = e.getBoundingClientRect(); return !e.hidden && r.width > 0 && +getComputedStyle(e).opacity > 0.05; });
  for (let y = 370; y <= 500; y += 10) assert.equal(await dot(pg, 442, y), 0, 'there is mess under the middle of the comb at 442,' + y + ': choose another way');
  const was = await whole(pg);
  await swipe(pg, [[442, 370], [442, 500]], 20);
  assert.ok(await whole(pg) < was, 'the rim of the comb took no mess at all: this test needs it to');
  assert.equal(await seen(), true, 'the little hand left with the comb beside the hair');
  clean(pg); await pg.context().close();
});

test('CA-160: the comb is silent where the hair is already combed', async () => {
  const pg = await sit('girl', { sounds: true, lists: t => t.replace(/asks: 2\b/, 'asks: 1').replace(/knotted: 0\.3\b/, 'knotted: 0') });
  for (const y of [370, 410, 450, 490, 530]) await swipe(pg, [[220, y], [440, y], [220, y], [440, y], [220, y]], 10);   // a piece of the hair combed to the end
  await rest(pg);
  assert.equal(await S(pg, 'messy'), true, 'the whole hair is tidy: this test needs the rest messy');
  for (const q of [[330, 450], [300, 430], [360, 470]]) assert.ok(await dot(pg, q[0], q[1]) < 0.02, 'mess left at ' + q);
  await pg.waitForFunction(() => !window.__studio.sound().on.length, null, { timeout: 3000 });
  const n = (await S(pg, 'sound')).heard.length;
  await swipe(pg, [[320, 450], [340, 450], [320, 450]], 6);
  const more = (await S(pg, 'sound')).heard.slice(n);
  assert.deepEqual(more.filter(x => x === '+comb-brush'), [], 'the comb sounded over hair already combed: ' + more.join());
  clean(pg); await pg.context().close();
});

test('CA-161: a client who sits again has the whole mess to comb again: the passes of before do not count', async () => {
  const pg = await sit('girl'), s = [330, 450];
  await swipe(pg, [[s[0] - HALF, s[1]], [s[0] + HALF, s[1]], [s[0] - HALF, s[1]], [s[0] + HALF, s[1]]], 10);   // three passes: the place is done, knot or not
  await rest(pg);
  assert.ok(await dot(pg, s[0], s[1]) < 0.05, 'three passes left mess at the place: this test needs it combed');
  await again(pg, 'girl');
  assert.ok(await dot(pg, s[0], s[1]) > 0.98, 'the client sat again with the place combed');
  await pass(pg, s);
  const left = await dot(pg, s[0], s[1]);
  assert.ok(left > 0.35 && left < 0.75, 'after sitting again, one pass left ' + pct(left) + ' of the mess');   // a half, or two thirds in a knot
  clean(pg); await pg.context().close();
});
