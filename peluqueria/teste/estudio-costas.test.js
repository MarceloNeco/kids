// Haircut module of the Peluqueria, twentieth slice: the back in the reveal (spec docs/specs/estudio-fatia-20.md, CA-184
// to CA-202), and twenty-second slice: her braids from behind (spec docs/specs/estudio-fatia-22.md, CA-208 to CA-217). Run: node --test peluqueria/teste/estudio-costas.test.js (from the root of the kids repository). Places
// are in points of the painting (1040 x 1400). Seen from behind her left is on the left of the screen: the half of the
// front that is on the right of the screen (520 to 745) is, from behind, the half on the left (271 to 522).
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


const BACK = 'girl-back', ALL = ['girl', 'girl-side', 'girl-back', 'girl-far'];
const moreCut = async pg => { await pg.click('#more'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await camera(pg); };
// the box of the head of who is on the screen, in points of the screen: the face, or from behind the very short hair
async function headBox(pg) {
  const D = lists(), id = (await tour(pg)).at, line = D.clients.concat(D.views).filter(c => c.id === id)[0];
  if (line.face || line.like) return faceBox(pg);
  const xs = line.cap[0].map(p => p[0]), ys = line.cap[0].map(p => p[1]), a = await at(pg, Math.min(...xs), Math.min(...ys)), b = await at(pg, Math.max(...xs), Math.max(...ys));
  return [a.x, a.y, b.x, b.y];
}
// what is drawn inside #figure now (the body and the pieces of the face that show)
const figure = pg => P(pg, () => [].filter.call(document.querySelectorAll('#figure > *'), e => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05; }).map(e => (e.className || '') + ' ' + (e.currentSrc || e.src || e.tagName)));

test('CA-184: Done shows the front, the side, the back, the other side and the front again, and pins four photos in that order', async () => {
  const pg = await chair('girl');
  await pg.evaluate(() => { window.__seen = []; const look = () => { const t = window.__studio.tour ? window.__studio.tour() : null, id = window.__studio.screen() === 'reveal' && t ? t.at : ''; const l = window.__seen[window.__seen.length - 1]; if (id && (!l || l[0] !== id)) window.__seen.push([id, performance.now()]); requestAnimationFrame(look); }; look(); });
  await done(pg); await over(pg);
  const log = await pg.evaluate(() => window.__seen);
  assert.deepEqual(log.map(l => l[0]), ALL.concat('girl'), 'the sides that passed');
  for (let i = 0; i < 4; i++) { const ms = log[i + 1][1] - log[i][1]; assert.ok(ms >= 1200 && ms <= 2400, log[i][0] + ' stayed ' + Math.round(ms) + ' ms'); }
  const t = await tour(pg);
  assert.deepEqual(t.pinned, ALL, 'the photos');
  assert.equal(t.at, 'girl'); assert.equal(await S(pg, 'who'), 'girl');
  clean(pg); await pg.context().close();
});

test('CA-185: a short cut on one half of the hair shows, from behind, on the other half of the screen', async () => {
  const left = [271, 760, 500, 1042], right = [545, 760, 773, 1042];   // below her shoulders, seen from behind
  for (const half of [{ cut: [[500, 430], [295, 430]], short: right, long: left, name: 'the left of the screen' }, { cut: [[540, 430], [745, 430]], short: left, long: right, name: 'the right of the screen' }]) {
    const pg = await chair('girl', { lists: QUICK });
    await clip(pg, half.cut[0], half.cut[1]);
    await done(pg); await over(pg); await snap(pg, BACK);
    const a = await count(pg, ...half.short), b = await count(pg, ...half.long);
    assert.ok(b > 2500, 'cut on ' + half.name + ' from the front: the half that was not cut has ' + b + ' cells of hair below the shoulders, from behind');
    assert.ok(a < b * 0.1, 'cut on ' + half.name + ' from the front: from behind the cut half has ' + a + ' cells below the shoulders and the other ' + b);
    clean(pg); await pg.context().close();
  }
});

test('CA-186: dye on the right half of the screen shows, from behind, on the left half only', async () => {
  const left = [330, 480, 430, 860], right = [613, 480, 713, 860];   // where the stroke lands from behind, and the same place on the other half
  const tones = {};
  for (const dyed of [false, true]) {
    const pg = await chair('girl', { lists: QUICK });
    if (dyed) await dye(pg, 'pink', [640, 330], [660, 640]);
    await done(pg); await over(pg); await snap(pg, BACK);
    tones[dyed] = { left: (await seen(pg, left)).c, right: (await seen(pg, right)).c };
    clean(pg); await pg.context().close();
  }
  assert.ok(far(tones.true.left, tones.false.left) > 40, 'from behind, the left half did not take the dye: ' + tones.true.left + ' and, without dye, ' + tones.false.left);
  assert.ok(far(tones.true.right, tones.false.right) < 6, 'from behind, the right half changed colour: ' + tones.true.right + ' and, without dye, ' + tones.false.right);
});

test('CA-187: wet hair is wet from behind, on the screen and in the photo', async () => {
  const dark = p => { let l = 0, n = 0; for (let i = 0; i < p.p.length; i += 4) { const r = p.p[i], g = p.p[i + 1], b = p.p[i + 2]; if (p.p[i + 3] > 200 && r - b > 25 && !(r > 200 && g > 130)) { l += 0.3 * r + 0.59 * g + 0.11 * b; n++; } } return l / Math.max(1, n); };
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], shot = [], screen = [];
  for (const wet of [false, true]) {
    const pg = await chair('girl', { lists: QUICK });
    if (wet) { await take(pg, 'spray'); for (let k = 0; k < 4 && (await S(pg, 'wet')) < 1; k++) for (const y of [300, 420, 540, 660, 780]) await stroke(pg, [330, y], [720, y + 40], 16); await away(pg); assert.equal(await S(pg, 'wet'), 1, 'the hair did not get wet'); }
    await done(pg); await over(pg);
    shot.push(dark(await photo(pg, BACK)));
    await snap(pg, BACK); screen.push(lum((await seen(pg, [400, 300, 640, 800])).c));
    clean(pg); await pg.context().close();
  }
  assert.ok(shot[1] < shot[0] * 0.85, 'the hair of the photo of the back is as light wet (' + shot[1].toFixed(0) + ') as dry (' + shot[0].toFixed(0) + ')');
  assert.ok(screen[1] < screen[0] * 0.85, 'from behind the hair on the screen is as light wet (' + screen[1].toFixed(0) + ') as dry (' + screen[0].toFixed(0) + ')');
});

test('CA-188: after a whole reveal, Cut more gives the hair of the front back as it was, with its undo', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await clip(pg, [500, 500], [330, 520]);
  const net = () => P(pg, () => { const r = []; for (let y = 100; y <= 1200; y += 20) for (let x = 250; x <= 900; x += 20) r.push(window.__studio.alpha(x, y)); return r; });
  const was = await net(), cells = await count(pg), steps = await S(pg, 'undoable');
  assert.ok(steps > 0, 'this test needs a step to undo');
  await done(pg); await over(pg);
  assert.ok((await tour(pg)).pinned.includes(BACK), 'this test needs the back in the walk');
  await moreCut(pg);
  assert.equal(await S(pg, 'who'), 'girl'); assert.equal(await count(pg), cells, 'the front changed with the reveal');
  assert.deepEqual(await net(), was, 'the hair of the front is not as it was left'); assert.equal(await S(pg, 'undoable'), steps, 'the steps to undo');
  clean(pg); await pg.context().close();
});

test('CA-189: from behind there is no face: the body of the back alone, and a photo with hair where the eyes would be', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await done(pg); await over(pg);
  const front = await photo(pg, 'girl'), back = await photo(pg, BACK);
  await snap(pg, BACK);
  const parts = await figure(pg);
  assert.equal(parts.length, 1, 'inside the figure, from behind: ' + parts.join(' | '));
  assert.ok(/back-girl-short/.test(parts[0]), 'the body on the screen is not the back: ' + parts[0]);
  assert.equal(await P(pg, () => document.getElementById('client').classList.contains('whole') || document.getElementById('client').classList.contains('flip')), false);
  assert.ok(apart(front, back) > 15, 'the photo of the back is the photo of the front');
  assert.ok(back.hair > 9000, 'the photo of the back has ' + back.hair + ' points of hair');
  const mid = (p, fx, fy) => { const i = (Math.round(p.h * fy) * p.w + Math.round(p.w * fx)) * 4; return [p.p[i], p.p[i + 1], p.p[i + 2]]; };
  for (const fx of [0.4, 0.5, 0.6]) { const c = mid(back, fx, 0.33); assert.ok(c[0] < 200 && c[0] - c[2] > 30, 'in the photo of the back, where an eye would be, there is no hair: ' + c); }
  clean(pg); await pg.context().close();
});

for (const size of [[320, 480], [360, 640], [390, 844], [568, 320], [844, 390], [820, 1180]]) test('CA-190: four photos at the end, each at least 44 points wide, inside the screen and clear of the head, of the buttons and of the bar, on ' + size.join(' x '), async () => {
  const pg = await chair('girl', { lists: QUICK, viewport: { width: size[0], height: size[1] } });
  await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ALL);
  for (const id of ALL) {
    await snap(pg, id); await camera(pg);
    const head = await headBox(pg), snaps = await rect(pg, '.snap'), others = (await rect(pg, '#before, #more, #next, #sound, .bolinho-nav, #bolinho-nav')).filter(b => b[2] > b[0]);
    assert.equal(snaps.length, 4);
    snaps.forEach((b, n) => {
      assert.ok(b[2] - b[0] >= 43.5, 'a photo is ' + (b[2] - b[0]).toFixed(1) + ' wide');
      assert.ok(b[0] >= 0 && b[1] >= 0 && b[2] <= size[0] && b[3] <= size[1], 'a photo is out of the screen: ' + b.map(Math.round));
      assert.ok(!meet(b, head), id + ': a photo is over the head: ' + b.map(Math.round) + ' and ' + head.map(Math.round));
      for (const o of others) assert.ok(!meet(b, o), id + ': a photo is over something of the screen: ' + b.map(Math.round) + ' and ' + o.map(Math.round));
      for (let k = 0; k < n; k++) { const o = snaps[k], w = Math.min(b[2], o[2]) - Math.max(b[0], o[0]), h = Math.min(b[3], o[3]) - Math.max(b[1], o[1]); assert.ok(w < 4 || h < 4, id + ': two photos are one over the other: ' + b.map(Math.round) + ' and ' + o.map(Math.round)); }
    });
  }
  clean(pg); await pg.context().close();
});

test('CA-191: in the salon the wheel goes to the side and back, never to the back; without the painting of the side there is no wheel', async () => {
  let pg = await chair('girl', { lists: QUICK });
  assert.ok((await S(pg, 'views')).ids.includes(BACK), 'this test needs the back built');
  assert.equal(await turn(pg), 'girl-side'); assert.equal(await turn(pg), 'girl');
  await done(pg); await over(pg); await moreCut(pg);
  assert.equal(await turn(pg), 'girl-side'); assert.equal(await turn(pg), 'girl');
  clean(pg); await pg.context().close();
  pg = await chair('girl', { lists: QUICK, block: /side-girl-/ });
  assert.ok((await S(pg, 'views')).ids.includes(BACK), 'this test needs the back built, without the side');
  assert.equal(await shown(pg, '#turn'), false, 'the wheel is on the screen with no side to turn to');
  assert.equal(await S(pg, 'who'), 'girl');
  clean(pg); await pg.context().close();
});

test('CA-192: with a skin and a colour of hair chosen, from behind her ears, nape and arms have that skin, and her hair that colour', async () => {
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const SPOTS = { ear: [352, 420, 362, 450], nape: [490, 560, 550, 640], arm: [170, 1150, 210, 1250], shirt: [440, 1150, 600, 1300], crown: [450, 200, 590, 400] };
  const tone = {};
  for (const dots of [[], ['.dot[data-skin="deep"]', '.dot[data-shade="black"]']]) {
    const pg = await chair('girl', { lists: QUICK, dots });
    await clip(pg, [300, 150], [745, 150]);              // the whole hair off: the very short hair of the body shows
    await done(pg); await over(pg); await snap(pg, BACK);
    const t = tone[dots.length ? 'chosen' : 'painted'] = {};
    for (const k in SPOTS) { const s = await seen(pg, SPOTS[k]); assert.ok(s.n > s.all * 0.6, k + ': nothing painted there (' + s.n + ' of ' + s.all + ')'); t[k] = lum(s.c); }
    clean(pg); await pg.context().close();
  }
  const p = tone.painted, c = tone.chosen;
  for (const k of ['ear', 'nape', 'arm']) assert.ok(c[k] < p[k] * 0.72, k + ': the skin chosen is dark, and from behind it is ' + c[k].toFixed(0) + ' (as painted: ' + p[k].toFixed(0) + ')');
  assert.ok(Math.abs(c.ear - c.arm) < 40 && Math.abs(c.nape - c.arm) < 40, 'ear, nape and arm are not of one skin: ' + [c.ear, c.nape, c.arm].map(v => v.toFixed(0)));
  assert.ok(c.crown < 60 && c.crown < p.crown * 0.6, 'the very short hair is not black from behind: ' + c.crown.toFixed(0) + ' (as painted: ' + p.crown.toFixed(0) + ')');
  assert.ok(c.shirt > 180 && Math.abs(c.shirt - p.shirt) < 8, 'the shirt changed: ' + c.shirt.toFixed(0) + ' (as painted: ' + p.shirt.toFixed(0) + ')');
});

test('CA-192: from behind the very short hair has the colour of hair chosen and the ears the skin chosen, whatever the other one is', async () => {
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], got = {};
  for (const [name, dots] of [['fair skin, black hair', ['.dot[data-skin="fair"]', '.dot[data-shade="black"]']], ['deep skin, blonde hair', ['.dot[data-skin="deep"]', '.dot[data-shade="blonde"]']]]) {
    const pg = await chair('girl', { lists: QUICK, dots });
    await clip(pg, [300, 150], [745, 150]);
    await done(pg); await over(pg); await snap(pg, BACK);
    got[name] = { crown: (await seen(pg, [450, 200, 590, 400])).c, ear: (await seen(pg, [352, 420, 362, 450])).c, other: (await seen(pg, [679, 420, 689, 450])).c, arm: (await seen(pg, [170, 1150, 210, 1250])).c };
    clean(pg); await pg.context().close();
  }
  let g = got['fair skin, black hair'];
  assert.ok(lum(g.crown) < 60, 'fair skin, black hair: the very short hair is ' + g.crown);
  for (const k of ['ear', 'other']) assert.ok(lum(g[k]) > 150 && far(g[k], g.arm) < 70, 'fair skin, black hair: an ear is ' + g[k] + ' and the arm ' + g.arm);
  g = got['deep skin, blonde hair'];
  assert.ok(lum(g.crown) > 105 && g.crown[0] - g.crown[2] > 70, 'deep skin, blonde hair: the very short hair is ' + g.crown);
  for (const k of ['ear', 'other']) assert.ok(lum(g[k]) < 100 && far(g[k], g.arm) < 60, 'deep skin, blonde hair: an ear is ' + g[k] + ' and the arm ' + g.arm);
});

test('CA-192: the long hair from behind takes the colour of hair chosen', async () => {
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], tone = [];
  for (const dots of [[], ['.dot[data-shade="black"]']]) {
    const pg = await chair('girl', { lists: QUICK, dots });
    await done(pg); await over(pg); await snap(pg, BACK);
    tone.push(lum((await seen(pg, [400, 300, 640, 900])).c));
    clean(pg); await pg.context().close();
  }
  assert.ok(tone[1] < 60 && tone[1] < tone[0] * 0.6, 'the long hair is not black from behind: ' + tone[1].toFixed(0) + ' (as painted: ' + tone[0].toFixed(0) + ')');
});

test('CA-193: without the painting of the back, or with braids whose painting of the back never came, the walk is the one of before, with three photos', async () => {
  let pg = await chair('girl', { lists: QUICK, block: /back-girl-/ });
  await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ['girl', 'girl-side', 'girl-far'], 'the painting of the back never came');
  clean(pg); await pg.context().close();
  pg = await chair('girl', { lists: QUICK, block: /side-girl-/ });
  await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ['girl', BACK], 'the paintings of the side never came: the front and the back');
  clean(pg); await pg.context().close();
  pg = await chair('girl', { lists: QUICK, block: /back-girl-braids/ });   // slice 22: with braids the back is left out only when the painting of its braids never came
  await braidAll(pg, FRONT);
  await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ['girl', 'girl-side', 'girl-far'], 'with braids, and no painting of the braids of the back');
  clean(pg); await pg.context().close();
});

test('CA-194: a tap on the photo of the back shows the back, and marks its photo', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await done(pg); await over(pg);
  await snap(pg, BACK);
  const t = await tour(pg);
  assert.equal(t.at, BACK); assert.deepEqual(t.on, [BACK]); assert.equal(t.walking, false);
  await pg.waitForTimeout(900);
  assert.equal((await tour(pg)).at, BACK, 'the back did not stay');
  clean(pg); await pg.context().close();
});

test('CA-195: getting the back ready never stops the page for long', async () => {
  for (const dots of [[], ['.dot[data-skin="deep"]', '.dot[data-shade="black"]']]) {
    // the paintings of the views are held until the salon is open, so that what is timed is the building of the views
    // and the reveal, not the opening of the page
    const hold = [];
    const pg = await open({ wait: 'domcontentloaded', lists: QUICK, before: p => p.route(/(side|back)-girl/, async r => { await new Promise(f => hold.push(f)); try { await r.continue(); } catch (e) {} }) });
    for (const d of dots) await pg.click(d);
    await sit(pg, 'girl'); await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await camera(pg);
    await pg.waitForTimeout(300);
    await pg.evaluate(() => { window.__long.length = 0; });
    hold.forEach(f => f()); hold.push = f => f();
    await viewsIn(pg);
    assert.deepEqual((await S(pg, 'views')).ids, ['girl-side', 'girl-back'], 'the views are not built');
    await done(pg); await over(pg);
    const long = await pg.evaluate(() => window.__long);
    assert.ok(Math.max(0, ...long) <= 400, dots + ': the page stopped for ' + Math.max(0, ...long) + ' ms: ' + long.join());
    clean(pg); await pg.context().close();
  }
});

test('CA-196: hair that was not cut is whole from behind: every cell of the painting of the long hair', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await done(pg); await over(pg); await snap(pg, BACK);
  const painted = await P(pg, async () => {
    const pic = new Image(); pic.src = 'back-girl-long.webp'; await pic.decode();
    let c = document.createElement('canvas'), w = 1040, h = 1400; c.width = w; c.height = h; c.getContext('2d').drawImage(pic, 0, 0, w, h);
    while (w > 260) { const half = document.createElement('canvas'); half.width = w / 2; half.height = h / 2; half.getContext('2d').drawImage(c, 0, 0, w, h, 0, 0, w / 2, h / 2); c = half; w /= 2; h /= 2; }
    const d = c.getContext('2d').getImageData(0, 0, 260, 350).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n;
  });
  const now = await count(pg);
  assert.ok(painted > 20000, 'the painting of the long hair has ' + painted + ' cells');
  assert.ok(now >= painted * 0.995 && now <= painted, 'from behind ' + now + ' cells of hair are seen, of the ' + painted + ' of the painting');
  clean(pg); await pg.context().close();
});

// ---------- after the independent review (spec, history): each one failed before its fix ----------
for (const who of ['girl', 'boy']) test('CA-197: the paintings of the views come with a client in the chair: the hair on the screen is never the hair of a view, with the ' + who, async () => {
  const hold = [];
  const pg = await open({ wait: 'domcontentloaded', before: p => p.route(/(side|back)-girl/, async r => { await new Promise(f => hold.push(f)); try { await r.continue(); } catch (e) {} }) });
  await sit(pg, who); await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await camera(pg);
  // every frame of the screen: the hair in front, in a few numbers
  await pg.evaluate(() => { window.__frames = []; const look = () => { const c = document.querySelector('#client canvas.hair.front'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 128) n++; const l = window.__frames[window.__frames.length - 1]; if (l !== n) window.__frames.push(n); requestAnimationFrame(look); }; look(); });
  await pg.waitForTimeout(200);
  const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  assert.ok(hold.length >= 4, 'this test needs the paintings of the views held back: ' + hold.length);
  hold.forEach(f => f()); hold.push = f => f();
  await viewsIn(pg); await pg.waitForTimeout(400);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  assert.deepEqual((await S(pg, 'views')).ids, ['girl-side', 'girl-back'], 'this test needs the two views built');
  const frames = await pg.evaluate(() => window.__frames);
  assert.equal(frames.length, 1, 'the hair on the screen changed while the views were built (points of hair, frame by frame): ' + frames.join());
  clean(pg); await pg.context().close();
});

for (const dots of [['.dot[data-skin="deep"]'], ['.dot[data-skin="deep"]', '.dot[data-shade="blonde"]'], ['.dot[data-skin="fair"]', '.dot[data-shade="red"]'], ['.dot[data-skin="tan"]', '.dot[data-shade="black"]']]) test('CA-198: from behind, with the hair cut short, no light band is left between the very short hair and the neck: ' + dots.join(' '), async () => {
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const pg = await chair('girl', { lists: QUICK, dots });
  await clip(pg, [300, 150], [745, 150]);
  await done(pg); await over(pg); await snap(pg, BACK); await camera(pg);
  for (const x of [470, 520, 570]) {
    const col = []; for (let y = 420; y <= 600; y += 4) col.push([y, Math.round(lum((await seen(pg, [x - 6, y, x + 6, y + 4])).c))]);
    // the hair: the lightest and the darkest of it well above the nape (it has its own light and shade); the neck: the last point
    const up = col.filter(c => c[0] <= 490).map(c => c[1]), hair = [Math.min(...up), Math.max(...up)], neck = col[col.length - 1][1], top = col.reduce((a, c) => c[1] > a[1] ? c : a), low = col.reduce((a, c) => c[1] < a[1] ? c : a);
    assert.ok(top[1] <= Math.max(hair[1], neck) + 12, 'at x = ' + x + ' a light band (' + top[1] + ', at the height ' + top[0] + ') between the hair (' + hair + ') and the neck (' + neck + ')');
    // (the painting itself has the skin in shade right under the hairline: a little darker than the neck is not a band)
    assert.ok(low[1] >= Math.min(hair[0], neck) - 26, 'at x = ' + x + ' a dark band (' + low[1] + ', at the height ' + low[0] + ') between the hair (' + hair + ') and the neck (' + neck + ')');
  }
  // and the hair of the sides of the head, far above the ears, is hair: of the tone of the middle of the head (a little lighter in the painting itself: up to 45 apart)
  const tone = async box => (await seen(pg, box)).c, mid = await tone([490, 230, 550, 290]);
  for (const box of [[372, 215, 412, 275], [628, 215, 668, 275]]) { const c = await tone(box); assert.ok(far(c, mid) < 62, 'on the side of the head, at ' + box.slice(0, 2) + ', the hair is ' + c + ' and in the middle ' + mid); }
  clean(pg); await pg.context().close();
});

test('CA-199: the painting of the back is on its way and never comes: the wheel is there as soon as the side comes, and the walk is the one of before', async () => {
  // the paintings of the side are held until the rest of the page is quiet, so that nothing else shows the wheel
  const hold = [];
  const pg = await open({ wait: 'domcontentloaded', lists: QUICK, before: async p => { await p.route(/back-girl-/, () => {}); await p.route(/side-girl-/, async r => { await new Promise(f => hold.push(f)); try { await r.continue(); } catch (e) {} }); } });
  await sit(pg, 'girl'); await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await camera(pg);
  await pg.waitForTimeout(1500);
  assert.equal(await shown(pg, '#turn'), false, 'this test needs the side still on its way');
  hold.forEach(f => f()); hold.push = f => f();
  await pg.waitForFunction(() => window.__studio.views().ids.includes('girl-side'), null, { timeout: 8000 }).catch(() => {});
  assert.deepEqual((await S(pg, 'views')).ids, ['girl-side'], 'the side waits for the painting of the back');
  await pg.waitForTimeout(300);
  assert.equal(await shown(pg, '#turn'), true, 'no wheel: it waits for the painting of the back');
  assert.equal(await turn(pg), 'girl-side'); assert.equal(await turn(pg), 'girl');
  await done(pg); await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ['girl', 'girl-side', 'girl-far']);
  clean(pg); await pg.context().close();
});

test('CA-202: the other side takes a second to be ready: the photos have the size of four from the first one', async () => {
  const pg = await chair('girl', { lists: QUICK });
  const cdp = await pg.context().newCDPSession(pg); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await pg.route(/side-girl/, async r => { await new Promise(f => setTimeout(f, 1000)); try { await r.continue(); } catch (e) {} });
  await done(pg); await pg.waitForSelector('.snap');
  const early = await tour(pg);
  assert.ok(!early.pinned.includes('girl-far') && !(await S(pg, 'views')).ids.includes('girl-far'), 'the other side was ready too soon for this test');
  await pg.waitForTimeout(450);
  const first = await P(pg, () => [].map.call(document.querySelectorAll('.snap'), e => e.getBoundingClientRect().width));
  assert.ok(first.length >= 1 && first[0] < 52, 'the first photo of four is ' + first.map(w => w.toFixed(1)) + ' wide: it will get smaller when the other side comes');
  await over(pg);
  assert.deepEqual((await tour(pg)).pinned, ALL);
  clean(pg); await pg.context().close();
});

test('CA-200: three photos have the size of three, from the first one, also after a tap in the middle of the walk', async () => {
  const wide = pg => P(pg, () => [].map.call(document.querySelectorAll('.snap'), e => e.getBoundingClientRect().width));
  for (const how of ['braids', 'no back']) {
    const pg = await chair('girl', how === 'braids' ? { block: /back-girl-braids/ } : { block: /back-girl-/ });
    if (how === 'braids') await braidAll(pg, FRONT);
    await done(pg); await pg.waitForSelector('.snap');
    await pg.waitForTimeout(450);                          // the photo has been pinned (its little animation is over)
    const first = await wide(pg);
    assert.ok(first.length === 1 && first[0] >= 55.5, how + ': the first photo of three is ' + first.map(w => w.toFixed(1)) + ' wide');
    await pg.click('.snap[data-side="girl"]'); await pg.waitForTimeout(800);
    const all = await wide(pg);
    assert.equal(all.length, 3, how); assert.ok(all.every(w => w >= 55.5), how + ': three photos, ' + all.map(w => w.toFixed(1)) + ' wide');
    clean(pg); await pg.context().close();
  }
});

test('CA-201: the photo of the back shows her from the top of the head to below the shoulders, hair and shirt', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await done(pg); await over(pg);
  const p = await photo(pg, BACK);
  const row = fy => { let hair = 0, light = 0; const y = Math.round(p.h * fy); for (let x = 0; x < p.w; x++) { const i = (y * p.w + x) * 4, r = p.p[i], g = p.p[i + 1], b = p.p[i + 2]; if (p.p[i + 3] > 200 && r - b > 30 && r < 200) hair++; if (p.p[i + 3] > 200 && r > 215 && g > 205 && b > 205) light++; } return { hair: hair / p.w, light: light / p.w }; };
  assert.ok(row(0.03).hair < 0.05, 'the hair touches the top of the photo of the back: the head is cut');
  assert.ok(row(0.2).hair > 0.3 && row(0.2).hair < 0.75, 'at a fifth of the photo of the back the head takes ' + row(0.2).hair.toFixed(2) + ' of the width');
  assert.ok(row(0.985).hair < 0.1, 'the hair goes on below the photo of the back (' + row(0.985).hair.toFixed(2) + ' of the last rows): its end is out of the photo');
  assert.ok(row(0.93).light > 0.15, 'near the bottom of the photo of the back there is no shirt beside the hair (' + row(0.93).light.toFixed(2) + ' of the width): her shoulders are out of the photo');
  clean(pg); await pg.context().close();
});

// ---------- slice 22: her braids from behind (spec docs/specs/estudio-fatia-22.md) ----------
// what the person sees of the client on the screen in a box of the painting: how many points are golden (a ring), white
// cloth, and braid or hair (brown as painted; any colour that is not skin, cloth or gold counts as `other`)
const sorts = (pg, box) => P(pg, box => {
  const W = 1040, H = 1400, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  for (const e of document.querySelectorAll('#client canvas, #figure > *')) {
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.classList.contains('blink') || !(+s.opacity)) continue;
    x.globalAlpha = +s.opacity; x.filter = s.filter; x.drawImage(e, 0, 0, W, H);
  }
  const p = x.getImageData(box[0], box[1], box[2] - box[0], box[3] - box[1]).data, r = { all: p.length / 4, gold: 0, cloth: 0, other: 0, c: [0, 0, 0] };
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 250) continue;
    const a = p[i], b = p[i + 1], d = p[i + 2], mx = Math.max(a, b, d), mn = Math.min(a, b, d);
    if (a > 190 && b > 140 && d < 120 && a - d > 100 && b - d > 50) r.gold++;
    else if (mn > 150 && mx - mn < 45) r.cloth++;
    else { r.other++; for (let k = 0; k < 3; k++) r.c[k] += p[i + k]; }
  }
  r.c = r.c.map(v => Math.round(v / Math.max(1, r.other)));
  return r;
}, box);
// the loose braids over her shirt, the braids on the head, an ear and her arm, from behind
const LOOSE = [370, 720, 680, 1000], CROWN = [420, 180, 620, 330], LOBE = [336, 388, 352, 440], ARM = [200, 1150, 250, 1300];
const plait = pg => S(pg, 'plait');
const toBack = async pg => { await done(pg); await over(pg); assert.ok((await tour(pg)).pinned.includes(BACK), 'the back is not in the walk'); await snap(pg, BACK); };

test('CA-208: with braids in the hair Done shows the front, the side, the back, the other side and the front again, and pins four photos', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await braidAll(pg, FRONT);
  await done(pg); await over(pg);
  const t = await tour(pg);
  assert.deepEqual(t.list, ['girl', 'girl-side', BACK, 'girl-far', 'girl']); assert.deepEqual(t.pinned, ALL, 'the photos, with braids');
  clean(pg); await pg.context().close();
});

test('CA-209: from behind the whole braid is braids: golden rings, the shirt seen between the loose braids, braids all over the head, and no loose hair', async () => {
  const pg = await chair('girl', { lists: QUICK, motion: true });
  await done(pg); await over(pg); await snap(pg, BACK);
  const loose = await sorts(pg, LOOSE);
  assert.ok(loose.cloth < loose.all * 0.02 && loose.gold === 0, 'this test needs the loose hair to cover her back without braids: ' + JSON.stringify(loose));
  await moreCut(pg); await braidAll(pg, FRONT); await toBack(pg);
  assert.equal((await plait(pg)).done, 1, 'the braid of the back is not whole');
  const low = await sorts(pg, LOOSE), top = await sorts(pg, CROWN);
  assert.ok(low.gold >= 40, 'no golden ring is seen on the braids of the back: ' + low.gold + ' points');
  assert.ok(low.cloth > low.all * 0.08 && low.cloth < low.all * 0.5, 'between the loose braids the shirt takes ' + (100 * low.cloth / low.all).toFixed(0) + ' % (8 to 50 % expected)');
  assert.ok(low.other > low.all * 0.45, 'the braids take only ' + (100 * low.other / low.all).toFixed(0) + ' % of her back');
  assert.ok(top.other > top.all * 0.97, 'the head is not all braids from behind: ' + JSON.stringify(top));
  const photoOf = await photo(pg, BACK);
  assert.ok(photoOf.hair > photoOf.paint * 0.12, 'the photo of the back has no braids');
  clean(pg); await pg.context().close();
});

test('CA-210: a part of the braid made from the front is the same part from behind, within two points in a hundred, over the loose hair', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await take(pg, 'braid'); await stroke(pg, [420, 250], [420, 520]); await pg.waitForTimeout(900); await still(pg); await away(pg);
  const front = (await plait(pg)).done;
  assert.ok(front > 0.03 && front < 0.6, 'this test needs a part of the braid: ' + front);
  await toBack(pg);
  const back = (await plait(pg)).done;
  assert.ok(Math.abs(back - front) <= 0.02, 'from behind ' + (100 * back).toFixed(1) + ' % of the braid, from the front ' + (100 * front).toFixed(1) + ' %');
  const low = await sorts(pg, LOOSE);
  assert.ok(low.cloth < low.all * 0.02, 'the loose hair does not cover her back below a part of the braid: ' + JSON.stringify(low));
  clean(pg); await pg.context().close();
});

test('CA-211: the braid of dyed hair is of that colour from behind too, and its golden rings stay golden', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await take(pg, 'dye'); await pg.click('.swatch[data-dye="blue"]');
  for (let y = 80; y <= 920; y += 60) await stroke(pg, [300, y], [740, y]);
  await away(pg); await braidAll(pg, FRONT); await toBack(pg);
  const low = await sorts(pg, LOOSE), top = await sorts(pg, CROWN);
  assert.ok(top.c[2] - top.c[0] > 60, 'the braids on the head are not blue from behind: ' + top.c);
  assert.ok(low.c[2] - low.c[0] > 60, 'the loose braids are not blue from behind: ' + low.c);
  assert.ok(low.gold >= 40, 'the golden rings took the dye: ' + low.gold + ' golden points');
  clean(pg); await pg.context().close();
});

test('CA-212: with a skin and a colour of hair chosen, the braids from behind have that colour of hair and her ears and arms that skin, with no error', async () => {
  const pg = await chair('girl', { lists: QUICK, dots: ['.dot[data-skin="deep"]', '.dot[data-shade="black"]'] });
  await braidAll(pg, FRONT); await toBack(pg);
  const low = await sorts(pg, LOOSE), top = await sorts(pg, CROWN), ear = await sorts(pg, LOBE), arm = await sorts(pg, ARM);
  const light = c => (c[0] + c[1] + c[2]) / 3;
  assert.ok(light(top.c) < 75, 'the braids on the head are not black from behind: ' + top.c);
  assert.ok(light(low.c) < 75, 'the loose braids are not black from behind: ' + low.c);
  assert.ok(low.gold >= 40, 'the golden rings are gone: ' + low.gold);
  assert.ok(ear.other > 200 && ear.c[0] < 150 && ear.c[0] > ear.c[2] + 20, 'her ear has not the dark skin: ' + JSON.stringify(ear));
  assert.ok(arm.other > arm.all * 0.8 && arm.c[0] < 150 && arm.c[0] > arm.c[2] + 20, 'her arm has not the dark skin: ' + JSON.stringify(arm));
  clean(pg); await pg.context().close();
});

test('CA-213: wet braids are darker from behind', async () => {
  const pg = await chair('girl', { lists: QUICK, motion: true });
  await braidAll(pg, FRONT); await toBack(pg);
  const dry = await sorts(pg, CROWN);
  await moreCut(pg);
  await take(pg, 'spray'); for (let i = 0; i < 6 && await S(pg, 'wet') < 1; i++) await stroke(pg, [320, 400], [345, 600]); await away(pg);
  assert.equal(await S(pg, 'wet'), 1, 'this test needs wet hair');
  await toBack(pg);
  const wet = await sorts(pg, CROWN), light = c => (c[0] + c[1] + c[2]) / 3;
  assert.ok(light(wet.c) < light(dry.c) * 0.8, 'the wet braids are not darker from behind: ' + dry.c + ' dry, ' + wet.c + ' wet');
  clean(pg); await pg.context().close();
});

test('CA-214: after a whole reveal with braids, Cut more gives the braid of the front back as it was, with its undo', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await take(pg, 'braid'); await stroke(pg, [420, 250], [420, 520]); await pg.waitForTimeout(900); await still(pg); await away(pg);
  const net = () => P(pg, () => { const r = []; for (let y = 100; y <= 900; y += 20) for (let x = 300; x <= 750; x += 20) r.push(window.__studio.plait(x, y)); return r; });
  const was = await net(), part = (await plait(pg)).done, steps = await S(pg, 'undoable');
  await toBack(pg); await moreCut(pg);
  assert.equal(await S(pg, 'who'), 'girl'); assert.equal((await plait(pg)).done, part, 'how much braid the front has');
  assert.deepEqual(await net(), was, 'the braid of the front is not as it was left'); assert.equal(await S(pg, 'undoable'), steps, 'the steps to undo');
  clean(pg); await pg.context().close();
});

test('CA-215: the tips of the braids end, from behind, where they end from the side and where the loose hair of the back ends, within 15 points', async () => {
  const end = async name => {
    const pg = await browser.newPage(); await pg.goto(game + 'estudio/index.html?teste');
    const y = await pg.evaluate(async n => { const img = new Image(); img.src = n + '.webp'; await img.decode(); const c = document.createElement('canvas'); c.width = 1040; c.height = 1400; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 1040, 1400);
      const p = x.getImageData(0, 0, 1040, 1400).data; for (let y = 1399; y >= 0; y--) { let n = 0; for (let x = 0; x < 1040; x++) if (p[(y * 1040 + x) * 4 + 3] > 128) n++; if (n > 8) return y; } return -1; }, name);
    await pg.close(); return y;
  };
  const back = await end('back-girl-braids'), side = await end('side-girl-braids'), long = await end('back-girl-long');
  assert.ok(back > 0 && Math.abs(back - side) <= 15 && Math.abs(back - long) <= 15, 'the braids of the back end at ' + back + ', those of the side at ' + side + ', the loose hair of the back at ' + long);
});

test('CA-216: the paintings of the braids of the back are kept on the device, each in WebP with its PNG copy, 130 KB at most the big one and 10 KB the rings', async () => {
  const kept = read(path.join(root, 'peluqueria', 'sw.js'));
  for (const [name, most] of [['back-girl-braids', 130000], ['back-girl-braids-spare', 10000]]) {
    for (const ext of ['.webp', '.png']) assert.ok(fs.existsSync(path.join(dir, name + ext)), name + ext + ' is missing');
    assert.ok(fs.statSync(path.join(dir, name + '.webp')).size <= most, name + '.webp weighs ' + fs.statSync(path.join(dir, name + '.webp')).size);
    assert.ok(kept.includes("'estudio/" + name + ".webp'"), name + '.webp is not in the list the device keeps');
  }
  const line = lists().views.filter(v => v.id === BACK)[0];
  assert.equal(line.braid, 'back-girl-braids'); assert.equal(line.spare, 'back-girl-braids-spare'); assert.equal(line.only, 'reveal');
  assert.equal(line.scalp, 'back-girl-scalp'); assert.ok(fs.existsSync(path.join(dir, 'back-girl-scalp.webp')) && fs.existsSync(path.join(dir, 'back-girl-scalp.png')) && kept.includes("'estudio/back-girl-scalp.webp'"), 'the very short hair of the back alone is not kept');
});

test('CA-217: getting the back ready with its braids, and a reveal with braids, never stop the page for long', async () => {
  const hold = [];
  const pg = await open({ wait: 'domcontentloaded', lists: QUICK, before: p => p.route(/(side|back)-girl/, async r => { await new Promise(f => hold.push(f)); try { await r.continue(); } catch (e) {} }) });
  await sit(pg, 'girl'); await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await camera(pg);
  await pg.waitForTimeout(300);
  await pg.evaluate(() => { window.__long.length = 0; });
  hold.forEach(f => f()); hold.push = f => f();
  await viewsIn(pg);
  await braidAll(pg, FRONT);
  await pg.evaluate(() => { window.__mid = window.__long.slice(); });
  await done(pg); await over(pg);
  assert.ok((await tour(pg)).pinned.includes(BACK), 'the back is not in the walk');
  const long = await pg.evaluate(() => window.__long);
  assert.ok(Math.max(0, ...long) <= 400, 'the page stopped for ' + Math.max(0, ...long) + ' ms: ' + long.join());
  clean(pg); await pg.context().close();
});

// ---------- the review of slice 22 ----------
test('CA-219: about half the braid, seen from behind, is braid from the top of the head down to one line: no patch of loose hair inside it and no piece of braid below it', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await take(pg, 'braid');
  for (const x of [420, 520, 600, 680]) { await stroke(pg, [x, 250], [x, 700]); await pg.waitForTimeout(700); await still(pg); }
  await away(pg);
  const front = (await plait(pg)).done;
  assert.ok(front > 0.3 && front < 0.7, 'this test needs about half the braid: ' + front);
  await toBack(pg);
  assert.ok(Math.abs((await plait(pg)).done - front) <= 0.02, 'the part of the braid from behind');
  const holes = await P(pg, () => { const r = []; for (let x = 440; x <= 600; x += 10) { let gone = -1; for (let y = 140; y <= 600; y += 10) { const a = window.__studio.plait(x, y); if (a < 30 && gone < 0) gone = y; if (a > 128 && gone >= 0 && y - gone >= 30) { r.push([x, gone, y]); break; } } } return r; });
  assert.deepEqual(holes, [], 'columns of the head where the braid ends and comes back further down [column, where it ends, where it is back]');
  clean(pg); await pg.context().close();
});

test('CA-220: with dyed hair and the whole braid, the very short hair of the head has the colour of the braid from behind: no brown band beside the braids', async () => {
  const pg = await chair('girl', { lists: QUICK });
  await take(pg, 'dye'); await pg.click('.swatch[data-dye="blue"]');
  for (let y = 80; y <= 920; y += 60) await stroke(pg, [300, y], [740, y]);
  await away(pg); await braidAll(pg, FRONT); await toBack(pg);
  const n = await P(pg, () => {
    const W = 1040, H = 1400, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    for (const e of document.querySelectorAll('#client canvas, #figure > *')) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || !(+s.opacity)) continue; x.globalAlpha = +s.opacity; x.filter = s.filter; x.drawImage(e, 0, 0, W, H); }
    const p = x.getImageData(340, 115, 360, 270).data; let brown = 0, blue = 0;
    for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 250) continue; if (p[i + 2] - p[i] > 40) blue++; else if (p[i] > 90 && p[i] < 190 && p[i] - p[i + 2] > 30 && p[i] - p[i + 1] > 15 && p[i] - p[i + 1] < 75) brown++; }
    return { brown, blue };
  });
  assert.ok(n.blue > 50000, 'the head is not blue from behind: ' + JSON.stringify(n));
  assert.ok(n.brown < 150, n.brown + ' brown points of very short hair beside the blue braids (' + n.blue + ' blue)');
  clean(pg); await pg.context().close();
});

test('CA-221: the painting of the braids of the back has no pinhole inside a loose braid', async () => {
  const pg = await browser.newPage(); await pg.goto(game + 'estudio/index.html?teste');
  const small = await pg.evaluate(async () => {
    const img = new Image(); img.src = 'back-girl-braids.webp'; await img.decode();
    const W = 1040, H = 1400, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
    const p = x.getImageData(0, 0, W, H).data, seen = new Uint8Array(W * H), out = [];
    for (let y0 = 600; y0 < 1030; y0++) for (let x0 = 350; x0 < 700; x0++) {
      const s = y0 * W + x0; if (seen[s] || p[s * 4 + 3] >= 100) continue;
      const q = [s]; seen[s] = 1; let n = 0, open = false;
      while (q.length) { const i = q.pop(), px = i % W, py = (i - px) / W; n++; if (n > 60) open = true;
        for (const j of [i - 1, i + 1, i - W, i + W]) { const jx = j % W, jy = (j - jx) / W; if (jx < 340 || jx > 710 || jy < 590 || jy > 1040) { open = true; continue; } if (!seen[j] && p[j * 4 + 3] < 100) { seen[j] = 1; q.push(j); } } }   // the whole see-through piece is walked: one that is big, or reaches the edge of the box, is no hole
      if (!open) out.push([x0, y0, n]);
    }
    return out;
  });
  await pg.close();
  assert.deepEqual(small, [], 'see-through holes closed in by braid [across, down, points]');
});
