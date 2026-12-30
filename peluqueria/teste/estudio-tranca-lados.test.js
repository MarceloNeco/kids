// Haircut module of the Peluqueria, eleventh slice: the braid of the sides is born at the forehead and comes down
// behind the ear (spec docs/specs/estudio-fatia-11.md, CA-40 to CA-48; CA-43 and CA-44 are CA-32, CA-27 and CA-37 of
// estudio-tranca-cresce.test.js, unchanged). Run: node --test peluqueria/teste/estudio-tranca-lados.test.js (from the
// root of the kids repository). Places are in points of the painting (1040 x 1400). What the braid knows is read from
// the test hook: __studio.plait() (done, on, full) and __studio.plait(x, y) (how solid the braid on the screen is at a
// point, 0 to 255).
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
const at = (pg, x, y) => S(pg, 'at', x, y);
const plait = (pg, ...where) => S(pg, 'plait', ...where);
// the camera has stopped: the client is where it will stay (it comes close with a tool in the hand)
const camera = async pg => {
  await pg.evaluate(() => { window.__k = null; });
  await pg.waitForFunction(() => { const r = document.getElementById('client').getBoundingClientRect(), k = [r.left, r.top, r.width].map(v => v.toFixed(2)).join(); const same = window.__k === k; window.__k = k; return same; }, null, { polling: 120, timeout: 5000 });
};
const take = async (pg, id) => { await pg.click('.tool[data-tool="' + id + '"]'); await camera(pg); };
const away = async pg => { await pg.click('#putaway'); await camera(pg); };
const still = pg => pg.waitForFunction(() => !window.__studio.busy(), null, { timeout: 8000 });
const shown = (pg, sel) => P(pg, s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; }, sel);
const label = (pg, sel) => P(pg, s => document.querySelector(s).getAttribute('aria-label'), sel);
const heard = async pg => (await S(pg, 'sound')).heard;
const played = async pg => (await heard(pg)).filter(s => s.charAt(0) !== '+' && s.charAt(0) !== '-');   // the sounds that were played, without the news of a sound that goes on
const lang = l => ({ query: '&idioma=' + l, before: p => p.addInitScript(v => { try { localStorage.setItem('bolinho:idioma', v); } catch (e) {} }, l) });
const clean = pg => { assert.deepEqual(pg.errors, [], 'errors on the page'); assert.deepEqual(pg.outside, [], 'asked something from outside'); };
// the buttons of the drawer that are in sight, by their names in the lists
const drawer = pg => P(pg, () => [].filter.call(document.querySelectorAll('#bar button'), e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; }).map(e => e.id || e.getAttribute('data-tool')));

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  if (opts.braid === false) await pg.route('**/estudio/braids*', r => r.abort());   // the painting of the braid never arrives
  pg.on('console', m => { const u = m.location().url; if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(u) && !(opts.braid === false && /\/estudio\/braids/.test(u))) errors.push(m.text() + ' ' + u); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  pg.errors = errors; pg.outside = outside;
  await pg.goto(game + 'estudio/index.html?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  await pg.waitForFunction(() => window.__studio.sound().loaded, null, { timeout: 15000 });
  return pg;
}
async function sit(pg, who) {
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
}
// a client in the chair with the hair already combed (messy: true = as it arrives)
async function chair(who, opts = {}) {
  const pg = await open(opts);
  await sit(pg, who);
  if (!opts.messy) { await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); }
  return pg;
}

const press = async (pg, q) => { const p = await at(pg, q[0], q[1]); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); };
const lift = pg => pg.mouse.up();
// from now on, the frame in which the braid is first seen at each place (0: not yet)
const watch = (pg, places) => P(pg, places => {
  const seen = window.__seen = places.map(() => 0); let frame = 0; window.__watching = true;
  const tick = () => { frame++; places.forEach((q, i) => { if (!seen[i] && window.__studio.plait(q[0], q[1]) > 128) seen[i] = frame; }); if (window.__watching) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}, places);
// waits until the braid was seen at every place, and gives the frames
const watched = async (pg, timeout) => { await pg.waitForFunction(() => window.__seen.every(v => v > 0), null, { timeout: timeout || 2000 }); return P(pg, () => { window.__watching = false; return window.__seen; }); };

// the two sides of the face: the finger low on a braid that falls, and four places on the way of its lock: by the corner
// of the forehead, on the side of the head, just below the ear, by the finger; the box of that side of the hair; a
// finger on the side of the head, and a place on the way of its lock
const SIDES = [
  { name: 'left', finger: [375, 760], way: [[424, 240], [390, 302], [374, 470], [375, 745]], box: [280, 180, 480, 800], head: [345, 300], on: [362, 286] },
  { name: 'right', finger: [675, 760], way: [[616, 240], [646, 302], [674, 470], [675, 745]], box: [560, 180, 760, 800], head: [690, 300], on: [660, 272] }
];
const FALLS = 420;                                         // from here down the hair falls (hangs in the line of the girl, and a little)
// the points of a box, every 8, where the braid is in sight
const braided = (pg, box) => P(pg, b => { const out = []; for (let y = b[1]; y <= b[3]; y += 8) for (let x = b[0]; x <= b[2]; x += 8) if (window.__studio.plait(x, y) > 128) out.push([x, y]); return out; }, box);
// the pieces they make: two points up to 24 apart are of one piece
const pieces = pts => {
  const seen = new Set(), out = [];
  pts.forEach((p, i) => {
    if (seen.has(i)) return; const piece = [], todo = [i]; seen.add(i);
    while (todo.length) { const k = todo.pop(); piece.push(pts[k]); pts.forEach((q, j) => { if (!seen.has(j) && Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1]) <= 24) { seen.add(j); todo.push(j); } }); }
    out.push(piece);
  });
  return out;
};
const has = (piece, q) => piece.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) <= 12);

test('CA-40: a touch low on a braid that falls beside the face: the lock is seen by the corner of the forehead first, then on the side of the head, then below the ear, then by the finger; on both sides', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  for (const s of SIDES) {
    for (const q of s.way) assert.equal(await plait(pg, q[0], q[1]), 0, s.name + ': braid before the finger at ' + q);
    await watch(pg, s.way);
    await press(pg, s.finger);
    const seen = await watched(pg, 2500);
    assert.ok(seen[0] > 0 && seen[0] < seen[1] && seen[1] < seen[2] && seen[2] < seen[3], s.name + ': the lock was not born at the forehead and did not come down the side of the head: first seen in the frames ' + seen);
    await lift(pg); await still(pg);
  }
  clean(pg); await pg.context().close();
});

test('CA-41: that lock, whole: braid down the side of the head from the forehead to the ear, and the part that falls straight under it, in the column of the finger, with nothing else', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  for (const s of SIDES) {
    await press(pg, s.finger); await lift(pg); await still(pg);
    const pts = await braided(pg, s.box), all = pieces(pts);
    const head = all.filter(p => has(p, s.way[0]))[0], fall = all.filter(p => has(p, s.way[3]))[0];
    assert.ok(head, s.name + ': no braid by the corner of the forehead');
    assert.ok(fall, s.name + ': no braid by the finger');
    assert.ok(Math.max(...head.map(p => p[1])) >= 370, s.name + ': the braid of the side of the head ends at ' + Math.max(...head.map(p => p[1])) + ', above the ear');
    assert.ok(Math.min(...fall.map(p => p[1])) <= 480, s.name + ': the braid that falls starts at ' + Math.min(...fall.map(p => p[1])) + ', far below the ear');
    assert.ok(all.every(p => p === head || p === fall), s.name + ': pieces of braid apart from the lock: ' + all.length + ' pieces');
    const wide = pts.filter(p => p[1] >= FALLS && Math.abs(p[0] - s.finger[0]) > 40);
    assert.deepEqual(wide, [], s.name + ': braid beside the column of the finger, where the hair falls');
  }
  clean(pg); await pg.context().close();
});

test('CA-42: a touch on the side of the head makes one piece of braid from the forehead to the finger, born at the forehead; on both sides', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  for (const s of SIDES) {
    await watch(pg, [s.way[0], s.on]);
    await press(pg, s.head);
    const seen = await watched(pg, 2500);
    assert.ok(seen[0] > 0 && seen[0] < seen[1], s.name + ': the braid of the side of the head was not born at the forehead: first seen in the frames ' + seen);
    await lift(pg); await still(pg);
    const all = pieces(await braided(pg, [s.box[0], s.box[1], s.box[2], 480]));
    assert.equal(all.length, 1, s.name + ': a touch on the side of the head left ' + all.length + ' pieces of braid');
    assert.ok(has(all[0], s.way[0]), s.name + ': the piece of braid does not start at the forehead');
  }
  clean(pg); await pg.context().close();
});

test('CA-45: a client whose line has no height for the hair that falls, and roots down to the ears: the lock is the one of before, seen below the ear and never by the corner of the forehead', async () => {
  const text = fs.readFileSync(path.join(root, 'peluqueria', 'estudio', 'clients.js'), 'utf8');
  const OLD = 'roots: [[379, 340], [392, 305], [406, 274], [427, 247], [453, 225], [485, 211], [520, 206], [554, 211], [585, 227], [610, 249], [629, 276], [645, 306], [651, 339]]';
  const out = text.replace(/roots: \[[^\n]*\]\]/, OLD).replace(/,?\s*hangs: \d+/, '');
  assert.ok(/hangs: \d+/.test(text), 'the line of the girl does not say where her hair falls from');
  assert.ok(out.indexOf(OLD) >= 0 && !/hangs:/.test(out.split('views: [')[0]), 'the test did not change the line of the girl');   // the views have their own height (seventeenth slice): the line of the client is before them
  const pg = await chair('girl', { before: p => p.route('**/estudio/clients.js', r => r.fulfill({ contentType: 'text/javascript', body: out })) });
  await take(pg, 'braid');
  const s = SIDES[0];
  await watch(pg, [[372, 465], s.way[3]]);
  await press(pg, s.finger);
  const seen = await watched(pg, 2500);
  assert.ok(seen[0] > 0 && seen[0] < seen[1], 'the lock did not grow down to the finger: first seen in the frames ' + seen);
  await lift(pg); await still(pg);
  assert.equal(await plait(pg, s.way[0][0], s.way[0][1]), 0, 'without the height in the line the lock still came from the corner of the forehead');
  clean(pg); await pg.context().close();
});

test('CA-46: where the hair of a client falls from and where its braids are born are in the line of the client: the engine and the screen have no such number', () => {
  const dir = path.join(root, 'peluqueria', 'estudio'), read = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const line = read('clients.js'), roots = /roots: \[([^\n]*)\]\]/.exec(line);
  assert.ok(/hangs: \d+/.test(line), 'the line of the girl does not say where her hair falls from');
  assert.ok(roots, 'the line of the girl has no roots');
  const first = /\[(\d+), (\d+)\]/.exec(roots[0]);
  for (const f of ['hair.js', 'studio.js']) {
    const code = read(f);
    assert.ok(!/hangs\w*\s*[=:]\s*\d/i.test(code), f + ' gives a number to the height the hair falls from');
    assert.ok(!new RegExp('\\b' + first[1] + ',\\s*' + first[2] + '\\b').test(code), f + ' has a root of the girl');
  }
  assert.ok(/\.hangs\b/.test(read('hair.js')), 'the engine does not read the height from the line of the client');
});

test('CA-47: a quick touch with the braid: the sound of braiding goes on while the lock grows, and stops when it ends', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await P(pg, () => {
    window.__frames = 0; window.__silent = 0; window.__go = true;
    const tick = () => {
      const s = window.__studio, h = s.sound().heard, on = h.filter(v => v.charAt(0) === '+').length > h.filter(v => v.charAt(0) === '-').length;
      if (s.busy()) { window.__frames++; if (!on) window.__silent++; }
      if (window.__go) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await press(pg, SIDES[0].finger); await lift(pg);
  await still(pg);
  const got = await P(pg, () => { window.__go = false; return { frames: window.__frames, silent: window.__silent }; });
  assert.ok(got.frames >= 10, 'the lock grew in ' + got.frames + ' frames only');
  assert.equal(got.silent, 0, 'the lock grew in silence in ' + got.silent + ' of ' + got.frames + ' frames');
  await pg.waitForTimeout(500);
  const h = await heard(pg);
  assert.equal(h.filter(v => v.charAt(0) === '+').length, h.filter(v => v.charAt(0) === '-').length, 'a sound goes on after the lock ended');
  clean(pg); await pg.context().close();
});

test('CA-48: working out the ways of the braid of a client takes less than 60 ms, and less than 240 ms on a processor four times slower', async () => {
  const pg = await chair('girl');
  const fast = (await S(pg, 'stats')).rooted;
  assert.ok(fast > 0 && fast < 60, 'the ways of the braid took ' + fast + ' ms');
  clean(pg); await pg.context().close();
  const slow = await chair('girl', { before: async p => { const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); } });
  const took = (await S(slow, 'stats')).rooted;
  assert.ok(took > 0 && took < 240, 'on a processor four times slower the ways of the braid took ' + took + ' ms');
  clean(slow); await slow.context().close();
});

// a planted error that switched off the straight fall left every test above green: the two below measure what it changes
const INNER = [[640, 560], [650, 700]];                    // fingers on braids that fall beside the face, where a braid next to them leans away
const BESIDE = { finger: [305, 600], box: [320, 420, 360, 600] };   // loose hair beside a braid that falls, and where that braid is down to the height of the finger

test('CA-49: a lock that falls comes straight down the column of the finger: from where the hair falls down to the finger there is no braid more than 40 points aside', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  for (const q of INNER) {
    await press(pg, q); await still(pg);
    const pts = await braided(pg, [200, FALLS, 840, q[1]]);
    assert.ok(pts.length >= 40, 'finger at ' + q + ': hardly any braid above the finger (' + pts.length + ' points)');
    const wide = pts.filter(p => Math.abs(p[0] - q[0]) > 40);
    assert.deepEqual(wide, [], 'finger at ' + q + ': braid far from the column of the finger');
    await lift(pg); await still(pg);
    await pg.click('#undo'); await still(pg);
  }
  clean(pg); await pg.context().close();
});

test('CA-50: a touch on the loose hair beside a braid that falls makes that braid, down to the height of the finger', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  assert.ok(await plait(pg, BESIDE.finger[0], BESIDE.finger[1]) < 60 && (await braided(pg, BESIDE.box)).length === 0, 'there is braid before the touch');
  await press(pg, BESIDE.finger); await lift(pg); await still(pg);
  const pts = await braided(pg, BESIDE.box);
  assert.ok(pts.length >= 30, 'the braid beside the finger was not made: ' + pts.length + ' points of braid');
  assert.ok(Math.max(...pts.map(p => p[1])) >= BESIDE.finger[1] - 40, 'the braid beside the finger ends at ' + Math.max(...pts.map(p => p[1])) + ', far above the finger');
  clean(pg); await pg.context().close();
});

// from the independent review of the slice (29/Dec/2026): one test for each finding
const BETWEEN = [{ name: 'right, between the eye and the ear', finger: [648, 352], side: 1 }, { name: 'right, by the ear', finger: [660, 400], side: 1 },
  { name: 'left, between the eye and the ear', finger: [390, 352], side: 0 }, { name: 'left, by the ear', finger: [380, 400], side: 0 }];
const MOST = [[345, 850], [385, 850], [445, 560], [440, 130], [480, 115], [520, 112], [560, 115], [600, 130], [380, 200], [660, 200], [645, 820], [610, 700], [350, 330], [410, 160], [630, 160], [330, 480],
  [460, 170], [580, 170], [350, 260], [420, 640], [640, 600], [400, 240], [640, 250], [500, 150], [540, 150], [360, 620]];   // touches that make most of the braid, as in the test of the tenth slice
// in every frame from here on: is the hair going on by itself, and is a sound that goes on being heard
const listen = pg => P(pg, () => {
  window.__frames = 0; window.__silent = 0; window.__go = true;
  const tick = () => {
    const s = window.__studio, h = s.sound().heard, on = h.filter(v => v.charAt(0) === '+').length > h.filter(v => v.charAt(0) === '-').length;
    if (s.busy()) { window.__frames++; if (!on) window.__silent++; }
    if (window.__go) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
const listened = pg => P(pg, () => { window.__go = false; return { frames: window.__frames, silent: window.__silent }; });

test('CA-51: a touch on the hair between the braids of the head, beside the face, makes one piece of braid from the forehead to the finger; on both sides', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  for (const b of BETWEEN) {
    const s = SIDES[b.side];
    await press(pg, b.finger); await lift(pg); await still(pg);
    const all = pieces(await braided(pg, s.box));
    assert.equal(all.length, 1, b.name + ': ' + all.length + ' pieces of braid, with gaps between them');
    assert.ok(has(all[0], s.way[0]), b.name + ': the braid is not born by the corner of the forehead');
    assert.ok(all[0].some(p => Math.hypot(p[0] - b.finger[0], p[1] - b.finger[1]) <= 48), b.name + ': the braid does not come to the finger');
    await pg.click('#undo'); await still(pg);
  }
  clean(pg); await pg.context().close();
});

test('CA-52: the sound of braiding goes on while the rest of the braid makes itself', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await listen(pg);
  for (const q of MOST) {
    await press(pg, q); await lift(pg); await still(pg);
    if ((await plait(pg)).full) break;
  }
  const got = await listened(pg);
  assert.ok((await plait(pg)).full, 'the rest of the braid never made itself');
  assert.equal(got.silent, 0, 'the braid went on by itself in silence in ' + got.silent + ' of ' + got.frames + ' frames');
  clean(pg); await pg.context().close();
});

test('CA-53: a lock that passes through braid already made sounds all the way', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await press(pg, SIDES[0].finger); await lift(pg); await still(pg);
  await away(pg); await take(pg, 'comb');
  await press(pg, [420, 190]);
  for (let k = 1; k <= 6; k++) { const p = await at(pg, 420 - 40 * k / 6, 190 + 140 * k / 6); await pg.mouse.move(p.x, p.y); }
  await lift(pg); await still(pg);
  assert.ok(await plait(pg, SIDES[0].way[0][0], SIDES[0].way[0][1]) < 60 && await plait(pg, SIDES[0].way[3][0], SIDES[0].way[3][1]) > 128, 'the comb did not unbraid the top only');
  await away(pg); await take(pg, 'braid');
  await listen(pg);
  await press(pg, SIDES[0].finger); await lift(pg); await still(pg);
  const got = await listened(pg);
  assert.ok(got.frames >= 10, 'the lock grew in ' + got.frames + ' frames only');
  assert.equal(got.silent, 0, 'the lock grew in silence in ' + got.silent + ' of ' + got.frames + ' frames');
  clean(pg); await pg.context().close();
});
