// Haircut module of the Peluqueria, second slice: the client arrives with messy hair and the comb tidies it
// (spec docs/specs/estudio-fatia-2.md, CA-1 to CA-12, CA-15, CA-16, CA-18 to CA-30; the comb asks for more than one pass
// since docs/specs/estudio-fatia-18.md, which says what changed here).
// Run: node --test peluqueria/teste/estudio-pente.test.js (from the root of the kids repository)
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
// the client in the chair, as it arrives: nothing is tidied here
async function sit(who, opts) {
  const pg = await open(opts);
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
  await still(pg);
  return pg;
}
const size = pg => P(pg, () => document.getElementById('client').getBoundingClientRect().width / 1040);
const shown = (pg, sel) => P(pg, s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; }, sel);
// the paint of a canvas of the client: the messy painting, or the hair under it
const paint = (pg, sel) => P(pg, s => { let t = 0; for (const c of document.querySelectorAll(s)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) t += d[i]; } return t; }, sel);
const mess = pg => paint(pg, '#client canvas.messy'), hair = pg => paint(pg, '#client canvas.hair'), fall = pg => paint(pg, '#client canvas.fx');
const dot = (pg, x, y) => P(pg, ([x, y]) => document.querySelector('#client canvas.messy').getContext('2d').getImageData(x, y, 1, 1).data[3], [x, y]);
async function swipe(pg, points, steps = 14) {
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
  await pg.mouse.up();
}
// the comb along a way until it is tidy there (spec docs/specs/estudio-fatia-18.md: a place asks for two passes, a knot
// for three, and a pass is 112 points of the way of the comb): there and back in one gesture, an odd number of times,
// so that the finger ends where the way ends
async function comb(pg, points, steps = 14) {
  let far = 0; for (let i = 1; i < points.length; i++) far += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  let legs = Math.max(3, Math.ceil(3.4 * 112 / Math.max(far, 1))); if (legs % 2 === 0) legs++;
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let k = 0; k < legs; k++) {
    if (k % 2 === 0) for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
    else for (let i = p.length - 2; i >= 0; i--) await pg.mouse.move(p[i].x, p[i].y, { steps });
  }
  await pg.mouse.up();
}
const take = async (pg, tool) => { await pg.click('.tool[data-tool="' + tool + '"]'); await still(pg); };
const clean = pg => { assert.deepEqual(pg.errors, [], 'errors on the page'); assert.deepEqual(pg.outside, [], 'asked something from outside'); };
const tools = pg => P(pg, () => [].filter.call(document.querySelectorAll('.tool'), b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map(b => b.getAttribute('data-tool')));
// where the messy hair is solid, and the box that holds all of it, for each client
const MESS = {
  girl: { solid: [[330, 450], [720, 450], [520, 150]], box: [208, 31, 828, 751], rows: [60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720], x0: 210, x1: 830 },
  boy: { solid: [[520, 200], [620, 150], [700, 200]], box: [292, 46, 778, 367], rows: [60, 110, 160, 210, 260, 310, 360], x0: 290, x1: 780 }
};
// the comb all over the messy hair: rows from side to side, again and again until the hair is tidy (it asks for more
// than one pass: spec docs/specs/estudio-fatia-18.md)
async function combAll(pg, who) {
  const m = MESS[who];
  for (let turn = 0; turn < 6 && await S(pg, 'messy'); turn++) for (const y of m.rows) {
    if (!await S(pg, 'messy')) break;
    await swipe(pg, [[m.x0, y], [m.x1, y]], 10);
  }
}

test('CA-1: the card of each client shows the client as it arrives, with the messy hair over the rest', async () => {
  const pg = await open();
  const cards = await P(pg, () => [].map.call(document.querySelectorAll('.client-card'), b => {
    const pics = [].filter.call(b.querySelectorAll('img'), i => i.complete && i.naturalWidth > 0).map(i => (i.currentSrc || i.src).replace(/^.*\//, '').replace(/\.\w+$/, ''));
    return { id: b.getAttribute('data-client'), pics };
  }));
  assert.ok(cards.length >= 2);
  const want = { girl: 'long-messy', boy: 'coily-messy' };
  for (const c of cards) assert.equal(c.pics[c.pics.length - 1], want[c.id], c.id + ': the last picture of the card is not the messy hair: ' + c.pics.join(', '));
  clean(pg); await pg.context().close();
});

test('CA-2: a client who has just sat down is messy: the messy painting over the whole hair, and only the comb in the drawer, with a name in the three languages, pulsing', async () => {
  const names = {};
  for (const lang of ['pt', 'en', 'es']) {
    const pg = await sit('girl', { query: '&idioma=' + lang, before: p => p.addInitScript(l => { try { localStorage.setItem('bolinho:idioma', l); } catch (e) {} }, lang) });
    assert.equal(await S(pg, 'messy'), true, 'the client is not messy');
    assert.deepEqual(await tools(pg), ['comb', 'spray', 'dryer'], lang + ': the drawer of a messy client');
    names[lang] = await P(pg, () => document.querySelector('.tool[data-tool="comb"]').getAttribute('aria-label'));
    assert.ok(names[lang] && names[lang].trim(), lang + ': the comb has no name');
    if (lang === 'pt') {
      assert.ok(await shown(pg, '#client canvas.messy'), 'the messy painting is not in sight');
      for (const p of MESS.girl.solid) assert.ok(await dot(pg, p[0], p[1]) > 200, 'no messy hair at ' + p);
      assert.ok(await S(pg, 'count') > 3000, 'the hair under the mess is not whole');
      for (const sel of ['#undo', '#done', '#putaway']) assert.equal(await shown(pg, sel), false, sel + ' is in sight with messy hair');
      assert.ok(await P(pg, () => document.querySelector('.tool[data-tool="comb"]').classList.contains('nudge')), 'the comb does not pulse');
      assert.equal(await S(pg, 'tool'), null);
      clean(pg);
    }
    await pg.context().close();
  }
  assert.equal(names.pt, 'Pente'); assert.equal(names.en, 'Comb'); assert.equal(names.es, 'Peine');
});

test('CA-3: with messy hair and nothing in the hand, the finger changes nothing', async () => {
  const pg = await sit('girl');
  const m = await mess(pg), h = await hair(pg);
  await swipe(pg, [[250, 450], [800, 450]]); await swipe(pg, [[360, 150], [680, 150]]);
  assert.equal(await mess(pg), m, 'the bare finger changed the messy hair');
  assert.equal(await hair(pg), h, 'the bare finger changed the hair');
  assert.equal(await S(pg, 'messy'), true);
  clean(pg); await pg.context().close();
});

test('CA-4: taking the comb hides the drawer, shows "put away", brings the client closer and keeps the whole mess on the screen', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who);
    const far = await size(pg);
    await take(pg, 'comb');
    assert.equal(await S(pg, 'tool'), 'comb');
    assert.deepEqual(await tools(pg), [], who + ': the drawer is still in sight');
    assert.ok(await shown(pg, '#putaway'), who + ': no "put away"');
    for (const sel of ['#undo', '#done']) assert.equal(await shown(pg, sel), false, sel + ' is in sight');
    assert.ok(await size(pg) >= far * 1.25, who + ': the client did not get bigger: ' + far + ' to ' + await size(pg));
    const b = MESS[who].box, a = await at(pg, b[0], b[1]), z = await at(pg, b[2], b[3]);
    const top = await P(pg, () => { const n = document.querySelector('.bolinho-nav'), r = n && !n.hidden ? n.getBoundingClientRect() : null; return r && r.height ? r.bottom : 0; });
    const bar = await P(pg, () => document.getElementById('putaway').getBoundingClientRect().top);
    assert.ok(a.x >= 0 && a.y >= top - 0.5 && z.x <= 390 + 0.5 && z.y <= bar + 0.5, who + ': the mess does not fit: ' + JSON.stringify([a, z, top, bar]));
    await pg.click('#putaway'); await still(pg);
    assert.deepEqual(await tools(pg), ['comb', 'spray', 'dryer']);
    assert.ok(Math.abs(await size(pg) - far) < 0.002, who + ': the camera did not go back');
    clean(pg); await pg.context().close();
  }
});

test('CA-5: the comb tidies where it passes and only there; the hair under it does not change and nothing falls', async () => {
  const pg = await sit('girl');
  await take(pg, 'comb');
  const m = await mess(pg), h = await hair(pg);
  await comb(pg, [[300, 450], [380, 450]]);
  assert.ok(await dot(pg, 340, 450) < 20, 'the mess is still there where the comb passed: ' + await dot(pg, 340, 450));
  assert.ok(await dot(pg, 720, 450) > 200, 'the mess went away where the comb did not pass');
  assert.ok(await dot(pg, 520, 150) > 200, 'the mess went away on top, where the comb did not pass');
  const now = await mess(pg);
  assert.ok(now < m * 0.97 && now > m * 0.6, 'the comb took ' + Math.round(100 - 100 * now / m) + ' % of the mess');
  assert.equal(await hair(pg), h, 'the comb changed the hair under the mess');
  assert.equal(await fall(pg), 0, 'something falls');
  assert.equal(await S(pg, 'undoable'), 0, 'combing can be undone');
  assert.equal(await S(pg, 'messy'), true);
  assert.equal(await S(pg, 'face'), 'calm');
  clean(pg); await pg.context().close();
});

test('CA-6: the little hand shows where to comb until the first pass, and the comb is drawn at the finger while it is on the screen', async () => {
  const pg = await sit('girl');
  assert.equal(await shown(pg, '#guide'), false, 'the little hand is seen with nothing in the hand');
  await take(pg, 'comb');
  assert.ok(await shown(pg, '#guide'), 'no little hand with the comb in the hand');
  const g = await P(pg, () => { const q = document.getElementById('guide').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
  const b = MESS.girl.box, a = await at(pg, b[0], b[1]), z = await at(pg, b[2], b[3]);
  assert.ok(g.x > a.x && g.x < z.x && g.y > a.y && g.y < z.y, 'the little hand is not over the messy hair');
  const p = await at(pg, 340, 380), q = await at(pg, 340, 540);   // a whole pass of the comb, down the lock, with mess under its middle all the way (spec estudio-fatia-18.md, RN-75)
  await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.move(q.x, q.y, { steps: 10 });
  assert.equal(await shown(pg, '#guide'), false, 'the little hand stayed after the first pass');
  assert.ok(await shown(pg, '#hand .comb'), 'the comb is not drawn at the finger');
  assert.equal(await shown(pg, '#hand .scissors'), false, 'the scissors are drawn with the comb in the hand');
  const hand = await P(pg, () => { const r = document.getElementById('hand').getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }; });
  assert.ok(q.x >= hand.x0 && q.x <= hand.x1 && q.y >= hand.y0 && q.y <= hand.y1, 'the comb is not where the finger is');
  await pg.mouse.up();
  assert.equal(await shown(pg, '#hand'), false, 'the comb stayed on the screen after the finger left');
  clean(pg); await pg.context().close();
});

test('CA-7: combing almost everything tidies the rest, the client smiles and gets calm again, and the drawer comes back with scissors, tonic, undo and done, without the comb', async () => {
  const pg = await sit('girl');
  const h = await hair(pg);
  await take(pg, 'comb');
  await combAll(pg, 'girl');
  assert.equal(await S(pg, 'messy'), false, 'the hair is still messy after the comb passed all over it');
  assert.equal(await S(pg, 'face'), 'smile', 'the client does not smile when the hair gets tidy');
  await pg.waitForFunction(() => !window.__studio.tool(), null, { timeout: 2000 });
  await still(pg);
  assert.deepEqual(await tools(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid'], 'the drawer of a tidy client');
  for (const sel of ['#undo', '#done']) assert.ok(await shown(pg, sel), sel + ' is not in sight');
  assert.equal(await shown(pg, '#putaway'), false);
  assert.ok(await P(pg, () => document.querySelector('.tool[data-tool="scissors"]').classList.contains('nudge')), 'the scissors do not pulse');
  await pg.waitForFunction(() => { const c = document.querySelector('#client canvas.messy'), s = getComputedStyle(c); return +s.opacity < 0.05 || s.visibility === 'hidden' || s.display === 'none'; }, null, { timeout: 3000 });
  assert.equal(await hair(pg), h, 'the hair under the mess changed');
  await pg.waitForFunction(() => window.__studio.face() === 'calm', null, { timeout: 4000 });
  // from here on it is the first slice: the scissors cut
  const whole = await S(pg, 'count');
  await take(pg, 'scissors');
  assert.ok(await shown(pg, '#guide'), 'no little hand for the scissors after the comb');
  for (let i = 0; i < 3; i++) { await swipe(pg, [[250, 460], [470, 460]]); await pg.waitForFunction(() => !window.__studio.busy()); }
  assert.ok(await S(pg, 'count') < whole - 500, 'the scissors do not cut after the comb');
  clean(pg); await pg.context().close();
});

test('CA-8: combing a piece and putting the comb away keeps the piece combed and the drawer with the comb only', async () => {
  const pg = await sit('girl');
  await take(pg, 'comb');
  await comb(pg, [[300, 450], [380, 450]]);
  await rest(pg);                                         // a wisp that hung from the combed piece takes a moment to go (RN-18)
  const m = await mess(pg);
  await pg.click('#putaway'); await still(pg);
  assert.deepEqual(await tools(pg), ['comb', 'spray', 'dryer']);
  assert.equal(await S(pg, 'messy'), true);
  assert.equal(await mess(pg), m, 'putting the comb away changed the mess');
  assert.ok(await dot(pg, 340, 450) < 20);
  assert.equal(await P(pg, () => document.querySelector('.tool[data-tool="comb"]').classList.contains('nudge')), false, 'the comb still pulses after it was taken');
  clean(pg); await pg.context().close();
});

test('CA-9 and CA-10: undo brings a cut back and not the mess; back to cutting keeps the hair tidy; the client chosen again sits messy', async () => {
  const pg = await sit('girl');
  await take(pg, 'comb'); await combAll(pg, 'girl');
  await pg.waitForFunction(() => !window.__studio.tool()); await still(pg);
  const whole = await S(pg, 'count');
  await take(pg, 'scissors');
  for (let i = 0; i < 3; i++) { await swipe(pg, [[250, 460], [470, 460]]); await pg.waitForFunction(() => !window.__studio.busy()); }
  await pg.click('#putaway'); await still(pg);
  assert.ok(await S(pg, 'count') < whole - 500);
  while (await S(pg, 'undoable')) await pg.click('#undo');
  assert.equal(await S(pg, 'count'), whole, 'undo did not bring the cut back');
  assert.equal(await S(pg, 'messy'), false, 'undo brought the mess back');
  assert.deepEqual(await tools(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid']);
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.equal(await shown(pg, '#client canvas.messy'), false, 'the mess is seen at the reveal');
  await pg.click('#more'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await still(pg);
  assert.equal(await S(pg, 'messy'), false, 'back to cutting made the hair messy');
  assert.deepEqual(await tools(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid']);
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="girl"]'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await still(pg);
  assert.equal(await S(pg, 'messy'), true, 'the client chosen again is not messy');
  assert.deepEqual(await tools(pg), ['comb', 'spray', 'dryer']);
  assert.ok(await shown(pg, '#client canvas.messy'));
  for (const p of MESS.girl.solid) assert.ok(await dot(pg, p[0], p[1]) > 200, 'no messy hair at ' + p + ' the second time');
  clean(pg); await pg.context().close();
});

test('CA-11: the boy with coily hair sits messy too, the comb tidies it and then the scissors cut', async () => {
  const pg = await sit('boy');
  assert.equal(await S(pg, 'messy'), true);
  assert.deepEqual(await tools(pg), ['comb', 'spray', 'dryer']);
  for (const p of MESS.boy.solid) assert.ok(await dot(pg, p[0], p[1]) > 200, 'no messy hair at ' + p);
  const h = await hair(pg);
  await take(pg, 'comb');
  await comb(pg, [[600, 150], [640, 150]]);
  assert.ok(await dot(pg, 620, 150) < 20 && await S(pg, 'messy'), 'one pass does not tidy there, or tidies everything');
  await combAll(pg, 'boy');
  assert.equal(await S(pg, 'messy'), false);
  await pg.waitForFunction(() => !window.__studio.tool()); await still(pg);
  assert.equal(await hair(pg), h);
  assert.deepEqual(await tools(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye']);
  const whole = await S(pg, 'count');
  await take(pg, 'scissors');
  for (let i = 0; i < 3; i++) { await swipe(pg, [[360, 100], [680, 100]]); await pg.waitForFunction(() => !window.__studio.busy()); }
  assert.ok(await S(pg, 'count') < whole - 100, 'the scissors do not cut the coily hair after the comb: ' + whole + ' -> ' + await S(pg, 'count'));   // three passes over the top take about 200 cells
  clean(pg); await pg.context().close();
});

test('CA-12: on small and lying screens the comb of the drawer and "put away" are whole, big enough and clear of the navigation bar', async () => {
  for (const [w, h] of [[320, 568], [390, 844], [844, 390]]) {
    const pg = await sit('girl', { viewport: { width: w, height: h } });
    const check = async (where, sel) => {
      const r = await P(pg, s => {
        const e = document.querySelector(s), b = e.getBoundingClientRect(), n = document.querySelector('.bolinho-nav'), q = n && !n.hidden ? n.getBoundingClientRect() : null;
        return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom, nav: q && q.height ? { x0: q.left, y0: q.top, x1: q.right, y1: q.bottom } : null };
      }, sel);
      assert.ok(r.x0 >= 0 && r.y0 >= 0 && r.x1 <= w + 0.5 && r.y1 <= h + 0.5, where + ': ' + sel + ' is cut by the screen');
      assert.ok(r.x1 - r.x0 >= 44 && r.y1 - r.y0 >= 44, where + ': ' + sel + ' is too small to touch');
      if (r.nav) assert.ok(r.x0 >= r.nav.x1 || r.y0 >= r.nav.y1 || r.x1 <= r.nav.x0, where + ': ' + sel + ' is under the navigation bar');
    };
    await check(w + '×' + h + ' drawer', '.tool[data-tool="comb"]');
    await take(pg, 'comb');
    await check(w + '×' + h + ' comb in hand', '#putaway');
    const b = MESS.girl.box, a = await at(pg, b[0], b[1]), z = await at(pg, b[2], b[3]), bar = await P(pg, () => document.getElementById('putaway').getBoundingClientRect().top);
    assert.ok(a.x >= -0.5 && a.y >= -0.5 && z.x <= w + 0.5 && z.y <= bar + 0.5, w + '×' + h + ': the mess does not fit with the comb in the hand');
    clean(pg); await pg.context().close();
  }
});

test('CA-15: a long gesture of the comb keeps the work of each move under 8 ms on average', async () => {
  const pg = await sit('girl');
  await take(pg, 'comb');
  // a gesture that stays on one side, so the hair does not get tidy in the middle of it
  const pts = []; for (let i = 0; i < 10; i++) pts.push([i % 2 ? 400 : 230, 300 + i * 12]);
  await swipe(pg, pts, 20);
  assert.equal(await S(pg, 'messy'), true, 'the gesture of the measure tidied everything');
  const s = await S(pg, 'stats');
  assert.ok(s.moves >= 100, 'few moves measured: ' + s.moves);
  assert.ok(s.work / s.moves < 8, 'the work of a move takes ' + (s.work / s.moves).toFixed(2) + ' ms on average');
  clean(pg); await pg.context().close();
});

test('CA-16: a device that cannot open WebP gets the PNG copy of the messy hair and the comb works', async () => {
  const pg = await sit('girl', { before: p => p.route('**/*.webp', r => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })) });
  assert.equal(await S(pg, 'messy'), true);
  for (const p of MESS.girl.solid) assert.ok(await dot(pg, p[0], p[1]) > 200, 'no messy hair at ' + p + ' from the PNG copy');
  await take(pg, 'comb');
  await comb(pg, [[300, 450], [380, 450]]);
  assert.ok(await dot(pg, 340, 450) < 20);
  await combAll(pg, 'girl');
  assert.equal(await S(pg, 'messy'), false);
  await pg.context().close();
});

test('CA-18: a messy painting that never arrives does not take the client away: she sits with tidy hair and the scissors cut', async () => {
  const pg = await open({ before: p => p.route('**/long-messy.*', r => r.abort()) });
  assert.deepEqual(await P(pg, () => [].filter.call(document.querySelectorAll('.client-card'), b => !b.hidden && b.getBoundingClientRect().width > 0).map(b => b.getAttribute('data-client'))), ['girl', 'boy']);
  await pg.click('.client-card[data-client="girl"]');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon' && window.__studio.who() === 'girl'); await still(pg);
  assert.equal(await S(pg, 'messy'), false, 'she sits messy without her messy painting');
  assert.equal(await mess(pg), 0, 'something is painted as mess');
  assert.deepEqual(await tools(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid']);
  await take(pg, 'scissors');
  for (let i = 0; i < 3; i++) { await swipe(pg, [[240, 560], [440, 560]]); await pg.waitForFunction(() => !window.__studio.busy()); }
  assert.ok(await S(pg, 'undoable') >= 1, 'the scissors do not cut her hair');
  await pg.click('#putaway'); await still(pg);
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="boy"]');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon' && window.__studio.who() === 'boy'); await still(pg);
  assert.equal(await S(pg, 'messy'), true, 'the boy lost his mess too');
  assert.deepEqual(await tools(pg), ['comb', 'spray', 'dryer']);
  assert.ok(pg.errors.every(e => /long-messy|Failed to load resource/.test(e)), 'errors on the page: ' + pg.errors.join(' | '));
  await pg.context().close();
});

// a touch on the empty background, beside the hair: a point of the painting with no hair and no mess
const tap = async (pg, x, y) => { const p = await at(pg, x, y); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.move(p.x + 3, p.y + 2, { steps: 3 }); await pg.mouse.up(); };

test('CA-19: the little hand stays after a touch outside the hair, and does not show with the tonic', async () => {
  const pg = await sit('girl');
  await take(pg, 'comb');
  assert.ok(await shown(pg, '#guide'), 'no little hand with the comb in the hand');
  const m = await mess(pg);
  assert.ok(await dot(pg, 230, 840) < 5 && await S(pg, 'alpha', 230, 840) < 5, 'the place of the touch has hair: choose another one');
  await tap(pg, 230, 840);
  assert.equal(await mess(pg), m, 'the touch beside the hair combed something');
  assert.ok(await shown(pg, '#guide'), 'the little hand left with a touch outside the hair');
  await comb(pg, [[300, 450], [380, 450]]);
  assert.equal(await shown(pg, '#guide'), false, 'the little hand stayed after the comb took mess away');
  await combAll(pg, 'girl');
  await pg.waitForFunction(() => !window.__studio.messy() && !window.__studio.tool()); await still(pg);
  // tidy hair: the tonic first shows no hand; the scissors show it, and a touch beside the hair keeps it
  await take(pg, 'tonic');
  assert.equal(await shown(pg, '#guide'), false, 'the little hand shows with the tonic, which has nothing to do on whole hair');
  await pg.click('#putaway'); await still(pg);
  await take(pg, 'scissors');
  assert.ok(await shown(pg, '#guide'), 'no little hand with the scissors in the hand');
  assert.ok(await S(pg, 'alpha', 230, 840) < 5, 'the place of the touch has hair: choose another one');
  await tap(pg, 230, 840);
  assert.equal(await S(pg, 'undoable'), 0, 'the touch beside the hair cut something');
  assert.ok(await shown(pg, '#guide'), 'the little hand left with a touch outside the hair');
  for (let i = 0; i < 3 && !await S(pg, 'undoable'); i++) { await swipe(pg, [[240, 560], [440, 560]]); await pg.waitForFunction(() => !window.__studio.busy()); }
  assert.ok(await S(pg, 'undoable') >= 1, 'the gesture of the test cut nothing');
  assert.equal(await shown(pg, '#guide'), false, 'the little hand stayed after the first cut');
  clean(pg); await pg.context().close();
});

test('CA-20: on lying and short screens the painting of the client goes down to the bottom edge of the screen, in the salon and in the reveal, with the head whole', async () => {
  const HEAD = [300, 70, 740, 640];
  for (const [w, h] of [[844, 390], [640, 360], [568, 320], [320, 480]]) {
    const pg = await sit('girl', { viewport: { width: w, height: h } });
    const check = async where => {
      const end = await at(pg, 0, 1400), a = await at(pg, HEAD[0], HEAD[1]), z = await at(pg, HEAD[2], HEAD[3]);
      const r = await P(pg, () => {
        const seen = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; };
        const nav = document.querySelector('.bolinho-nav');
        return { top: Math.min.apply(null, [].filter.call(document.querySelectorAll('#bar button'), seen).map(e => e.getBoundingClientRect().top)), nav: nav && seen(nav) ? nav.getBoundingClientRect().bottom : 0 };
      });
      assert.ok(end.y >= h - 0.5, w + '×' + h + ' ' + where + ': the client ends in the air, ' + Math.round(h - end.y) + ' px above the bottom of the screen');
      assert.ok(a.x >= 0 && a.y >= r.nav - 0.5 && z.x <= w && z.y <= r.top + 0.5, w + '×' + h + ' ' + where + ': the head is not whole: ' + JSON.stringify([a, z, r]));
    };
    await check('salon, messy hair');
    await S(pg, 'tidy'); await pg.waitForFunction(() => !window.__studio.messy()); await still(pg);
    await check('salon, tidy hair');
    await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal'); await still(pg);
    await check('reveal');
    clean(pg); await pg.context().close();
  }
});

test('CA-21: four clients and the dice fit on the choice screen, whole, apart and clear of the navigation bar, without scrolling', async () => {
  // two more clients, copies of the two of the list with other names
  const more = "\n(function () { var c = window.StudioData.clients, i = 0, o, k; while (c.length < 4) { o = {}; for (k in c[i]) o[k] = c[i][k]; o.id = 'copy' + c.length; c.push(o); i++; } })();";
  for (const [w, h] of [[320, 568], [390, 844], [320, 480], [844, 390], [640, 360], [568, 320]]) {
    const pg = await open({ viewport: { width: w, height: h }, before: p => p.route('**/estudio/clients.js', async r => { const res = await r.fetch(); r.fulfill({ response: res, body: await res.text() + more }); }) });
    const r = await P(pg, () => {
      const box = e => { const b = e.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom, id: e.id || e.getAttribute('data-client') }; };
      const nav = document.querySelector('.bolinho-nav');
      return { list: [].map.call(document.querySelectorAll('.client-card, #draw'), box), nav: nav ? box(nav) : null, scroll: document.documentElement.scrollHeight - innerHeight };
    });
    const where = w + '×' + h;
    assert.equal(r.list.length, 5, where + ': ' + r.list.length + ' buttons on the choice');
    for (const b of r.list) {
      assert.ok(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= w + 0.5 && b.y1 <= h + 0.5, where + ': ' + b.id + ' is cut by the screen');
      assert.ok(b.x1 - b.x0 >= 60 && b.y1 - b.y0 >= 60, where + ': ' + b.id + ' is too small to touch');
      if (r.nav) assert.ok(b.x0 >= r.nav.x1 || b.y0 >= r.nav.y1 || b.x1 <= r.nav.x0, where + ': ' + b.id + ' is under the navigation bar');
      for (const o of r.list) if (o !== b) assert.ok(b.x1 <= o.x0 + 0.5 || o.x1 <= b.x0 + 0.5 || b.y1 <= o.y0 + 0.5 || o.y1 <= b.y0 + 0.5, where + ': ' + b.id + ' is over ' + o.id);
    }
    assert.ok(r.scroll <= 1, where + ': the choice scrolls');
    await pg.click('.client-card[data-client="copy3"]');
    await pg.waitForFunction(() => window.__studio.screen() === 'salon' && window.__studio.who() === 'copy3');
    clean(pg); await pg.context().close();
  }
});

test('CA-22: the little hand of the comb and the one of the scissors never cover the eyes, the nose or the mouth of the client, upright or lying', async () => {
  const FEATURES = [396, 345, 640, 500];                   // eyes, nose and mouth, in points of the painting (estudio-rosto.test.js)
  for (const tool of ['comb', 'scissors']) for (const [w, h] of [[390, 844], [320, 568], [844, 390], [568, 320]]) for (const who of ['girl', 'boy']) {
    const pg = await sit(who, { viewport: { width: w, height: h } });
    if (tool === 'scissors') { await S(pg, 'tidy'); await pg.waitForFunction(() => !window.__studio.messy()); await still(pg); }
    await take(pg, tool);
    assert.ok(await shown(pg, '#guide'), 'no little hand with the ' + tool + ' in the hand');
    const a = await at(pg, FEATURES[0], FEATURES[1]), z = await at(pg, FEATURES[2], FEATURES[3]);
    for (let i = 0; i < 12; i++) {                         // all along its swing
      const g = await P(pg, () => { const q = document.getElementById('guide').getBoundingClientRect(); return { x0: q.left, y0: q.top, x1: q.right, y1: q.bottom }; });
      assert.ok(g.x1 <= a.x || g.x0 >= z.x || g.y1 <= a.y || g.y0 >= z.y, w + '×' + h + ' ' + who + ', ' + tool + ': the little hand is over the face: ' + JSON.stringify([g, a, z]));
      await pg.waitForTimeout(130);
    }
    // and the place it points at (the middle of its swing) has hair, with the hand whole on the screen
    const c = await P(pg, () => { const g = document.getElementById('guide'), q = g.getBoundingClientRect(), o = g.offsetParent.getBoundingClientRect(), b = document.getElementById('client').getBoundingClientRect(), k = b.width / 1040; return { x: (o.left + parseFloat(g.style.left) - b.left) / k, y: (o.top + parseFloat(g.style.top) - b.top) / k, top: q.top, bottom: q.bottom }; });
    const under = tool === 'comb' ? await dot(pg, Math.round(c.x), Math.round(c.y)) : await S(pg, 'alpha', c.x, c.y);
    assert.ok(under > 100, w + '×' + h + ' ' + who + ', ' + tool + ': the little hand is not over hair (' + Math.round(c.x) + ', ' + Math.round(c.y) + ')');
    assert.ok(c.top >= 0 && c.bottom <= h, w + '×' + h + ' ' + who + ', ' + tool + ': the little hand is cut by the screen');
    clean(pg); await pg.context().close();
  }
});

test('CA-23: the little hand of the scissors leaves at the first cut, with the finger still on the screen', async () => {
  const pg = await sit('girl');
  await S(pg, 'tidy'); await pg.waitForFunction(() => !window.__studio.messy()); await still(pg);
  await take(pg, 'scissors');
  assert.ok(await shown(pg, '#guide'), 'no little hand with the scissors in the hand');
  const h = await hair(pg), a = await at(pg, 250, 560), b = await at(pg, 450, 560);
  await pg.mouse.move(a.x, a.y); await pg.mouse.down();
  await pg.mouse.move(b.x, b.y, { steps: 14 });
  await pg.waitForFunction(() => !window.__studio.busy());
  assert.ok(await hair(pg) < h, 'the gesture of the test cut nothing');
  assert.equal(await S(pg, 'undoable'), 0, 'the gesture ended before the finger left the screen');
  assert.equal(await shown(pg, '#guide'), false, 'the little hand is still there while the scissors are already cutting');
  await pg.mouse.up();
  assert.equal(await shown(pg, '#guide'), false, 'the little hand came back when the finger left');
  clean(pg); await pg.context().close();
});

test('CA-24: the rest tidies by itself when 80 % of the mess is combed: not sooner, not later', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who), m = MESS[who];
    await take(pg, 'comb');
    let last = 1, done = false;
    for (let turn = 0; turn < 6 && !done; turn++) for (const y of m.rows) {   // the hair asks for more than one pass (spec estudio-fatia-18.md)
      for (let x = m.x0; x < m.x1 && !done; x += 60) {
        await swipe(pg, [[x, y], [Math.min(x + 60, m.x1), y]], 3);
        if (!await S(pg, 'messy')) done = true; else last = await S(pg, 'mess');
      }
      if (done) break;
    }
    assert.ok(done, who + ': the hair is still messy after the comb passed all over it');
    // the last look before it tidied: a little more than 20 % of the mess was still there
    assert.ok(last > 0.19, who + ': the hair was still messy with only ' + Math.round(last * 100) + ' % of the mess left');
    assert.ok(last < 0.30, who + ': the hair tidied by itself with ' + Math.round(last * 100) + ' % of the mess still there');
    clean(pg); await pg.context().close();
  }
});

test('CA-25: the comb pulses and its little hand shows once in a visit: the next client sits messy without them', async () => {
  const pg = await sit('girl');
  assert.ok(await P(pg, () => document.querySelector('.tool[data-tool="comb"]').classList.contains('nudge')), 'the comb of the first client does not pulse');
  await take(pg, 'comb');
  assert.ok(await shown(pg, '#guide'), 'no little hand for the first client');
  await comb(pg, [[300, 450], [380, 450]]);
  await pg.click('#putaway'); await still(pg);
  await S(pg, 'go', 'pick'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="boy"]');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon' && window.__studio.who() === 'boy'); await still(pg);
  assert.equal(await S(pg, 'messy'), true, 'the second client is not messy');
  assert.deepEqual(await tools(pg), ['comb', 'spray', 'dryer']);
  assert.equal(await P(pg, () => document.querySelector('.tool[data-tool="comb"]').classList.contains('nudge')), false, 'the comb pulses again for the second client');
  await take(pg, 'comb');
  assert.equal(await shown(pg, '#guide'), false, 'the little hand shows again for the second client');
  const before = await mess(pg);
  await comb(pg, [[420, 200], [620, 200]]);
  assert.ok(await mess(pg) < before, 'the comb does not work on the second client');
  clean(pg); await pg.context().close();
});

// the pieces of mess on the screen that touch no tidy hair: how many have 40 points of clear paint (above 60 of 255) or
// more, and the biggest. What makes one piece is paint above `link` that touches: 60, only paint as clear as the piece
// itself; 20, also the faint paint that the eye still sees between two clear parts
const loose = (pg, link = 60) => P(pg, link => {
  const W = 1040, H = 1400, q = s => document.querySelector(s), al = cv => cv.getContext('2d').getImageData(0, 0, W, H).data;
  const m = al(q('#client canvas.messy')), f = al(q('#client canvas.hair.front')), b = al(q('#client canvas.hair.back'));
  const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(q('#figure img'), 0, 0, W, H); const body = al(t);
  const N = W * H, mess = new Uint8Array(N), hair = new Uint8Array(N), seen = new Uint8Array(N), stack = new Int32Array(N), big = [];
  for (let i = 0; i < N; i++) { if (m[i * 4 + 3] > link) mess[i] = m[i * 4 + 3] > 60 ? 2 : 1; if (f[i * 4 + 3] > 128 || (b[i * 4 + 3] > 128 && body[i * 4 + 3] < 128)) hair[i] = 1; }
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
}, link);
// the paint of the messy canvas inside a box, in points of the painting
const inBox = (pg, r) => P(pg, r => { const d = document.querySelector('#client canvas.messy').getContext('2d').getImageData(r[0], r[1], r[2] - r[0], r[3] - r[1]).data; let t = 0; for (let i = 3; i < d.length; i += 4) t += d[i]; return t; }, r);
const rest = pg => pg.waitForFunction(() => !window.__studio.busy());

test('CA-26: with only part of the hair combed, no piece of the mess is left loose in the air', async () => {
  const PART = {
    girl: [[[300, 180], [300, 700]], [[380, 150], [380, 500]], [[460, 140], [460, 330]], [[260, 400], [250, 900]], [[330, 600], [320, 1000]], [[540, 130], [600, 300]]],
    boy: [[[330, 150], [330, 330]], [[420, 100], [420, 300]], [[520, 90], [520, 290]]]
  };
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who);
    assert.deepEqual(await loose(pg), [], who + ': the painting itself has a loose piece as the client arrives');
    await take(pg, 'comb');
    for (const s of PART[who]) await comb(pg, s, 12);
    await rest(pg);
    assert.equal(await S(pg, 'messy'), true, who + ': the hair is tidy already; this test needs it half combed');
    const left = await loose(pg);
    assert.deepEqual(left, [], who + ': ' + left.length + ' loose piece(s) of mess; the biggest has ' + (left[0] || {}).n + ' points, at ' + (left[0] || {}).at);
    clean(pg); await pg.context().close();
  }
});

// the passes that left a piece loose in the review of 0.11.1 (one wisp of 185 points, one of 349, one of 780, one of 564),
// and two found while fixing it: wisps that were held only by the corner of a cell
const REVIEW = [
  [[[579, 194], [619, 179]]],
  [[[378, 33], [283, 196]]],
  [[[759, 199], [729, 303]], [[574, 640], [642, 671]], [[466, 418], [423, 421]], [[303, 443], [228, 416]]],
  [[[359, 621], [339, 751]], [[318, 627], [416, 654]], [[353, 104], [380, 263]], [[701, 532], [623, 487]]],
  [[[650, 383], [631, 175]]],
  [[[361, 738], [675, 500]], [[253, 486], [377, 345]]]
];
test('CA-26: the passes that left a piece loose in the review leave none', async () => {
  for (const passes of REVIEW) {
    const pg = await sit('girl');
    await take(pg, 'comb');
    for (const s of passes) await comb(pg, s, 10);
    await rest(pg);
    assert.equal(await S(pg, 'messy'), true, 'the hair is tidy already; this test needs it half combed');
    const left = await loose(pg);
    assert.deepEqual(left, [], JSON.stringify(passes) + ': ' + left.length + ' loose piece(s) of mess; the biggest has ' + (left[0] || {}).n + ' points, at ' + (left[0] || {}).at);
    clean(pg); await pg.context().close();
  }
});

// a draw of knots that can be repeated: Math.random gives the same numbers for the same seed
const seeded = seed => p => p.addInitScript(s => { let a = s >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
// with this draw the wisp beside her temple is a knot: two passes leave a third of it, as faint as the knot it hangs from,
// joined to the hair by paint that is weaker in the painting itself (docs/specs/estudio-fatia-2.md, CA-32)
const KNOT = { seed: 2, passes: REVIEW[5], wisp: [272, 380], inside: [330, 378] };
test('CA-32: a wisp with a knot, left at a third of its paint beside combed hair, is not a loose piece', async () => {
  const pg = await sit('girl', { before: seeded(KNOT.seed) });
  await take(pg, 'comb');
  assert.equal(await S(pg, 'asks', KNOT.wisp[0], KNOT.wisp[1]), 3, 'the draw of knots changed: this test needs a knot on the wisp; find another seed');
  for (const s of KNOT.passes) await comb(pg, s, 10);
  await rest(pg);
  const wisp = await dot(pg, KNOT.wisp[0], KNOT.wisp[1]), inside = await dot(pg, KNOT.inside[0], KNOT.inside[1]);
  assert.ok(wisp > 60 && wisp < 100, 'the wisp is not at a third of its paint: ' + wisp + ' of 255');
  assert.ok(inside < 10, 'the hair beside the wisp is not combed: ' + inside + ' of 255');
  const left = await loose(pg);
  assert.deepEqual(left, [], left.length + ' piece(s) taken for loose; the biggest has ' + (left[0] || {}).n + ' points, at ' + (left[0] || {}).at);
  clean(pg); await pg.context().close();
});

// the comb inside the hair on the top of the head, and the box above it that the comb never reaches (it is 70 points wide)
const TOP = {
  girl: { passes: [[[300, 200], [740, 200]], [[300, 130], [740, 130]]], above: [300, 0, 740, 60], far: [740, 300, 1040, 1000] },
  boy: { passes: [[[400, 150], [640, 150]], [[400, 105], [640, 105]]], above: [400, 0, 640, 75], far: [0, 250, 320, 400] }   // the second pass, since the comb tidies little by little: over the mess the wisps above hang from
};
test('CA-27: the comb inside the hair on the top of the head takes away the wisps above it too, without touching them', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who), t = TOP[who];
    const was = await inBox(pg, t.above);
    assert.ok(was > 100000, who + ': there is no mess above the top of the head to begin with: ' + was);
    await take(pg, 'comb');
    for (const s of t.passes) await comb(pg, s, 12);
    await rest(pg);
    const now = await inBox(pg, t.above);
    assert.ok(now < was / 10, who + ': the wisps above the comb are still there: ' + now + ' of ' + was);   // what is left hangs from the soft rim of the way of the comb, faint (spec estudio-fatia-18.md, RN-74)
    assert.equal(await S(pg, 'messy'), true, who + ': one pass on the top tidied the whole hair');
    assert.ok(await S(pg, 'mess') > 0.5, who + ': one pass on the top took more than half of the mess: ' + await S(pg, 'mess'));
    clean(pg); await pg.context().close();
  }
});

test('CA-28: the mess far from the comb stays as it was, and a client who sits again while wisps are going arrives with the whole mess', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who), t = TOP[who];
    const whole = await mess(pg), far = await inBox(pg, t.far);
    assert.ok(far > 100000, who + ': no mess in the far box');
    await take(pg, 'comb');
    for (const s of t.passes) await comb(pg, s, 12);
    // at once, without waiting for the wisps to go: back to the choice and the same client again
    await S(pg, 'go', 'pick'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
    await pg.click('.client-card[data-client="' + who + '"]');
    await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who); await still(pg); await rest(pg);
    assert.equal(await S(pg, 'mess'), 1, who + ': sat again, not all of the mess is to comb');
    assert.equal(await mess(pg), whole, who + ': sat again, the messy painting is not whole');
    await take(pg, 'comb');
    for (const s of t.passes) await comb(pg, s, 12);
    await rest(pg);
    assert.equal(await inBox(pg, t.far), far, who + ': the mess far from the comb changed');
    clean(pg); await pg.context().close();
  }
});

// the same client sits down again, messy, on the same page
async function again(pg, who) {
  await S(pg, 'go', 'pick'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who); await still(pg); await rest(pg);
}
test('CA-29: after combing anywhere, in passes drawn at random, no piece of mess is left without paint that joins it to the hair', async () => {
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // always the same passes
  const BOX = { girl: [208, 31, 828, 751], boy: [292, 46, 778, 367] }, ROUNDS = 12;   // where the mess of each one is
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who), b = BOX[who];
    assert.deepEqual(await loose(pg, 20), [], who + ': the painting itself has a loose piece as the client arrives');
    for (let t = 0; t < ROUNDS; t++) {
      if (t) await again(pg, who);
      await take(pg, 'comb');
      const passes = [], pt = () => [Math.round(b[0] + rnd() * (b[2] - b[0])), Math.round(b[1] + rnd() * (b[3] - b[1]))];
      for (let k = 1 + Math.floor(rnd() * 4); k > 0 && await S(pg, 'messy'); k--) {   // one to four passes: a short one near where it starts, or a long one across
        const a = pt(), z = rnd() < 0.5 ? [a[0] + Math.round(rnd() * 200 - 100), a[1] + Math.round(rnd() * 300 - 50)] : pt();
        passes.push([a, z]); await comb(pg, [a, z], 10);
      }
      await rest(pg);
      if (!await S(pg, 'messy')) continue;                 // all tidy: nothing is left to be loose
      const left = await loose(pg, 20);
      assert.deepEqual(left, [], who + ', round ' + t + ', passes ' + JSON.stringify(passes) + ': ' + left.length + ' loose piece(s) of mess; the biggest has ' + (left[0] || {}).n + ' points, at ' + (left[0] || {}).at);
    }
    clean(pg); await pg.context().close();
  }
});

// how many points of the messy canvas have clear paint
const clear = pg => P(pg, () => { const d = document.querySelector('#client canvas.messy').getContext('2d').getImageData(0, 0, 1040, 1400).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n; });
test('CA-30: the mess that goes by itself counts as combed: what is left to comb is what is left on the screen', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await sit(who), t = TOP[who], was = await clear(pg);
    await take(pg, 'comb');
    for (const s of t.passes) await comb(pg, s, 12);
    await rest(pg);
    const left = await S(pg, 'mess'), seen = await clear(pg) / was;
    assert.ok(seen < 0.9, who + ': the passes took almost nothing: ' + seen);
    assert.ok(Math.abs(left - seen) < 0.05, who + ': ' + left.toFixed(3) + ' of the mess is still to comb, and ' + seen.toFixed(3) + ' of it is on the screen');
    clean(pg); await pg.context().close();
  }
});

// CA-31 (the wisps faded in 0.22 s) is gone: a wisp now goes little by little with the mess it hangs from (spec
// docs/specs/estudio-fatia-18.md, RN-74; tests CA-151 and CA-155 in estudio-pente-passadas.test.js)
