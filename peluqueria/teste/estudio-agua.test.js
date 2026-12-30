// Haircut module of the Peluqueria, fourth slice: the water spray and the dryer (spec docs/specs/estudio-fatia-4.md,
// CA-1 to CA-11). Run: node --test peluqueria/teste/estudio-agua.test.js (from the root of the kids repository)
// Places are in points of the paintings (1040 x 1400). How wet the hair is, 0 to 1, is read from the test hook:
// __studio.wet(). What the person sees is read from pictures of the screen, because the wet look is made by the browser.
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
const LOCK = [[250, 460], [470, 460]], TOP = [[360, 175], [680, 175]];
const ROWS = { girl: { rows: [60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720], x0: 210, x1: 830 }, boy: { rows: [60, 110, 160, 210, 260, 310, 360], x0: 290, x1: 780 } };
async function combAll(pg, who) {
  const m = ROWS[who];
  // again and again: the hair asks for more than one pass of the comb (spec docs/specs/estudio-fatia-18.md)
  for (let turn = 0; turn < 6 && await S(pg, 'messy'); turn++) for (const y of m.rows) { if (!await S(pg, 'messy')) break; await swipe(pg, [[m.x0, y], [m.x1, y]], 10); }
}
const lang = l => ({ query: '&idioma=' + l, before: p => p.addInitScript(v => { try { localStorage.setItem('bolinho:idioma', v); } catch (e) {} }, l) });


/* ---------- what is on the screen ---------- */

// the pieces of mess that touch no tidy hair, the same measure as in the second slice (estudio-pente.test.js, CA-26)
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

// the mean colour of a part of the screen, [left, top, right, bottom] in points of the painting, as the person sees it
async function seen(pg, box) {
  const a = await at(pg, box[0], box[1]), b = await at(pg, box[2], box[3]);
  const clip = { x: Math.round(a.x), y: Math.round(a.y), width: Math.max(2, Math.round(b.x - a.x)), height: Math.max(2, Math.round(b.y - a.y)) };
  const size = pg.viewportSize();
  assert.ok(clip.x >= 0 && clip.y >= 0 && clip.x + clip.width <= size.width && clip.y + clip.height <= size.height, 'the part ' + box + ' is off the screen');
  const png = (await pg.screenshot({ clip })).toString('base64');
  return P(pg, async data => {
    const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4, light = (r + g + b) / (3 * n); let v = 0;
    for (let i = 0; i < d.length; i += 4) v += Math.pow((d[i] + d[i + 1] + d[i + 2]) / 3 - light, 2);
    return { r: r / n, g: g / n, b: b / n, light, spread: Math.sqrt(v / n) };   // spread: how much the points differ in light, the drawing of the strands
  }, png);
}
// The skin in sight: the points of a picture of the dry client that are as in the picture of the client without any hair
// (bald), and of the colour of skin there. Of those, the share that is clearly darker in the picture of the wet client.
// Measured on the girl: 0.25 % with the skin kept as it is (the soft rim of the hair), 1.98 % when the water darkens the
// paint of skin colour that her hair has on the forehead and beside the ears.
const dimmed = (pg, dry, wet, bald) => P(pg, async ([dry, wet, bald]) => {
  const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const a = await px(dry), b = await px(wet), z = await px(bald); let skin = 0, dim = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (!(z[i] > 150 && z[i] - z[i + 2] > 35) || Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2]) > 30) continue;
    skin++; if (a[i] + a[i + 1] + a[i + 2] - b[i] - b[i + 1] - b[i + 2] > 70) dim++;
  }
  return { skin, share: skin ? dim / skin : 1 };
}, [dry, wet, bald]);
// Two pictures of the same part, point by point. The points of hair are those of the dry picture that are not of the
// colour of the wall, nor all but black; of those, the share that the water left as light as it was.
const stayed = (pg, dry, wet, wall) => P(pg, async ([dry, wet, wall]) => {
  const px = async data => { const img = await createImageBitmap(new Blob([Uint8Array.from(atob(data), ch => ch.charCodeAt(0))], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const a = await px(dry), b = await px(wet); let hair = 0, same = 0;
  for (let i = 0; i < a.length; i += 4) {
    const s = a[i] + a[i + 1] + a[i + 2];
    if (s < 45 || Math.abs(a[i] - wall.r) + Math.abs(a[i + 1] - wall.g) + Math.abs(a[i + 2] - wall.b) < 60) continue;
    hair++; if (b[i] + b[i + 1] + b[i + 2] > s * 0.85) same++;
  }
  return { hair, share: hair ? same / hair : 1 };
}, [dry, wet, wall]);
// a picture of the client without any hair
async function bald(pg, box) {
  const style = await pg.addStyleTag({ content: '#client canvas { visibility: hidden !important; }' });
  const png = await picture(pg, box);
  await style.evaluate(e => e.remove());
  return png;
}
const picture = async (pg, box) => { const a = await at(pg, box[0], box[1]), b = await at(pg, box[2], box[3]); return (await pg.screenshot({ clip: { x: Math.round(a.x), y: Math.round(a.y), width: Math.round(b.x - a.x), height: Math.round(b.y - a.y) } })).toString('base64'); };
const wet = pg => S(pg, 'wet');
const quiet = { reducedMotion: 'reduce' };                 // the eyes do not blink: two pictures of the same thing are the same
// parts of the painting of each client: hair that hangs beside the face, skin of the face, the wall beside the head, the
// hair at the top of the head (crown: a part with nothing but hair, away from the soft edge against the wall, whose
// points are part wall and darken little, and above the forehead)
const LIMIT = 0.008;                                       // at most this share of the skin in sight gets clearly darker with the water
const PART = { girl: { face: [330, 250, 710, 640], hair: [310, 400, 370, 470], skin: [470, 500, 570, 530], wall: [230, 10, 300, 70], pass: [[320, 400], [345, 600]], off: [[480, 480], [560, 480]], crown: [400, 175, 680, 212] },
  boy: { face: [330, 330, 710, 660], hair: [400, 150, 640, 230], skin: [470, 560, 570, 590], wall: [230, 10, 300, 70], pass: [[400, 190], [640, 190]], off: [[480, 560], [560, 560]], crown: [400, 150, 640, 230] } };
async function chairQuiet(who, opts = {}) {
  const context = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: 'reduce' });
  return chair(who, Object.assign({ context }, opts));
}
// the hair all wet, by the spray
async function soak(pg, who) {
  await take(pg, 'spray');
  for (let i = 0; i < 6 && await wet(pg) < 1; i++) await swipe(pg, PART[who].pass, 14);
  assert.equal(await wet(pg), 1, who + ': six passes of the spray did not wet the hair all over');
}

test('CA-1: the spray and the dryer are in the lists, with a name in the three languages, in the drawer of messy hair and in the drawer of tidy hair, each with a sound of the folder', async () => {
  const sons = JSON.parse(fs.readFileSync(path.join(root, 'peluqueria/estudio/sons/sons.json'), 'utf8')).sons;
  const kinds = {}; Object.keys(sons).forEach(id => { kinds[id] = sons[id].laco ? 'loop' : 'shot'; });
  const pg = await chair('girl', { tidy: false });
  const list = await P(pg, () => window.StudioData.tools.map(o => ({ id: o.id, label: o.label, when: o.when, sound: o.sound, hum: o.hum, rub: o.rub })));
  const spray = list.find(o => o.id === 'spray'), dryer = list.find(o => o.id === 'dryer');
  assert.ok(spray && dryer, 'the spray or the dryer is not in the list of tools');
  for (const o of [spray, dryer]) {
    assert.equal(o.when, 'both', o.id + ' is not in both drawers');
    assert.ok(Array.isArray(o.label) && o.label.length === 3 && o.label.every(s => typeof s === 'string' && s.length > 2) && new Set(o.label).size === 3, o.id + ' has no name in the three languages');
  }
  assert.equal(kinds[spray.sound], 'shot', 'the sound of the spray is not a short sound of the folder');
  assert.equal(kinds[dryer.hum], 'loop', 'the sound of the dryer is not a sound that goes on, of the folder');
  assert.deepEqual(await tools(pg), ['comb', 'spray', 'dryer'], 'the drawer of a messy client');
  await pg.evaluate(() => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await still(pg);
  assert.deepEqual(await tools(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid'], 'the drawer of a tidy client');
  for (const l of ['pt', 'en', 'es']) {
    const p2 = await chair('girl', lang(l));
    const i = ['pt', 'en', 'es'].indexOf(l);
    assert.equal(await label(p2, '.tool[data-tool="spray"]'), spray.label[i], l + ': the name of the spray on its button');
    assert.equal(await label(p2, '.tool[data-tool="dryer"]'), dryer.label[i], l + ': the name of the dryer on its button');
    await p2.context().close();
  }
  clean(pg); await pg.context().close();
});

test('CA-2: the spray wets the hair a little at every move, all of it in three passes at most; the wet hair is darker on the screen and the skin and the wall stay as they were', async () => {
  for (const who of ['girl', 'boy']) {
    const pg = await chairQuiet(who), m = PART[who];
    await take(pg, 'spray');
    assert.equal(await wet(pg), 0, who + ': the client is wet before any spray');
    const dry = { hair: await seen(pg, m.hair), skin: await seen(pg, m.skin), wall: await seen(pg, m.wall), face: await picture(pg, m.face) };
    await swipe(pg, m.pass, 5);
    const one = await wet(pg);
    assert.ok(one > 0 && one < 1, who + ': after one short pass the hair is wet ' + one);
    let passes = 1;
    while (await wet(pg) < 1 && passes < 3) { await swipe(pg, m.pass, 16); passes++; }
    assert.equal(await wet(pg), 1, who + ': three passes did not wet the hair all over: ' + await wet(pg));
    const now = { hair: await seen(pg, m.hair), skin: await seen(pg, m.skin), wall: await seen(pg, m.wall) };
    assert.ok(now.hair.light < dry.hair.light * 0.9, who + ': the wet hair is not darker: ' + dry.hair.light.toFixed(1) + ' → ' + now.hair.light.toFixed(1));
    assert.ok(Math.abs(now.skin.light - dry.skin.light) < 0.5, who + ': the skin changed: ' + dry.skin.light.toFixed(2) + ' → ' + now.skin.light.toFixed(2));
    assert.ok(Math.abs(now.wall.light - dry.wall.light) < 0.5, who + ': the wall changed: ' + dry.wall.light.toFixed(2) + ' → ' + now.wall.light.toFixed(2));
    const d = await dimmed(pg, dry.face, await picture(pg, m.face), await bald(pg, m.face));   // the skin beside the hair too: forehead, temples, ears
    assert.ok(d.skin > 5000, who + ': the picture of the face has almost no skin: ' + d.skin);
    assert.ok(d.share < LIMIT, who + ': ' + (100 * d.share).toFixed(1) + ' % of the skin of the face got darker with the water');
    clean(pg); await pg.context().close();
  }
});

test('CA-3: the spray beside the hair wets nothing and makes no sound', async () => {
  const pg = await chair('girl'), m = PART.girl;
  await take(pg, 'spray');
  const a = await at(pg, m.off[0][0], m.off[0][1]), size = pg.viewportSize();
  assert.ok(a.x > 0 && a.x < size.width && a.y > 0 && a.y < size.height, 'the place beside the hair is off the screen');
  await swipe(pg, m.off, 10);
  assert.equal(await wet(pg), 0, 'the spray wet the hair from beside it');
  assert.deepEqual(await heard(pg), [], 'the spray sounded beside the hair');
  clean(pg); await pg.context().close();
});

test('CA-4: the dryer held still on wet hair dries it in 2.5 s at most and the screen is the same as before the water; lifting the finger stops the drying', async () => {
  const pg = await chairQuiet('girl'), m = PART.girl, whole = [200, 60, 840, 800];
  await take(pg, 'spray'); await away(pg);
  await take(pg, 'dryer'); const view = await picture(pg, whole); await away(pg);   // the dry hair, as the dryer sees it
  await soak(pg, 'girl'); await away(pg);
  await take(pg, 'dryer');
  assert.notEqual(await picture(pg, whole), view, 'the wet hair looks like the dry hair');
  const p = await at(pg, 340, 440);
  await pg.mouse.move(p.x, p.y); await pg.mouse.down();
  await pg.waitForFunction(() => window.__studio.wet() < 0.8, null, { timeout: 2500 });
  await pg.mouse.up();
  const half = await wet(pg);
  assert.ok(half > 0, 'the hair dried at once');
  await pg.waitForTimeout(400);
  assert.equal(await wet(pg), half, 'the hair went on drying after the finger lifted');
  assert.equal(await S(pg, 'busy'), false, 'something goes on working after the finger lifted');
  const t = Date.now();
  await pg.mouse.down();                                   // the finger does not move
  assert.equal(await S(pg, 'busy'), true, 'the dryer dries and the module does not say it is working');
  await pg.waitForFunction(() => window.__studio.wet() === 0, null, { timeout: 2500 });
  assert.ok(Date.now() - t > 300, 'the hair dried at once');
  await pg.waitForFunction(() => !window.__studio.busy(), null, { timeout: 1000 }).catch(() => assert.fail('the hair is dry, the finger is still down and the dryer goes on working'));
  await pg.mouse.up(); await settled(pg);
  assert.equal(await picture(pg, whole), view, 'the dried hair is not the hair of before the water');
  clean(pg); await pg.context().close();
});

test('CA-5: the dryer on dry hair changes nothing and nothing goes on working', async () => {
  const pg = await chairQuiet('girl'), whole = [200, 60, 840, 800];
  await take(pg, 'dryer');
  const view = await picture(pg, whole), hair = await count(pg);
  await press(pg, PART.girl.pass, 10);
  assert.equal(await S(pg, 'busy'), false, 'the dryer works on dry hair');
  await pg.mouse.up(); await settled(pg);
  assert.equal(await wet(pg), 0);
  assert.equal(await count(pg), hair, 'the dryer changed the hair');
  assert.equal(await picture(pg, whole), view, 'the dryer changed the screen');
  clean(pg); await pg.context().close();
});

test('CA-6: the same combing takes at least 1.3 times the mess on wet hair, and no piece is left loose', async () => {
  // short enough for the wet comb not to end the combing; there and back five times in one gesture, which tidies the
  // way of the comb whatever it asks for (spec docs/specs/estudio-fatia-18.md)
  const WAY = { girl: [[300, 420], [700, 420]], boy: [[330, 200], [480, 200]] }, PASS = {};
  for (const who in WAY) PASS[who] = [0, 1, 0, 1, 0, 1].map(k => WAY[who][k]);
  for (const who of ['girl', 'boy']) {
    const dry = await chair(who, { tidy: false });
    await take(dry, 'comb'); await swipe(dry, PASS[who], 12);
    const d = 1 - await S(dry, 'mess');
    await dry.context().close();
    const pg = await chair(who, { tidy: false });
    await soak(pg, who); await away(pg);
    assert.equal(await S(pg, 'mess'), 1, who + ': the spray tidied the hair');
    await take(pg, 'comb'); await swipe(pg, PASS[who], 12);
    const w = 1 - await S(pg, 'mess');
    await pg.waitForFunction(() => !window.__studio.busy());   // what the comb pulled along has faded
    assert.ok(d > 0.02, who + ': the dry pass took almost nothing: ' + d);
    assert.ok(w >= d * 1.3, who + ': wet, the comb took ' + w.toFixed(3) + ' of the mess; dry, ' + d.toFixed(3));
    assert.equal(await S(pg, 'messy'), true, who + ': the wet pass ended the combing, nothing is left to look at');
    assert.deepEqual(await loose(pg), [], who + ': a piece of mess is left loose after the wet pass');
    clean(pg); await pg.context().close();
  }
});

test('CA-7: wet hair is cut, grown back and undone as dry hair is; undo neither dries nor wets; a client who sits down again is dry', async () => {
  const cut = async (pg, toolId) => { await take(pg, toolId); await swipe(pg, LOCK); await away(pg); return count(pg); };
  const dry = await chair('girl'); const full = await count(dry);
  const d1 = await cut(dry, 'scissors'), d2 = await cut(dry, 'clipper');
  await dry.context().close();
  const pg = await chair('girl');
  await soak(pg, 'girl'); await away(pg);
  assert.equal(await count(pg), full, 'the water changed the hair');
  assert.equal(await cut(pg, 'scissors'), d1, 'the scissors cut wet hair differently');
  assert.equal(await cut(pg, 'clipper'), d2, 'the clipper cuts wet hair differently');
  await pg.click('#undo'); await settled(pg);
  assert.equal(await count(pg), d1, 'undo on wet hair');
  assert.equal(await wet(pg), 1, 'undo dried the hair');
  await pg.click('#undo'); await settled(pg);
  assert.equal(await count(pg), full);
  assert.equal(await P(pg, () => document.getElementById('undo').disabled), true, 'the water is something to undo');
  // the paint of skin colour kept over the wet hair goes with the hair that is cut
  const kept = () => P(pg, () => { const W = 1040, H = 1400, q = s => document.querySelector(s).getContext('2d').getImageData(0, 0, W, H).data, k = q('#client canvas.skin'), f = q('#client canvas.hair.front');
    let paint = 0, alone = 0; for (let i = 3; i < k.length; i += 4) if (k[i] > 40) { paint++; if (f[i] < 8) alone++; } return { paint, alone }; });
  const whole = await kept();
  assert.ok(whole.paint > 500, 'no paint of skin colour is kept over the wet hair: ' + whole.paint);
  await take(pg, 'clipper'); await swipe(pg, [[430, 240], [610, 240]]); await away(pg);
  const after = await kept();
  assert.ok(after.paint < whole.paint - 200, 'the clipper cut the hairline and the paint of skin colour stayed: ' + whole.paint + ' → ' + after.paint);
  assert.equal(after.alone, 0, 'paint of skin colour is left where the hair was cut');
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.equal(await wet(pg), 1, 'the finished hair was dried');
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="girl"]'); await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  assert.equal(await wet(pg), 0, 'the client sat down again wet');
  clean(pg); await pg.context().close();
});

test('CA-8: the spray makes its sound when it wets, not machine-gunned; the dryer hums only with the finger on the screen and stops when it is put away or the screen changes', async () => {
  const pg = await chair('girl'), m = PART.girl;
  await take(pg, 'spray');
  const from = await at(pg, m.pass[0][0], m.pass[0][1]), to = await at(pg, m.pass[1][0], m.pass[1][1]);
  await pg.mouse.move(from.x, from.y); await pg.mouse.down();
  const t = Date.now();
  await pg.mouse.move(to.x, to.y, { steps: 20 });
  const list = await heard(pg), ms = Date.now() - t, n = list.filter(s => s === 'water-spray').length;
  await pg.mouse.up();
  assert.ok(n >= 1, 'the spray wets in silence: ' + list.join());
  assert.ok(n <= 1 + Math.floor(ms / 250), n + ' sounds of the spray in ' + ms + ' ms');
  assert.deepEqual(list.filter(s => s !== 'water-spray'), [], 'the spray made another sound: ' + list.join());
  while (await wet(pg) < 1) await swipe(pg, m.pass, 14);
  const full = (await heard(pg)).length;
  await swipe(pg, m.pass, 14);
  assert.equal((await heard(pg)).length, full, 'the spray sounds on hair that is all wet');
  await away(pg);
  await take(pg, 'dryer');
  assert.deepEqual((await sound(pg)).on, [], 'the dryer hums before the finger is down');
  await press(pg, m.pass, 6);
  assert.deepEqual((await sound(pg)).on, ['dryer'], 'the dryer does not hum with the finger down');
  await pg.mouse.up();
  await pg.waitForFunction(() => !window.__studio.sound().on.length, null, { timeout: 2000 });
  await press(pg, m.pass, 6);
  await pg.evaluate(() => document.getElementById('putaway').click());
  assert.deepEqual((await sound(pg)).on, [], 'the dryer hums in the drawer');
  await pg.mouse.up();
  await take(pg, 'dryer'); await press(pg, m.pass, 6);
  await pg.evaluate(() => window.__studio.go('reveal'));
  assert.deepEqual((await sound(pg)).on, [], 'the dryer hums on the reveal');
  await pg.mouse.up();
  clean(pg); await pg.context().close();
});

test('CA-9: the spray and the dryer are seen at the finger while they are in the hand', async () => {
  const pg = await chair('girl'), m = PART.girl;
  for (const id of ['spray', 'dryer']) {
    await take(pg, id); await press(pg, m.pass, 6);
    const r = await P(pg, i => { const h = document.getElementById('hand'), f = h.querySelector('.fig.' + i), b = f && f.getBoundingClientRect(); return { tool: h.getAttribute('data-tool'), hidden: h.hidden, w: b ? b.width : 0, h: b ? b.height : 0, others: [].filter.call(h.querySelectorAll('.fig'), e => e !== f && e.getBoundingClientRect().width > 0).length }; }, id);
    assert.ok(!r.hidden && r.tool === id && r.w >= 40 && r.h >= 40, id + ' is not seen at the finger: ' + JSON.stringify(r));
    assert.equal(r.others, 0, 'another tool is drawn at the finger with ' + id);
    await pg.mouse.up(); await away(pg);
  }
  clean(pg); await pg.context().close();
});

test('CA-10: on the smallest upright and lying phones, in the three languages, every button of the drawer is whole on the screen, big enough, over no other button and not over the face', async () => {
  const FACE = { girl: [400, 300, 640, 580], boy: [400, 380, 640, 640] };
  for (const [w, h] of [[320, 568], [568, 320], [390, 844]]) for (const l of ['pt', 'en', 'es']) for (const state of ['messy', 'tidy']) {
    const who = l === 'en' ? 'boy' : 'girl';
    const pg = await chair(who, Object.assign({ viewport: { width: w, height: h }, tidy: state === 'tidy' }, lang(l)));
    const where = w + '×' + h + ' ' + l + ' ' + state;
    // the button of the basin (seventh slice, RN-1) is in the drawer of messy hair; its paintings come after the game is ready
    if (state === 'messy') await pg.waitForSelector('#basin', { state: 'visible', timeout: 15000 });
    // the button that turns the head (sixteenth slice, RN-43) is in the drawer of tidy hair of a client who has a view: the girl; its paintings come after the game is ready too
    if (state === 'tidy' && who === 'girl') await pg.waitForSelector('#turn', { state: 'visible', timeout: 15000 });
    const r = await P(pg, () => {
      const seen = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; };
      const box = e => { const b = e.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom, id: e.id || e.getAttribute('data-tool') }; };
      return { bar: [].filter.call(document.querySelectorAll('#bar button'), seen).map(box), top: [].filter.call(document.querySelectorAll('.bolinho-nav button, #sound'), seen).map(box),
        scroll: document.documentElement.scrollHeight - innerHeight > 1 || document.documentElement.scrollWidth - innerWidth > 1 };
    });
    // the braid (eighth slice, RN-1) is in the drawer of tidy hair of a client who has its painting: the girl
    const want = state === 'messy' ? ['comb', 'spray', 'dryer', 'basin'] : ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye'].concat(who === 'girl' ? ['braid', 'turn'] : [], ['undo', 'done']);
    assert.deepEqual(r.bar.map(b => b.id), want, where + ': the buttons of the drawer');
    const a = await at(pg, FACE[who][0], FACE[who][1]), z = await at(pg, FACE[who][2], FACE[who][3]);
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

test('CA-11: on a processor six times slower, a move of the finger with the spray or with the dryer takes less than 8 ms of work', async () => {
  for (const id of ['spray', 'dryer']) {
    const pg = await chair('girl'), m = PART.girl;
    if (id === 'dryer') { await soak(pg, 'girl'); await away(pg); }
    const cdp = await pg.context().newCDPSession(pg);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    await take(pg, id);
    if (id === 'spray') {                                  // the first move on dry hair, alone: nothing heavy waits for it
      const b0 = await S(pg, 'stats');
      await swipe(pg, [m.pass[0], [m.pass[0][0] + 2, m.pass[0][1] + 6]], 1);
      const a0 = await S(pg, 'stats'), first = (a0.work - b0.work) / (a0.moves - b0.moves);
      assert.ok(await wet(pg) > 0, 'the first move of the spray wet nothing');
      assert.ok(a0.moves - b0.moves <= 3, 'the first move was ' + (a0.moves - b0.moves) + ' moves');
      assert.ok(first < 8, 'spray: ' + first.toFixed(2) + ' ms of work in the first move on dry hair');
    }
    const before = await S(pg, 'stats');
    for (let i = 0; i < 4; i++) await swipe(pg, i % 2 ? m.pass.slice().reverse() : m.pass, 20);
    const after = await S(pg, 'stats'), moves = after.moves - before.moves, mean = (after.work - before.work) / moves;
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    assert.ok(moves >= 60, id + ': only ' + moves + ' moves were measured');
    assert.ok(mean < 8, id + ': ' + mean.toFixed(2) + ' ms of work in a move');
    clean(pg); await pg.context().close();
  }
});

test('CA-12: with the hair all wet, tidy or messy, less than 1 % of the points of hair at the top of the head stay as they were dry', async () => {
  for (const who of ['girl', 'boy']) for (const tidy of [true, false]) {
    const pg = await chairQuiet(who, { tidy }), m = PART[who], name = who + (tidy ? ', tidy' : ', messy');
    const wall = await seen(pg, m.wall), dry = await picture(pg, m.crown);
    await soak(pg, who); await away(pg);
    const d = await stayed(pg, dry, await picture(pg, m.crown), wall);
    assert.ok(d.hair > 1200, name + ': the picture of the top of the head has almost no hair: ' + d.hair);
    assert.ok(d.share < 0.01, name + ': ' + (100 * d.share).toFixed(1) + ' % of the hair at the top of the head stayed dry to the eye');
    clean(pg); await pg.context().close();
  }
});

test('CA-13: the wet hair of the boy is darker and keeps the drawing of its strands: at least 40 % of the difference of light among its points', async () => {
  const pg = await chairQuiet('boy'), m = PART.boy;
  const dry = await seen(pg, m.hair);
  await soak(pg, 'boy'); await away(pg);
  const now = await seen(pg, m.hair);
  assert.ok(dry.spread > 3, 'the dry hair has no drawing to keep: ' + dry.spread.toFixed(2));
  assert.ok(now.light < dry.light * 0.9, 'the wet hair is not darker: ' + dry.light.toFixed(1) + ' → ' + now.light.toFixed(1));
  assert.ok(now.spread > dry.spread * 0.4, 'the wet hair lost the drawing of its strands: ' + dry.spread.toFixed(2) + ' → ' + now.spread.toFixed(2));
  clean(pg); await pg.context().close();
});

test('CA-14: the dryer stops drying when the finger goes from the hair to the face without lifting, and dries again when it comes back', async () => {
  const pg = await chair('girl'), m = PART.girl;
  await soak(pg, 'girl'); await away(pg);
  await take(pg, 'dryer');
  const on = await at(pg, 340, 440), off = await at(pg, m.off[0][0], m.off[0][1]);
  await pg.mouse.move(on.x, on.y); await pg.mouse.down();
  await pg.waitForFunction(() => window.__studio.wet() < 0.9, null, { timeout: 2500 });
  await pg.mouse.move(off.x, off.y, { steps: 6 });
  await pg.waitForFunction(() => !window.__studio.busy(), null, { timeout: 1000 }).catch(() => assert.fail('the finger is on the face and the dryer goes on drying'));
  const held = await wet(pg);
  assert.ok(held > 0, 'the hair dried all over on the way to the face');
  await pg.waitForTimeout(400);
  assert.equal(await wet(pg), held, 'the hair went on drying with the finger on the face');
  await pg.mouse.move(on.x, on.y, { steps: 6 });
  await pg.waitForFunction(w => window.__studio.wet() < w, held, { timeout: 1500 }).catch(() => assert.fail('back on the hair, the dryer does not dry'));
  await pg.mouse.up(); await settled(pg);
  clean(pg); await pg.context().close();
});

test('CA-15: with wet hair every layer of hair is darker, the hair that falls and the messy hair too; the body and the paint of skin are not; cut hair falls in the layer of the hair that falls', async () => {
  const pg = await chair('girl', { tidy: false });
  const layers = () => P(pg, () => { const f = s => [].map.call(document.querySelectorAll(s), e => getComputedStyle(e).filter);
    return { hair: f('#client canvas.hair'), messy: f('#client canvas.messy'), fall: f('#client canvas.fx'), still: f('#stage, #client, #figure, #figure *, #client canvas.skin') }; });
  const none = v => v.every(f => f === 'none'), all = v => v.every(f => f !== 'none');
  let l = await layers();
  assert.equal(l.hair.length, 2); assert.equal(l.messy.length, 1); assert.equal(l.fall.length, 2); assert.ok(l.still.length >= 5, 'the body was not found');
  assert.ok(none(l.hair) && none(l.messy) && none(l.fall) && none(l.still), 'dry hair has a filter: ' + JSON.stringify(l));
  await soak(pg, 'girl');
  l = await layers();
  assert.ok(all(l.hair), 'the wet hair is not darker: ' + l.hair);
  assert.ok(all(l.messy), 'the wet messy hair is not darker: ' + l.messy);
  assert.ok(all(l.fall), 'the hair that falls from wet hair falls dry: ' + l.fall);
  assert.ok(none(l.still), 'the water darkens the body or the paint of skin: ' + l.still);
  await away(pg); await P(pg, () => window.__studio.tidy()); await pg.waitForFunction(() => !window.__studio.messy()); await still(pg);
  const falling = () => P(pg, () => [].some.call(document.querySelectorAll('#client canvas.fx'), c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 16) if (d[i] > 40) return true; return false; }));
  assert.equal(await falling(), false, 'something falls before any cut');
  await take(pg, 'clipper'); await press(pg, LOCK, 6);
  await pg.waitForFunction(() => [].some.call(document.querySelectorAll('#client canvas.fx'), c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 16) if (d[i] > 40) return true; return false; }), null, { timeout: 1500 }).catch(() => assert.fail('the cut hair does not fall in the layer of the hair that falls'));
  await pg.mouse.up(); await settled(pg);
  clean(pg); await pg.context().close();
});
