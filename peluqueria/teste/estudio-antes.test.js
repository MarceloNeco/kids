// Haircut module of the Peluqueria, sixth slice: before and after at the reveal (spec docs/specs/estudio-fatia-6.md,
// CA-1 to CA-7). Run: node --test peluqueria/teste/estudio-antes.test.js (from the root of the kids repository)
// Places are in points of the paintings (1040 x 1400). The portrait of the arrival is the canvas inside #before.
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
const count = (pg, box) => P(pg, b => window.__studio.count.apply(null, b || []), box);
const settled = pg => pg.waitForFunction(() => !window.__studio.busy(), null, { timeout: 5000 });
const still = async pg => {
  await pg.evaluate(() => { window.__k = null; });
  await pg.waitForFunction(() => { const r = document.getElementById('client').getBoundingClientRect(), k = [r.left, r.top, r.width].map(v => v.toFixed(2)).join(); const same = window.__k === k; window.__k = k; return same; }, null, { polling: 120, timeout: 5000 });
};
const shown = (pg, sel) => P(pg, s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; }, sel);
const sound = pg => S(pg, 'sound');
const heard = async pg => (await sound(pg)).heard;
const label = (pg, sel) => P(pg, s => document.querySelector(s).getAttribute('aria-label'), sel);

// a page of the module. opts.sounds === false: the sounds never arrive; opts.piece === false: the sound piece never arrives
async function open(opts = {}) {
  const ctx = opts.context || await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  if (opts.sounds === false) await pg.route('**/estudio/sons/**', r => r.abort());
  if (opts.piece === false) await pg.route('**/motor-audio-efeitos.js', r => r.abort());
  // the platform switches (recursos.js) are asked from a folder beside the site, which the test server does not have;
  // a file this test keeps from arriving is not an error of the page
  pg.on('console', m => { const u = m.location().url; if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(u) && !(opts.sounds === false && /\/estudio\/sons\//.test(u)) && !(opts.piece === false && /motor-audio-efeitos\.js/.test(u))) errors.push(m.text()); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  pg.errors = errors; pg.outside = outside;
  await pg.goto(game + 'estudio/index.html?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  await pg.waitForFunction(() => window.__studio.sound().loaded, null, { timeout: 15000 });   // the sounds came, or it is known they will not
  return pg;
}
// a client in the chair: messy as it arrives, or already tidy (tidy: true)
async function chair(who, opts = {}) {
  const pg = await open(opts);
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
  if (opts.tidy !== false) { await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); }
  await still(pg);
  return pg;
}
async function swipe(pg, points, steps = 14) {
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
  await pg.mouse.up();
  await settled(pg);
}
// the finger goes down and passes, and stays down
async function press(pg, points, steps = 14) {
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
}
const take = async (pg, tool) => { await pg.click('.tool[data-tool="' + tool + '"]'); await still(pg); };
const away = async pg => { await pg.click('#putaway'); await still(pg); };
const tools = pg => P(pg, () => [].filter.call(document.querySelectorAll('.tool'), b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map(b => b.getAttribute('data-tool')));
const clean = pg => { assert.deepEqual(pg.errors, [], 'errors on the page'); assert.deepEqual(pg.outside, [], 'asked something from outside'); };
const lang = l => ({ query: '&idioma=' + l, before: p => p.addInitScript(v => { try { localStorage.setItem('bolinho:idioma', v); } catch (e) {} }, l) });

const FACE = { girl: [330, 250, 710, 640], boy: [330, 330, 710, 660] };   // the face of each client, with forehead and ears
const SIZES = [[320, 568], [360, 640], [390, 844], [844, 390]];
const NAME = { pt: 'Como chegou', en: 'How they arrived', es: 'Cómo llegó' };
// places where the messy hair of the arrival goes beyond the tidy hair and the body: only the mess is there
const mess = pg => P(pg, () => {
  const W = 1040, H = 1400, a = s => { const c = document.querySelector(s); return c.getContext('2d').getImageData(0, 0, W, H).data; };
  const m = a('#client canvas.messy'), b = a('#client canvas.hair.back'), f = a('#client canvas.hair.front');
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  document.querySelectorAll('#figure img').forEach(i => { if (getComputedStyle(i).visibility !== 'hidden' && getComputedStyle(i).opacity !== '0') x.drawImage(i, 0, 0, W, H); });
  const g = x.getImageData(0, 0, W, H).data, out = [];
  for (let y = 8; y < H; y += 8) for (let px = 8; px < W; px += 8) { const i = (y * W + px) * 4 + 3; if (m[i] > 200 && !b[i] && !f[i] && !g[i]) out.push([px, y]); }
  return out;
});
// of those places, the share where the portrait has paint
const kept = (pg, places) => P(pg, places => {
  const c = document.querySelector('#before canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0;
  const SHOT = [197, 60, 646, 870];   // the piece of the painting the portrait shows (spec, numbers): head and shoulders
  for (const p of places) { const x = Math.min(c.width - 1, Math.round((p[0] - SHOT[0]) * c.width / SHOT[2])), y = Math.min(c.height - 1, Math.round((p[1] - SHOT[1]) * c.height / SHOT[3])); if (x >= 0 && y >= 0 && d[(y * c.width + x) * 4 + 3] > 128) n++; }
  return places.length ? n / places.length : 0;
}, places);
const portrait = pg => P(pg, () => document.querySelector('#before canvas').toDataURL());
const rect = (pg, sel) => P(pg, s => { const r = document.querySelector(s).getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; }, sel);
const apart = (a, b) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
async function reveal(pg) {
  if (await S(pg, 'messy')) { await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); }
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  await still(pg);
  await pg.waitForFunction(() => { const e = document.getElementById('before'); return e && e.getAnimations().every(a => a.playState === 'finished'); }, null, { timeout: 5000 });
}

test('CA-1: at the reveal the portrait shows the client as it arrived: it has the messy hair of the arrival', async () => {
  const pg = await chair('girl', { tidy: false }), places = await mess(pg);
  assert.ok(places.length >= 20, 'the test found too few places where only the mess is: ' + places.length);
  await reveal(pg);
  assert.ok(await shown(pg, '#before'), 'no portrait of the arrival at the reveal');
  const share = await kept(pg, places);
  assert.ok(share >= 0.9, 'the portrait does not have the messy hair of the arrival: ' + (100 * share).toFixed(0) + ' % of ' + places.length + ' places');
  clean(pg); await pg.context().close();
});

test('CA-2: the portrait is not in sight while choosing the client nor in the salon', async () => {
  const pg = await open();
  assert.ok(!await shown(pg, '#before'), 'the portrait is in sight while choosing the client');
  await pg.click('.client-card[data-client="girl"]');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await still(pg);
  assert.ok(!await shown(pg, '#before'), 'the portrait is in sight in the salon, with messy hair');
  await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await still(pg);
  assert.ok(!await shown(pg, '#before'), 'the portrait is in sight in the salon, with tidy hair');
  clean(pg); await pg.context().close();
});

test('CA-3: on four screens the portrait is whole on the screen, big enough, and clear of the face, of the buttons below and of the band of the buttons above', async () => {
  for (const who of ['girl', 'boy']) for (const [w, h] of SIZES) {
    const pg = await chair(who, { viewport: { width: w, height: h } }), tag = who + ' ' + w + '×' + h + ': ';
    await reveal(pg);
    const r = await rect(pg, '#before'), f = FACE[who], a = await at(pg, f[0], f[1]), b = await at(pg, f[2], f[3]);
    assert.ok(r.left >= 0 && r.top >= 0 && r.right <= w && r.bottom <= h, tag + 'the portrait is not whole on the screen: ' + JSON.stringify(r));
    assert.ok(r.width >= 72, tag + 'the portrait is ' + r.width.toFixed(0) + ' points wide');
    assert.ok(apart(r, { left: a.x, top: a.y, right: b.x, bottom: b.y }), tag + 'the portrait is over the face');
    for (const sel of ['#more', '#next']) assert.ok(apart(r, await rect(pg, sel)), tag + 'the portrait is over ' + sel);
    assert.ok(r.top >= (await rect(pg, '#sound')).bottom, tag + 'the portrait is in the band of the buttons above');
    clean(pg); await pg.context().close();
  }
});

// the client as it is on the stage now, made here layer by layer in the piece the portrait shows, beside the portrait itself:
// the share of points where the two differ
const differ = pg => P(pg, () => {
  const SHOT = [197, 60, 646, 870], c = document.querySelector('#before canvas'), w = c.width, h = c.height;
  const e = document.createElement('canvas'); e.width = w; e.height = h; const x = e.getContext('2d');
  const put = (el, k) => x.drawImage(el, SHOT[0] * k, SHOT[1] * k, SHOT[2] * k, SHOT[3] * k, 0, 0, w, h);
  const body = document.querySelector('#figure img');
  put(document.querySelector('#client canvas.hair.back'), 1); put(body, body.naturalWidth / 1040);
  put(document.querySelector('#client canvas.hair.front'), 1); put(document.querySelector('#client canvas.messy'), 1);
  const a = c.getContext('2d').getImageData(0, 0, w, h).data, b = x.getImageData(0, 0, w, h).data; let n = 0, skin = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (Math.abs(a[i] - b[i]) > 48 || Math.abs(a[i + 1] - b[i + 1]) > 48 || Math.abs(a[i + 2] - b[i + 2]) > 48 || Math.abs(a[i + 3] - b[i + 3]) > 48) n++;
    if (b[i + 3] > 200) skin++;
  }
  return { share: n / (w * h), painted: skin / (w * h) };
});
test('CA-8: the portrait is the whole client of the arrival, each layer in its place: the hair behind, the body with the face, the hair in front and the mess', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await chair(who, { tidy: false }), d = await differ(pg);
    assert.ok(d.painted > 0.25, who + ': the client of the arrival fills only ' + Math.round(d.painted * 100) + ' % of the piece of the portrait: the test is looking at the wrong place');
    assert.ok(d.share <= 0.02, who + ': the portrait is not the client of the arrival: ' + (d.share * 100).toFixed(1) + ' % of its points differ');
    clean(pg); await pg.context().close();
  }
});

test('CA-9: on a lying phone with the camera cutout on the left the portrait starts after the cutout, whole on the screen and clear of the face', async () => {
  const CUT = 47, w = 844, h = 390;
  const pg = await chair('girl', { viewport: { width: w, height: h } });
  const cdp = await pg.context().newCDPSession(pg);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: CUT, right: CUT } });
  await reveal(pg);
  const r = await rect(pg, '#before'), f = FACE.girl, a = await at(pg, f[0], f[1]), b = await at(pg, f[2], f[3]);
  assert.ok(r.left >= CUT, 'the portrait starts at ' + r.left.toFixed(0) + ', under the cutout of ' + CUT);
  assert.ok(r.right <= w - CUT && r.bottom <= h, 'the portrait is not whole on the screen: ' + JSON.stringify(r));
  assert.ok(apart(r, { left: a.x, top: a.y, right: b.x, bottom: b.y }), 'the portrait is over the face');
  clean(pg); await pg.context().close();
});

test('CA-4: back to cutting, a cut and Done again: the portrait is the same, point by point', async () => {
  const pg = await chair('girl', { tidy: false });
  await reveal(pg);
  const first = await portrait(pg), hair = await count(pg);
  await pg.click('#more'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await still(pg);
  await take(pg, 'clipper'); await swipe(pg, [[250, 460], [470, 460]], 12); await away(pg);
  assert.ok(await count(pg) < hair - 50, 'the clipper cut no hair');
  await reveal(pg);
  assert.ok(await portrait(pg) === first, 'the portrait changed with the cut');
  clean(pg); await pg.context().close();
});

test('CA-5: another client, another portrait, with the hair of that arrival', async () => {
  const pg = await chair('girl', { tidy: false });
  await reveal(pg);
  const hers = await portrait(pg);
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="boy"]');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon' && window.__studio.who() === 'boy'); await still(pg);
  const places = await mess(pg);
  assert.ok(places.length >= 20, 'the test found too few places where only the mess of the boy is: ' + places.length);
  await reveal(pg);
  assert.ok(await portrait(pg) !== hers, 'the portrait of the boy is the portrait of the girl');
  const share = await kept(pg, places);
  assert.ok(share >= 0.9, 'the portrait of the boy does not have the messy hair of his arrival: ' + (100 * share).toFixed(0) + ' %');
  clean(pg); await pg.context().close();
});

test('CA-6: the portrait is a picture with a name for screen readers in Portuguese, English and Spanish', async () => {
  for (const l of ['pt', 'en', 'es']) {
    const pg = await chair('girl', lang(l));
    await reveal(pg);
    assert.equal(await label(pg, '#before'), NAME[l], l + ': the name of the portrait');
    assert.deepEqual(await P(pg, () => { const e = document.getElementById('before'); return [e.tagName, e.getAttribute('role')]; }), ['DIV', 'img'], l + ': the portrait is not a picture');
    clean(pg); await pg.context().close();
  }
});

test('CA-7: the portrait comes in with a little jump; with less motion asked for, it is in its place at once', async () => {
  const moving = async opts => {
    const pg = await chair('girl', opts);
    await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
    const seen = await P(pg, () => { const e = document.getElementById('before'), c = getComputedStyle(e); return { name: c.animationName, running: e.getAnimations().filter(a => a.playState === 'running').length, opacity: c.opacity }; });
    clean(pg); await pg.context().close();
    return seen;
  };
  const jump = await moving({});
  assert.ok(jump.name !== 'none' && jump.running > 0, 'the portrait does not come in with a jump: ' + JSON.stringify(jump));
  const calm = await moving({ context: await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: 'reduce' }) });
  assert.ok(calm.running === 0 && calm.opacity === '1', 'with less motion asked for the portrait still moves: ' + JSON.stringify(calm));
});
