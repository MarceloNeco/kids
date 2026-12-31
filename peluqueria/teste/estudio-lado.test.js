// Haircut module of the Peluqueria, sixteenth slice: the head seen from the side (spec docs/specs/estudio-fatia-16.md,
// CA-96 to CA-112). Run: node --test peluqueria/teste/estudio-lado.test.js (from the root of the kids repository).
// Places are in points of the painting (1040 x 1400). From the front, her left half is on the right of the screen, from
// the middle of the head (520) to the edge of the hair (745); the side shows that half in its columns 292 to 874.
// Heights that match, side to front: 95 to 114, 320 to 320, 593 to 505, 1038 to 674 (section 3 of the spec).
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
// how much in steps the right edge of the blue hair is, in a box of what is seen: row by row, how far the last blue point
// is from the one of the row above, beyond 2 points, on the mean. A soft slanting edge gives almost nothing; an edge in
// steps of 10 points gives about 1
const steps = (pg, box) => P(pg, box => {
  const W = 1040, H = 1400, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  for (const e of document.querySelectorAll('#client canvas, #figure > *')) {
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.classList.contains('blink') || !(+s.opacity)) continue;
    x.globalAlpha = +s.opacity; x.filter = s.filter; x.drawImage(e, 0, 0, W, H);
  }
  const w = box[2] - box[0], h = box[3] - box[1], p = x.getImageData(box[0], box[1], w, h).data; let last = -1, rows = 0, jump = 0;
  for (let y = 0; y < h; y++) {
    let at = -1; for (let k = w - 1; k >= 0; k--) { const i = (y * w + k) * 4; if (p[i + 3] > 200 && p[i + 2] > p[i] + 30) { at = k; break; } }
    if (at < 0) { last = -1; continue; }
    if (last >= 0) { rows++; jump += Math.max(0, Math.abs(at - last) - 2); }
    last = at;
  }
  return { rows, jump: jump / Math.max(1, rows) };
}, box);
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
// the painting of the body that is on the page, alone, in a box: its mean colour
const body = (pg, box) => P(pg, box => {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1040; c.height = 1400;
  x.drawImage(document.querySelector('#figure .body'), 0, 0, 1040, 1400);
  const p = x.getImageData(box[0], box[1], box[2] - box[0], box[3] - box[1]).data, m = [0, 0, 0]; let n = 0;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 250) { n++; for (let k = 0; k < 3; k++) m[k] += p[i + k]; }
  return m.map(v => Math.round(v / Math.max(1, n)));
}, box);

// boxes of the painting. From the front: the hair on the right of the screen below a cut at 520, and the left half
const F_LOW = [600, 570, 780, 720], F_LEFT = [270, 90, 518, 720], F_RIGHT = [522, 90, 790, 720];
// from the side: the hair below the height that matches 520 (632), the hair above it, the hair behind the ear
const S_LOW = [500, 690, 890, 1060], S_HIGH = [280, 90, 890, 560], S_BACK = [680, 495, 755, 690];
// the hair from the side just above that height, where it still hangs behind the ear; and from the front just above a cut that comes from 760 of the side (568)
const S_NEAR = [640, 560, 890, 600], F_NEAR = [640, 500, 760, 540];

test('CA-109: the view is a line of the list views; its paintings are kept on the device; it is not a card, and the engine and the screen do not name it', async () => {
  const D = lists(), sw = read(path.join(root, 'peluqueria', 'sw.js'));
  assert.ok(Array.isArray(D.views) && D.views.length >= 1, 'clients.js has no list of views');
  for (const own of D.views) {
    const v = own.like ? Object.assign({}, D.views.filter(w => w.id === own.like)[0], own) : own;   // a view may copy another one (spec estudio-fatia-19.md)
    assert.ok(!own.like || D.views.some(w => w.id === own.like && !w.like), own.id + ': copies a view that is not there');
    assert.ok(D.clients.some(c => c.id === v.of), v.id + ': the view is of nobody');
    assert.ok(!D.clients.some(c => c.id === v.id), v.id + ' is also in the list of clients');
    assert.ok(Array.isArray(v.label) && v.label.length === 3 && v.label.every(s => s && s.trim()), v.id + ': name in the three languages');
    for (const k of ['body', 'front']) assert.ok(v[k], v.id + ': no painting ' + k);
    for (const k of ['body', 'front', 'back', 'under', 'blink', 'oh', 'smile']) if (v[k]) for (const ext of ['.webp', '.png']) {
      assert.ok(fs.existsSync(path.join(dir, v[k] + ext)), v.id + ': missing painting ' + v[k] + ext);
      assert.ok(sw.includes("'estudio/" + v[k] + ext + "'"), 'sw.js does not keep ' + v[k] + ext);
    }
    for (const f of ['hair.js', 'studio.js', 'looks.js', 'wash.js', 'studio.css', 'index.html']) {
      const text = read(path.join(dir, f));
      assert.ok(!text.includes("'" + v.id + "'") && !text.includes('"' + v.id + '"'), f + ' names the view ' + v.id);
      for (const k of ['body', 'front']) assert.ok(!text.includes(v[k]), f + ' names the painting ' + v[k]);
    }
  }
  // what the engine keeps of a view is under names of its own: a name of its line written over loses what the line says
  const names = new Set(); for (const v of D.views) for (const k of Object.keys(v)) names.add(k);
  for (const f of ['hair.js', 'wash.js', 'studio.js']) {
    const over = []; read(path.join(dir, f)).replace(/\b(?:c|cur|w|o|to|from|v)\.([a-zA-Z]+)\s*=(?!=)/g, (m, k) => { if (names.has(k)) over.push(k); return m; });
    assert.deepEqual(over, [], f + ' writes over what the line of a view says');
  }
  const pg = await open();
  await viewsIn(pg);
  for (const v of D.views) {
    assert.equal(await pg.locator('.client-card[data-client="' + v.id + '"]').count(), 0, v.id + ' is a card of the choice');
    assert.ok(!(await S(pg, 'clients')).includes(v.id), v.id + ' is offered as a client');
    if (!v.flip) assert.ok((await S(pg, 'views')).ids.includes(v.id), 'the paintings of ' + v.id + ' did not come');   // a mirrored view is built at the reveal (spec estudio-fatia-19.md, RN-85)
    else assert.ok(!(await S(pg, 'views')).ids.includes(v.id), v.id + ' is built before any reveal');
  }
  clean(pg); await pg.context().close();
});

test('CA-96: the button to turn the head is there with tidy hair and nothing in the hand, with a name in the three languages; with braids too (seventeenth slice, RN-59); not with messy hair, a tool in the hand, or the boy', async () => {
  let pg = await chair('girl');
  await pg.waitForSelector('#turn:not([hidden])', { timeout: 5000 });
  assert.ok(await shown(pg, '#turn'), 'no button to turn the head');
  assert.equal(await label(pg, '#turn'), 'Virar a cabeça');
  assert.equal(await shown(pg, '#basin'), false, 'the basin and the turn are there together');
  await take(pg, 'scissors');
  assert.equal(await shown(pg, '#turn'), false, 'the button is there with a tool in the hand');
  await away(pg);
  assert.ok(await shown(pg, '#turn'), 'the button did not come back with the drawer');
  // braids in the hair: the head still turns (spec docs/specs/estudio-fatia-17.md, RN-59)
  await take(pg, 'braid');
  for (const y of [130, 215, 300, 385, 470, 555, 640, 725, 810, 880]) { await stroke(pg, [300, y], [750, y]); if ((await S(pg, 'plait')).full) break; }
  await pg.waitForFunction(() => window.__studio.plait().full, null, { timeout: 5000 }); await still(pg);
  await away(pg);
  assert.ok(await shown(pg, '#turn'), 'the button is not there with braids in the hair');
  await take(pg, 'braid');
  assert.equal(await shown(pg, '#turn'), false, 'the button is there with the braid in the hand');
  await away(pg);
  clean(pg); await pg.context().close();

  pg = await chair('girl', { messy: true });
  assert.equal(await shown(pg, '#turn'), false, 'the button is there with messy hair');
  await pg.context().close();

  pg = await chair('boy');
  assert.equal(await shown(pg, '#turn'), false, 'the boy has no painting from the side, and has the button');
  await pg.context().close();

  const names = new Set(['Virar a cabeça']);
  for (const l of ['en', 'es']) {
    pg = await chair('girl', lang(l));
    await pg.waitForSelector('#turn:not([hidden])', { timeout: 5000 });
    const n = await label(pg, '#turn'); assert.ok(n && n.trim(), 'no name in ' + l); names.add(n);
    await pg.context().close();
  }
  assert.equal(names.size, 3, 'the same name in two languages');
});

test('CA-97: one tap and she is seen from the side, at once; another tap and she is seen from the front', async () => {
  const pg = await chair('girl'), view = (await P(pg, () => window.StudioData.views))[0];
  const front = await P(pg, () => document.querySelector('#figure .body').currentSrc);
  // at once: in the same turn of the page as the tap
  const who = await P(pg, () => { document.getElementById('turn').click(); return window.__studio.who(); });
  assert.equal(who, view.id, 'the tap did not turn the head at once');
  await camera(pg);
  assert.equal(await S(pg, 'screen'), 'salon');
  assert.ok((await P(pg, () => document.querySelector('#figure .body').currentSrc)).includes(view.body), 'the body on the page is not the one from the side');
  assert.ok(await count(pg, ...S_BACK) > 150, 'no hair behind the ear');
  for (const sel of ['.tool[data-tool="scissors"]', '.tool[data-tool="clipper"]', '.tool[data-tool="tonic"]', '.tool[data-tool="dye"]', '#undo', '#done', '#turn']) assert.ok(await shown(pg, sel), sel + ' is not in sight from the side');
  assert.ok(await shown(pg, '.tool[data-tool="braid"]'), 'the braid is not in the drawer from the side (seventeenth slice, RN-55)');
  const back = await P(pg, () => { document.getElementById('turn').click(); return window.__studio.who(); });
  assert.equal(back, 'girl', 'the second tap did not turn her back');
  assert.equal(await P(pg, () => document.querySelector('#figure .body').currentSrc), front);
  clean(pg); await pg.context().close();
});

test('CA-98: from the side she has the skin and the colour of hair that were chosen', async () => {
  const pg = await chair('girl', { dots: ['.dot[data-skin="deep"]', '.dot[data-shade="black"]'] });
  const cheek = (await seen(pg, [430, 410, 480, 450])).c;
  assert.ok(cheek[0] < 150, 'the test did not get the dark skin from the front: ' + cheek);
  await turn(pg);
  const side = await seen(pg, [365, 440, 450, 515]), hair = await seen(pg, S_BACK), shirt = await seen(pg, [420, 830, 510, 920]);
  assert.ok(far(side.c, cheek) < 40, 'the cheek from the side ' + side.c + ' is not the skin of the front ' + cheek);
  assert.ok(Math.max(...hair.c) < 90, 'the hair from the side is not black: ' + hair.c);
  assert.ok(Math.min(...shirt.c) > 195, 'the shirt is not white any more: ' + shirt.c);
  clean(pg); await pg.context().close();
});

test('CA-112: from the side, whole: the skin of face, ear and neck is the one of the body, and the hair behind the ear has no hole', async () => {
  const pg = await chair('girl');
  await turn(pg);
  for (const box of [[365, 430, 450, 530], [595, 410, 622, 455], [500, 620, 560, 660]]) {
    const s = await seen(pg, box), b = await body(pg, box);
    assert.equal(s.n, s.all, 'not solid in ' + box);
    assert.ok(far(s.c, b) < 3, 'hair paint over the skin in ' + box + ': ' + s.c + ' and the body has ' + b);
  }
  const hair = await seen(pg, S_BACK);
  assert.equal(hair.n, hair.all, 'a hole in the hair behind the ear');
  assert.ok(hair.skin < hair.all * 0.01, 'skin in the hair behind the ear: ' + hair.skin + ' points');
  clean(pg); await pg.context().close();
});

test('CA-99: a cut made from the front is there from the side, at the height that matches; the other half stays whole', async () => {
  const pg = await chair('girl');
  const left = await count(pg, ...F_LEFT);
  await turn(pg);
  const low = await count(pg, ...S_LOW), high = await count(pg, ...S_HIGH), near = await count(pg, ...S_NEAR);
  assert.ok(low > 800 && near > 150, 'the test found little hair low from the side: ' + low + ', ' + near);
  await turn(pg);
  await clip(pg, [590, 520], [770, 520]);
  assert.ok(await count(pg, ...F_LOW) <= 3, 'the clipper did not cut from the front');
  assert.equal(await count(pg, ...F_LEFT), left, 'the cut changed the other half from the front');
  await turn(pg);
  assert.ok(await count(pg, ...S_LOW) <= 6, 'from the side there is still hair below the cut: ' + await count(pg, ...S_LOW) + ' cells of ' + low);
  assert.equal(await count(pg, ...S_HIGH), high, 'the hair above the cut changed from the side');
  assert.ok(await count(pg, ...S_NEAR) >= near * 0.85, 'from the side the hair was cut higher than the height that matches: ' + await count(pg, ...S_NEAR) + ' cells of ' + near + ' just above it');
  await turn(pg);
  assert.equal(await count(pg, ...F_LEFT), left, 'turning changed the other half');
  clean(pg); await pg.context().close();
});

test('CA-100: a cut made from the side is there from the front, on the right of the screen only', async () => {
  const pg = await chair('girl');
  const left = await count(pg, ...F_LEFT), box = [660, 610, 760, 720], was = await count(pg, ...box), top = await count(pg, 522, 90, 790, 480), near = await count(pg, ...F_NEAR);
  assert.ok(was > 40 && near > 100, 'the test found little hair low from the front: ' + was + ', ' + near);
  await turn(pg);
  await clip(pg, [600, 760], [900, 760]);
  assert.ok(await count(pg, 650, 810, 890, 1060) <= 3, 'the clipper did not cut from the side');
  await turn(pg);
  assert.ok(await count(pg, ...box) <= 3, 'from the front there is still hair below the cut: ' + await count(pg, ...box) + ' cells of ' + was);
  assert.equal(await count(pg, 522, 90, 790, 480), top, 'the hair above the cut changed from the front');
  assert.ok(await count(pg, ...F_NEAR) >= near * 0.85, 'from the front the hair was cut higher than the height that matches: ' + await count(pg, ...F_NEAR) + ' cells of ' + near + ' just above it');
  assert.equal(await count(pg, ...F_LEFT), left, 'the cut made from the side changed the half that the side does not show');
  clean(pg); await pg.context().close();
});

test('CA-101: turning and turning back without touching the hair changes nothing', async () => {
  const pg = await chair('girl');
  await clip(pg, [300, 450], [440, 450]);
  await clip(pg, [590, 560], [770, 560]);
  await turn(pg);
  await clip(pg, [716, 600], [722, 600]);   // a narrow cut from the side: narrower than what one column of the front stands for
  const side = [await count(pg), await count(pg, ...S_LOW), await count(pg, ...S_HIGH), await count(pg, 640, 560, 800, 720)];
  await turn(pg);
  const front = [await count(pg), await count(pg, ...F_LEFT), await count(pg, ...F_RIGHT)];
  await turn(pg);
  assert.deepEqual([await count(pg), await count(pg, ...S_LOW), await count(pg, ...S_HIGH), await count(pg, 640, 560, 800, 720)], side, 'the hair from the side changed at the first turn back');
  for (let i = 0; i < 2; i++) {
    await turn(pg);
    assert.deepEqual([await count(pg), await count(pg, ...F_LEFT), await count(pg, ...F_RIGHT)], front, 'the hair from the front changed at turn ' + (i + 1));
    await turn(pg);
    assert.deepEqual([await count(pg), await count(pg, ...S_LOW), await count(pg, ...S_HIGH), await count(pg, 640, 560, 800, 720)], side, 'the hair from the side changed at turn ' + (i + 1));
  }
  clean(pg); await pg.context().close();
});

test('CA-102: from the side the scissors cut little by little, and the hair falls', async () => {
  const pg = await chair('girl');
  await turn(pg);
  const box = [680, 880, 860, 1040], was = await count(pg, ...box), dropped = (await S(pg, 'stats')).dropped;
  await take(pg, 'scissors');
  await stroke(pg, [620, 820], [895, 820]);
  assert.ok(await count(pg, ...box) > was * 0.8, 'one pass of the scissors cut it all: ' + await count(pg, ...box) + ' cells of ' + was);
  await stroke(pg, [620, 820], [895, 820]);
  await stroke(pg, [620, 820], [895, 820]);
  assert.ok(await count(pg, ...box) <= 3, 'three passes did not cut: ' + await count(pg, ...box) + ' cells left');
  assert.ok((await S(pg, 'stats')).dropped > dropped, 'no hair fell');
  clean(pg); await pg.context().close();
});

test('CA-103: hair that the tonic grows back from the side has grown from the front', async () => {
  const pg = await chair('girl');
  await clip(pg, [590, 520], [770, 520]);
  const cut = await count(pg, ...F_LOW);
  await turn(pg);
  const low = await count(pg, ...S_LOW);
  await take(pg, 'tonic');
  for (let i = 0; i < 4; i++) { await stroke(pg, [520, 640], [880, 700]); await stroke(pg, [880, 760], [560, 700]); }
  await away(pg);
  assert.ok(await count(pg, ...S_LOW) > low + 300, 'the tonic grew nothing from the side');
  await turn(pg);
  assert.ok(await count(pg, ...F_LOW) > cut + 60, 'from the front the hair did not grow back: ' + await count(pg, ...F_LOW) + ' cells, ' + cut + ' after the cut');
  clean(pg); await pg.context().close();
});

test('CA-104: the dye and the water go with the head, for the half that the side shows', async () => {
  let pg = await chair('girl');
  await dye(pg, 'blue', [640, 300], [720, 600]);
  assert.ok(await S(pg, 'dyed') > 300, 'the dye did not take from the front');
  await take(pg, 'spray'); await stroke(pg, [300, 300], [700, 400]); await stroke(pg, [700, 500], [300, 500]); await away(pg);
  const wet = await S(pg, 'wet'); assert.ok(wet > 0, 'the spray did not wet the hair');
  await turn(pg);
  assert.ok(await S(pg, 'dyed') > 300, 'no dyed hair from the side');
  assert.equal(await S(pg, 'wet'), wet, 'the hair is not as wet from the side');
  // the spray and the dryer work from the side, and the front has the hair as wet as the side left it
  await take(pg, 'spray'); await stroke(pg, [600, 300], [860, 700]); await stroke(pg, [860, 800], [640, 500]); await away(pg);
  const wetter = await S(pg, 'wet'); assert.ok(wetter > wet, 'the spray did not wet the hair from the side');
  await turn(pg); assert.equal(await S(pg, 'wet'), wetter, 'the hair is not as wet from the front as the side left it');
  await turn(pg);
  await take(pg, 'dryer'); const q = await at(pg, 740, 600); await pg.mouse.move(q.x, q.y); await pg.mouse.down(); await pg.waitForTimeout(500); await pg.mouse.up(); await still(pg); await away(pg);
  const drier = await S(pg, 'wet'); assert.ok(drier < wetter, 'the dryer did not dry the hair from the side');
  await turn(pg); assert.equal(await S(pg, 'wet'), drier, 'the hair is not as dry from the front as the side left it');
  await turn(pg);
  await P(pg, () => window.__studio.wet(0));
  const blue = (await seen(pg, [705, 460, 780, 630])).c;
  assert.ok(blue[2] > blue[0] + 30, 'the hair from the side is not blue: ' + blue);
  clean(pg); await pg.context().close();

  pg = await chair('girl');
  await dye(pg, 'blue', [330, 300], [400, 600]);
  assert.ok(await S(pg, 'dyed') > 300, 'the dye did not take on the left');
  await turn(pg);
  assert.equal(await S(pg, 'dyed'), 0, 'dye of the half that the side does not show is seen from the side');
  await dye(pg, 'pink', [700, 460], [800, 820]);
  assert.ok(await S(pg, 'dyed') > 300, 'the dye did not take from the side');
  await turn(pg);
  assert.ok(await S(pg, 'dyed', ...F_RIGHT) > 150, 'dye put from the side is not there from the front');
  const left = await seen(pg, [330, 320, 400, 580]);
  assert.ok(left.c[2] > left.c[0] + 30, 'the blue of the other half is gone: ' + left.c);
  const right = await seen(pg, [650, 320, 720, 560]);
  assert.ok(right.c[0] > right.c[1] + 40, 'the hair on the right is not pink from the front: ' + right.c);
  clean(pg); await pg.context().close();
});

test('CA-105: undo takes back what was done in the view one is in', async () => {
  const pg = await chair('girl');
  await turn(pg);
  await clip(pg, [600, 960], [900, 960]);   // something to undo from the side, before anything comes from the front
  const whole = await count(pg);
  assert.equal(await P(pg, () => document.getElementById('undo').disabled), false, 'nothing to undo after a cut from the side');
  await turn(pg);
  const before = await count(pg);
  await clip(pg, [590, 560], [770, 560]);
  const cut = await count(pg);
  await turn(pg); await turn(pg);           // a look at the side and back
  assert.equal(await P(pg, () => document.getElementById('undo').disabled), false, 'a look at the side took the undo of the front away');
  await pg.click('#undo'); await still(pg);
  assert.equal(await count(pg), before, 'after a look at the side, undo did not bring back the cut made from the front');
  await clip(pg, [590, 560], [770, 560]);
  assert.equal(await count(pg), cut, 'the same cut again is not the same');
  await turn(pg);
  const carried = await count(pg);
  assert.ok(carried < whole - 300, 'the cut of the front did not come');
  assert.ok(await P(pg, () => document.getElementById('undo').disabled), 'undo is offered from the side for what was done there before the cut of the front came');
  await clip(pg, [620, 430], [880, 430]);
  assert.ok(await count(pg) < carried - 300, 'the clipper did not cut from the side');
  await pg.click('#undo'); await still(pg);
  assert.equal(await count(pg), carried, 'undo did not bring back exactly the cut made from the side');
  clean(pg); await pg.context().close();
});

test('CA-106: Done from the side shows her from the front, smiling, with the cut made from the side', async () => {
  const pg = await chair('girl');
  const box = [660, 610, 760, 720];
  await turn(pg);
  await clip(pg, [600, 760], [900, 760]);
  await pg.click('#done');
  await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.equal(await S(pg, 'who'), 'girl', 'the reveal is not from the front');
  assert.equal(await S(pg, 'face'), 'smile');
  assert.ok(await count(pg, ...box) <= 3, 'the cut made from the side is not in the reveal');
  clean(pg); await pg.context().close();
});

test('CA-107: a client who sits down again has the hair whole and of its colour, from the front and from the side', async () => {
  const pg = await chair('girl');
  const front = await count(pg);
  await turn(pg); const side = await count(pg); await turn(pg);
  await clip(pg, [590, 520], [770, 520]); await dye(pg, 'blue', [330, 300], [400, 600]);
  await turn(pg);
  await clip(pg, [620, 430], [880, 430]); await dye(pg, 'pink', [700, 240], [800, 400]);
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await sit(pg, 'girl');
  await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await camera(pg);
  assert.equal(await count(pg), front, 'the hair is not whole from the front');
  assert.equal(await S(pg, 'dyed'), 0, 'dye from the front');
  await turn(pg);
  assert.equal(await count(pg), side, 'the hair is not whole from the side');
  assert.equal(await S(pg, 'dyed'), 0, 'dye from the side');
  clean(pg); await pg.context().close();
});

test('CA-108: paintings of the side that never come: the salon opens, there is no button, nothing fails', async () => {
  const view = lists().views[0];
  const pg = await chair('girl', { block: new RegExp(view.body.replace(/[^a-z]+/g, '.') + '|' + view.front.replace(/[^a-z]+/g, '.')) });
  assert.deepEqual((await S(pg, 'views')).ids, ['girl-back'], 'a view whose paintings did not come is offered');   // the back has its own paintings, and is of the reveal only (docs/specs/estudio-fatia-20.md): no button comes with it
  assert.equal(await shown(pg, '#turn'), false, 'the button is there without the paintings');
  await clip(pg, [590, 520], [770, 520]);
  assert.ok(await count(pg, ...F_LOW) <= 3, 'the salon does not work without the paintings of the side');
  clean(pg); await pg.context().close();
});

test('CA-110: from the side the whole head is on the screen, the painting does not end in the air, and the button is clear of the face', async () => {
  for (const viewport of [{ width: 320, height: 480 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    const pg = await chair('girl', { viewport });
    const view = (await P(pg, () => window.StudioData.views))[0];
    await turn(pg);
    const a = await at(pg, 285, 90), b = await at(pg, 880, 600), end = await at(pg, 520, view.tall || 1400);
    const r = await P(pg, () => { const q = s => { const e = document.querySelector(s); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return b.height ? { l: b.left, t: b.top, r: b.right, b: b.bottom } : null; }; return { bar: q('#bar'), turn: q('#turn'), nav: q('.bolinho-nav') }; });
    const tag = viewport.width + ' x ' + viewport.height;
    assert.ok(a.x >= 0 && b.x <= viewport.width, tag + ': the head is cut at the sides: ' + a.x + ' to ' + b.x);
    assert.ok(a.y >= (r.nav ? r.nav.b : 0) - 1, tag + ': the top of the head is under the bar of the house');
    assert.ok(b.y <= r.bar.t + 1, tag + ': the chin is behind the buttons');
    assert.ok(end.y >= r.bar.t - 1, tag + ': the painting ends in the air, ' + Math.round(r.bar.t - end.y) + ' points above the buttons');
    const face = [await at(pg, 290, 220), await at(pg, 650, 600)];
    assert.ok(r.turn.r < face[0].x || r.turn.l > face[1].x || r.turn.b < face[0].y || r.turn.t > face[1].y, tag + ': the button is over the face');
    clean(pg); await pg.context().close();
  }
});

test('CA-111: turning with a cut and dye to take along is quick, on a slow device too', async () => {
  const pg = await chair('girl');
  await turn(pg); await turn(pg);   // the first turn of all dresses the view
  const time = async () => {
    await clip(pg, [590, 520 + Math.round(Math.random() * 60)], [770, 540]); await dye(pg, 'blue', [620, 250], [720, 480]);
    return P(pg, () => { const t = performance.now(); document.getElementById('turn').click(); return performance.now() - t; });
  };
  const quick = await time();
  assert.ok(quick <= 250, 'turning took ' + Math.round(quick) + ' ms');
  await camera(pg); await turn(pg);
  const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const slow = await time();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  assert.ok(slow <= 1000, 'on a processor four times slower turning took ' + Math.round(slow) + ' ms');
  clean(pg); await pg.context().close();
});

test('CA-113: hair that is gone from the front because nothing holds it any more is gone from the side too', async () => {
  for (const steps of [14, 80]) {
    const pg = await chair('girl');
    await clip(pg, [540, 420], [780, 640], steps);         // a slanting cut: the locks beside it, further out, fall without being cut
    assert.equal(await count(pg, 700, 610, 800, 780), 0, 'the test did not make the hair fall from the front');
    await turn(pg);
    const left = await count(pg, 780, 880, 890, 1060);
    assert.ok(left <= 6, 'a finger that moves in ' + steps + ' steps: ' + left + ' cells of hair hang from the side, below what is left from the front');
    clean(pg); await pg.context().close();
  }
  // a short cut high up, far from the edge of the hair: the locks further out, which the cut does not reach, fall too
  const pg = await chair('girl');
  await turn(pg); const was = await count(pg, 810, 420, 890, 1060); await turn(pg);
  await clip(pg, [640, 250], [660, 250]);
  assert.equal(await count(pg, 716, 330, 800, 780), 0, 'the test did not make the locks further out fall from the front');
  await turn(pg);
  const left = await count(pg, 810, 420, 890, 1060);
  assert.ok(was > 500 && left <= 6, 'the locks that fell from the front hang from the side: ' + left + ' cells of ' + was);
  clean(pg); await pg.context().close();
});

test('CA-114: a client who sits down again after leaving from the side has the hair whole from the side too', async () => {
  const pg = await chair('girl');
  const front = await count(pg);
  await turn(pg); const side = await count(pg);
  await clip(pg, [600, 760], [900, 760]); await dye(pg, 'pink', [700, 240], [800, 400]);   // done from the side only: nothing of it ever went to the front
  await P(pg, () => window.__studio.go('pick'));           // the house, or the Back of the phone
  await sit(pg, 'girl');
  await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await camera(pg);
  assert.equal(await count(pg), front, 'the hair is not whole from the front');
  await turn(pg);
  assert.equal(await count(pg), side, 'the hair from the side is the one the client before left');
  assert.equal(await S(pg, 'dyed'), 0, 'dye of the client before from the side');
  assert.ok(await P(pg, () => document.getElementById('undo').disabled), 'undo is offered for a gesture of the client before');
  clean(pg); await pg.context().close();
});

test('CA-115: dye that comes from the other view has an edge as smooth as dye put in this one, and dye is made again only where the other view changed', async () => {
  // the same slanting stroke of blue, made from the side and made from the front: how rough its edge is from the side
  let pg = await chair('girl');
  await turn(pg); await dye(pg, 'blue', [420, 200], [800, 900]);
  const own = await steps(pg, [300, 170, 900, 320]);
  await pg.context().close();
  pg = await chair('girl');
  await dye(pg, 'blue', [565, 200], [715, 640]); await turn(pg);
  const came = await steps(pg, [300, 170, 900, 320]);
  assert.ok(own.rows > 120 && came.rows > 120, 'the test found little blue hair: ' + own.rows + ', ' + came.rows + ' rows');
  assert.ok(came.jump <= own.jump + 0.08, 'the edge of the dye that came from the front is in steps: ' + came.jump.toFixed(2) + ' points a row, against ' + own.jump.toFixed(2) + ' for dye put from the side');
  await pg.context().close();
  // dye put from the side stays as it is when only the half that the side does not show is dyed from the front
  pg = await chair('girl');
  await turn(pg); await dye(pg, 'pink', [700, 300], [800, 820]);
  const was = await S(pg, 'dyed');
  await turn(pg); await dye(pg, 'blue', [330, 300], [400, 600]); await turn(pg);
  assert.equal(await S(pg, 'dyed'), was, 'the dye put from the side was made again because of the half that the side does not show');
  // and where the front did change it, only there
  const far = [690, 300, 830, 480], pink = await S(pg, 'dyed', ...far);
  assert.ok(pink > 300, 'the test found little pink far from the change: ' + pink);
  await turn(pg); await dye(pg, 'blue', [690, 560], [740, 620]); await turn(pg);
  assert.equal(await S(pg, 'dyed', ...far), pink, 'the dye put from the side was made again far from what the front changed');
  const top = await seen(pg, [730, 330, 790, 420]);
  assert.ok(top.c[0] > top.c[2] + 20, 'the pink put from the side, far from what the front changed, is gone: ' + top.c);
  clean(pg); await pg.context().close();
});

test('CA-116: while the paintings of the side are on their way there is no button, and nothing fails', async () => {
  const view = lists().views[0], held = [];
  const pg = await open({ wait: 'domcontentloaded', before: p => p.route(new RegExp(view.body.replace(/[^a-z]+/g, '.') + '|' + view.front.replace(/[^a-z]+/g, '.')), r => { held.push(r); }) });
  await sit(pg, 'girl');
  await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await camera(pg);
  await pg.waitForTimeout(600);
  assert.ok(held.length > 0, 'the test did not hold the paintings of the side');
  assert.equal((await S(pg, 'views')).settled, false);
  assert.equal(await shown(pg, '#turn'), false, 'the button is there before the paintings of the side have come');
  assert.equal(await P(pg, () => { document.getElementById('turn').click(); return window.__studio.who(); }), 'girl', 'the head turned without its paintings');
  for (const r of held.splice(0)) await r.continue();
  await pg.waitForFunction(() => window.__studio.views().settled, null, { timeout: 15000 });
  await pg.waitForSelector('#turn:not([hidden])', { timeout: 5000 });
  assert.notEqual(await turn(pg), 'girl', 'the head does not turn once the paintings have come');
  clean(pg); await pg.context().close();
});

