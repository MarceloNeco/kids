// Haircut module of the Peluqueria, seventeenth slice: the braid seen from the side (spec docs/specs/estudio-fatia-17.md,
// CA-117 to CA-135). Run: node --test peluqueria/teste/estudio-lado-tranca.test.js (from the root of the kids repository).
// Places are in points of the painting (1040 x 1400). From the side she looks to the left of the screen: the hair meets the
// forehead and the temple from (322, 226) to (528, 378), the ear is at about (550 to 640, 370 to 490), and the braids fall
// behind the shoulder from the height 470 down to about 1000.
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
// what is seen of the client in the chair, the layers over one another, in a box: the mean colour of the solid points, how
// many points there are, how many are solid, and how many are light skin
const seen = (pg, box) => P(pg, box => {
  const W = 1040, H = 1400, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  for (const e of document.querySelectorAll('#client canvas, #figure > *')) {
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.classList.contains('blink') || !(+s.opacity)) continue;
    x.globalAlpha = +s.opacity; x.filter = s.filter; x.drawImage(e, 0, 0, W, H);
  }
  const p = x.getImageData(box[0], box[1], box[2] - box[0], box[3] - box[1]).data, r = { all: p.length / 4, n: 0, c: [0, 0, 0], skin: 0 };
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 250) continue;
    r.n++; for (let k = 0; k < 3; k++) r.c[k] += p[i + k];
    if (p[i] > 205 && p[i] - p[i + 2] > 55) r.skin++;
  }
  r.c = r.c.map(v => Math.round(v / Math.max(1, r.n)));
  return r;
}, box);
const plait = (pg, ...where) => S(pg, 'plait', ...where);
const press = async (pg, q) => { const p = await at(pg, q[0], q[1]); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); };
const lift = pg => pg.mouse.up();
const touch = async (pg, q) => { await press(pg, q); await lift(pg); await still(pg); };
const played = async pg => (await S(pg, 'sound')).heard.filter(s => s.charAt(0) !== '+' && s.charAt(0) !== '-');
// the most braided of some places, 0 to 255
const most = async (pg, places) => { let m = 0; for (const q of places) m = Math.max(m, await plait(pg, q[0], q[1])); return m; };
// the buttons of the drawer that are in sight, by their names in the lists
const drawer = pg => P(pg, () => [].filter.call(document.querySelectorAll('#bar button'), e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; }).map(e => e.id || e.getAttribute('data-tool')));
// a picture of a box of the painting, and how much two pictures differ (mean, per colour of a point, 0 to 255)
const picture = async (pg, box) => { const a = await at(pg, box[0], box[1]), b = await at(pg, box[2], box[3]); return (await pg.screenshot({ clip: { x: Math.round(a.x), y: Math.round(a.y), width: Math.round(b.x - a.x), height: Math.round(b.y - a.y) } })).toString('base64'); };
const differ = (pg, one, two) => P(pg, async ([one, two]) => {
  const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' })); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const a = await px(one), b = await px(two); let diff = 0, n = 0;
  for (let i = 0; i < a.length; i += 4) { diff += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); n += 3; }
  return diff / n;
}, [one, two]);
// The braid on its canvas, for the one in the chair (a client or a view, by its line in the lists): how many solid points;
// how many are of the golden rings (the painting spare) and how many of those are not as painted; of the others, how many
// have a colour one can name, how many of those are within 12 degrees of a hue, and how light they are on the mean
const colours = (pg, hue) => P(pg, async hue => {
  const D = window.StudioData, who = window.__studio.who(), c = D.clients.concat(D.views || []).filter(c => c.id === who)[0], k = document.querySelector('#client canvas.plait'), W = k.width, H = k.height;
  const read = async f => { const s = document.createElement('canvas'), x = s.getContext('2d'), img = new Image(); s.width = W; s.height = H; if (f) { img.src = f + '.webp'; if (await img.decode().then(() => true, () => false)) x.drawImage(img, 0, 0, W, H); } return x.getImageData(0, 0, W, H).data; };
  const got = k.getContext('2d').getImageData(0, 0, W, H).data, keep = await read(c.spare);
  const r = { n: 0, rings: 0, offRings: 0, gold: 0, vivid: 0, hue: 0, light: 0 };
  for (let i = 0; i < got.length; i += 4) {
    if (got[i + 3] < 250) continue;
    const a = got[i], b = got[i + 1], d = got[i + 2], mx = Math.max(a, b, d), mn = Math.min(a, b, d);
    const h = mx - mn < 24 ? -1 : ((mx === a ? (b - d) / (mx - mn) : mx === b ? 2 + (d - a) / (mx - mn) : 4 + (a - b) / (mx - mn)) * 60 + 360) % 360;
    r.n++;
    if (keep[i + 3] > 250) { r.rings++; if (Math.abs(a - keep[i]) + Math.abs(b - keep[i + 1]) + Math.abs(d - keep[i + 2]) > 30) r.offRings++; if (h >= 25 && h <= 70) r.gold++; continue; }
    if (keep[i + 3] > 0) continue;
    r.light += (a + b + d) / 3;
    if (h < 0) continue;
    r.vivid++; if (hue !== null && Math.abs(((h - hue) % 360 + 540) % 360 - 180) <= 12) r.hue++;
  }
  r.light = Math.round(r.light / Math.max(1, r.n - r.rings));
  return r;
}, hue === undefined ? null : hue);
const HUE = { pink: 331 };                                  // of the colour of the list, in degrees

// from the side: where the braids are born (the roots of the line of the view), a finger behind the shoulder, the column
// that a lock to that finger must cross above the ear, places far from that lock, loose hair beside the braids, rows that
// cover the hair, and skin
const SIDE = { finger: [770, 800], under: [770, 780], cross: [150, 165, 180, 195, 210, 225, 240, 255, 270, 285, 300, 315, 330, 345, 360, 375, 390, 405, 420, 435, 450, 465].map(y => [660, y]), away: [[600, 120], [840, 900], [350, 216]], loose: [846, 800], tips: [[780, 960], [820, 940], [740, 960]],
  x0: 290, x1: 880, rows: [130, 215, 300, 385, 470, 555, 640, 725, 810, 895, 980], skin: [[400, 430], [600, 430], [530, 560]],
  // a finger on the top of the head, places along the painted braid a lock to it is born in, and places on the straight line from the forehead to it, across the braids
  top: [600, 140], along: [[510, 140], [500, 160], [440, 220], [420, 220]], across: [[470, 270], [480, 270], [470, 280]],
  // heights below the one the hair falls from, and a column far from the one of the finger
  falls: [460, 520, 580], aside: 700 };
// from the front: places by the forehead, the tips of the braids, a finger at the tip of a braid on the left of the screen
const FRONT = { head: [[470, 190], [500, 180], [540, 180], [570, 190], [455, 200], [585, 200]], tips: [[375, 800], [675, 800], [375, 760], [675, 760]], finger: [375, 790], under: [375, 770], x0: 300, x1: 750, rows: [130, 215, 300, 385, 470, 555, 640, 725, 810, 880],
  // loose hair beside the braids, on the left and on the right of the screen, at the height of the cheeks
  beside: [[310, 620], [320, 640], [320, 660], [310, 670], [720, 600]] };
const roots = () => lists().views.filter(v => v.id === 'girl-side')[0].roots;
const share = async pg => (await plait(pg)).done;
// row after row with the braid in the hand, until the braid is complete; the tool goes back
async function braidAll(pg, o) {
  await take(pg, 'braid');
  for (const y of o.rows) { await stroke(pg, [o.x0, y], [o.x1, y]); if ((await plait(pg)).full) break; }
  await pg.waitForFunction(() => window.__studio.plait().full, null, { timeout: 5000 });
  await still(pg); await away(pg);
}
async function lock(pg, q) { await take(pg, 'braid'); await touch(pg, q); await away(pg); }
// the comb over the whole hair in one gesture, row after row, until no braid is left; the tool goes back
async function combAll(pg, o) {
  await take(pg, 'comb');
  let p = await at(pg, o.x0, o.rows[0]); await pg.mouse.move(p.x, p.y); await pg.mouse.down();
  for (let k = 0; k < o.rows.length; k++) { p = await at(pg, k % 2 ? o.x0 : o.x1, o.rows[k]); await pg.mouse.move(p.x, p.y, { steps: 14 }); if (k + 1 < o.rows.length) { p = await at(pg, k % 2 ? o.x0 : o.x1, o.rows[k + 1]); await pg.mouse.move(p.x, p.y, { steps: 4 }); } }
  await pg.mouse.up(); await still(pg);
  if (await shown(pg, '#putaway')) await away(pg); else await camera(pg);   // with no braid left the comb goes back by itself
}
// the loose hair in sight (alpha) or the braid (plait) at the points of a net over a box of the painting, row by row (0 to 255)
const net = (pg, b, what = 'alpha') => P(pg, ([b, what]) => { const r = []; for (let y = b[1]; y <= b[3]; y += 10) { const row = []; for (let x = b[0]; x <= b[2]; x += 20) row.push(window.__studio[what](x, y)); r.push(row); } return r; }, [b, what]);
// against a net taken when it was all there, each row of the net: 'whole' (all of it is there), 'none' (it is gone),
// 'mixed' (neither); rows that had almost nothing are left out
const kinds = (was, now) => was.map((row, k) => {
  const solid = row.map((v, i) => v >= 250 ? i : -1).filter(i => i >= 0); if (solid.length < 3) return 'empty';
  const back = solid.filter(i => now[k][i] >= 250).length, gone = solid.filter(i => now[k][i] === 0).length;
  return back >= solid.length * 0.95 ? 'whole' : gone >= solid.length * 0.95 ? 'none' : 'mixed';
}).filter(k => k !== 'empty');
// the braid above one straight soft line: rows with the whole braid, a few rows that fade, rows with none
function lined(k, what) {
  const first = k.findIndex(v => v !== 'whole'), last = k.length - 1 - k.slice().reverse().findIndex(v => v !== 'none');
  assert.ok(first >= 5, what + ': the braid is not whole in the rows of the top (' + k.slice(0, 12).join() + ')');
  assert.ok(k.length - 1 - last >= 5, what + ': braid in the rows of the bottom (' + k.slice(-12).join() + ')');
  assert.ok(last - first + 1 <= 9, what + ': ' + (last - first + 1) + ' rows have neither the whole braid nor none (' + k.slice(first, last + 1).join() + ')');
}

test('CA-117: the line of the view has the braid, its rings, the place of the little hand, the roots and the height the hair falls from; the files are kept on the device', async () => {
  const view = lists().views.filter(v => v.id === 'girl-side')[0], sw = read(path.join(root, 'peluqueria', 'sw.js'));
  assert.ok(view.braid && view.spare && view.plait && view.hangs && view.roots && view.roots.length >= 8, 'the line of the view: ' + Object.keys(view).join());
  for (const key of ['braid', 'spare']) for (const end of ['.webp', '.png']) {
    assert.ok(fs.existsSync(path.join(dir, view[key] + end)), view[key] + end + ' is missing');
    assert.ok(sw.includes("'estudio/" + view[key] + end + "'"), view[key] + end + ' is not in the list of the device');
  }
  for (const q of view.roots) assert.ok(q[0] < 540 && q[1] > 190 && q[1] < 400, 'a root is not by the forehead or the temple: ' + q);
  assert.ok(view.plait[1] < 260 && view.plait[0] > 520, 'the little hand is not on the top of the hair, behind the forehead: ' + view.plait);
});

test('CA-118: from the side with combed hair the braid is in the drawer, and its little hand is on the hair', async () => {
  const pg = await chair('girl');
  assert.equal(await turn(pg), 'girl-side');
  assert.ok((await drawer(pg)).includes('braid'), 'no braid in the drawer from the side: ' + await drawer(pg));
  await take(pg, 'braid');
  const view = lists().views[0], g = await P(pg, () => { const e = document.getElementById('guide'), b = e.getBoundingClientRect(); return e.hidden || !b.width ? null : { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  assert.ok(g, 'no little hand with the braid in the hand');
  const want = await at(pg, view.plait[0], view.plait[1]);
  assert.ok(Math.hypot(g.x - want.x, g.y - want.y) < 60, 'the little hand is not where the line says');
  assert.equal(await plait(pg, view.plait[0], view.plait[1]), 0);
  assert.ok(await S(pg, 'alpha', view.plait[0], view.plait[1]) > 200, 'the little hand is not over hair');
  clean(pg); await pg.context().close();
});

test('CA-119: a touch behind the shoulder makes a lock born by the forehead or the temple, which goes back over the ear and down to the finger', async () => {
  const pg = await chair('girl');
  await turn(pg); await take(pg, 'braid');
  await touch(pg, SIDE.finger);
  assert.ok(await most(pg, roots()) >= 128, 'no braid where the braids are born');
  assert.ok(await plait(pg, SIDE.under[0], SIDE.under[1]) >= 128, 'no braid by the finger');
  assert.ok(await most(pg, SIDE.cross) >= 128, 'the lock does not pass above and behind the ear');
  for (const q of SIDE.away) assert.equal(await plait(pg, q[0], q[1]), 0, 'braid far from the lock, at ' + q);
  const part = await share(pg);
  assert.ok(part > 0.01 && part < 0.4, 'one lock is ' + part + ' of the braid');
  for (const q of SIDE.skin) assert.equal(await plait(pg, q[0], q[1]), 0, 'braid over the skin at ' + q);
  clean(pg); await pg.context().close();
});

test('CA-120: the lock grows from the root at the speed of the spec, with the clock of the page in the hand of the test', async () => {
  const pg = await chair('girl');
  await turn(pg); await take(pg, 'braid');
  await pg.clock.install(); await pg.clock.pauseAt(Date.now() + 5000);
  await press(pg, SIDE.finger);
  await pg.clock.runFor(250);                               // 225 points of lock: the way to the finger is about 600 long
  assert.ok(await most(pg, roots()) >= 128, 'after 0.25 s there is no braid by the root');
  assert.ok(await plait(pg, SIDE.under[0], SIDE.under[1]) < 60, 'after 0.25 s the lock is by the finger already');
  await pg.clock.runFor(750);
  assert.ok(await plait(pg, SIDE.under[0], SIDE.under[1]) >= 128, 'after 1 s the lock is not by the finger');
  await lift(pg);
  clean(pg); await pg.context().close();
});

test('CA-121: with enough of it made the braid makes itself to the end, the loose hair beside it goes, and it is celebrated once', async () => {
  const pg = await chair('girl');
  await turn(pg);
  assert.ok(await S(pg, 'alpha', SIDE.loose[0], SIDE.loose[1]) > 100, 'the test has no loose hair beside the braids');
  const before = (await played(pg)).filter(s => s === lists().sounds.tidy).length;
  await braidAll(pg, SIDE);
  const p = await plait(pg);
  assert.ok(p.full && p.on, 'the braid is not complete: ' + JSON.stringify(p));
  assert.equal(await S(pg, 'alpha', SIDE.loose[0], SIDE.loose[1]), 0, 'loose hair is left beside the braids');
  assert.equal((await played(pg)).filter(s => s === lists().sounds.tidy).length - before, 1, 'the complete braid was not celebrated once');
  for (const q of SIDE.skin) assert.equal(await plait(pg, q[0], q[1]), 0, 'braid over the skin at ' + q);
  clean(pg); await pg.context().close();
});

test('CA-122: with braids from the side the drawer has comb, spray, dryer, braid and the turn; the comb unbraids, undo braids again', async () => {
  const pg = await chair('girl');
  await turn(pg); await braidAll(pg, SIDE);
  assert.deepEqual(await drawer(pg), ['comb', 'spray', 'dryer', 'braid', 'turn', 'undo', 'done']);
  await take(pg, 'comb');
  for (const y of [760, 800, 840]) await stroke(pg, [690, y], [870, y]);
  const less = await share(pg);
  assert.ok(less < 0.99 && less > 0.5, 'after the comb there is ' + less + ' of the braid');
  assert.ok(await plait(pg, SIDE.finger[0], SIDE.finger[1]) < 60, 'the comb left the braid where it passed');
  assert.ok(await S(pg, 'alpha', SIDE.finger[0], SIDE.finger[1]) > 100, 'the loose hair is not back where the comb passed');
  for (let k = 0; k < 3; k++) await pg.click('#undo');
  await still(pg);
  assert.ok((await plait(pg)).full, 'undo did not bring the braid back');
  clean(pg); await pg.context().close();
});

test('CA-123: a complete braid made from the side is complete from the front, and one made from the front is complete from the side', async () => {
  let pg = await chair('girl');
  await turn(pg); await braidAll(pg, SIDE);
  assert.equal(await turn(pg), 'girl');
  assert.ok((await plait(pg)).full, 'from the front the braid is not complete: ' + JSON.stringify(await plait(pg)));
  assert.ok(await most(pg, FRONT.tips) >= 128 && await most(pg, FRONT.head) >= 128, 'the braid is not on the screen from the front');
  clean(pg); await pg.context().close();
  pg = await chair('girl');
  await braidAll(pg, FRONT);
  assert.equal(await turn(pg), 'girl-side');
  assert.ok((await plait(pg)).full, 'from the side the braid is not complete: ' + JSON.stringify(await plait(pg)));
  assert.ok(await most(pg, SIDE.tips) >= 128 && await most(pg, roots()) >= 128, 'the braid is not on the screen from the side');
  assert.equal(await S(pg, 'alpha', SIDE.loose[0], SIDE.loose[1]), 0, 'loose hair is left beside the braids from the side');
  clean(pg); await pg.context().close();
});

test('CA-124: a lock made in one view is as much braid in the other one, by the forehead and not at the tips', async () => {
  let pg = await chair('girl');
  await turn(pg); await lock(pg, SIDE.finger);
  const side = await share(pg);
  await turn(pg);
  const front = await share(pg);
  assert.ok(side > 0.01 && Math.abs(front - side) <= 0.02, 'from the side ' + side + ' of the braid, from the front ' + front);
  assert.ok(await most(pg, FRONT.head) >= 128, 'from the front the braid is not by the forehead');
  assert.equal(await most(pg, FRONT.tips), 0, 'from the front there is braid at the tips');
  clean(pg); await pg.context().close();
  pg = await chair('girl');
  await take(pg, 'braid'); await touch(pg, FRONT.finger); await touch(pg, [675, 790]); await away(pg);
  const a = await share(pg);
  await turn(pg);
  const b = await share(pg);
  assert.ok(a > 0.01 && Math.abs(b - a) <= 0.02, 'from the front ' + a + ' of the braid, from the side ' + b);
  assert.ok(await most(pg, roots()) >= 128, 'from the side the braid is not by the forehead');
  assert.equal(await most(pg, SIDE.tips), 0, 'from the side there is braid at the tips');
  clean(pg); await pg.context().close();
});

test('CA-125: turning and turning back without touching the braid changes nothing, lock by lock', async () => {
  const pg = await chair('girl');
  const BOX = [280, 80, 900, 1060];
  await turn(pg); await lock(pg, SIDE.finger);
  const one = await picture(pg, BOX), part = await share(pg);
  await turn(pg);
  const head = await picture(pg, [250, 60, 800, 900]), other = await share(pg);
  await turn(pg);
  assert.equal(await share(pg), part, 'the braid from the side is not as much as before');
  assert.ok(await differ(pg, one, await picture(pg, BOX)) < 0.05, 'from the side the picture changed');
  assert.ok(await plait(pg, SIDE.under[0], SIDE.under[1]) >= 128, 'the lock of the side is gone');
  await turn(pg);
  assert.equal(await share(pg), other, 'the braid from the front is not as much as before');
  assert.ok(await differ(pg, head, await picture(pg, [250, 60, 800, 900])) < 0.05, 'from the front the picture changed');
  clean(pg); await pg.context().close();
});

test('CA-126: more braid that comes from the other view is made over the braid this view had, which stays', async () => {
  const pg = await chair('girl');
  await lock(pg, FRONT.finger);
  assert.ok(await plait(pg, FRONT.under[0], FRONT.under[1]) >= 128, 'the test made no lock to the tip from the front');
  await turn(pg);
  await take(pg, 'braid'); await touch(pg, SIDE.finger); await touch(pg, [800, 900]); await touch(pg, [600, 140]); await away(pg);
  const side = await share(pg);
  await turn(pg);
  assert.ok(await plait(pg, FRONT.under[0], FRONT.under[1]) >= 128, 'the lock made from the front is gone');
  assert.ok(Math.abs(await share(pg) - side) <= 0.02, 'from the side ' + side + ' of the braid, from the front ' + await share(pg));
  clean(pg); await pg.context().close();
});

test('CA-127: braid that the comb takes away in one view goes from the tips in the other one', async () => {
  const pg = await chair('girl');
  await braidAll(pg, FRONT);
  await turn(pg);
  await take(pg, 'comb');
  for (const y of [640, 700, 760, 820, 880, 940]) await stroke(pg, [640, y], [870, y]);
  await away(pg);
  const side = await share(pg);
  assert.ok(side < 0.9 && side > 0.3, 'the comb left ' + side + ' of the braid from the side');
  await turn(pg);
  const front = await share(pg);
  assert.ok(Math.abs(front - side) <= 0.02, 'from the side ' + side + ' of the braid, from the front ' + front);
  assert.equal(await most(pg, [[375, 800], [675, 800]]), 0, 'from the front the braid is still at the tips');
  assert.ok(await most(pg, FRONT.head) >= 128, 'from the front the braid by the forehead is gone');
  assert.ok(await S(pg, 'alpha', 690, 610) > 100, 'from the front the loose hair is not back');
  clean(pg); await pg.context().close();
});

test('CA-128: a braid that came from the other view is not undone here; where it was made undo still takes it back', async () => {
  const pg = await chair('girl');
  await turn(pg); await lock(pg, SIDE.finger);
  assert.ok(await S(pg, 'undoable'), 'the test made nothing to undo');
  await turn(pg);
  assert.ok(await share(pg) > 0.01);
  assert.ok(!(await S(pg, 'undoable')), 'the braid that came from the side can be undone from the front');
  await turn(pg);
  assert.ok(await S(pg, 'undoable'), 'the lock cannot be undone any more where it was made');
  await pg.click('#undo'); await still(pg);
  assert.equal((await plait(pg)).on, false, 'undo left braid');
  assert.equal(await turn(pg), 'girl');
  assert.equal(await share(pg), 0, 'the braid that was undone from the side is still there from the front');
  assert.deepEqual(await drawer(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid', 'turn', 'undo', 'done']);
  // a view that had something of its own to undo loses it when braid comes from the other one
  await lock(pg, FRONT.finger);
  assert.ok(await S(pg, 'undoable'), 'the lock made from the front cannot be undone there');
  await turn(pg);
  assert.ok(!(await S(pg, 'undoable')), 'the braid that came from the front can be undone from the side');
  await lock(pg, SIDE.top);
  assert.ok(await S(pg, 'undoable'), 'the lock made from the side cannot be undone there');
  await turn(pg);
  assert.ok(!(await S(pg, 'undoable')), 'after more braid came from the side, the front still undoes its older lock');
  clean(pg); await pg.context().close();
});

test('CA-129: on dyed hair the braid made from the side has the colour of the dye in both views, and the rings stay golden', async () => {
  const pg = await chair('girl');
  await turn(pg);
  await take(pg, 'dye'); await S(pg, 'dye', 'pink');
  for (let y = 100; y <= 1040; y += 50) await stroke(pg, [280, y], [890, y]);
  await away(pg);
  await braidAll(pg, SIDE);
  let r = await colours(pg, HUE.pink);
  assert.ok(r.n > 50000, 'the braid is not on its canvas: ' + JSON.stringify(r));
  assert.ok(r.vivid > (r.n - r.rings) * 0.8 && r.hue >= r.vivid * 0.97, 'from the side the braid is not all pink: ' + JSON.stringify(r));
  assert.ok(r.rings > 300 && r.offRings <= r.rings * 0.02 && r.gold >= r.rings * 0.7, 'the rings are not golden as painted: ' + JSON.stringify(r));
  await turn(pg);
  r = await colours(pg, HUE.pink);
  assert.ok(r.n > 50000 && r.vivid > (r.n - r.rings) * 0.8 && r.hue >= r.vivid * 0.97, 'from the front the braid is not all pink: ' + JSON.stringify(r));
  clean(pg); await pg.context().close();
});

test('CA-130: Done from the side with braids shows her from the front, with the braid', async () => {
  const pg = await chair('girl');
  await turn(pg); await braidAll(pg, SIDE);
  await pg.click('#done');
  await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.equal(await S(pg, 'who'), 'girl', 'the reveal is not from the front');
  assert.ok((await plait(pg)).full, 'the braid is not complete in the reveal');
  assert.ok(await most(pg, FRONT.tips) >= 128);
  clean(pg); await pg.context().close();
});

test('CA-131: a client who sits down again has no braid, from the front or from the side', async () => {
  const pg = await chair('girl');
  await turn(pg); await braidAll(pg, SIDE);
  await S(pg, 'go', 'pick'); await sit(pg, 'girl');           // the house, or the Back of the phone
  await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await camera(pg);
  assert.deepEqual([(await plait(pg)).on, await share(pg)], [false, 0], 'braid from the front');
  assert.equal(await turn(pg), 'girl-side');
  assert.deepEqual([(await plait(pg)).on, await share(pg)], [false, 0], 'braid from the side');
  assert.equal(await most(pg, SIDE.tips.concat(roots())), 0, 'braid on the screen from the side');
  assert.ok(await S(pg, 'alpha', SIDE.loose[0], SIDE.loose[1]) > 100, 'the loose hair is not back from the side');
  assert.deepEqual(await drawer(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid', 'turn', 'undo', 'done']);
  clean(pg); await pg.context().close();
});

test('CA-132: with black hair chosen the braid from the side is dark and its rings golden; the braid is never over cheek, ear or neck', async () => {
  let pg = await chair('girl');
  await turn(pg); await braidAll(pg, SIDE);
  const brown = await colours(pg);
  clean(pg); await pg.context().close();
  pg = await chair('girl', { dots: ['.dot[data-shade="black"]'] });
  await turn(pg); await braidAll(pg, SIDE);
  const black = await colours(pg);
  assert.ok(brown.light > 80 && black.light < brown.light * 0.5, 'the braid is not dark: ' + black.light + ' (as painted: ' + brown.light + ')');
  assert.ok(black.rings > 300 && black.gold >= black.rings * 0.7, 'the rings are not golden: ' + JSON.stringify(black));
  for (const q of SIDE.skin) assert.equal(await plait(pg, q[0], q[1]), 0, 'braid over the skin at ' + q);
  await pg.waitForFunction(() => window.__studio.face() === 'calm' && !+getComputedStyle(document.querySelector('#figure .smile')).opacity, null, { timeout: 8000 });   // she smiles from the side when the braid is complete (spec estudio-fatia-19.md, RN-78): the cheek is measured on the calm face
  const cheek = await seen(pg, [365, 440, 450, 515]);
  assert.ok(cheek.skin > cheek.all * 0.9, 'the cheek is not skin any more: ' + JSON.stringify(cheek));
  clean(pg); await pg.context().close();
});

test('CA-133: turning with a complete braid, a cut and dye to take along is quick, on a slow device too; the ways of the braid were found quickly', async () => {
  for (const rate of [1, 4]) {
    const pg = await chair('girl');
    const found = (await S(pg, 'stats')).rooted;
    assert.ok(found > 0 && found <= 60, 'the ways of the braid of the side took ' + Math.round(found) + ' ms');
    await turn(pg); await turn(pg);   // the first turn of all dresses the view
    await clip(pg, [590, 540], [770, 540]); await dye(pg, 'blue', [620, 250], [720, 480]);
    await braidAll(pg, FRONT);
    const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    const took = await P(pg, () => { const t = performance.now(); document.getElementById('turn').click(); return performance.now() - t; });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    assert.equal(await S(pg, 'who'), 'girl-side', 'the head did not turn');
    assert.ok((await plait(pg)).full, 'the braid did not come along');
    assert.ok(took <= (rate === 1 ? 250 : 1000), 'turning took ' + Math.round(took) + ' ms on a processor ' + rate + ' times slower');
    clean(pg); await pg.context().close();
  }
});

test('CA-134: paintings of the braid of the side that never come: no braid in the drawer from the side, no turn with braids, nothing fails', async () => {
  const pg = await chair('girl', { block: /side-girl-braids/ });
  assert.equal(await turn(pg), 'girl-side');
  assert.deepEqual(await drawer(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'turn', 'undo', 'done']);
  assert.equal(await turn(pg), 'girl');
  await lock(pg, FRONT.finger);
  assert.ok((await plait(pg)).on);
  assert.ok(!(await drawer(pg)).includes('turn'), 'the head turns to a side that cannot show the braid');
  assert.equal(await P(pg, () => { document.getElementById('turn').click(); return window.__studio.who(); }), 'girl', 'the head turned');
  clean(pg); await pg.context().close();
});

test('CA-136: a lock to the top of the head, from the side, follows the painted braid it is born in and does not cut across the braids', async () => {
  const pg = await chair('girl');
  await turn(pg); await lock(pg, SIDE.top);
  for (const q of SIDE.along) assert.ok(await plait(pg, q[0], q[1]) >= 250, 'no braid at ' + q + ', along the painted braid');
  for (const q of SIDE.across) assert.ok(await plait(pg, q[0], q[1]) < 64, 'braid at ' + q + ': the lock cut across the braids');
  clean(pg); await pg.context().close();
});

test('CA-137: braid that the comb takes away from the side: from the front the braid stays above one straight soft line, and the loose hair is all back, with no piece missing', async () => {
  const pg = await chair('girl');
  const box = [240, 150, 800, 1000], was = await net(pg, box);
  await braidAll(pg, FRONT);
  const full = await net(pg, box, 'plait');
  assert.ok(kinds(was, await net(pg, box)).every(k => k === 'none'), 'the test: loose hair in sight with the braid complete');
  await turn(pg); await take(pg, 'comb');
  for (const y of [300, 385, 470, 555, 640, 725, 810, 895, 980, 1040]) await stroke(pg, [290, y], [880, y]);
  await away(pg);
  const part = await share(pg);
  assert.ok(part > 0.1 && part < 0.5, 'the test: the comb left ' + part + ' of the braid');
  await turn(pg);
  assert.ok(Math.abs(await share(pg) - part) <= 0.02, 'the other view has another share of braid');
  const loose = kinds(was, await net(pg, box));
  assert.ok(loose.every(k => k === 'whole'), 'from the front the loose hair is not all back (' + loose.join() + ')');
  lined(kinds(full, await net(pg, box, 'plait')), 'from the front');
  clean(pg); await pg.context().close();
});

test('CA-138: the colour of the braid stays while there is braid: made from the front where less than half of the hair is dyed, it has no dye from the side either, where all the hair in sight is dyed, also after an undo there', async () => {
  const pg = await chair('girl');
  await take(pg, 'dye'); await pg.click('.swatch[data-dye="pink"]');
  for (let y = 60; y <= 960; y += 50) await stroke(pg, [560, y], [800, y]);
  await away(pg);
  assert.ok(await S(pg, 'dyed') > 500 && await S(pg, 'dyed') < await S(pg, 'count') / 2, 'the test: from the front the dyed part is not less than half of the hair');
  await braidAll(pg, FRONT);
  const front = await colours(pg, HUE.pink);
  assert.ok(front.hue < front.vivid * 0.2, 'the test: the braid of the front has the colour of the dye (' + front.hue + ' of ' + front.vivid + ')');
  await turn(pg);
  assert.ok(await S(pg, 'dyed') > await S(pg, 'count') / 2, 'the test: from the side most of the hair is not dyed');
  let side = await colours(pg, HUE.pink);
  assert.ok(side.hue < side.vivid * 0.2, 'from the side the braid took the colour of the dye (' + side.hue + ' of ' + side.vivid + ')');
  await combAll(pg, SIDE);                                  // the whole braid in one gesture
  assert.ok(!(await plait(pg)).on, 'the test: the comb left braid');
  await pg.click('#undo'); await still(pg);                 // undo draws the whole braid again
  assert.ok((await plait(pg)).full, 'the test: undo did not bring the braid back');
  side = await colours(pg, HUE.pink);
  assert.ok(side.hue < side.vivid * 0.2, 'after an undo from the side the braid took the colour of the dye (' + side.hue + ' of ' + side.vivid + ')');
  clean(pg); await pg.context().close();
});

test('CA-139: from the height the hair falls from, a lock seen from the side stays in the column of the finger', async () => {
  const pg = await chair('girl');
  await turn(pg); await lock(pg, SIDE.finger);
  for (const y of SIDE.falls) {
    assert.ok(await plait(pg, SIDE.finger[0], y) >= 250, 'no braid in the column of the finger at the height ' + y);
    assert.ok(await plait(pg, SIDE.aside, y) < 64, 'braid at the height ' + y + ', far from the column of the finger');
  }
  clean(pg); await pg.context().close();
});

test('CA-140: a braid combed away, dyed and made again from the side has the colour of the dye from the front too, though it is as much braid as before', async () => {
  const pg = await chair('girl');
  await braidAll(pg, FRONT); await turn(pg);
  await combAll(pg, SIDE);
  assert.ok(!(await plait(pg)).on, 'the test: the comb left braid');
  await take(pg, 'dye'); await pg.click('.swatch[data-dye="pink"]');
  for (const y of SIDE.rows) await stroke(pg, [SIDE.x0, y], [SIDE.x1, y]);
  await away(pg);
  await braidAll(pg, SIDE);
  const side = await colours(pg, HUE.pink);
  assert.ok(side.hue > side.vivid * 0.8, 'the test: the braid of the side is not of the colour of the dye (' + side.hue + ' of ' + side.vivid + ')');
  assert.equal(await turn(pg), 'girl');
  assert.ok((await plait(pg)).full, 'the test: the braid of the front is not complete');
  const front = await colours(pg, HUE.pink);
  assert.ok(front.hue > front.vivid * 0.8, 'from the front the braid is not of the colour of the dye (' + front.hue + ' of ' + front.vivid + ')');
  clean(pg); await pg.context().close();
});

test('CA-141: braid that the comb takes away from the front: from the side the braid stays above one straight soft line, and the loose hair is all back, with no piece missing', async () => {
  const pg = await chair('girl');
  await turn(pg);
  const box = [300, 150, 900, 1000], was = await net(pg, box);
  await braidAll(pg, SIDE);
  const full = await net(pg, box, 'plait');
  assert.ok(kinds(was, await net(pg, box)).every(k => k === 'none'), 'the test: loose hair in sight with the braid complete');
  await turn(pg); await take(pg, 'comb');
  for (const y of [560, 640, 720, 800]) await stroke(pg, [300, y], [750, y]);
  await away(pg);
  const part = await share(pg);
  assert.ok(part > 0.3 && part < 0.95, 'the test: the comb left ' + part + ' of the braid');
  await turn(pg);
  assert.ok(Math.abs(await share(pg) - part) <= 0.02, 'the other view has another share of braid');
  const loose = kinds(was, await net(pg, box));
  assert.ok(loose.every(k => k === 'whole'), 'from the side the loose hair is not all back (' + loose.join() + ')');
  lined(kinds(full, await net(pg, box, 'plait')), 'from the side');
  clean(pg); await pg.context().close();
});

test('CA-142: the painting of the braid of the front that never comes: no braid in the drawer from the front or from the side, and nothing fails', async () => {
  const pg = await chair('girl', { block: /estudio\/braids\./ });
  assert.ok(!(await drawer(pg)).includes('braid'), 'the braid is in the drawer from the front');
  assert.equal(await turn(pg), 'girl-side');
  assert.deepEqual(await drawer(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'turn', 'undo', 'done'], 'from the side');
  clean(pg); await pg.context().close();
});

test('CA-135: what the engine keeps for the braid of a view has no name of the line of a client or of a view', async () => {
  const D = lists(), code = read(path.join(dir, 'hair.js')), names = new Set();
  D.clients.concat(D.views).forEach(c => Object.keys(c).forEach(k => names.add(k)));
  for (const k of names) {
    if (k === 'id' || k === 'kind') continue;
    assert.ok(!new RegExp('\\b(?:c|to|from|cur)\\.' + k + '\\s*=[^=]').test(code), 'the engine writes over ' + k + ', which the line of a client or of a view uses');
  }
  assert.ok(/\.told\b/.test(code), 'the engine does not keep how much braid there was at the last turn');
});
