// Haircut module of the Peluqueria, twelfth slice: the braid of dyed hair has one colour, the one of the dye, and the water
// of the spray and the dryer work on braids (spec docs/specs/estudio-fatia-12.md, CA-54 to CA-64 and CA-66; CA-61 is CA-6 of
// estudio-tranca.test.js and CA-65 is in estudio-arquivos.test.js).
// Run: node --test peluqueria/teste/estudio-tranca-tinta.test.js (from the root of the kids repository). Places are in
// points of the painting (1040 x 1400). The colours are read from the canvas of the braid, point by point.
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
  if (opts.block) await pg.route(opts.block, r => r.abort());   // a painting that never arrives
  pg.on('console', m => { const u = m.location().url; if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(u) && !(opts.block && opts.block.test(u))) errors.push(m.text() + ' ' + u); });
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
async function stroke(pg, a, b) {
  const p = await at(pg, a[0], a[1]), q = await at(pg, b[0], b[1]);
  await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.move(q.x, q.y, { steps: 14 }); await pg.mouse.up(); await still(pg);
}
const touch = async (pg, q) => { await press(pg, q); await pg.mouse.up(); await still(pg); };
const ROWS = [130, 215, 300, 385, 470, 555, 640, 725, 810, 880];
async function braidAll(pg) {
  for (const y of ROWS) { await stroke(pg, [300, y], [750, y]); if ((await plait(pg)).full) break; }
  await pg.waitForFunction(() => window.__studio.plait().full, null, { timeout: 5000 }); await still(pg);
}
async function combAll(pg) { for (let y = 90; y <= 880; y += 45) await stroke(pg, [260, y], [790, y]); assert.equal((await plait(pg)).on, false, 'the comb left braid'); }
// the finger with dye over the hair, from one height to another
async function dye(pg, id, from = 60, to = 960) {
  await take(pg, 'dye'); await S(pg, 'dye', id);
  for (let y = from; y <= to; y += 50) await stroke(pg, [240, y], [800, y]);
  await away(pg);
}
const HUE = { pink: 331, green: 145, blue: 218 };           // of the colours of the list, in degrees
// The braid on its canvas, inside a box: how many points; how many of the golden rings (what the line of the client calls
// spare) and how many of those are not as in the painting; of the others, how many have a colour one can name, how many of
// those are within 12 degrees of a hue, and how many are not as in the painting of the braid
const colours = (pg, hue, box) => P(pg, async ([hue, box]) => {
  const c = window.StudioData.clients.filter(c => c.id === 'girl')[0], k = document.querySelector('#client canvas.plait'), W = k.width, H = k.height;
  const read = async f => { const s = document.createElement('canvas'), x = s.getContext('2d'), img = new Image(); s.width = W; s.height = H; if (f) { img.src = f + '.webp'; if (await img.decode().then(() => true, () => false)) x.drawImage(img, 0, 0, W, H); } return x.getImageData(0, 0, W, H).data; };
  const got = k.getContext('2d').getImageData(0, 0, W, H).data, want = await read(c.braid), keep = await read(c.spare);
  const r = { n: 0, rings: 0, offRings: 0, vivid: 0, hue: 0, off: 0, light: 0 };
  for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) {
    const i = (y * W + x) * 4; if (got[i + 3] < 250 || want[i + 3] < 250) continue;
    const far = Math.abs(got[i] - want[i]) + Math.abs(got[i + 1] - want[i + 1]) + Math.abs(got[i + 2] - want[i + 2]) > 30;
    r.n++; r.light += (got[i] + got[i + 1] + got[i + 2]) / 3;
    if (keep[i + 3] > 250) { r.rings++; if (far) r.offRings++; continue; }
    if (keep[i + 3] > 0) continue;
    if (far) r.off++;
    const a = got[i], b = got[i + 1], d = got[i + 2], mx = Math.max(a, b, d), mn = Math.min(a, b, d);
    if (mx - mn < 24) continue;
    const h = (mx === a ? (b - d) / (mx - mn) : mx === b ? 2 + (d - a) / (mx - mn) : 4 + (a - b) / (mx - mn)) * 60;
    r.vivid++; if (hue !== null && Math.abs(((h - hue) % 360 + 540) % 360 - 180) <= 12) r.hue++;
  }
  r.light = Math.round(r.light / r.n);
  return r;
}, [hue, box || [0, 0, 1040, 1400]]);
// the whole braid in sight is of one colour (a dye of HUE, or null: the colours of its painting)
async function oneColour(pg, id, what, few) {
  const r = await colours(pg, id ? HUE[id] : null);
  assert.ok(r.n > (few || 50000), what + ': the braid is not on its canvas: ' + JSON.stringify(r));
  if (!id) return assert.ok(r.off <= r.n * 0.002, what + ': the braid is not in the colours of its painting: ' + JSON.stringify(r));
  assert.ok(r.vivid > r.n * 0.8 && r.hue >= r.vivid * 0.97, what + ': the braid is not all ' + id + ': ' + JSON.stringify(r));
}
// what the person sees: a picture of a box of the painting; how much two of them differ; the share of the points of one
// that are brown (between red and yellow, and dull)
const picture = async (pg, box) => { const a = await at(pg, box[0], box[1]), b = await at(pg, box[2], box[3]); return (await pg.screenshot({ clip: { x: Math.round(a.x), y: Math.round(a.y), width: Math.round(b.x - a.x), height: Math.round(b.y - a.y) } })).toString('base64'); };
const look = (pg, one, two) => P(pg, async ([one, two]) => {
  const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' })); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const a = await px(one), b = two ? await px(two) : a; let diff = 0, brown = 0, la = 0, lb = 0;
  for (let i = 0; i < a.length; i += 4) { diff += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); la += a[i] + a[i + 1] + a[i + 2]; lb += b[i] + b[i + 1] + b[i + 2]; if (a[i] > a[i + 1] && a[i + 1] > a[i + 2] + 8) brown++; }
  const n = a.length / 4; return { diff: diff / n / 3, brown: brown / n, one: la / n / 3, two: lb / n / 3 };
}, [one, two || null]);
const SKIN = { forehead: [445, 250, 595, 285], 'left ear': [352, 395, 366, 418], 'right ear': [664, 395, 680, 418], neck: [480, 640, 560, 690] };
const calm = pg => pg.waitForFunction(() => { const s = document.querySelector('#client .smile'); return !s || getComputedStyle(s).opacity === '0' || getComputedStyle(s).visibility === 'hidden'; }, null, { timeout: 8000 });

test('CA-54 and CA-55: the braid of dyed hair is whole in the colour of the dye, from the root to the tips, with no brown between the braids; the rings stay golden, the face and the ears as they were', async () => {
  let pg = await chair('girl');
  await take(pg, 'braid'); await braidAll(pg); await calm(pg);
  const plain = {}; for (const k of Object.keys(SKIN)) plain[k] = await picture(pg, SKIN[k]);
  await oneColour(pg, null, 'with no dye'); const light = (await colours(pg, null)).light;
  clean(pg); await pg.context().close();
  for (const id of Object.keys(HUE)) {
    pg = await chair('girl');
    await dye(pg, id); await take(pg, 'braid'); await braidAll(pg); await calm(pg);
    await oneColour(pg, id, id);
    const r = await colours(pg, HUE[id]);
    if (id === 'green') assert.ok(r.light >= light + 15, 'the green, which asks for more light in the list, did not light the braid: ' + r.light + ', with no dye ' + light);
    assert.ok(r.rings > 1500 && r.offRings <= r.rings * 0.01, id + ': the rings are not golden: ' + JSON.stringify(r));
    for (const box of [[430, 125, 610, 205], [385, 235, 402, 262], [640, 235, 655, 262]]) { const b = (await look(pg, await picture(pg, box))).brown; assert.ok(b < 0.02, id + ': brown between the braids, ' + (b * 100).toFixed(1) + ' % of ' + box); }
    for (const k of Object.keys(SKIN)) { const d = (await look(pg, plain[k], await picture(pg, SKIN[k]))).diff; assert.ok(d < 1.5, id + ': the dye is on the skin, ' + k + ': ' + d.toFixed(2)); }
    clean(pg); await pg.context().close();
  }
});

test('CA-56: the colour is the one most of the hair has: with a small part dyed the braid is natural; with most of it pink and a part blue it is all pink', async () => {
  let pg = await chair('girl');
  await dye(pg, 'pink', 460, 510); await take(pg, 'braid'); await braidAll(pg);
  assert.ok(await S(pg, 'dyed') > 50, 'the dye did not take on the hair');
  await oneColour(pg, null, 'a small part dyed');
  clean(pg); await pg.context().close();
  pg = await chair('girl');
  await dye(pg, 'pink'); await dye(pg, 'blue', 460, 560); await take(pg, 'braid'); await braidAll(pg);
  await oneColour(pg, 'pink', 'most of it pink');
  clean(pg); await pg.context().close();
});

test('CA-57: the first lock of dyed hair is born in the colour of the dye', async () => {
  const pg = await chair('girl');
  await dye(pg, 'blue'); await take(pg, 'braid'); await touch(pg, [375, 700]);
  await oneColour(pg, 'blue', 'the first lock', 2000);
  clean(pg); await pg.context().close();
});

test('CA-58 and CA-59: the comb gives back the loose hair with its dye; undo gives the braid back in its colour; dyed again, the next braid has the new colour; with the dye undone it is natural', async () => {
  const pg = await chair('girl'), box = [[250, 420, 330, 640], [440, 90, 600, 180]];
  await dye(pg, 'pink'); await calm(pg);
  const cells = await S(pg, 'dyed'), before = []; for (const b of box) before.push(await picture(pg, b));
  await take(pg, 'braid'); await braidAll(pg); await away(pg);
  await take(pg, 'comb'); await combAll(pg); await camera(pg); await calm(pg);
  assert.equal(await S(pg, 'dyed'), cells, 'the dye of the hair did not come back with the loose hair');
  for (let i = 0; i < 2; i++) { const d = (await look(pg, before[i], await picture(pg, box[i]))).diff; assert.ok(d < 1.5, 'the loose hair is not as it was before the braid: ' + d.toFixed(2)); }
  while (!(await plait(pg)).on) await P(pg, () => window.StudioHair.undo());
  await oneColour(pg, 'pink', 'the braid that undo gave back', 300);
  await take(pg, 'comb'); await combAll(pg); await camera(pg);
  await dye(pg, 'blue', 60, 960); await take(pg, 'braid'); await touch(pg, [375, 700]);
  await oneColour(pg, 'blue', 'dyed again', 2000);
  clean(pg); await pg.context().close();

  const two = await chair('girl');
  await take(two, 'dye'); await S(two, 'dye', 'green');
  let n = 0; for (let y = 60; y <= 960; y += 50) { await stroke(two, [240, y], [800, y]); n++; }
  await away(two); await take(two, 'braid'); await touch(two, [375, 700]);
  await oneColour(two, 'green', 'green', 2000);
  while (await S(two, 'undoable')) await P(two, () => window.StudioHair.undo());
  await away(two);
  if (await S(two, 'dyed')) { await take(two, 'dye'); await S(two, 'dye', 'none'); for (let y = 60; y <= 960; y += 50) await stroke(two, [240, y], [800, y]); await away(two); }
  await take(two, 'braid'); await touch(two, [375, 700]);
  await oneColour(two, null, 'the dye taken off', 2000);
  clean(two); await two.context().close();
});

test('CA-59, undo with the braid in the hand: the dye taken back, the next lock has the colour of the hair now, and a braid that comes back has the colour it had', async () => {
  const pg = await chair('girl');
  await dye(pg, 'pink'); await take(pg, 'braid'); await touch(pg, [375, 700]); await away(pg);
  await take(pg, 'comb'); await combAll(pg); await camera(pg);
  const blue = async () => {                                 // most of the hair turns blue in one gesture
    await take(pg, 'dye'); await S(pg, 'dye', 'blue');
    const p = await at(pg, 240, 60); await pg.mouse.move(p.x, p.y); await pg.mouse.down();
    for (let y = 60; y <= 960; y += 50) for (const x of (y / 50) % 2 < 1.5 && Math.floor(y / 50) % 2 ? [240, 800] : [800, 240]) { const q = await at(pg, x, y); await pg.mouse.move(q.x, q.y, { steps: 8 }); }
    await pg.mouse.up(); await still(pg); await away(pg);
  };
  await blue();
  await take(pg, 'braid'); await touch(pg, [675, 700]);
  await oneColour(pg, 'blue', 'the second braid', 2000);
  await P(pg, () => { window.StudioHair.undo(); window.StudioHair.undo(); }); await still(pg);
  await touch(pg, [675, 700]);
  await oneColour(pg, 'pink', 'after the blue was taken back, with the braid in the hand', 2000);
  await P(pg, () => window.StudioHair.undo()); await away(pg);
  await blue(); await take(pg, 'braid'); await away(pg);       // the braid would be blue now; nothing in the hand
  while (!(await plait(pg)).on) await P(pg, () => window.StudioHair.undo());
  await oneColour(pg, 'pink', 'the braid that came back', 300);
  clean(pg); await pg.context().close();
});

test('CA-60: the painting of the braid has no pinhole', async () => {
  const pg = await open();
  const holes = await P(pg, async () => {
    const c = window.StudioData.clients.filter(c => c.braid)[0], img = new Image(); img.src = c.braid + '.webp'; await img.decode();
    const s = document.createElement('canvas'); s.width = img.width; s.height = img.height; const x = s.getContext('2d'); x.drawImage(img, 0, 0);
    const W = s.width, H = s.height, p = x.getImageData(0, 0, W, H).data, seen = new Uint8Array(W * H); let small = 0;
    for (let i = 0; i < W * H; i++) {
      if (seen[i] || p[i * 4 + 3] >= 200) continue;
      const q = [i]; let n = 0; seen[i] = 1;
      while (q.length) { const j = q.pop(), cx = j % W; n++; for (const k of [cx ? j - 1 : -1, cx < W - 1 ? j + 1 : -1, j - W, j + W]) if (k >= 0 && k < W * H && !seen[k] && p[k * 4 + 3] < 200) { seen[k] = 1; q.push(k); } }
      if (n <= 40) small++;
    }
    return small;
  });
  assert.equal(holes, 0, holes + ' pinholes in the painting of the braid');
  clean(pg); await pg.context().close();
});

test('CA-68: the ends of the braids have no light scratch and no stain, and the golden ring is whole and takes no dye', async () => {
  const pg = await open();
  const r = await P(pg, async () => {
    const c = window.StudioData.clients.filter(c => c.braid)[0];
    const read = async name => { const img = new Image(); img.src = name + '.webp'; await img.decode();
      const s = document.createElement('canvas'); s.width = img.width; s.height = img.height; const x = s.getContext('2d'); x.drawImage(img, 0, 0);
      const p = x.getImageData(0, 0, s.width, s.height).data; return (px, y, k) => p[(y * s.width + px) * 4 + k]; };
    const at = await read(c.braid), spare = await read(c.spare);
    const count = (x0, y0, x1, y1, bad) => { let n = 0; for (let y = y0; y < y1; y++) for (let px = x0; px < x1; px++) if (bad(px, y)) n++; return n; };
    // A scratch is much lighter than the braid 4 dots above and 4 dots below it.
    const scratch = (px, y) => at(px, y, 3) > 200 && at(px, y, 1) - Math.max(at(px, y - 4, 1), at(px, y + 4, 1)) > 45;
    return {
      left: count(348, 776, 360, 836, scratch), right: count(690, 790, 699, 824, scratch),
      stain: count(339, 845, 345, 855, (px, y) => at(px, y, 1) < 0.52 * at(px, y, 0)),
      torn: count(658, 819, 668, 838, (px, y) => at(px, y, 3) < 200),
      dyed: count(658, 819, 668, 838, (px, y) => spare(px, y, 3) < 200),
      kept: count(348, 776, 360, 836, (px, y) => spare(px, y, 3) > 0) + count(690, 790, 699, 824, (px, y) => spare(px, y, 3) > 0)
    };
  });
  assert.ok(r.left <= 10 && r.right <= 10, 'scratches at the ends of the braids: ' + r.left + ' and ' + r.right + ' dots');
  assert.ok(r.stain <= 15, r.stain + ' dark dots of 60 at the end of the first braid');
  assert.equal(r.torn, 0, r.torn + ' empty dots inside the golden ring');
  assert.equal(r.dyed, 0, r.dyed + ' dots of the golden ring take the dye');
  assert.equal(r.kept, 0, r.kept + ' dots at the clean ends of the braids do not take the dye');
  clean(pg); await pg.context().close();
});

test('CA-66: along her forehead and at the temples the edge of the painting of the braid is soft, never cut', async () => {
  const pg = await open();
  const r = await P(pg, async () => {
    const c = window.StudioData.clients.filter(c => c.braid)[0], img = new Image(); img.src = c.braid + '.webp'; await img.decode();
    const s = document.createElement('canvas'); s.width = img.width; s.height = img.height; const x = s.getContext('2d'); x.drawImage(img, 0, 0);
    const p = x.getImageData(0, 0, s.width, s.height).data, clear = (x, y) => p[(y * s.width + x) * 4 + 3]; let cols = 0, cut = 0;
    for (let x = 400; x <= 640; x++) {                       // up from the face to the first solid paint: how many points it takes
      let y = 330; while (y > 180 && clear(x, y) < 20) y--;
      let n = 0; while (y > 180 && clear(x, y) < 235) { n++; y--; }
      cols++; if (n < 3) cut++;
    }
    let rows = 0, hard = 0;
    for (let y = 290; y <= 375; y++) for (const way of [-1, 1]) {   // at the temples, from the face to each side
      let x = 520; while (x > 340 && x < 700 && clear(x, y) < 20) x += way;
      let n = 0; while (x > 340 && x < 700 && clear(x, y) < 235) { n++; x += way; }
      rows++; if (n < 3) hard++;
    }
    return { cols, cut, rows, hard };
  });
  assert.ok(r.cut <= r.cols * 0.05, 'the edge by the forehead is cut: ' + JSON.stringify(r));
  assert.ok(r.hard <= r.rows * 0.05, 'the edge at the temples is cut: ' + JSON.stringify(r));
  clean(pg); await pg.context().close();
});

test('CA-62: the spray wets and darkens the braid down to its tips, below where the loose hair ended, and the dryer dries it there; where there is only the shirt, or hair that went into the braid, it does nothing', async () => {
  const pg = await chair('girl');
  const grid = () => P(pg, () => { const out = []; for (let y = 60; y <= 1000; y += 10) for (let x = 250; x <= 800; x += 10) out.push([x, y, window.__studio.alpha(x, y), window.__studio.plait(x, y)]); return out; });
  const loose = await grid();
  await take(pg, 'braid'); await braidAll(pg); await calm(pg);
  const now = await grid(), at3 = (g, i, f) => [i, i - 1, i + 1, i - 56, i + 56].every(k => g[k] && f(g[k]));
  const tip = now.filter((q, i) => at3(now, i, v => v[3] > 200) && at3(loose, i, v => v[2] < 20)).pop();
  const gone = now.filter((q, i) => q[1] > 420 && at3(now, i, v => v[3] === 0 && v[2] === 0) && at3(loose, i, v => v[2] > 200))[0];
  assert.ok(tip, 'the braid does not go below the loose hair: no place to try'); assert.ok(gone, 'no place where the loose hair went into the braid');
  await away(pg); await take(pg, 'spray');
  for (const q of [gone, [520, 800]]) { await stroke(pg, q, [q[0] + 2, q[1] + 2]); assert.equal(await S(pg, 'wet'), 0, 'the spray wet the hair from ' + q.slice(0, 2) + ', where there is none in sight'); }
  const box = [360, 560, 390, 620], dry = await picture(pg, box);
  for (let i = 0; i < 12 && await S(pg, 'wet') < 0.9; i++) await stroke(pg, [tip[0], tip[1]], [tip[0] + 3, tip[1]]);
  assert.ok(await S(pg, 'wet') >= 0.9, 'the spray does not wet the tip of the braid at ' + tip.slice(0, 2) + ': ' + await S(pg, 'wet'));
  const v = await look(pg, dry, await picture(pg, box));
  assert.ok(v.two < v.one * 0.9, 'the wet braid is not darker: ' + JSON.stringify(v));
  await away(pg); await take(pg, 'dryer'); await press(pg, tip);
  await pg.waitForFunction(() => window.__studio.wet() === 0, null, { timeout: 4000 });
  await pg.mouse.up();
  assert.equal((await plait(pg)).full, true, 'the water or the air undid the braid');
  clean(pg); await pg.context().close();
});

test('CA-63: the colour of the braid is made in under 100 ms (400 on a processor four times slower), once for each colour; a frame of the braid that grows costs at most 3 ms more on dyed hair', async () => {
  const grow = async (pg, x) => { const a = await S(pg, 'stats'); await touch(pg, [x, 760]); const b = await S(pg, 'stats'); return (b.growth - a.growth) / (b.grown - a.grown); };
  const pick = pg => P(pg, () => new Promise(done => { const t = performance.now(); window.StudioHair.tool('braid'); requestAnimationFrame(() => requestAnimationFrame(() => done(performance.now() - t))); }));
  let pg = await chair('girl'); await take(pg, 'braid');
  const natural = Math.min(await grow(pg, 375), await grow(pg, 675));
  assert.equal((await S(pg, 'stats')).woven, 0, 'a coloured braid was made with no dye');
  await pg.context().close();
  for (const [slow, most] of [[1, 100], [4, 400]]) {
    pg = await chair('girl'); await dye(pg, 'pink');
    const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
    const ms = await pick(pg);
    assert.equal((await S(pg, 'stats')).woven, 1, 'the coloured braid was not made when the tool was picked');
    assert.ok(ms < most, 'the colour of the braid took ' + ms.toFixed(0) + ' ms with a processor ' + slow + ' times slower');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await P(pg, () => { for (let i = 0; i < 3; i++) { window.StudioHair.tool(null); window.StudioHair.tool('braid'); } });
    assert.equal((await S(pg, 'stats')).woven, 1, 'the coloured braid was made again with the same dye');
    if (slow === 1) { const dyed = Math.min(await grow(pg, 375), await grow(pg, 675)); assert.ok(dyed <= natural + 3, 'a frame of braid costs ' + dyed.toFixed(1) + ' ms on dyed hair and ' + natural.toFixed(1) + ' without dye'); }
    clean(pg); await pg.context().close();
  }
});

test('CA-64: without the painting of the rings, or without the one of the very short hair, the client is there and the braid of dyed hair is made, with no error', async () => {
  const D = { window: {} }; new Function('window', fs.readFileSync(path.join(root, 'peluqueria', 'estudio', 'clients.js'), 'utf8'))(D.window);
  const girl = D.window.StudioData.clients.filter(c => c.id === 'girl')[0];
  for (const key of ['spare', 'scalp']) {
    assert.ok(girl[key], 'the line of the girl has no ' + key);
    const pg = await chair('girl', { block: new RegExp('/estudio/' + girl[key] + '\\.') });
    await dye(pg, 'blue'); await take(pg, 'braid'); await touch(pg, [375, 700]);
    await oneColour(pg, 'blue', 'without ' + key, 2000);
    clean(pg); await pg.context().close();
  }
});
