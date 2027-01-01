// Haircut module of the Peluqueria, nineteenth slice: the reveal from several sides, first delivery: the front and the two
// sides (spec docs/specs/estudio-fatia-19.md, CA-162 to CA-176; since the twentieth slice, estudio-fatia-20.md, the back passes between the two sides). Run: node --test peluqueria/teste/estudio-revelacao.test.js
// (from the root of the kids repository). Places are in points of the painting (1040 x 1400). From the front, her left
// half is on the right of the screen (520 to 745) and is what the side shows; her other side shows the half on the left
// (295 to 520), mirrored.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..'), dir = path.join(root, 'peluqueria', 'estudio');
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

const read = f => fs.readFileSync(f, 'utf8');
const lists = () => { const box = {}; new Function('window', read(path.join(dir, 'clients.js')))(box); return box.StudioData; };
const P = (pg, f, a) => pg.evaluate(f, a);
const S = (pg, name, ...args) => P(pg, ([n, a]) => window.__studio[n].apply(null, a), [name, args]);
const at = (pg, x, y) => S(pg, 'at', x, y);
const count = (pg, ...box) => S(pg, 'count', ...box);
// the camera has stopped: the client is where it will stay (it comes close with a tool in the hand)
const camera = async pg => {
  await pg.evaluate(() => { window.__k = null; });
  await pg.waitForFunction(() => { const r = document.getElementById('client').getBoundingClientRect(), k = [r.left, r.top, r.width].map(v => v.toFixed(2)).join(); const same = window.__k === k; window.__k = k; return same; }, null, { polling: 120, timeout: 5000 });
};
const take = async (pg, id) => { await pg.click('.tool[data-tool="' + id + '"]'); await camera(pg); };
const away = async pg => { await pg.click('#putaway'); await camera(pg); };
const still = pg => pg.waitForFunction(() => !window.__studio.busy(), null, { timeout: 8000 });
const label = (pg, sel) => P(pg, s => document.querySelector(s).getAttribute('aria-label'), sel);
const shown = (pg, sel) => P(pg, s => { const e = document.querySelector(s); return !!e && !e.hidden && e.offsetParent !== null; }, sel);
const lang = l => ({ query: '&idioma=' + l, before: p => p.addInitScript(v => { try { localStorage.setItem('bolinho:idioma', v); } catch (e) {} }, l) });
const clean = pg => { assert.deepEqual(pg.errors, [], 'errors on the page'); assert.deepEqual(pg.outside, [], 'asked something from outside'); };
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  if (opts.block) await pg.route(opts.block, r => r.abort());   // a painting that never arrives
  if (opts.lists) await pg.route('**/estudio/clients.js', async r => { const res = await r.fetch(); await r.fulfill({ response: res, body: opts.lists(await res.text()) }); });   // the lists, changed on the way
  if (opts.motion) await pg.emulateMedia({ reducedMotion: 'reduce' });
  await pg.addInitScript(() => { window.__long = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__long.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); } catch (e) {} });
  pg.on('console', m => { const u = m.location().url; if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(u) && !(opts.block && opts.block.test(u))) errors.push(m.text() + ' ' + u); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  pg.errors = errors; pg.outside = outside;
  await pg.goto(game + 'estudio/index.html?teste' + (opts.query || ''), { waitUntil: opts.wait || 'load' });
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  await pg.waitForFunction(() => window.__studio.sound().loaded, null, { timeout: 15000 });
  return pg;
}
async function sit(pg, who) {
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
}
// the paintings of the views have come (or were given up)
const viewsIn = pg => pg.waitForFunction(() => window.__studio.views && window.__studio.views().settled, null, { timeout: 15000 });
// a client in the chair with the hair already combed (messy: true = as it arrives), and the views loaded
async function chair(who, opts = {}) {
  const pg = await open(opts);
  if (opts.dots) for (const d of opts.dots) await pg.click(d);
  await sit(pg, who);
  if (!opts.messy) { await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); }
  await viewsIn(pg); await camera(pg);
  return pg;
}
// the head turns: another one is in the chair, and the camera has stopped
async function turn(pg) {
  const was = await S(pg, 'who');
  await pg.click('#turn');
  await pg.waitForFunction(w => window.__studio.who() !== w, was);
  await camera(pg);
  return S(pg, 'who');
}
async function stroke(pg, a, b, steps = 14) {
  const p = await at(pg, a[0], a[1]), q = await at(pg, b[0], b[1]);
  await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.move(q.x, q.y, { steps }); await pg.mouse.up(); await still(pg);
}
async function clip(pg, a, b, steps) { await take(pg, 'clipper'); await stroke(pg, a, b, steps); await away(pg); }
async function dye(pg, colour, a, b) { await take(pg, 'dye'); await pg.click('.swatch[data-dye="' + colour + '"]'); await stroke(pg, a, b); await away(pg); }
const seen = (pg, box) => P(pg, box => {
  const W = 1040, H = 1400, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  for (const e of document.querySelectorAll('#client canvas, #figure > *')) {
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.classList.contains('blink') || !(+s.opacity)) continue;
    x.globalAlpha = +s.opacity; x.filter = s.filter; x.drawImage(e, 0, 0, W, H);
  }
  const p = x.getImageData(box[0], box[1], box[2] - box[0], box[3] - box[1]).data, r = { all: p.length / 4, n: 0, c: [0, 0, 0] };
  for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 250) continue; r.n++; for (let k = 0; k < 3; k++) r.c[k] += p[i + k]; }
  r.c = r.c.map(v => Math.round(v / Math.max(1, r.n)));
  return r;
}, box);
const QUICK = t => t.replace(/hold: 1600\b/, 'hold: 350');   // most tests do not wait for the real walk
const tour = pg => S(pg, 'tour');
const FRONT = { x0: 300, x1: 750, rows: [130, 215, 300, 385, 470, 555, 640, 725, 810, 880] };
async function braidAll(pg, o) {
  await take(pg, 'braid');
  for (const y of o.rows) { await stroke(pg, [o.x0, y], [o.x1, y]); if ((await S(pg, 'plait')).full) break; }
  await pg.waitForFunction(() => window.__studio.plait().full, null, { timeout: 5000 });
  await still(pg); await away(pg);
}
// Done: the reveal is up
async function done(pg) { await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal'); }
// the walk is over: the front is on the screen and nothing is waited for
const over = pg => pg.waitForFunction(() => { const t = window.__studio.tour(); return !t.walking && t.at === window.__studio.who() && !/-/.test(t.at) && (!t.list.length || t.pinned.length === t.list.length - 1); }, null, { timeout: 15000 });
const snap = async (pg, id) => { await pg.click('.snap[data-side="' + id + '"]'); await pg.waitForFunction(i => window.__studio.tour().at === i, id); };
const rect = (pg, sel) => P(pg, s => [].map.call(document.querySelectorAll(s), e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }), sel);
const meet = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
// the box of the face of who is on the screen, in points of the screen (a mirrored view: mirrored in the box of the client)
async function faceBox(pg) {
  const D = lists(), id = (await tour(pg)).at, line = D.clients.concat(D.views).filter(c => c.id === id)[0], base = line.like ? D.views.filter(c => c.id === line.like)[0] : line;
  const xs = base.face.map(p => p[0]), ys = base.face.map(p => p[1]);
  const a = await at(pg, Math.min(...xs), Math.min(...ys)), b = await at(pg, Math.max(...xs), Math.max(...ys)), box = (await rect(pg, '#client'))[0];
  return line.flip ? [box[0] + box[2] - b.x, a.y, box[0] + box[2] - a.x, b.y] : [a.x, a.y, b.x, b.y];
}
// a photo of the reveal: how many of its points have paint, how many are skin and how many are hair (brown), and its points
const photo = (pg, id) => P(pg, id => {
  const c = document.querySelector('.snap[data-side="' + id + '"] canvas'), p = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, r = { paint: 0, skin: 0, hair: 0, w: c.width, h: c.height, p: Array.from(p) };
  for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 200) continue; r.paint++; if (p[i] > 200 && p[i] - p[i + 2] > 50 && p[i + 1] > 130) r.skin++; else if (p[i] > 90 && p[i] < 200 && p[i] - p[i + 2] > 30) r.hair++; }
  return r;
}, id);
const apart = (a, b, flip) => { let d = 0, n = 0; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * 4, j = (y * a.w + (flip ? a.w - 1 - x : x)) * 4; for (let k = 0; k < 4; k++) { d += Math.abs(a.p[i + k] - b.p[j + k]); n++; } } return d / n; };

test('CA-162: Done shows the front, the side, the back, the other side and the front again, each for about a second and a half', async () => {
  const pg = await chair('girl');
  await pg.evaluate(() => { window.__seen = []; const look = () => { const t = window.__studio.tour ? window.__studio.tour() : null, id = window.__studio.screen() === 'reveal' && t ? t.at : ''; const l = window.__seen[window.__seen.length - 1]; if (id && (!l || l[0] !== id)) window.__seen.push([id, performance.now()]); requestAnimationFrame(look); }; look(); });
  await done(pg); await over(pg);
  const log = await pg.evaluate(() => window.__seen);
  assert.deepEqual(log.map(l => l[0]), ['girl', 'girl-side', 'girl-back', 'girl-far', 'girl'], 'the sides that passed');
  for (let i = 0; i < 4; i++) { const ms = log[i + 1][1] - log[i][1]; assert.ok(ms >= 1200 && ms <= 2400, log[i][0] + ' stayed ' + Math.round(ms) + ' ms'); }
  await pg.waitForTimeout(2200);
  const t = await tour(pg);
  assert.equal(t.at, 'girl'); assert.equal(t.walking, false); assert.equal(await S(pg, 'face'), 'smile'); assert.equal(await S(pg, 'who'), 'girl');
  clean(pg); await pg.context().close();
});

test('CA-163: the tune of the finished hair plays once in the whole reveal', async () => {
  const pg = await chair('girl', { lists: QUICK }), was = (await S(pg, 'sound')).heard.length;
  await done(pg); await over(pg); await snap(pg, 'girl-side'); await snap(pg, 'girl');
  const heard = (await S(pg, 'sound')).heard.slice(was);
  assert.equal(heard.filter(s => s === lists().sounds.done).length, 1, 'heard: ' + heard.join());
  clean(pg); await pg.context().close();
});

test('CA-164: a short cut on one half of the hair shows on the side of that half only', async () => {
  const below = [200, 700, 1000, 1150];                    // below her chin, seen from the side
  for (const half of [{ cut: [[540, 430], [745, 430]], short: 'girl-side', long: 'girl-far' }, { cut: [[500, 430], [295, 430]], short: 'girl-far', long: 'girl-side' }]) {
    const pg = await chair('girl', { lists: QUICK });
    await clip(pg, half.cut[0], half.cut[1]);
    await done(pg); await over(pg);
    await snap(pg, half.short); const a = await count(pg, ...below);
    await snap(pg, half.long); const b = await count(pg, ...below);
    assert.ok(b > 800, 'the side of the half that was not cut has ' + b + ' cells of hair below the chin');
    assert.ok(a < b * 0.3, half.short + ' has ' + a + ' cells of hair below the chin, ' + half.long + ' has ' + b);
    clean(pg); await pg.context().close();
  }
});

test('CA-165: dye on one half shows on its side only, and braids show on both sides', async () => {
  let pg = await chair('girl', { lists: QUICK });
  await dye(pg, 'pink', [640, 330], [660, 640]);
  assert.ok(await S(pg, 'dyed') > 100, 'no dye on the hair: this test needs it');
  await done(pg); await over(pg);
  await snap(pg, 'girl-side'); const a = await S(pg, 'dyed');
  await snap(pg, 'girl-far'); const b = await S(pg, 'dyed');
  assert.ok(a > 100, 'the side of the dyed half has ' + a + ' cells with dye'); assert.equal(b, 0, 'the other side has dye');
  clean(pg); await pg.context().close();
  pg = await chair('girl', { lists: QUICK });
  await braidAll(pg, FRONT);
  await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ['girl', 'girl-side', 'girl-back', 'girl-far']);   // slice 22: with braids the back is in the walk too
  for (const id of ['girl-side', 'girl-back', 'girl-far']) { await snap(pg, id); const p = await S(pg, 'plait'); assert.ok(p.on && p.done > 0.9, id + ': ' + JSON.stringify(p)); }
  clean(pg); await pg.context().close();
});

test('CA-166: the other side is the side, mirrored', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await done(pg); await over(pg);
  const turnedOf = sel => P(pg, s => getComputedStyle(document.querySelector(s)).transform, sel);
  await snap(pg, 'girl-side');
  for (const sel of ['#client canvas.front', '#client canvas.back', '#figure']) assert.ok(!/^matrix\(-1,/.test(await turnedOf(sel)), sel + ' is mirrored from the side');
  await snap(pg, 'girl-far');
  for (const sel of ['#client canvas.front', '#client canvas.back', '#client canvas.plait', '#figure']) assert.match(await turnedOf(sel), /^matrix\(-1, 0, 0, 1, 0, 0\)$/, sel + ' is not mirrored from the other side');
  const side = await photo(pg, 'girl-side'), other = await photo(pg, 'girl-far');
  assert.ok(apart(side, other, true) < 4, 'the photo of the other side is not the photo of the side mirrored: ' + apart(side, other, true).toFixed(1));
  assert.ok(apart(side, other, false) > 15, 'the photo of the other side is the photo of the side, not mirrored');
  await snap(pg, 'girl');
  assert.ok(!/^matrix\(-1,/.test(await turnedOf('#figure')), 'the front is mirrored after the other side');
  clean(pg); await pg.context().close();
});

test('CA-167: from the side she smiles: the whole painting of the smile takes the place of the body, in the colours chosen', async () => {
  const piece = (pg, sel, box) => P(pg, ([sel, box]) => { const e = document.querySelector(sel), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1040; c.height = 1400; x.drawImage(e, 0, 0, 1040, 1400); return { o: +getComputedStyle(e).opacity, p: Array.from(x.getImageData(box[0], box[1], box[2] - box[0], box[3] - box[1]).data) }; }, [sel, box]);
  const gap = (a, b) => { let d = 0; for (let i = 0; i < a.p.length; i++) d += Math.abs(a.p[i] - b.p[i]); return d / a.p.length; };
  const mean = a => { const m = [0, 0, 0]; let n = 0; for (let i = 0; i < a.p.length; i += 4) if (a.p[i + 3] > 250) { n++; for (let k = 0; k < 3; k++) m[k] += a.p[i + k]; } return m.map(v => v / Math.max(1, n)); };
  const shirt = [380, 760, 640, 1100], nape = [560, 430, 640, 560], mouth = [300, 440, 420, 540];
  let pg = await chair('girl', { lists: QUICK });
  await turn(pg);
  assert.equal(await P(pg, () => document.getElementById('client').classList.contains('whole')), false, 'in the salon, calm, the painting of the smile is up');
  assert.equal((await piece(pg, '#figure .smile', shirt)).o, 0, 'in the salon, calm, the smile is seen'); assert.equal((await piece(pg, '#figure .body', shirt)).o, 1);
  await turn(pg); await done(pg); await over(pg); await snap(pg, 'girl-side');
  let smile = await piece(pg, '#figure .smile', shirt), body = await piece(pg, '#figure .body', shirt);
  assert.equal(smile.o, 1, 'the smile is not on the screen'); assert.equal(body.o, 0, 'the calm body is on the screen under the smile');
  assert.ok(gap(smile, body) < 2, 'the shirt of the two paintings differs: ' + gap(smile, body).toFixed(2));
  assert.ok(gap(await piece(pg, '#figure .smile', nape), await piece(pg, '#figure .body', nape)) < 2, 'the skin behind the ear differs');
  assert.ok(gap(await piece(pg, '#figure .smile', mouth), await piece(pg, '#figure .body', mouth)) > 4, 'the mouth of the two paintings is the same: where is the smile?');
  const gold = mean(await piece(pg, '#figure .smile', nape));
  clean(pg); await pg.context().close();
  pg = await chair('girl', { lists: QUICK, dots: ['.dot[data-skin="deep"]'] });
  await done(pg); await over(pg); await snap(pg, 'girl-side');
  smile = await piece(pg, '#figure .smile', nape); body = await piece(pg, '#figure .body', nape);
  assert.ok(far(mean(smile), mean(body)) < 6, 'with another skin, the smile has ' + mean(smile).map(Math.round) + ' and the body ' + mean(body).map(Math.round));
  assert.ok(far(mean(smile), gold) > 60, 'the smile kept the skin of the painting: ' + mean(smile).map(Math.round));
  clean(pg); await pg.context().close();
});

for (const size of [[320, 480], [390, 844], [844, 390], [568, 320], [1024, 768]]) test('CA-168: three photos at the end, each of a side, clear of the face, of the buttons and of the bar, on ' + size.join(' x '), async () => {
  const pg = await chair('girl', { lists: QUICK, block: /back-girl-/, viewport: { width: size[0], height: size[1] } });   // three photos: the painting of the back does not come (with it they are four, and smaller: estudio-costas.test.js, CA-190)
  await done(pg); await over(pg);
  const t = await tour(pg);
  assert.deepEqual(t.pinned, ['girl', 'girl-side', 'girl-far']);
  const shots = {}; for (const id of t.pinned) { const p = shots[id] = await photo(pg, id); assert.ok(p.skin > 400 && p.hair > (id === 'girl' ? 6000 : 8500), id + ': ' + p.skin + ' points of skin and ' + p.hair + ' of hair in the photo (whole hair, behind and in front: 6568 from the front, 10779 from a side)'); }
  assert.ok(apart(shots.girl, shots['girl-side']) > 15 && apart(shots.girl, shots['girl-far']) > 15 && apart(shots['girl-side'], shots['girl-far']) > 15, 'two photos are the same');
  for (const id of ['girl', 'girl-side', 'girl-far']) {
    await snap(pg, id); await camera(pg);
    const face = await faceBox(pg), snaps = await rect(pg, '.snap'), others = (await rect(pg, '#before, #more, #next, #sound, .bolinho-nav, #bolinho-nav')).filter(b => b[2] > b[0]);
    assert.equal(snaps.length, 3);
    for (const b of snaps) {
      assert.ok(b[2] - b[0] >= 55.5, 'a photo is ' + (b[2] - b[0]).toFixed(1) + ' wide');
      assert.ok(b[0] >= 0 && b[1] >= 0 && b[2] <= size[0] && b[3] <= size[1], 'a photo is out of the screen: ' + b.map(Math.round));
      assert.ok(!meet(b, face), id + ': a photo is over the face: ' + b.map(Math.round) + ' and ' + face.map(Math.round));
      for (const o of others) assert.ok(!meet(b, o), id + ': a photo is over something of the screen: ' + b.map(Math.round) + ' and ' + o.map(Math.round));
    }
  }
  clean(pg); await pg.context().close();
});

test('CA-169: a tap on a photo stops the walk and shows that side, which stays and is the one marked', async () => {
  const pg = await chair('girl');
  await done(pg);
  await pg.waitForFunction(() => window.__studio.tour().at === 'girl-side', null, { timeout: 5000 });
  assert.deepEqual((await tour(pg)).pinned, ['girl']);
  await snap(pg, 'girl');
  let t = await tour(pg);
  assert.equal(t.walking, false); assert.deepEqual(t.pinned, ['girl', 'girl-side', 'girl-back', 'girl-far']); assert.deepEqual(t.on, ['girl']);
  await pg.waitForTimeout(3000);
  t = await tour(pg); assert.equal(t.at, 'girl', 'the walk went on after the tap'); assert.equal(await S(pg, 'face'), 'smile');
  for (const id of ['girl-far', 'girl-side']) {
    await snap(pg, id); await pg.waitForTimeout(600);
    t = await tour(pg); assert.equal(t.at, id); assert.deepEqual(t.on, [id]); assert.equal(await S(pg, 'who'), id); assert.equal(await S(pg, 'face'), 'smile');
  }
  await pg.mouse.click(...(await rect(pg, '#before'))[0].slice(0, 2).map(v => v + 20));   // the photo of the arrival does nothing
  assert.equal((await tour(pg)).at, 'girl-side');
  clean(pg); await pg.context().close();
});

test('CA-170: Cut more and Another client work in the middle of the walk, and leave no photo behind', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await clip(pg, [540, 600], [745, 600]);
  const hair = await count(pg), steps = await S(pg, 'undoable');
  assert.ok(steps > 0);
  await done(pg);
  await pg.waitForFunction(() => window.__studio.tour().at === 'girl-side');
  await pg.click('#more');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  assert.equal(await S(pg, 'who'), 'girl'); assert.equal(await count(pg), hair, 'the hair changed with the reveal'); assert.equal(await S(pg, 'undoable'), steps, 'the steps of undo changed with the reveal');
  assert.equal((await rect(pg, '.snap')).length, 0, 'photos left in the salon'); assert.equal((await tour(pg)).walking, false);
  await pg.waitForTimeout(900); assert.equal(await S(pg, 'who'), 'girl', 'the walk went on in the salon');
  await camera(pg); await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ['girl', 'girl-side', 'girl-back', 'girl-far']);
  await pg.click('#more'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await camera(pg);
  await done(pg);
  await pg.waitForFunction(() => window.__studio.tour().at === 'girl-far');
  await pg.click('#next');
  await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  assert.equal((await rect(pg, '.snap')).length, 0);
  await sit(pg, 'boy'); await pg.evaluate(() => window.__studio.tidy()); await camera(pg);
  await done(pg); await pg.waitForTimeout(1200);
  assert.equal((await rect(pg, '.snap')).length, 0, 'the next client has the photos of the one before'); assert.equal(await S(pg, 'who'), 'boy');
  clean(pg); await pg.context().close();
});

test('CA-171: with less motion asked for, the walk is the same and the photos come without animation', async () => {
  const pg = await chair('girl', { lists: QUICK, motion: true });
  await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ['girl', 'girl-side', 'girl-back', 'girl-far']);
  assert.equal(await P(pg, () => getComputedStyle(document.querySelector('.snap')).animationName), 'none');
  clean(pg); await pg.context().close();
  const other = await chair('girl', { lists: QUICK });
  await done(other); await over(other);
  assert.notEqual(await P(other, () => getComputedStyle(document.querySelector('.snap')).animationName), 'none', 'without less motion asked for, the photos have no animation either: what does this test see?');
  await other.context().close();
});

test('CA-172: a client without a side, or whose side never came, has the reveal from the front, without photos', async () => {
  let pg = await chair('boy', { lists: QUICK });
  await done(pg); await pg.waitForTimeout(1500);
  let t = await tour(pg);
  assert.equal(t.at, 'boy'); assert.deepEqual(t.pinned, []); assert.equal(t.walking, false); assert.equal(await S(pg, 'face'), 'smile');
  clean(pg); await pg.context().close();
  pg = await chair('girl', { lists: QUICK, block: /side-girl|back-girl/ });   // no view of hers comes (with the back alone: estudio-costas.test.js, CA-193)
  await done(pg); await pg.waitForTimeout(3500);
  t = await tour(pg);
  assert.equal(t.at, 'girl'); assert.deepEqual(t.pinned, []); assert.equal(t.walking, false); assert.equal(await S(pg, 'face'), 'smile'); assert.equal(await S(pg, 'who'), 'girl');
  clean(pg); await pg.context().close();
});

test('CA-173: in the salon the head turns to one side only, before and after a reveal', async () => {
  const pg = await chair('girl', { lists: QUICK });
  assert.equal(await turn(pg), 'girl-side'); assert.equal(await turn(pg), 'girl');
  await done(pg); await over(pg);
  await pg.click('#more'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await camera(pg);
  assert.ok((await S(pg, 'views')).ids.includes('girl-far'), 'this test needs the other side built');
  assert.equal(await turn(pg), 'girl-side'); assert.equal(await turn(pg), 'girl'); assert.equal(await turn(pg), 'girl-side');
  assert.equal(await P(pg, () => document.getElementById('client').classList.contains('flip')), false);
  clean(pg); await pg.context().close();
});

for (const dots of [[], ['.dot[data-skin="deep"]', '.dot[data-shade="black"]']]) test('CA-174: the other side is built at the first Done and goes when a client sits down; the page never stops for long' + (dots.length ? ', with a skin and a colour of hair chosen' : ''), async () => {
  const pg = await chair('girl', { lists: QUICK, dots });
  assert.deepEqual((await S(pg, 'views')).ids, ['girl-side', 'girl-back'], 'before the first Done');
  await pg.evaluate(() => { window.__long.length = 0; });
  await done(pg); await over(pg);
  assert.deepEqual((await S(pg, 'views')).ids, ['girl-side', 'girl-back', 'girl-far'], 'in the reveal');
  const long = await pg.evaluate(() => window.__long);
  assert.ok(Math.max(0, ...long) <= 400, 'the page stopped for ' + Math.max(0, ...long) + ' ms in the reveal: ' + long.join());
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await sit(pg, 'girl');
  assert.deepEqual((await S(pg, 'views')).ids, ['girl-side', 'girl-back'], 'after a client sat down');
  await pg.evaluate(() => window.__studio.tidy()); await camera(pg);
  await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ['girl', 'girl-side', 'girl-back', 'girl-far'], 'the second reveal of the visit');
  clean(pg); await pg.context().close();
});

test('CA-175: the painting of the smile from the side is in the list of the game, with its copy', () => {
  const D = lists(), sw = read(path.join(root, 'peluqueria', 'sw.js'));
  const side = D.views.filter(v => v.id === 'girl-side')[0], other = D.views.filter(v => v.id === 'girl-far')[0];
  assert.ok(side.smile && side.whole, 'the side has no whole smile'); assert.ok(other && other.flip && other.like === 'girl-side' && other.of === 'girl');
  assert.ok(D.reveal && D.reveal.hold === 1600, 'how long a side stays is not in the lists');
  for (const ext of ['.webp', '.png']) { assert.ok(fs.existsSync(path.join(dir, side.smile + ext)), side.smile + ext + ' is missing'); assert.ok(sw.includes("'estudio/" + side.smile + ext + "'"), side.smile + ext + ' is not in the list of sw.js'); }
  assert.ok(!/1600|girl-far|girl-side/.test(read(path.join(dir, 'studio.js')).replace(/\/\/.*$/gm, '')), 'the screen names a side or has the time written');
});

test('CA-176: the reveal changes the hair of no side', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await turn(pg);
  await clip(pg, [600, 700], [870, 760]);
  const side = await count(pg); assert.ok(side > 0);
  const net = () => P(pg, () => { const r = []; for (let y = 100; y <= 1200; y += 20) for (let x = 250; x <= 900; x += 20) r.push(window.__studio.alpha(x, y)); return r; });
  const was = await net();
  await turn(pg); const front = await count(pg);
  await done(pg); await over(pg);
  await pg.click('#more'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await camera(pg);
  assert.equal(await count(pg), front, 'the front changed with the reveal');
  await turn(pg);
  assert.equal(await count(pg), side, 'the side changed with the reveal'); assert.deepEqual(await net(), was, 'the hair of the side is not as it was left');
  clean(pg); await pg.context().close();
});

// ---------- after the independent review (spec, history): each one failed before its fix ----------
// which way a painted thing of the client is drawn on the screen: the product of the mirrors from it up to #client
const way = (pg, sel) => P(pg, sel => [].map.call(document.querySelectorAll(sel), e => { let k = 1; for (let n = e; n && n.id !== 'stage'; n = n.parentElement) { const t = getComputedStyle(n).transform; if (t && t !== 'none') k *= Math.sign(new DOMMatrix(t).a); } return k; }), sel);

test('CA-177: with a skin and a colour of hair chosen, the other side is mirrored whole: body, face and hair the same way', async () => {
  for (const dots of [['.dot[data-skin="deep"]'], ['.dot[data-shade="blonde"]'], ['.dot[data-skin="fair"]', '.dot[data-shade="red"]']]) {
    const pg = await chair('girl', { lists: QUICK, dots });
    await done(pg); await over(pg);
    await snap(pg, 'girl-side');
    for (const k of await way(pg, '#client canvas, #figure > *')) assert.equal(k, 1, dots + ': something is mirrored from the side');
    await snap(pg, 'girl-far');
    const ways = await way(pg, '#client canvas, #figure > *');
    assert.ok(ways.length >= 8, 'nothing to measure');
    assert.deepEqual(ways.filter(k => k !== -1), [], dots + ': from the other side, some things are drawn the other way round: ' + ways.join());
    await snap(pg, 'girl');
    for (const k of await way(pg, '#client canvas, #figure > *')) assert.equal(k, 1, dots + ': something is mirrored from the front');
    clean(pg); await pg.context().close();
  }
});

test('CA-178: from the side her teeth stay white in every skin', async () => {
  const mouth = [322, 482, 400, 520], around = [300, 440, 420, 560];   // where her teeth are in the painting, and the mouth with the skin around it
  const piece = (pg, sel, mouth) => P(pg, ([sel, box]) => { const e = document.querySelector(sel), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1040; c.height = 1400; x.drawImage(e, 0, 0, 1040, 1400); return Array.from(x.getImageData(box[0], box[1], box[2] - box[0], box[3] - box[1]).data); }, [sel, mouth]);
  let pg = await chair('girl', { lists: QUICK });
  await done(pg); await over(pg); await snap(pg, 'girl-side');
  const painted = await piece(pg, '#figure .smile', mouth), wide = await piece(pg, '#figure .smile', around);
  const teeth = []; for (let i = 0; i < painted.length; i += 4) if (painted[i] > 215 && painted[i + 1] > 200 && painted[i + 2] > 180 && painted[i] - painted[i + 2] < 60) teeth.push(i);
  assert.ok(teeth.length > 120, 'the teeth of the painting were not found: ' + teeth.length);
  clean(pg); await pg.context().close();
  for (const skin of ['fair', 'tan', 'dark', 'deep']) {
    pg = await chair('girl', { lists: QUICK, dots: ['.dot[data-skin="' + skin + '"]'] });
    await done(pg); await over(pg); await snap(pg, 'girl-side');
    const now = await piece(pg, '#figure .smile', mouth), all = await piece(pg, '#figure .smile', around);
    let changed = 0; for (const i of teeth) if (Math.abs(now[i] - painted[i]) + Math.abs(now[i + 1] - painted[i + 1]) + Math.abs(now[i + 2] - painted[i + 2]) > 30) changed++;
    assert.ok(changed <= teeth.length * 0.05, skin + ': ' + changed + ' of ' + teeth.length + ' points of the teeth took the colour of the skin');
    // and the skin around the mouth did change (the mouth is not left out whole)
    let skinNow = 0, n = 0; for (let i = 0; i < all.length; i += 4) if (wide[i + 3] > 250 && wide[i] > 225 && wide[i] - wide[i + 2] > 60 && wide[i + 1] > 150) { n++; if (Math.abs(all[i] - wide[i]) + Math.abs(all[i + 1] - wide[i + 1]) + Math.abs(all[i + 2] - wide[i + 2]) > 30) skinNow++; }
    if (skin === 'deep' || skin === 'dark') assert.ok(n > 500 && skinNow > n * 0.9, skin + ': the skin around the mouth kept the colour of the painting: ' + skinNow + ' of ' + n);
    // nor are her lips, right beside the teeth: what has colour there is not tooth
    let lips = 0, kept = 0; for (let i = 0; i < now.length; i += 4) if (painted[i] > 180 && (painted[i] - painted[i + 2]) / painted[i] > 0.42) { lips++; if (Math.abs(now[i] - painted[i]) + Math.abs(now[i + 1] - painted[i + 1]) + Math.abs(now[i + 2] - painted[i + 2]) <= 30) kept++; }
    if (skin === 'deep' || skin === 'dark') assert.ok(lips > 300 && kept < lips * 0.1, skin + ': ' + kept + ' of ' + lips + ' points of the lips beside the teeth kept the colour of the painting');
    clean(pg); await pg.context().close();
  }
});

test('CA-179: the photos show the hair as wet as it is', async () => {
  const dark = p => { let l = 0, n = 0; for (let i = 0; i < p.p.length; i += 4) { const r = p.p[i], g = p.p[i + 1], b = p.p[i + 2]; if (p.p[i + 3] > 200 && r - b > 25 && !(r > 200 && g > 130)) { l += 0.3 * r + 0.59 * g + 0.11 * b; n++; } } return l / Math.max(1, n); };
  const shots = {};
  for (const wet of [false, true]) {
    const pg = await chair('girl', { lists: QUICK });
    if (wet) { await take(pg, 'spray'); for (let k = 0; k < 4 && (await S(pg, 'wet')) < 1; k++) for (const y of [300, 420, 540, 660, 780]) await stroke(pg, [330, y], [720, y + 40], 16); await away(pg); assert.equal(await S(pg, 'wet'), 1, 'the hair did not get wet'); }
    await done(pg); await over(pg);
    for (const id of ['girl', 'girl-side', 'girl-back', 'girl-far']) (shots[id] = shots[id] || []).push(dark(await photo(pg, id)));
    clean(pg); await pg.context().close();
  }
  for (const id in shots) assert.ok(shots[id][1] < shots[id][0] * 0.85, id + ': the hair of the photo is as light wet (' + shots[id][1].toFixed(0) + ') as dry (' + shots[id][0].toFixed(0) + ')');
});

// the paintings asked for after Done come late (the other side is built from them). The browser would give them from
// its memory, without asking: its cache is switched off first
async function late(pg, ms) {
  const cdp = await pg.context().newCDPSession(pg); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await pg.route(/side-girl/, async r => { await new Promise(f => setTimeout(f, ms)); try { await r.continue(); } catch (e) {} });
}

test('CA-180: a tap on a photo before the other side is ready: its photo is pinned when it comes, and the side on the screen stays', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await late(pg, 3000);
  await done(pg);
  await pg.waitForFunction(() => window.__studio.tour().pinned.length >= 1, null, { timeout: 5000 });
  await pg.evaluate(() => document.querySelector('.snap[data-side="girl"]').click());
  const t = await tour(pg);
  assert.equal(t.walking, false); assert.ok(!t.pinned.includes('girl-far'), 'the other side was ready too soon for this test: ' + t.pinned);
  await pg.waitForFunction(() => window.__studio.tour().pinned.length === 4, null, { timeout: 8000 }).catch(() => {});
  const end = await tour(pg);
  assert.deepEqual(end.pinned, ['girl', 'girl-side', 'girl-back', 'girl-far'], 'the photo of the other side never came');
  assert.equal(end.at, 'girl', 'the side on the screen changed when the photo came'); assert.deepEqual(end.on, ['girl']);
  assert.equal(await S(pg, 'who'), 'girl');
  assert.ok((await photo(pg, 'girl-far')).hair > 1500, 'the photo that came late is empty');
  await snap(pg, 'girl-far');
  clean(pg); await pg.context().close();
});

test('CA-181: the other side takes a second to be ready: the walk waits for it and shows it', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await late(pg, 1000);
  await done(pg);
  const seenAt = []; const t0 = Date.now();
  while (Date.now() - t0 < 9000) { const t = await tour(pg); if (seenAt[seenAt.length - 1] !== t.at) seenAt.push(t.at); if (!t.walking && seenAt.length > 1) break; await pg.waitForTimeout(40); }
  assert.deepEqual(seenAt, ['girl', 'girl-side', 'girl-back', 'girl-far', 'girl'], 'the walk did not wait for the other side');
  assert.ok(Date.now() - t0 > 1100, 'the other side was not late in this test');
  assert.deepEqual((await tour(pg)).pinned, ['girl', 'girl-side', 'girl-back', 'girl-far']);
  clean(pg); await pg.context().close();
});

test('CA-182: with braids and without the painting of the braids of any side, the reveal is from the front, without photos', async () => {
  const block = /(side|back)-girl-braids/;   // slice 22: the back has its braids too
  const pg = await chair('girl', { lists: QUICK, block });
  await braidAll(pg, FRONT);
  await done(pg);
  await pg.waitForFunction(() => !window.__studio.tour().walking, null, { timeout: 8000 });
  const t = await tour(pg);
  assert.equal(t.at, 'girl'); assert.equal(await S(pg, 'who'), 'girl'); assert.deepEqual(t.pinned, [], 'a side that cannot show the braids is in the walk');
  assert.equal(await pg.locator('.snap').count(), 0);
  assert.deepEqual(pg.errors.filter(e => !block.test(e)), [], 'errors on the page');
  await pg.context().close();
});

test('CA-182: with braids and without the painting of the braids from the side only, the walk is the front, the back and the front, with two photos', async () => {
  const block = /side-girl-braids/;
  const pg = await chair('girl', { lists: QUICK, block });
  await braidAll(pg, FRONT);
  await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ['girl', 'girl-back'], 'the sides that can show the braids');
  assert.deepEqual(pg.errors.filter(e => !block.test(e)), [], 'errors on the page');
  await pg.context().close();
});

test('CA-183: each photo shows her smiling', async () => {
  const pg = await chair('girl', { lists: QUICK });
  // the same photos, made by the engine with the calm face, to compare
  const calm = {};
  const shoot = () => P(pg, () => { const c = document.createElement('canvas'); c.width = 156; c.height = 210; window.StudioHair.shot(c); return { w: 156, h: 210, p: Array.from(c.getContext('2d').getImageData(0, 0, 156, 210).data) }; });
  await pg.waitForFunction(() => window.__studio.face() === 'calm');
  calm.girl = await shoot(); await turn(pg); await pg.waitForFunction(() => window.__studio.face() === 'calm'); calm['girl-side'] = await shoot(); await turn(pg);
  await done(pg); await over(pg);
  for (const id of ['girl', 'girl-side']) { const d = apart(await photo(pg, id), calm[id]); assert.ok(d > 0.4, id + ': the photo has the calm face (' + d.toFixed(2) + ')'); }
  const d = apart(await photo(pg, 'girl-far'), calm['girl-side'], true); assert.ok(d > 0.4, 'girl-far: the photo has the calm face (' + d.toFixed(2) + ')');
  clean(pg); await pg.context().close();
});

