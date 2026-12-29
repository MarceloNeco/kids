// Haircut module of the Peluqueria, eighth slice: the braid made with help (spec docs/specs/estudio-fatia-8.md,
// CA-1 to CA-17). Run: node --test peluqueria/teste/estudio-tranca.test.js (from the root of the kids repository)
// Places are in points of the painting (1040 x 1400). What the braid knows is read from the test hook:
// __studio.plait() (done: how much of the braid is made, 0 to 1; on: there is some braid; full: it is complete) and
// __studio.plait(x, y) (how solid the braid on the screen is at a point, 0 to 255). What the person sees is read from
// pictures of the screen.
// Since the tenth slice (docs/specs/estudio-fatia-10.md, CA-30) the braid grows from the root to the finger, over the
// loose hair, and goes on growing after the finger lifts: a pass of the finger here ends when the hair is at rest.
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

// the braid of the girl on the stage: its box, rows that cover it, a column of braids on each side of the face, the
// row where loose hair is in sight under both columns (mid) and a point of loose hair beside the braid on each row
// (loose), a point beside the hair, and the face
const BRAID = { box: [325, 106, 726, 881], x0: 300, x1: 750, rows: [130, 215, 300, 385, 470, 555, 640, 725, 810, 880], left: 375, right: 675, mid: 560, loose: [720, 560], off: [240, 24], out: [400, 30], rim: 265, face: [400, 300, 640, 580] };
const NAME = ['Trança', 'Braid', 'Trenza'];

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
// the finger passes over places of the painting, with the tool that is in the hand
async function stroke(pg, points, o = {}) {
  const p = [];
  for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps: o.steps || 14 });
  if (o.hold) await pg.waitForTimeout(o.hold);
  if (!o.stay) { await pg.mouse.up(); await still(pg); }
}
// row after row, until the braid is complete
async function braidAll(pg) {
  for (const y of BRAID.rows) { await stroke(pg, [[BRAID.x0, y], [BRAID.x1, y]]); if ((await plait(pg)).full) break; }
  await pg.waitForFunction(() => window.__studio.plait().full, null, { timeout: 5000 });
  await still(pg);
}
// a picture of a box of the painting, how two pictures differ, and the mean colour of one
const picture = async (pg, box) => { const a = await at(pg, box[0], box[1]), b = await at(pg, box[2], box[3]); return (await pg.screenshot({ clip: { x: Math.round(a.x), y: Math.round(a.y), width: Math.round(b.x - a.x), height: Math.round(b.y - a.y) } })).toString('base64'); };
const compare = (pg, one, two) => P(pg, async ([one, two]) => {
  const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' })); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const a = await px(one), b = await px(two); let diff = 0, la = 0, lb = 0, n = 0; const rgb = [0, 0, 0];
  for (let i = 0; i < a.length; i += 4) { diff += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); la += a[i] + a[i + 1] + a[i + 2]; lb += b[i] + b[i + 1] + b[i + 2]; rgb[0] += b[i]; rgb[1] += b[i + 1]; rgb[2] += b[i + 2]; n += 3; }
  return { diff: diff / n, before: la / n, after: lb / n, rgb: rgb.map(v => v / (n / 3)) };
}, [one, two]);

test('CA-1 and CA-2: the girl with combed hair has the braid button, named in three languages; the boy does not; with messy hair nobody does', async () => {
  for (const [i, l] of ['pt', 'en', 'es'].entries()) {
    const pg = await chair('girl', lang(l));
    await pg.waitForSelector('.tool[data-tool="braid"]', { state: 'visible', timeout: 15000 });
    assert.equal(await label(pg, '.tool[data-tool="braid"]'), NAME[i], l + ': the name of the braid on its button');
    assert.ok(await P(pg, () => !!document.querySelector('.tool[data-tool="braid"] svg use')), 'the braid button has no picture');
    clean(pg); await pg.context().close();
  }
  let pg = await chair('boy');
  assert.ok((await drawer(pg)).includes('scissors'), 'the drawer of the boy is not there');
  assert.ok(!(await drawer(pg)).includes('braid'), 'the boy has a braid button and no braid painting');
  clean(pg); await pg.context().close();
  pg = await chair('girl', { messy: true });
  assert.ok((await drawer(pg)).includes('comb'), 'the drawer of messy hair is not there');
  assert.ok(!(await drawer(pg)).includes('braid'), 'a braid button with messy hair');
  clean(pg); await pg.context().close();
});

test('CA-3: where the finger passes the braid appears on the screen, over the loose hair; far from the finger nothing changes', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  assert.equal(await S(pg, 'tool'), 'braid');
  const near = [BRAID.left - 30, 520, BRAID.left + 30, 600], far = [BRAID.right - 30, 520, BRAID.right + 30, 600];
  const before = [await picture(pg, near), await picture(pg, far)];
  assert.equal(await plait(pg, BRAID.left, BRAID.mid), 0, 'braid on the screen before the finger');
  assert.ok(await S(pg, 'alpha', BRAID.left, BRAID.mid) > 128, 'there is no loose hair where the braid will be');
  await stroke(pg, [[BRAID.left, 420], [BRAID.left, 760]]);
  await still(pg);
  const p = await plait(pg);
  assert.ok(p.on && p.done > 0.02 && p.done < 0.7, 'one pass made a part of the braid: ' + p.done);
  assert.ok(await plait(pg, BRAID.left, BRAID.mid) > 200, 'no braid on the screen where the finger passed');
  assert.equal(await plait(pg, BRAID.right, BRAID.mid), 0, 'braid on the screen where the finger did not pass');
  assert.ok(await S(pg, 'alpha', BRAID.left, BRAID.mid) > 128, 'the loose hair under the braid left before the braid is complete');
  assert.ok(await S(pg, 'alpha', BRAID.loose[0], BRAID.loose[1]) > 128, 'the loose hair left where the finger did not pass');
  const a = await compare(pg, before[0], await picture(pg, near)), b = await compare(pg, before[1], await picture(pg, far));
  assert.ok(a.diff >= 6, 'the screen did not change where the finger passed: ' + a.diff.toFixed(1));
  assert.ok(b.diff <= 1, 'the screen changed far from the finger: ' + b.diff.toFixed(1));
  clean(pg); await pg.context().close();
});

test('CA-4: the finger beside the hair makes no braid', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  const before = await S(pg, 'stats'), paints = before.paints;
  for (const q of [BRAID.off, BRAID.out]) { const on = await at(pg, q[0], q[1]); assert.equal(await P(pg, o => { const e = document.elementFromPoint(o.x, o.y); return !!e && !!e.closest('#client'); }, on), true, 'the point beside the hair is not on the screen: ' + q); }
  await stroke(pg, [BRAID.off, BRAID.out]);
  assert.ok((await S(pg, 'stats')).moves > before.moves, 'the finger beside the hair did not reach the client');
  const p = await plait(pg);
  assert.equal(p.done, 0); assert.equal(p.on, false, 'braid made beside the hair');
  assert.equal(await S(pg, 'undoable'), 0, 'a gesture that changed nothing is in the undo');
  assert.equal((await S(pg, 'stats')).paints, paints, 'the screen was drawn again for nothing');
  clean(pg); await pg.context().close();
});

test('CA-5: with most of the braid made the rest makes itself, the client smiles and it is celebrated once', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  const n = (await heard(pg)).filter(s => s === 'celebration').length;
  let seen = 0;
  for (const y of BRAID.rows) {
    await stroke(pg, [[BRAID.x0, y], [BRAID.x1, y]]);
    const p = await plait(pg);
    if (p.full) break;
    assert.ok(p.done < 0.7, 'the braid is not complete with ' + p.done + ' made');
    assert.equal((await heard(pg)).filter(s => s === 'celebration').length, n, 'celebrated before the braid is complete');
    seen++;
  }
  assert.ok(seen >= 2, 'the braid was complete after ' + (seen + 1) + ' passes: no help was needed');
  await pg.waitForFunction(() => window.__studio.plait().full, null, { timeout: 5000 });
  assert.equal(await S(pg, 'face'), 'smile', 'the client does not smile');
  await still(pg);
  assert.equal((await plait(pg)).done, 1, 'the rest did not make itself');
  assert.ok(await plait(pg, BRAID.right, 860) > 200, 'the end of the braid is not on the screen');
  assert.equal(await S(pg, 'alpha', BRAID.loose[0], BRAID.loose[1]), 0, 'loose hair is left beside the complete braid');
  assert.equal((await heard(pg)).filter(s => s === 'celebration').length, n + 1, 'celebrated once');
  await stroke(pg, [[BRAID.x0, 300], [BRAID.x1, 300]]);          // more of the same on a complete braid: nothing new
  assert.equal((await heard(pg)).filter(s => s === 'celebration').length, n + 1);
  await away(pg); await take(pg, 'comb');
  await stroke(pg, [[BRAID.rim, 300], [BRAID.rim, 520]]);          // the soft rim of the comb grazes the braid: it stays complete
  assert.equal((await plait(pg)).full, true, 'the rim of the comb beside the braid undid it');
  await away(pg); await take(pg, 'braid');
  await stroke(pg, [[BRAID.rim + 65, 300], [BRAID.rim + 65, 520]]);
  assert.equal((await heard(pg)).filter(s => s === 'celebration').length, n + 1, 'a braid that was never undone was celebrated again');
  clean(pg); await pg.context().close();
});

test('CA-19: with the braid button the drawer of combed hair has two rows at most on a phone held upright, each button whole and big enough, and the face is clear of it', async () => {
  for (const [w, h] of [[320, 480], [320, 568], [360, 640], [390, 844], [412, 800]]) {
    const pg = await chair('girl', { viewport: { width: w, height: h } }), where = w + '×' + h;
    await camera(pg);                                       // the client is still moving up when the hair has just become tidy
    const bar = await P(pg, () => [].filter.call(document.querySelectorAll('#bar button'), e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden'; }).map(e => { const b = e.getBoundingClientRect(); return { id: e.id || e.getAttribute('data-tool'), x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; }));
    assert.deepEqual(bar.map(b => b.id), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid', 'undo', 'done'], where);
    const rows = [...new Set(bar.map(b => Math.round(b.y0)))];
    assert.ok(rows.length <= 2, where + ': the drawer has ' + rows.length + ' rows');
    for (const b of bar) {
      assert.ok(b.x0 >= 0 && b.x1 <= w + 0.5 && b.y1 <= h + 0.5, where + ': ' + b.id + ' is cut by the screen');
      assert.ok(b.x1 - b.x0 >= 44 && b.y1 - b.y0 >= 44, where + ': ' + b.id + ' is too small to touch');
      for (const o of bar) assert.ok(o === b || o.x1 <= b.x0 + 0.5 || o.x0 >= b.x1 - 0.5 || o.y1 <= b.y0 + 0.5 || o.y0 >= b.y1 - 0.5, where + ': ' + b.id + ' is over ' + o.id);
    }
    const z = await at(pg, BRAID.face[2], BRAID.face[3]);
    assert.ok(z.y <= Math.min(...bar.map(b => b.y0)) + 0.5, where + ': the drawer is over the face');
    clean(pg); await pg.context().close();
  }
});

test('CA-6: with braids the drawer has the comb, the braid, undo and done, each whole on small phones in three languages', async () => {
  for (const [w, h, l] of [[320, 568, 'pt'], [568, 320, 'es'], [360, 640, 'en'], [844, 390, 'pt']]) {
    const pg = await chair('girl', Object.assign({ viewport: { width: w, height: h } }, lang(l))), where = w + '×' + h + ' ' + l;
    assert.deepEqual(await drawer(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid', 'undo', 'done'], where + ': the drawer of combed hair');
    await take(pg, 'braid');
    await stroke(pg, [[BRAID.left, 420], [BRAID.left, 760]]);
    await away(pg);
    const r = await P(pg, () => {
      const seen = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; };
      const box = e => { const b = e.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom, id: e.id || e.getAttribute('data-tool') }; };
      return { bar: [].filter.call(document.querySelectorAll('#bar button'), seen).map(box), top: [].filter.call(document.querySelectorAll('.bolinho-nav button, #sound'), seen).map(box),
        scroll: document.documentElement.scrollHeight - innerHeight > 1 || document.documentElement.scrollWidth - innerWidth > 1 };
    });
    assert.deepEqual(r.bar.map(b => b.id), ['comb', 'braid', 'undo', 'done'], where + ': the drawer with braids');
    const a = await at(pg, BRAID.face[0], BRAID.face[1]), z = await at(pg, BRAID.face[2], BRAID.face[3]);
    for (const b of r.bar) {
      assert.ok(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= w + 0.5 && b.y1 <= h + 0.5, where + ': ' + b.id + ' is cut by the screen');
      assert.ok(b.x1 - b.x0 >= 44 && b.y1 - b.y0 >= 44, where + ': ' + b.id + ' is too small to touch');
      for (const o of r.top.concat(r.bar.filter(x => x !== b))) assert.ok(b.x1 <= o.x0 + 0.5 || o.x1 <= b.x0 + 0.5 || b.y1 <= o.y0 + 0.5 || o.y1 <= b.y0 + 0.5, where + ': ' + b.id + ' is over ' + o.id);
      assert.ok(b.x1 <= a.x || z.x <= b.x0 || b.y1 <= a.y || z.y <= b.y0, where + ': ' + b.id + ' is over the face');
    }
    assert.equal(r.scroll, false, where + ': the salon scrolls');
    clean(pg); await pg.context().close();
  }
});

test('CA-7: the comb takes the braid away where it passes and the loose hair is back; with no braid left the drawer of combed hair is back', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await braidAll(pg);
  await away(pg);
  await take(pg, 'comb');
  await stroke(pg, [[BRAID.left, 500], [BRAID.left, 760]]);
  await still(pg);
  assert.equal(await plait(pg, BRAID.left, BRAID.mid), 0, 'the braid is still on the screen where the comb passed');
  assert.ok(await S(pg, 'alpha', BRAID.left, BRAID.mid) > 128, 'the loose hair did not come back where the comb passed');
  assert.ok(await plait(pg, BRAID.right, BRAID.mid) > 200, 'the comb took the braid away where it did not pass');
  let p = await plait(pg);
  assert.ok(p.on && !p.full && p.done < 1, 'a part of the braid is left: ' + p.done);
  for (let y = 90; y <= 810; y += 45) await stroke(pg, [[BRAID.x0 - 40, y], [BRAID.x1 + 40, y]]);   // from the top down to just above the ends
  await still(pg);
  p = await plait(pg);
  assert.equal(p.on, false, 'with a crumb of braid left (the very ends), the rest did not go: ' + p.done);
  assert.equal(await S(pg, 'tool'), null, 'the comb is still in the hand with nothing left to comb');
  assert.deepEqual(await drawer(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid', 'undo', 'done'], 'the drawer of combed hair is not back');
  clean(pg); await pg.context().close();
});

test('CA-8: undo takes back a whole gesture of braid, what the help completed too', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await stroke(pg, [[BRAID.left, 420], [BRAID.left, 760]]);
  const one = (await plait(pg)).done;
  assert.equal(await S(pg, 'undoable'), 1, 'a gesture of braid is not one step of the undo');
  await stroke(pg, [[BRAID.right, 420], [BRAID.right, 760]]);
  assert.ok((await plait(pg)).done > one);
  await away(pg);
  await pg.click('#undo'); await still(pg);
  assert.equal((await plait(pg)).done, one, 'undo did not take back the last gesture, and only it');
  assert.equal(await plait(pg, BRAID.right, BRAID.mid), 0, 'the braid of the gesture taken back is still on the screen');
  assert.ok(await plait(pg, BRAID.left, BRAID.mid) > 200, 'undo took the earlier gesture too');
  assert.ok(await S(pg, 'alpha', BRAID.right, BRAID.mid) > 128, 'the loose hair did not come back');
  await pg.click('#undo'); await still(pg);
  assert.equal((await plait(pg)).on, false, 'braid left after undoing both gestures');
  await take(pg, 'braid');
  let last = 0;
  for (const y of BRAID.rows) { last = (await plait(pg)).done; await stroke(pg, [[BRAID.x0, y], [BRAID.x1, y]]); if ((await plait(pg)).full) break; }
  await pg.waitForFunction(() => window.__studio.plait().full, null, { timeout: 5000 }); await still(pg);
  await away(pg);
  await pg.click('#undo'); await still(pg);
  const p = await plait(pg);
  assert.equal(p.full, false, 'undo left the braid complete'); assert.equal(p.done, last, 'undo did not take back what the help completed');
  clean(pg); await pg.context().close();
});

test('CA-9: on hair with dye the braid keeps the colours of its own painting, all of it, with no dye on the skin or on the rings; the comb brings the dyed hair back', async () => {
  const pg = await chair('girl');
  await take(pg, 'dye'); await S(pg, 'dye', 'blue');
  for (let y = 120; y <= 620; y += 50) await stroke(pg, [[BRAID.x0, y], [BRAID.x1, y]]);
  await away(pg);
  const box = [BRAID.left - 40, 420, BRAID.left + 40, 600], dyed = await S(pg, 'dyed', ...box);
  assert.ok(dyed > 50, 'the dye did not take on the hair');
  await take(pg, 'braid');
  await braidAll(pg);
  // the canvas of the braid against its painting, point by point: where there is braid, the colour is the painting's
  const r = await P(pg, async () => {
    const img = new Image(); img.src = 'braids.webp'; await img.decode();
    const k = document.querySelector('#client canvas.plait'), W = k.width, H = k.height, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
    const want = x.getImageData(0, 0, W, H).data, got = k.getContext('2d').getImageData(0, 0, W, H).data;
    let n = 0, off = 0, blue = 0;
    for (let i = 0; i < W * H; i++) {
      if (got[i * 4 + 3] < 250) continue;
      n++;
      if (Math.abs(got[i * 4] - want[i * 4]) + Math.abs(got[i * 4 + 1] - want[i * 4 + 1]) + Math.abs(got[i * 4 + 2] - want[i * 4 + 2]) > 24) off++;
      if (got[i * 4 + 2] > got[i * 4] + 20) blue++;
    }
    return { n, off, blue };
  });
  assert.ok(r.n > 50000, 'the braid is not on its canvas: ' + JSON.stringify(r));
  assert.equal(r.blue, 0, 'there is dye on the braid, the skin or the rings: ' + JSON.stringify(r));
  assert.ok(r.off <= r.n * 0.002, 'the braid is not in the colours of its painting: ' + JSON.stringify(r));
  await away(pg); await take(pg, 'comb');
  for (let y = 90; y <= 880; y += 45) await stroke(pg, [[BRAID.x0 - 40, y], [BRAID.x1 + 40, y]]);
  assert.equal((await plait(pg)).on, false, 'the comb left braid');
  assert.equal(await S(pg, 'dyed', ...box), dyed, 'the dye of the hair did not come back with the loose hair');
  clean(pg); await pg.context().close();
});

test('CA-10: wet hair gives a braid that looks wet', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await braidAll(pg);
  const box = [BRAID.right - 24, 560, BRAID.right + 24, 700], dry = await picture(pg, box);
  await S(pg, 'wet', 1);
  await pg.waitForTimeout(400);
  const c = await compare(pg, dry, await picture(pg, box));
  assert.ok(c.after < c.before - 8, 'the wet braid is not darker on the screen: ' + c.before.toFixed(0) + ' -> ' + c.after.toFixed(0));
  clean(pg); await pg.context().close();
});

test('CA-11 and CA-12: the reveal shows the braid; a client who sits again arrives without it', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await braidAll(pg);
  await away(pg);
  await pg.click('#done');
  await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.ok(await shown(pg, '#client canvas.plait'), 'the braid is not on the screen at the reveal');
  assert.ok(await plait(pg, BRAID.right, BRAID.mid) > 200 && (await plait(pg)).full, 'the reveal lost the braid');
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await sit(pg, 'girl');
  const p = await plait(pg);
  assert.equal(p.on, false, 'the client sat again with the braid'); assert.equal(await plait(pg, BRAID.right, BRAID.mid), 0);
  assert.ok(await S(pg, 'messy'), 'the client did not arrive messy');
  clean(pg); await pg.context().close();
});

test('CA-13: the little hand shows where to braid the first time the braid is taken, on the top of the hair and off the face, and leaves at the first braid', async () => {
  for (const [w, h] of [[390, 844], [568, 320]]) {
    const pg = await chair('girl', { viewport: { width: w, height: h } }), where = w + '×' + h;
    assert.equal(await shown(pg, '#guide'), false, 'the little hand is seen with nothing in the hand');
    await take(pg, 'braid');
    assert.ok(await shown(pg, '#guide'), 'no little hand with the braid in the hand');
    const a = await at(pg, BRAID.face[0], BRAID.face[1]), z = await at(pg, BRAID.face[2], BRAID.face[3]);
    for (let i = 0; i < 8; i++) {                                  // it swings: never over the face, wherever it is
      const g = await P(pg, () => { const q = document.getElementById('guide').getBoundingClientRect(); return { x0: q.left, y0: q.top, x1: q.right, y1: q.bottom }; });
      assert.ok(g.x1 <= a.x || z.x <= g.x0 || g.y1 <= a.y || z.y <= g.y0, where + ': the little hand is over the face: ' + JSON.stringify([g, a, z]));
      assert.ok(g.y0 >= 0 && g.y1 <= h && g.x0 >= 0 && g.x1 <= w, where + ': the little hand is cut by the screen');
      await pg.waitForTimeout(130);
    }
    // the place it points at (the middle of its swing) is hair on the top of the head, above the face
    const c = await P(pg, () => { const g = document.getElementById('guide'), o = g.offsetParent.getBoundingClientRect(), b = document.getElementById('client').getBoundingClientRect(), k = b.width / 1040; return { x: (o.left + parseFloat(g.style.left) - b.left) / k, y: (o.top + parseFloat(g.style.top) - b.top) / k }; });
    assert.ok(await S(pg, 'alpha', c.x, c.y) > 100, where + ': the little hand is not over hair (' + Math.round(c.x) + ', ' + Math.round(c.y) + ')');
    assert.ok(c.y < BRAID.face[1] && c.x > BRAID.face[0] && c.x < BRAID.face[2], where + ': the little hand is not on the top of the head');
    await stroke(pg, [BRAID.off, BRAID.out]);
    assert.ok(await shown(pg, '#guide'), 'the little hand left with a touch beside the hair');
    await stroke(pg, [[BRAID.left, 420], [BRAID.left, 760]]);
    assert.equal(await shown(pg, '#guide'), false, 'the little hand stayed after the first braid');
    await away(pg); await take(pg, 'comb');
    assert.equal(await shown(pg, '#guide'), false, 'the little hand shows with the comb over braids');
    await away(pg); await take(pg, 'braid');
    assert.equal(await shown(pg, '#guide'), false, 'the little hand shows again the second time the braid is taken');
    clean(pg); await pg.context().close();
  }
});

test('CA-14: the finger that braids sounds; nothing goes on sounding; with the sound off nothing sounds', async () => {
  let pg = await chair('girl');
  await take(pg, 'braid');
  await stroke(pg, [[BRAID.left, 420], [BRAID.left, 760]]);
  assert.ok((await heard(pg)).includes('+comb-brush'), 'the braid did not sound: ' + (await heard(pg)).join(' '));
  await pg.waitForTimeout(700);
  assert.deepEqual((await S(pg, 'sound')).on, [], 'something goes on sounding with the finger off the screen');
  clean(pg); await pg.context().close();
  pg = await chair('girl');
  await pg.click('#sound');
  const n = (await played(pg)).length;
  await take(pg, 'braid');
  await braidAll(pg);
  assert.equal((await played(pg)).length, n, 'with the sound off something sounded: ' + (await heard(pg)).join(' '));
  assert.deepEqual((await S(pg, 'sound')).info.lacos, [], 'the rubbing goes on with the sound off');
  clean(pg); await pg.context().close();
});

test('CA-15: without the painting of the braid there is no braid button, no error, and the scissors cut', async () => {
  const pg = await chair('girl', { braid: false });
  assert.deepEqual(await drawer(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'undo', 'done']);
  const n = await S(pg, 'count');
  await take(pg, 'scissors');
  for (let i = 0; i < 3; i++) await stroke(pg, [[300, 620], [420, 620]]);
  assert.ok(await S(pg, 'count') < n, 'the scissors did not cut');
  clean(pg); await pg.context().close();
});

test('CA-16: a move of the finger with the braid costs little, and at rest the screen is not drawn again', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  // how much of a sheet a move makes again: the biggest piece cleared on the sheets of the hair and of the braid
  await P(pg, () => { const was = CanvasRenderingContext2D.prototype.clearRect; window.__most = 0; CanvasRenderingContext2D.prototype.clearRect = function (x, y, w, h) { const c = this.canvas; if (c.closest && c.closest('#client') && (c.classList.contains('hair') || c.classList.contains('plait'))) window.__most = Math.max(window.__most, w * h / (c.width * c.height)); return was.apply(this, arguments); }; });
  const s0 = await S(pg, 'stats');
  for (const y of BRAID.rows.slice(0, 2)) await stroke(pg, [[BRAID.x0, y], [BRAID.x1, y]], { steps: 30 });
  assert.ok((await plait(pg)).done < 0.7, 'the braid completed itself too soon for this measure');
  const most = await P(pg, () => window.__most);
  assert.ok(most > 0 && most <= 0.1, 'a move of the finger makes ' + Math.round(most * 100) + ' % of a sheet again, not only the piece around the finger');
  for (const y of BRAID.rows.slice(2, 4)) await stroke(pg, [[BRAID.x0, y], [BRAID.x1, y]], { steps: 30 });
  await still(pg);
  const s1 = await S(pg, 'stats'), moves = s1.moves - s0.moves, mean = (s1.work - s0.work) / moves;
  assert.ok(moves >= 100, 'the finger did not move: ' + moves);
  assert.ok(mean <= 6, 'a move of the finger costs ' + mean.toFixed(2) + ' ms');
  await pg.waitForTimeout(800);
  const paints = (await S(pg, 'stats')).paints; await pg.waitForTimeout(500);
  assert.equal((await S(pg, 'stats')).paints, paints, 'the screen is drawn again while nothing happens');
  clean(pg); await pg.context().close();
});

test('CA-20: with a braid already in the hair, a touch by the edge of the hair leaves either nothing on the screen and nothing in the undo, or a clear mark and one step', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await stroke(pg, [[BRAID.right, 420], [BRAID.right, 760]]);
  const steps = await S(pg, 'undoable');
  assert.ok(steps === 1 && (await plait(pg)).done < 0.7, 'the first braid is not as the test needs');
  // the hair and the braid on the screen at the other side of the head, as the canvases have them
  const Y = 200, look = () => P(pg, y => ['back', 'front', 'plait'].map(k => Array.from(document.querySelector('#client canvas.' + k).getContext('2d').getImageData(200, y - 90, 330, 180).data.filter((v, i) => i % 4 === 3))), Y);
  const change = (a, b) => { let m = 0; for (let k = 0; k < a.length; k++) for (let i = 0; i < a[k].length; i++) { const v = Math.abs(a[k][i] - b[k][i]); if (v > m) m = v; } return m; };
  let edge = 0; for (let x = 200; x < 520 && !edge; x++) if (await S(pg, 'alpha', x, Y) > 0) edge = x;
  assert.ok(edge > 290, 'the test needs the left edge of the hair on that row: ' + edge);
  let was = await look(), first = null;
  for (let x = edge - 76; x < edge + 12 && !first; x += 2) {   // the finger comes to the hair two points at a time
    await stroke(pg, [[x, Y], [x, Y + 1]]);
    const now = await look(), ch = change(was, now), grew = await S(pg, 'undoable') - steps;
    assert.equal(grew > 0, ch > 0, 'at x = ' + x + ' the screen changed by ' + ch + ' and the undo grew by ' + grew);
    if (ch) first = { x, ch, grew }; was = now;
  }
  assert.ok(first, 'the finger never reached the hair');
  assert.ok(first.ch >= 25 && first.grew === 1, 'the first touch that changed the screen left only a faint mark: ' + JSON.stringify(first));
  // and beside the lock that is there now: a touch that widens it only by places with nothing to see leaves no step
  let before = await S(pg, 'undoable');
  for (let x = first.x - 30; x <= first.x + 30; x += 4) for (const y of [Y - 40, Y, Y + 40]) {
    await stroke(pg, [[x, y], [x, y + 1]]);
    const now = await look(), ch = change(was, now), after = await S(pg, 'undoable');
    assert.equal(after > before, ch > 0, 'at ' + x + ', ' + y + ' the screen changed by ' + ch + ' and the undo grew by ' + (after - before));
    was = now; before = after;
  }
  clean(pg); await pg.context().close();
});

test('CA-20: with all the hair braided, the comb that comes to the hair from beside it leaves either nothing on the screen and nothing in the undo, or a mark and one step', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await braidAll(pg);
  await away(pg);
  await take(pg, 'comb');
  const look = y => P(pg, y => ['back', 'front', 'plait'].map(k => Array.from(document.querySelector('#client canvas.' + k).getContext('2d').getImageData(120, y - 90, 800, 180).data.filter((v, i) => i % 4 === 3))), y);
  const change = (a, b) => { let m = 0; for (let k = 0; k < a.length; k++) for (let i = 0; i < a[k].length; i++) { const v = Math.abs(a[k][i] - b[k][i]); if (v > m) m = v; } return m; };
  let seen = 0;
  for (const Y of [200, 420, 640]) {
    let was = await look(Y), before = await S(pg, 'undoable');
    for (let x = 150; x < 420; x += 6) {                    // from the air beside the head towards the hair
      await stroke(pg, [[x, Y], [x, Y + 1]]);
      const now = await look(Y), ch = change(was, now), after = await S(pg, 'undoable');
      assert.equal(after > before, ch > 0, 'at ' + x + ', ' + Y + ' the screen changed by ' + ch + ' and the undo grew by ' + (after - before));
      if (ch) { seen++; break; }
      was = now; before = after;
    }
  }
  assert.ok(seen >= 2, 'the comb never reached the braid');
  clean(pg); await pg.context().close();
});

test('CA-21: with braids in the hair the scissors, the clipper, the tonic and the dye change nothing, even in the hand', async () => {
  const pg = await chair('girl');
  await take(pg, 'braid');
  await braidAll(pg);
  const hairs = await S(pg, 'count'), steps = await S(pg, 'undoable');
  for (const t of ['scissors', 'clipper', 'tonic', 'dye']) {
    await P(pg, name => { window.StudioHair.tool(name); }, t);   // the drawer does not offer it: the engine is given the tool
    for (let i = 0; i < 3; i++) await stroke(pg, [[BRAID.x0, 470], [BRAID.x1, 470]]);
    await still(pg);
    assert.equal(await S(pg, 'count'), hairs, t + ' changed the hair under the braid');
    assert.equal(await S(pg, 'dyed', BRAID.x0, 400, BRAID.x1, 540), 0, t + ' dyed the hair under the braid');
    assert.equal(await S(pg, 'undoable'), steps, t + ' left a step in the undo');
    assert.equal((await plait(pg)).full, true, t + ' undid the braid');
  }
  clean(pg); await pg.context().close();
});

test('CA-18: every braid of the painting has an end of its own, at a height of its own, and no small hole', async () => {
  const pg = await open();
  const r = await P(pg, async () => {
    const img = new Image(); img.src = 'braids.webp'; await img.decode();
    const W = 1040, H = 1400, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data, solid = i => d[i * 4 + 3] >= 128;
    const ends = [];                                         // the lowest point with paint of each column that has paint low down
    for (let cx = 0; cx < W; cx++) { let low = -1; for (let cy = H - 1; cy >= 660; cy--) if (solid(cy * W + cx)) { low = cy; break; } if (low > 760) ends.push(low); }
    const max = Math.max.apply(null, ends), mean = ends.reduce((a, b) => a + b, 0) / ends.length;
    const spread = Math.sqrt(ends.reduce((a, b) => a + (b - mean) * (b - mean), 0) / ends.length);
    // holes: places without paint that the paint closes in, found by filling the outside from the rim of the sheet. A
    // gap between two braids is big; a small one is a defect of the cut (a glint taken for the shirt)
    const out = new Uint8Array(W * H), todo = [];
    for (let cx = 0; cx < W; cx++) { todo.push(cx); todo.push((H - 1) * W + cx); } for (let cy = 0; cy < H; cy++) { todo.push(cy * W); todo.push(cy * W + W - 1); }
    while (todo.length) { const i = todo.pop(); if (out[i] || solid(i)) continue; out[i] = 1; const cx = i % W; if (cx > 0) todo.push(i - 1); if (cx < W - 1) todo.push(i + 1); if (i >= W) todo.push(i - W); if (i < W * (H - 1)) todo.push(i + W); }
    const seen = new Uint8Array(W * H); let small = 0;
    for (let i = 0; i < W * H; i++) {
      if (out[i] || solid(i) || seen[i]) continue;
      let n = 0; const q = [i]; seen[i] = 1;
      while (q.length) { const j = q.pop(); n++; const cx = j % W; for (const k of [cx > 0 ? j - 1 : -1, cx < W - 1 ? j + 1 : -1, j - W, j + W]) if (k >= 0 && k < W * H && !out[k] && !solid(k) && !seen[k]) { seen[k] = 1; q.push(k); } }
      if (n < 100) small++;
    }
    // a braid that gets thin in its middle is a defect of the cut (a ring taken away by half): low down, where the braids
    // hang apart, a short run of paint in a row (its soft edges counted) is the end of a braid, so 14 points below it
    // there is no paint (a speck of one or two points at the soft edge is not a braid)
    const paint = i => d[i * 4 + 3] >= 40, thin = [];
    for (let cy = 620; cy < H - 14; cy++) for (let cx = 0; cx < W; cx++) {
      if (!paint(cy * W + cx)) continue;
      let ex = cx; while (ex < W && paint(cy * W + ex)) ex++;
      if (ex - cx >= 3 && ex - cx < 8) { let below = false; for (let k = cx; k < ex; k++) if (paint((cy + 14) * W + k)) below = true; if (below) thin.push([cx, cy, ex - cx]); }
      cx = ex;
    }
    return { size: [img.naturalWidth, img.naturalHeight], columns: ends.length, lowest: ends.filter(v => v >= max - 1).length / ends.length, spread, small, thin: thin.length, first: thin[0] };
  });
  assert.deepEqual(r.size, [1040, 1400], 'the painting of the braid is not on the sheet of the stage');
  assert.ok(r.columns >= 120, 'the braids do not come down beside the face: ' + r.columns);
  assert.ok(r.lowest <= 0.2, 'the braids end in one straight line: ' + (r.lowest * 100).toFixed(0) + ' % of the columns end at the same height');
  assert.ok(r.spread >= 10, 'the ends of the braids are all at the same height: ' + r.spread.toFixed(1));
  assert.equal(r.small, 0, 'the painting of the braid has small holes');
  assert.equal(r.thin, 0, 'a braid of the painting gets thin in its middle, at ' + JSON.stringify(r.first));
  await pg.context().close();
});
