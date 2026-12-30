// Haircut module of the Peluqueria, tenth slice: the braid grows from the root to the finger (spec
// docs/specs/estudio-fatia-10.md, CA-22 to CA-31). Run: node --test peluqueria/teste/estudio-tranca-cresce.test.js
// (from the root of the kids repository). Places are in points of the painting (1040 x 1400). What the braid knows is
// read from the test hook: __studio.plait() (done, on, full) and __studio.plait(x, y) (how solid the braid on the
// screen is at a point, 0 to 255); the loose hair on the screen from __studio.alpha(x, y).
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

// the lock on the left of the face: the finger low on it, three places of solid braid paint on its way from the root
// (near the root, half way, by the finger), the same height on the other side of the face, and loose hair far from
// the paint of the braid, with the finger on it
const LOCK = { finger: [375, 760], way: [[372, 465], [375, 590], [375, 740]], other: [675, 600], twin: [675, 760], twinEnd: [675, 740], loose: [305, 600], under: [375, 560] };
// touches that make most of the braid without going near the outer braids of the right side, and two places there:
// near the root and at the tip
const MOST = [[345, 850], [385, 850], [445, 560], [440, 130], [480, 115], [520, 112], [560, 115], [600, 130], [380, 200], [660, 200], [645, 820], [610, 700], [350, 330], [410, 160], [630, 160], [330, 480],
  [460, 170], [580, 170], [350, 260], [420, 640], [640, 600], [400, 240], [640, 250], [500, 150], [540, 150], [360, 620]];
const LAST = { root: [690, 470], tip: [690, 800] };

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

test('CA-22: with the finger still, low on a lock, the braid is seen near the root first, then half way, then at the finger', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  for (const q of LOCK.way) assert.equal(await plait(pg, q[0], q[1]), 0, 'braid before the finger at ' + q);
  await watch(pg, LOCK.way);
  await press(pg, LOCK.finger);
  const seen = await watched(pg, 1500);
  assert.ok(seen[0] > 0 && seen[0] < seen[1] && seen[1] < seen[2], 'the braid did not grow from the root to the finger: first seen in the frames ' + seen);
  await lift(pg); await still(pg);
  clean(pg); await pg.context().close();
});

test('CA-23: the finger goes down a lock from near the root: at each stop the braid is at the finger, and not yet further on; it goes on from where it was', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await press(pg, [375, 470]);
  for (const y of [470, 540, 610, 680]) {
    const p = await at(pg, 375, y); await pg.mouse.move(p.x, p.y, { steps: 8 });
    await still(pg);
    assert.ok(await plait(pg, 375, y - 6) > 128, 'no braid at the finger, at ' + y);
    assert.equal(await plait(pg, 375, y + 80), 0, 'braid beyond the finger, with the finger at ' + y);
  }
  // the lock goes on from where it was: a little further down the braid is at the finger in the time of that little
  // piece (40 points: a twentieth of a second), not in the time of the whole lock from the root again (half a second)
  let p = await at(pg, 375, 760); await pg.mouse.move(p.x, p.y, { steps: 4 }); await still(pg);
  p = await at(pg, 375, 800);
  await P(pg, () => { window.__t0 = performance.now(); window.__t1 = 0; const tick = () => { if (window.__studio.plait(375, 794) > 128) window.__t1 = performance.now(); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  await pg.mouse.move(p.x, p.y);
  await pg.waitForFunction(() => window.__t1 > 0, null, { timeout: 3000 });
  const took = await P(pg, () => window.__t1 - window.__t0);
  assert.ok(took < 250, 'the lock that goes on took ' + Math.round(took) + ' ms to come to the finger: it started again from the root');
  await lift(pg); await still(pg);
  assert.equal(await S(pg, 'undoable'), 1, 'one gesture is one step of the undo');
  clean(pg); await pg.context().close();
});

test('CA-24: one touch makes a lock from the root to the finger; the other side stays loose, and the loose hair stays on the screen, under the lock and far from it', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await press(pg, LOCK.finger); await still(pg); await lift(pg); await still(pg);
  for (const q of LOCK.way) assert.ok(await plait(pg, q[0], q[1]) > 200, 'the lock has no braid at ' + q);
  assert.equal(await plait(pg, LOCK.other[0], LOCK.other[1]), 0, 'braid on the other side of the face');
  assert.equal(await plait(pg, LOCK.way[1][0], LOCK.finger[1] + 90), 0, 'braid beyond the finger');
  const p = await plait(pg);
  assert.ok(p.done > 0.03 && p.done < 0.4, 'one touch made ' + p.done + ' of the braid');
  assert.ok(await plait(pg, LOCK.under[0], LOCK.under[1]) > 200, 'the test place is not under the lock');
  assert.ok(await S(pg, 'alpha', LOCK.under[0], LOCK.under[1]) > 128, 'the loose hair under the lock left the screen before the braid is complete');
  // the finger on loose hair that no braid will cover: that hair stays
  assert.ok(await S(pg, 'alpha', LOCK.loose[0], LOCK.loose[1]) > 128, 'the test place has no loose hair');
  await press(pg, LOCK.loose); await still(pg); await lift(pg); await still(pg);
  assert.ok(await S(pg, 'alpha', LOCK.loose[0], LOCK.loose[1]) > 128, 'loose hair far from the paint of the braid left the screen');
  clean(pg); await pg.context().close();
});

test('CA-25: the finger lifted at once: the lock goes on growing to where the finger was; one undo takes all of it back', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await press(pg, LOCK.finger); await lift(pg);
  assert.equal(await plait(pg, LOCK.way[2][0], LOCK.way[2][1]), 0, 'the braid was at the finger at once: it did not grow');
  await still(pg);
  assert.ok(await plait(pg, LOCK.way[2][0], LOCK.way[2][1]) > 200, 'the lock did not reach where the finger was');
  assert.equal(await S(pg, 'undoable'), 1);
  await pg.click('#undo'); await still(pg);
  const p = await plait(pg);
  assert.equal(p.on, false, 'braid left after the undo'); assert.equal(p.done, 0);
  assert.equal(await S(pg, 'undoable'), 0);
  clean(pg); await pg.context().close();
});

test('CA-26: a second touch before the first lock arrives: both locks end whole, and each is one step of the undo', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  const a = await at(pg, LOCK.finger[0], LOCK.finger[1]), b = await at(pg, LOCK.twin[0], LOCK.twin[1]);
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.up();
  await pg.mouse.move(b.x, b.y); await pg.mouse.down(); await pg.mouse.up();
  await still(pg);
  assert.ok(await plait(pg, LOCK.way[2][0], LOCK.way[2][1]) > 200, 'the first lock is not whole');
  assert.ok(await plait(pg, LOCK.twinEnd[0], LOCK.twinEnd[1]) > 200, 'the second lock is not whole');
  assert.equal(await S(pg, 'undoable'), 2);
  await pg.click('#undo'); await still(pg);
  assert.equal(await plait(pg, LOCK.twinEnd[0], LOCK.twinEnd[1]), 0, 'the undo did not take the second lock');
  assert.ok(await plait(pg, LOCK.way[2][0], LOCK.way[2][1]) > 200, 'the undo took the first lock too');
  await pg.click('#undo'); await still(pg);
  assert.equal((await plait(pg)).on, false, 'braid left after two undos');
  clean(pg); await pg.context().close();
});

test('CA-27: with most of the braid made the rest grows by itself from the root to the tips; then the client smiles, it is celebrated once and no loose hair is left; one undo takes the last gesture back', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  const n = (await heard(pg)).filter(s => s === 'celebration').length;
  await watch(pg, [LAST.root, LAST.tip]);
  let before = null, touches = 0;
  for (const q of MOST) {
    before = { done: (await plait(pg)).done, steps: await S(pg, 'undoable'), root: await plait(pg, LAST.root[0], LAST.root[1]), tip: await plait(pg, LAST.tip[0], LAST.tip[1]) };
    assert.ok(before.done < 0.7, 'the braid did not complete itself with ' + before.done + ' made');
    assert.equal(before.root + before.tip, 0, 'the touches of the test made the braid of the places kept for the help, before ' + q);
    assert.equal((await heard(pg)).filter(s => s === 'celebration').length, n, 'celebrated before the braid is complete');
    await press(pg, q); await lift(pg); touches++;
    await pg.waitForFunction(() => !window.__studio.busy() || window.__studio.plait().full, null, { timeout: 4000 });
    if ((await plait(pg)).full) break;
    await still(pg);
  }
  await pg.waitForFunction(() => window.__studio.plait().full, null, { timeout: 2000 });
  assert.ok(touches >= 6, 'the braid was complete after ' + touches + ' touches');
  const seen = await watched(pg);
  assert.ok(seen[0] > 0 && seen[0] < seen[1], 'the rest did not grow from the root to the tips: first seen in the frames ' + seen);
  assert.equal(await S(pg, 'face'), 'smile', 'the client does not smile');
  await still(pg);
  assert.equal((await plait(pg)).done, 1);
  assert.equal(await S(pg, 'alpha', LOCK.loose[0], LOCK.loose[1]), 0, 'loose hair is left beside the complete braid');
  assert.equal((await heard(pg)).filter(s => s === 'celebration').length, n + 1, 'celebrated once');
  await pg.click('#undo'); await still(pg);
  const p = await plait(pg);
  assert.ok(Math.abs(p.done - before.done) < 0.005, 'the undo did not go back to what there was before the last gesture: ' + p.done + ', it was ' + before.done);
  assert.equal(await S(pg, 'undoable'), Math.min(before.steps, 9), 'the undo keeps ten gestures: the last one is out, the ones before it stay');
  assert.ok(await S(pg, 'alpha', LOCK.loose[0], LOCK.loose[1]) > 128, 'the loose hair did not come back with the undo');
  clean(pg); await pg.context().close();
});

test('CA-28: with less motion asked on the device the whole lock is on the screen at the touch', async () => {
  const pg = await chair('girl', { reduce: true });
  await take(pg, 'braid');
  const p = await at(pg, LOCK.finger[0], LOCK.finger[1]);
  await pg.mouse.move(p.x, p.y);
  const got = await P(pg, async ([p, way]) => {
    const e = document.elementFromPoint(p.x, p.y), o = { bubbles: true, cancelable: true, clientX: p.x, clientY: p.y, pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1 };
    e.dispatchEvent(new PointerEvent('pointerdown', o));
    const now = way.map(q => window.__studio.plait(q[0], q[1])), busy = window.__studio.busy();
    e.dispatchEvent(new PointerEvent('pointerup', Object.assign({}, o, { buttons: 0 })));
    return { now, busy };
  }, [p, LOCK.way]);
  assert.ok(got.now.every(v => v > 200), 'the lock was not whole at the touch: ' + got.now);
  assert.equal(got.busy, false, 'something still grows');
  assert.equal(await S(pg, 'undoable'), 1);
  clean(pg); await pg.context().close();
});

test('CA-29: a move of the finger with the braid and a frame of a lock that grows cost little; with nothing growing the screen is not drawn again', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await P(pg, () => { const was = CanvasRenderingContext2D.prototype.clearRect; window.__most = 0; CanvasRenderingContext2D.prototype.clearRect = function (x, y, w, h) { const c = this.canvas; if (c.closest && c.closest('#client') && (c.classList.contains('hair') || c.classList.contains('plait'))) window.__most = Math.max(window.__most, w * h / (c.width * c.height)); return was.apply(this, arguments); }; });
  const s0 = await S(pg, 'stats');
  await press(pg, [375, 470]);
  for (const y of [520, 580, 640, 700, 760]) { const p = await at(pg, 375, y); await pg.mouse.move(p.x, p.y, { steps: 20 }); }
  await lift(pg); await still(pg);
  await press(pg, LOCK.twin); await lift(pg); await still(pg);
  const s1 = await S(pg, 'stats'), moves = s1.moves - s0.moves, grown = s1.grown - s0.grown;
  assert.ok((await plait(pg)).done < 0.7, 'the braid completed itself too soon for this measure');
  assert.ok(moves >= 100, 'the finger did not move: ' + moves);
  assert.ok((s1.work - s0.work) / moves <= 6, 'a move of the finger costs ' + ((s1.work - s0.work) / moves).toFixed(2) + ' ms');
  assert.ok(grown >= 10, 'no frame of a lock that grows was counted: ' + grown);
  assert.ok((s1.growth - s0.growth) / grown <= 12, 'a frame of a lock that grows costs ' + ((s1.growth - s0.growth) / grown).toFixed(2) + ' ms');
  const most = await P(pg, () => window.__most);
  assert.ok(most > 0 && most <= 0.12, 'a frame makes ' + Math.round(most * 100) + ' % of a sheet again, not only the piece that changed');
  await pg.waitForTimeout(800);
  const paints = (await S(pg, 'stats')).paints; await pg.waitForTimeout(500);
  assert.equal((await S(pg, 'stats')).paints, paints, 'the screen is drawn again while nothing happens');
  clean(pg); await pg.context().close();
});

test('CA-31: a client with the painting of the braid and no roots in its line: the braid grows from the top of the hair, with no error', async () => {
  const text = fs.readFileSync(path.join(root, 'peluqueria', 'estudio', 'clients.js'), 'utf8');
  const out = text.replace(/\n\s*roots: \[[^\n]*\],?[ \t]*(?=\n)/, '');
  assert.ok(/roots:/.test(text), 'the line of the girl has no roots');
  assert.ok(!/roots:/.test(out.split('views: [')[0]), 'the test did not take the roots out of the line');   // the views have their own roots (seventeenth slice): the line of the client is before them
  const pg = await chair('girl', { before: p => p.route('**/estudio/clients.js', r => r.fulfill({ contentType: 'text/javascript', body: out })) });
  await take(pg, 'braid');
  await watch(pg, [LOCK.way[0], LOCK.way[2]]);
  await press(pg, LOCK.finger);
  const seen = await watched(pg, 2500);
  assert.ok(seen[0] > 0 && seen[0] < seen[1], 'without roots the braid did not grow down from the top of the hair: first seen in the frames ' + seen);
  await lift(pg); await still(pg);
  clean(pg); await pg.context().close();
});

test('CA-32: on the top of the head the braid is born by the forehead and grows back, over the head', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  const TOP = { finger: [540, 118], way: [[540, 192], [540, 150], [540, 122]] };
  await watch(pg, TOP.way);
  await press(pg, TOP.finger);
  const seen = await watched(pg, 1500);
  assert.ok(seen[0] < seen[1] && seen[1] < seen[2], 'the braid on the top of the head did not grow from the forehead back: first seen in the frames ' + seen);
  await lift(pg); await still(pg);
  clean(pg); await pg.context().close();
});

test('CA-33: a finger a little beside the hair is on the hair: it makes a lock, and one step of the undo', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  const Y = 600; let edge = 0;
  for (let x = 200; x < 520 && !edge; x += 2) if (await S(pg, 'alpha', x, Y) > 0) edge = x;
  assert.ok(edge > 240, 'the test needs the left edge of the hair on that row: ' + edge);
  await press(pg, [edge - 14, Y]); await lift(pg); await still(pg);
  const p = await plait(pg);
  assert.equal(p.on, true, 'a touch 14 points beside the hair made no braid');
  assert.equal(await S(pg, 'undoable'), 1);
  clean(pg); await pg.context().close();
});

test('CA-34: the painting of the braid has the colours of the loose hair of the same client, in its middle tones and in its lights, and its rings are still golden', async () => {
  const pg = await open();
  const r = await P(pg, async () => {
    const read = async name => { const img = new Image(); img.src = name; await img.decode(); const c = document.createElement('canvas'); c.width = 1040; c.height = 1400; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 1040, 1400); return x.getImageData(0, 0, 1040, 1400).data; };
    // how warm the paint is (red less blue, for its lightness), in the middle tones and in the lights; gold apart
    const warm = d => {
      const s = [0, 0], n = [0, 0]; let gold = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] <= 200) continue;
        const R = d[i], B = d[i + 2], Y = 0.299 * R + 0.587 * d[i + 1] + 0.114 * B;
        if (R > 110 && B < R * 0.2) gold++;
        if ((R > 90 && B < R * 0.28) || Y < 90) continue;
        const k = Y < 140 ? 0 : 1; s[k] += (R - B) / Y; n[k]++;
      }
      return { mid: s[0] / n[0], light: s[1] / n[1], gold };
    };
    return { braid: warm(await read('braids.webp')), loose: warm(await read('long-front.webp')) };
  });
  assert.ok(Math.abs(r.braid.mid - r.loose.mid) < 0.04, 'the middle tones of the braid are not of the colour of the loose hair: ' + r.braid.mid.toFixed(3) + ' and ' + r.loose.mid.toFixed(3));
  assert.ok(Math.abs(r.braid.light - r.loose.light) < 0.04, 'the lights of the braid are not of the colour of the loose hair: ' + r.braid.light.toFixed(3) + ' and ' + r.loose.light.toFixed(3));
  assert.ok(r.braid.gold > 500, 'the golden rings lost their gold: ' + r.braid.gold + ' points');
  clean(pg); await pg.context().close();
});

// the loose hair on the screen, in points of the two sheets of the hair
const loose = pg => P(pg, () => { let s = 0; for (const k of ['front', 'back']) { const d = document.querySelector('#client canvas.' + k).getContext('2d').getImageData(0, 0, 1040, 1400).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) s++; } return s; });
// touch after touch until the rest makes itself; gives what there was before the touch that started it
const most = async (pg, each) => {
  let before = null;
  for (const q of MOST) {
    before = { done: (await plait(pg)).done, steps: await S(pg, 'undoable') };
    await press(pg, q); await lift(pg);
    if (await each(q)) return before;
  }
  assert.fail('the rest of the braid never started to make itself');
};

test('CA-35: loose hair that the comb brings back beside a complete braid goes away again with the braid, without a second celebration, and it is one step of the undo', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await most(pg, async () => { await pg.waitForFunction(() => !window.__studio.busy() || window.__studio.plait().full, null, { timeout: 4000 }); return (await plait(pg)).full; });
  await still(pg);
  assert.equal(await loose(pg), 0, 'loose hair is in sight with the braid complete');
  const party = (await heard(pg)).filter(s => s === 'celebration').length;
  await away(pg); await take(pg, 'comb');
  await press(pg, [278, 370]); await lift(pg); await still(pg);   // the comb by the edge of the hair, where there is loose hair and no paint of the braid
  const back = await loose(pg);
  assert.ok(back > 1000 && (await plait(pg)).full, 'the comb of the test did not bring loose hair back beside a braid that stays complete: ' + back + ' points, ' + JSON.stringify(await plait(pg)));
  await away(pg); await take(pg, 'braid');
  const steps = await S(pg, 'undoable');
  await press(pg, [278, 370]); await lift(pg); await still(pg);
  assert.equal(await loose(pg), 0, 'the braid does not take again the loose hair that the comb brought back');
  assert.equal(await S(pg, 'undoable'), Math.min(steps + 1, 10), 'taking the loose hair again is not one step of the undo');
  assert.equal((await heard(pg)).filter(s => s === 'celebration').length, party, 'a braid that was complete all the time was celebrated again');
  await pg.click('#undo'); await still(pg);
  assert.equal(await loose(pg), back, 'the undo does not bring back the loose hair of before the touch');
  clean(pg); await pg.context().close();
});

test('CA-36: undo while the rest makes itself takes the last gesture back, with no celebration and no smile', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  const n = (await heard(pg)).filter(s => s === 'celebration').length;
  // in the page, frame by frame: the rest is making itself (over 72 % made and not complete) -> undo, there and then
  const before = await most(pg, () => P(pg, () => new Promise(done => {
    const tick = () => { const p = window.__studio.plait(); if (!window.__studio.busy()) return done(false); if (p.done > 0.72 && !p.full) { document.getElementById('undo').click(); return done(true); } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  })));
  await still(pg);
  assert.equal((await heard(pg)).filter(s => s === 'celebration').length, n, 'undo in the middle of the help celebrated');
  assert.notEqual(await S(pg, 'face'), 'smile', 'undo in the middle of the help left the client smiling');
  const p = await plait(pg);
  assert.ok(Math.abs(p.done - before.done) < 0.001 && !p.full, 'the undo did not go back to before the last gesture: ' + before.done + ' -> ' + p.done);
  assert.equal(await S(pg, 'undoable'), Math.min(before.steps, 9));
  clean(pg); await pg.context().close();
});

test('CA-37: while the rest makes itself the loose hair leaves in the same order, by the root before the tips, not all at once', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  const ROOT = [520, 220], TIP = [305, 680];              // loose hair near the root and far from it, low beside the face
  for (const q of [ROOT, TIP]) assert.ok(await S(pg, 'alpha', q[0], q[1]) > 200, 'no loose hair at ' + q);
  await P(pg, places => {
    const gone = window.__gone = places.map(() => 0); let frame = 0; window.__watching = true;
    const tick = () => { frame++; places.forEach((q, i) => { if (!gone[i] && window.__studio.alpha(q[0], q[1]) < 60) gone[i] = frame; }); if (window.__watching) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, [ROOT, TIP]);
  await most(pg, async () => { await pg.waitForFunction(() => !window.__studio.busy() || window.__studio.plait().full, null, { timeout: 4000 }); return (await plait(pg)).full; });
  await still(pg);
  const gone = await P(pg, () => { window.__watching = false; return window.__gone; });
  assert.ok(gone[0] > 0 && gone[1] > 0, 'loose hair is left: ' + gone);
  assert.ok(gone[1] - gone[0] >= 6, 'the loose hair by the root and the loose hair at the tip left together: frames ' + gone);
  clean(pg); await pg.context().close();
});

test('CA-38: the numbers of the spec, with the clock of the page in the hand of the test: a lock grows 900 points a second, and the rest makes itself in 0.8 s', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await pg.clock.install(); await pg.clock.pauseAt(Date.now() + 5000);   // from here time passes only when the test says so
  await press(pg, LOCK.finger);
  await pg.clock.runFor(480);                               // 430 points of lock: past the middle of the way (about 360 from the root, by the forehead, since the eleventh slice), not yet by the finger (about 520)
  assert.ok(await plait(pg, LOCK.way[1][0], LOCK.way[1][1]) > 128, 'after 0.48 s the lock is not half way: it grows too slowly');
  assert.ok(await plait(pg, LOCK.way[2][0], LOCK.way[2][1]) < 60, 'after 0.48 s the lock is by the finger already: it grows too fast');
  await pg.clock.runFor(300);
  assert.ok(await plait(pg, LOCK.way[2][0], LOCK.way[2][1]) > 128, 'after 0.78 s the lock is not by the finger');
  await lift(pg); await pg.clock.runFor(400);
  let helped = -1, t = 0;
  for (const q of MOST) {
    await press(pg, q); await lift(pg);
    for (let k = 0; k < 40 && await S(pg, 'busy'); k++) {
      await pg.clock.runFor(50); t += 50;
      const p = await plait(pg);
      if (helped < 0 && p.done >= 0.7 && !p.full) helped = t;
      if (p.full) break;
    }
    if ((await plait(pg)).full) break;
  }
  assert.ok(helped >= 0 && (await plait(pg)).full, 'the rest never made itself');
  assert.ok(t - helped >= 650 && t - helped <= 850, 'the rest made itself in ' + (t - helped) + ' ms and not in about 800');
  clean(pg); await pg.context().close();
});
