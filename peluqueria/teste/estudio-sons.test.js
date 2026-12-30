// Haircut module of the Peluqueria, third slice: sounds, the clipper and the way back to the entry of the game
// (spec docs/specs/estudio-fatia-3.md, CA-3 to CA-16).
// Run: node --test peluqueria/teste/estudio-sons.test.js (from the root of the kids repository)
// Places are in points of the paintings (1040 x 1400). What sounded is read from the test hook: __studio.sound().
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const MUTE = 'sonarone-efeitos-mudo:peluqueria';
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

/* ---------- the sounds ---------- */

test('CA-3: the scissors that cut make their snip and the hair that falls makes its sound; the snip is not machine-gunned', async () => {
  const pg = await chair('girl');
  const info = (await sound(pg)).info;
  assert.equal(info.abertos, 16, 'the 16 sound files are not open: ' + JSON.stringify(info));
  assert.ok(info.memoriaMB > 0 && info.memoriaMB < 8, 'the open sounds take ' + info.memoriaMB + ' MB');
  await take(pg, 'scissors');
  assert.deepEqual(await heard(pg), [], 'something sounded before any cut');
  // the clock runs only while the finger passes: many locks are cut in a short time, and the snips are few
  const from = await at(pg, LOCK[0][0], LOCK[0][1]), to = await at(pg, LOCK[1][0], LOCK[1][1]);
  await pg.mouse.move(from.x, from.y); await pg.mouse.down();
  const t = Date.now();
  await pg.mouse.move(to.x, to.y, { steps: 30 });
  const snips = (await heard(pg)).filter(s => s === 'scissors').length, ms = Date.now() - t;
  await pg.mouse.up(); await settled(pg);
  const list = await heard(pg);
  assert.ok(snips >= 1, 'the scissors cut without a snip: ' + list.join());
  assert.ok(snips <= 1 + Math.floor(ms / 160), snips + ' snips in ' + ms + ' ms');
  assert.ok(list.includes('hair-fall'), 'the hair fell without a sound: ' + list.join());
  // a pass beside the hair changes nothing and makes no sound
  const n = list.length;
  await swipe(pg, [[60, 1100], [160, 1100]]);
  assert.equal((await heard(pg)).length, n, 'a pass beside the hair sounded');
  await pg.waitForFunction(() => window.__studio.sound().info.estado === 'running', null, { timeout: 5000 });   // the sound really is on after a touch
  clean(pg); await pg.context().close();
});

test('CA-4: the tonic that makes hair grow has its sound, and so has undo when it brings something back', async () => {
  const pg = await chair('girl');
  await take(pg, 'scissors');
  for (let i = 0; i < 3; i++) await swipe(pg, LOCK);
  await away(pg);
  let n = (await heard(pg)).length;
  await pg.click('#undo'); await settled(pg);
  let list = (await heard(pg)).slice(n);
  assert.deepEqual(list, ['undo'], 'undo: ' + list.join());
  n += list.length;
  await take(pg, 'tonic');
  await swipe(pg, [[250, 520], [470, 520]]);
  list = (await heard(pg)).slice(n);
  assert.ok(list.includes('grow-tonic'), 'the tonic made hair grow without a sound: ' + list.join());
  assert.ok(!list.includes('scissors') && !list.includes('hair-fall'), 'the tonic sounded like a cut: ' + list.join());
  clean(pg); await pg.context().close();
});

test('CA-5: the comb sounds while it takes mess away and stops after the finger lifts; the tidy hair is celebrated', async () => {
  const pg = await chair('girl', { tidy: false });
  await take(pg, 'comb');
  assert.deepEqual((await sound(pg)).on, [], 'a sound is on before the comb touches the hair');
  await press(pg, [[300, 420], [500, 420]], 12);
  let s = await sound(pg);
  assert.deepEqual(s.heard, ['+comb-brush'], 'the comb takes mess away in silence');
  // the comb stays where it is, with the finger down: nothing more to tidy there, the sound stops by itself
  await pg.waitForFunction(() => !window.__studio.sound().on.length, null, { timeout: 2000 });
  // it goes on: the sound is back, and it stops when the finger lifts
  const q = await at(pg, 700, 420);
  await pg.mouse.move(q.x, q.y, { steps: 12 });
  assert.deepEqual((await heard(pg)).filter(x => x === '+comb-brush').length, 2, 'the comb that goes on tidying is silent');
  await pg.mouse.up();
  await pg.waitForFunction(() => !window.__studio.sound().on.length, null, { timeout: 2000 });
  assert.equal((await sound(pg)).info.lacos.length, 0);
  // the comb beside the hair, under the mess and in sight: no sound
  const beside = await at(pg, 420, 850), size = pg.viewportSize();
  assert.ok(beside.x > 0 && beside.x < size.width && beside.y > 0 && beside.y < size.height, 'the place beside the hair is off the screen');
  const before = await S(pg, 'mess');
  await press(pg, [[420, 850], [620, 850]], 6);
  assert.deepEqual((await sound(pg)).on, [], 'the comb sounds beside the hair');
  await pg.mouse.up();
  assert.equal(await S(pg, 'mess'), before, 'the place beside the hair has mess');
  await combAll(pg, 'girl');
  assert.equal(await S(pg, 'messy'), false);
  s = await sound(pg);
  assert.equal(s.heard.filter(x => x === 'celebration').length, 1, 'the tidy hair was not celebrated once: ' + s.heard.join());
  assert.deepEqual(s.on, [], 'the comb went on sounding after the hair was tidy');
  clean(pg); await pg.context().close();
});

test('CA-6: Done plays the tune of the finished hair', async () => {
  const pg = await chair('boy');
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.deepEqual(await heard(pg), ['finished-tune']);
  clean(pg); await pg.context().close();
});

test('CA-7: the sound button is in sight on the three screens with a name in the three languages; a tap silences everything, it is remembered, another tap brings the sound back', async () => {
  const off = { pt: 'Desligar o som', en: 'Turn the sound off', es: 'Quitar el sonido' }, on = { pt: 'Ligar o som', en: 'Turn the sound on', es: 'Poner el sonido' };
  for (const l of ['en', 'es']) {
    const pg = await open(lang(l));
    assert.equal(await label(pg, '#sound'), off[l]);
    await pg.click('#sound');
    assert.equal(await label(pg, '#sound'), on[l]);
    await pg.context().close();
  }
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block' });
  let pg = await chair('girl', { context: ctx });
  const box = async () => P(pg, () => { const b = document.getElementById('sound').getBoundingClientRect(); return [b.width, b.height]; });
  assert.ok(await shown(pg, '#sound'), 'no sound button in the salon');
  assert.ok((await box()).every(v => v >= 44), 'the sound button is too small to touch');
  assert.equal(await label(pg, '#sound'), off.pt);
  const pic = await P(pg, () => document.querySelector('#sound use').getAttribute('href'));
  assert.equal(await P(pg, k => localStorage.getItem(k), MUTE), null, 'something is kept on the device before the sound is turned off');
  await take(pg, 'scissors'); await swipe(pg, LOCK); await away(pg);
  let n = (await heard(pg)).length;
  assert.ok(n > 0);
  await pg.click('#sound');
  assert.equal(await label(pg, '#sound'), on.pt);
  assert.notEqual(await P(pg, () => document.querySelector('#sound use').getAttribute('href')), pic, 'the picture of the sound button did not change');
  assert.equal((await sound(pg)).muted, true);
  await take(pg, 'scissors'); await swipe(pg, LOCK); await away(pg);
  await take(pg, 'clipper'); await press(pg, [[560, 460], [780, 460]]);
  assert.deepEqual((await sound(pg)).info.lacos, [], 'the clipper hums with the sound off');
  await pg.mouse.up(); await settled(pg); await away(pg);
  await pg.click('#undo'); await settled(pg);
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.ok(await shown(pg, '#sound'), 'no sound button on the reveal');
  assert.equal((await heard(pg)).filter(s => s.charAt(0) !== '+' && s.charAt(0) !== '-').length, n, 'something sounded with the sound off: ' + (await heard(pg)).slice(n).join());
  assert.equal(await P(pg, k => localStorage.getItem(k), MUTE), '1');
  clean(pg); await pg.close();
  // the module opened again: still silent
  pg = await chair('girl', { context: ctx });
  assert.ok(await shown(pg, '#sound'));
  assert.equal(await label(pg, '#sound'), on.pt, 'the choice was not remembered');
  await take(pg, 'scissors'); await swipe(pg, LOCK); await away(pg);
  assert.deepEqual(await heard(pg), []);
  await pg.click('#sound');
  assert.equal(await label(pg, '#sound'), off.pt);
  assert.equal(await P(pg, k => localStorage.getItem(k), MUTE), null);
  await take(pg, 'scissors'); await swipe(pg, LOCK);
  assert.ok((await heard(pg)).includes('scissors'), 'the sound did not come back');
  clean(pg); await ctx.close();
  // on the choice of the client too
  pg = await open();
  assert.ok(await shown(pg, '#sound'), 'no sound button on the choice of the client');
  await pg.context().close();
});

test('CA-8: without the sounds, and without the sound piece, the whole play works and the page has no error', async () => {
  for (const opts of [{ sounds: false, tidy: false }, { piece: false, tidy: false }]) {
    const what = opts.piece === false ? 'no piece' : 'no sounds';
    const pg = await chair('boy', opts);
    assert.equal(await shown(pg, '#sound'), opts.piece !== false, what + ': the sound button');
    await take(pg, 'comb'); await combAll(pg, 'boy');
    assert.equal(await S(pg, 'messy'), false, what + ': the comb did not tidy the hair');
    await pg.waitForFunction(() => !window.__studio.tool());
    await still(pg);
    const full = await count(pg);
    await take(pg, 'clipper'); await swipe(pg, [[400, 150], [640, 150]]); await away(pg);
    assert.ok(await count(pg) < full, what + ': the clipper did not cut');
    await pg.click('#undo'); await settled(pg);
    assert.equal(await count(pg), full, what + ': undo did not bring the hair back');
    await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
    assert.equal(await S(pg, 'face'), 'smile');
    const s = await sound(pg);
    assert.deepEqual(s.heard.filter(x => x.charAt(0) !== '+' && x.charAt(0) !== '-'), [], what + ': something sounded');
    clean(pg); await pg.context().close();
  }
});

/* ---------- the clipper ---------- */

test('CA-9: the clipper is in the drawer between the scissors and the tonic; one pass takes what three passes of the scissors take, the hair falls, it hums only while the finger is down, and one undo brings it all back', async () => {
  const names = { pt: 'Máquina de cortar', en: 'Hair clipper', es: 'Maquinilla de cortar el pelo' };
  for (const l of ['pt', 'en', 'es']) {
    const pg = await chair('girl', lang(l));
    assert.deepEqual(await tools(pg), ['scissors', 'clipper', 'tonic', 'spray', 'dryer', 'dye', 'braid'], l + ': the drawer of a tidy client');
    assert.equal(await label(pg, '.tool[data-tool="clipper"]'), names[l]);
    await pg.context().close();
  }
  for (const [who, line, box] of [['girl', LOCK, [200, 380, 520, 1000]], ['boy', [[400, 150], [640, 150]], null]]) {
    let pg = await chair(who);
    const full = await count(pg, box);
    await take(pg, 'scissors');
    await swipe(pg, line);
    const one = await count(pg, box);
    await swipe(pg, line); await swipe(pg, line);
    const three = await count(pg, box);
    assert.ok(three < full, who + ': three passes of the scissors took nothing');
    await pg.context().close();

    pg = await chair(who);
    assert.equal(await count(pg, box), full);
    await take(pg, 'clipper');
    assert.equal(await P(pg, () => document.getElementById('hand').hidden), true);
    await press(pg, line);
    assert.equal(await shown(pg, '#hand .fig.clipper'), true, who + ': the clipper is not seen at the finger');
    let s = await sound(pg);
    assert.deepEqual(s.on, ['clipper'], who + ': the clipper does not hum with the finger down');
    await pg.waitForFunction(() => window.__studio.sound().info.lacos.indexOf('clipper') >= 0, null, { timeout: 5000 });   // it really is in the air
    await pg.mouse.up();
    assert.deepEqual((await sound(pg)).on, [], who + ': the clipper hums after the finger lifts');
    s = await sound(pg);
    assert.ok(s.heard.includes('hair-fall'), who + ': the hair fell without a sound: ' + s.heard.join());
    assert.ok(!s.heard.includes('scissors'), who + ': the clipper snips like scissors');
    await settled(pg);
    const once = await count(pg, box);
    assert.ok(Math.abs(once - three) <= Math.max(4, (full - three) * 0.03), who + ': one pass of the clipper left ' + once + ' cells, three passes of the scissors ' + three + ' (whole: ' + full + ')');
    if (who === 'boy') assert.ok(once < one, who + ': the clipper cut no more than one pass of the scissors: ' + once + ' and ' + one);
    assert.equal(await S(pg, 'undoable'), 1);
    await away(pg);
    await pg.click('#undo'); await settled(pg);
    assert.equal(await count(pg, box), full, who + ': one undo did not bring the pass back');
    // the tonic grows what the clipper cut
    await take(pg, 'clipper'); await swipe(pg, line); await away(pg);
    const cut = await count(pg, box);
    await take(pg, 'tonic');
    for (let i = 0; i < 8; i++) await swipe(pg, line.map(p => [p[0], p[1] + 40]));
    assert.ok(await count(pg, box) > cut, who + ': the tonic did not grow what the clipper cut');
    clean(pg); await pg.context().close();
  }
});

test('CA-10: the clipper on the top of the head startles the client', async () => {
  const pg = await chair('girl');
  await take(pg, 'clipper');
  assert.equal(await S(pg, 'face'), 'calm');
  await swipe(pg, TOP);
  assert.equal(await S(pg, 'face'), 'oh');
  clean(pg); await pg.context().close();
});

test('CA-13: a sound that goes on stops when the tool is put away or the screen changes with the finger still down', async () => {
  const pg = await chair('girl');
  await take(pg, 'clipper');
  await press(pg, [[560, 460], [780, 460]]);
  assert.deepEqual((await sound(pg)).on, ['clipper']);
  await P(pg, () => document.getElementById('putaway').click());
  assert.deepEqual((await sound(pg)).on, [], 'the clipper hums in the drawer');
  await pg.mouse.up();
  await take(pg, 'clipper');
  await press(pg, [[560, 520], [780, 520]]);
  assert.deepEqual((await sound(pg)).on, ['clipper']);
  await S(pg, 'go', 'pick');
  assert.deepEqual((await sound(pg)).on, [], 'the clipper hums on the choice of the client');
  await pg.mouse.up();
  const s = await sound(pg);
  assert.deepEqual(s.info.lacos, []);
  clean(pg); await pg.context().close();
});

/* ---------- the way back to the entry of the game ---------- */

test('CA-11: on the choice of the client a button with a name in the three languages opens the entry of the Peluqueria; it is not on the other screens', async () => {
  const names = { pt: 'Voltar à entrada da Peluqueria', en: 'Back to the Peluqueria entrance', es: 'Volver a la entrada de Peluqueria' };
  for (const l of ['en', 'es']) {
    const pg = await open(lang(l));
    assert.equal(await label(pg, '#entry'), names[l]);
    await pg.context().close();
  }
  let pg = await chair('girl');
  assert.equal(await shown(pg, '#entry'), false, 'the way back to the entry is in the salon');
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.equal(await shown(pg, '#entry'), false, 'the way back to the entry is on the reveal');
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  assert.ok(await shown(pg, '#entry'), 'no way back to the entry on the choice of the client');
  assert.equal(await label(pg, '#entry'), names.pt);
  await pg.click('#entry');
  await pg.waitForURL(u => /\/peluqueria\/(index\.html)?(\?.*)?$/.test(u.pathname + u.search), { timeout: 10000 });
  await pg.waitForSelector('#btCortar', { state: 'visible', timeout: 10000 });
  await pg.context().close();
});

test('CA-12: on small and lying screens the two new buttons are whole, big enough, clear of the navigation bar, the cards, the dice and the drawer, and the choice does not scroll', async () => {
  for (const [w, h] of [[320, 568], [390, 844], [568, 320], [844, 390]]) {
    const pg = await chair('girl', { viewport: { width: w, height: h } });
    const where = w + '×' + h;
    const check = async (place, mine, others) => {
      const r = await P(pg, ([m, o]) => {
        const box = e => { const b = e.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom, id: e.id || e.className || e.getAttribute('data-tool') }; };
        const seen = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; };
        return { mine: [].filter.call(document.querySelectorAll(m), seen).map(box), others: [].filter.call(document.querySelectorAll(o), seen).map(box) };
      }, [mine.join(), others]);
      assert.equal(r.mine.length, mine.length, where + ' ' + place + ': ' + mine.join() + ' not all in sight');
      assert.ok(r.others.length >= 2, where + ' ' + place + ': nothing to compare with');
      for (const b of r.mine) {
        assert.ok(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= w + 0.5 && b.y1 <= h + 0.5, where + ' ' + place + ': ' + b.id + ' is cut by the screen');
        assert.ok(b.x1 - b.x0 >= 44 && b.y1 - b.y0 >= 44, where + ' ' + place + ': ' + b.id + ' is too small to touch');
        for (const o of r.others.concat(r.mine.filter(x => x !== b))) assert.ok(b.x1 <= o.x0 + 0.5 || o.x1 <= b.x0 + 0.5 || b.y1 <= o.y0 + 0.5 || o.y1 <= b.y0 + 0.5, where + ' ' + place + ': ' + b.id + ' is over ' + o.id);
      }
    };
    await check('salon', ['#sound'], '.bolinho-nav button, #bar button');
    // the head is still whole under the top buttons
    const a = await at(pg, 300, 70), z = await at(pg, 740, 70), sb = await P(pg, () => { const b = document.getElementById('sound').getBoundingClientRect(); return { x0: b.left, y1: b.bottom }; });
    assert.ok(a.y >= sb.y1 - 0.5 || z.x <= sb.x0 + 0.5, where + ': the sound button is over the top of the hair');
    await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal'); await still(pg);
    await check('reveal', ['#sound'], '.bolinho-nav button, #bar button');
    await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
    await check('choice', ['#sound', '#entry'], '.bolinho-nav button, .client-card, #draw');
    assert.ok(await P(pg, () => document.documentElement.scrollHeight - innerHeight <= 1 && document.documentElement.scrollWidth - innerWidth <= 1), where + ': the choice scrolls');
    clean(pg); await pg.context().close();
  }
});

/* ---------- found by the independent review of the third slice ---------- */

// the pages the phone's Back opens, one press at a time, until the page `until` (or `most` presses)
async function backs(pg, until = 'shelf', most = 6) {
  const seen = [];
  for (let i = 0; i < most; i++) {
    await pg.goBack().catch(() => {}); await pg.waitForTimeout(350);
    const u = new URL(pg.url()), name = /\/peluqueria\/estudio\//.test(u.pathname) ? 'module' : /\/peluqueria\//.test(u.pathname) ? 'entry' : 'shelf';
    seen.push(name); if (name === until) break;
  }
  return seen;
}
// the shelf, then the entry of the Peluqueria opened from it, in a new tab
async function entry() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block' });
  const pg = await ctx.newPage();
  await pg.goto(game.replace(/peluqueria\/$/, '') + 'index.html');
  await pg.evaluate(u => { location.href = u; }, game + 'index.html');
  await pg.waitForSelector('#btCortar', { state: 'visible', timeout: 15000 });
  return pg;
}
const inside = async pg => { await pg.click('#btCortar'); await pg.waitForSelector('.client-card', { state: 'visible', timeout: 15000 }); };

test('CA-14: the button back to the entry leaves no screen behind: from the entry the phone\'s Back never opens the module again and reaches the shelf in as many presses as after the phone\'s own Back, after one round trip and after two', async () => {
  // the measure to compare with: into the module and back to the entry by the phone's Back
  let pg = await entry();
  await inside(pg); await pg.mouse.click(6, 420);
  const home = await backs(pg, 'entry');
  assert.equal(home[home.length - 1], 'entry', 'the phone\'s Back did not bring the entry back: ' + home.join());
  await pg.waitForSelector('#btCortar', { state: 'visible', timeout: 10000 });
  await pg.mouse.click(6, 420);                             // a touch on the entry
  const plain = await backs(pg);
  assert.equal(plain[plain.length - 1], 'shelf', 'the phone\'s Back never left the entry: ' + plain.join());
  assert.ok(!plain.includes('module'));
  await pg.context().close();
  for (const trips of [1, 2]) {
    pg = await entry();
    for (let i = 0; i < trips; i++) {
      await inside(pg);
      await pg.click('#entry');
      await pg.waitForURL(u => /\/peluqueria\/(index\.html)?$/.test(u.pathname), { timeout: 10000 });
      await pg.waitForSelector('#btCortar', { state: 'visible', timeout: 10000 });
    }
    await pg.mouse.click(6, 420);                           // a touch on the entry
    const seen = await backs(pg);
    assert.ok(!seen.includes('module'), trips + ' round trip(s): the phone\'s Back opened the module again: ' + seen.join());
    assert.equal(seen[seen.length - 1], 'shelf', trips + ' round trip(s): the phone\'s Back never left: ' + seen.join());
    // one press more for each round trip after the first: the navigation bar of the entry, loaded again, guards itself again
    assert.ok(seen.length <= plain.length + trips - 1, trips + ' round trip(s): ' + seen.length + ' presses of Back to leave the entry; without the button, ' + plain.length);
    await pg.context().close();
  }
});

test('CA-15: a sound that goes on stops when the touch is cancelled, with the clipper and with the comb', async () => {
  let pg = await chair('girl');
  await pg.evaluate(() => { document.addEventListener('pointermove', e => { window.__id = e.pointerId; }, true); });
  await take(pg, 'clipper');
  await press(pg, [[560, 460], [780, 460]]);
  assert.deepEqual((await sound(pg)).on, ['clipper']);
  await P(pg, () => { document.getElementById('stage').dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: window.__id, pointerType: 'mouse' })); });
  let s = await sound(pg);
  assert.deepEqual(s.on, [], 'the clipper hums after the touch was cancelled');
  assert.deepEqual(s.info.lacos, []);
  await pg.mouse.up();
  clean(pg); await pg.context().close();
  pg = await chair('girl', { tidy: false });
  await pg.evaluate(() => { document.addEventListener('pointermove', e => { window.__id = e.pointerId; }, true); });
  await take(pg, 'comb');
  await press(pg, [[300, 300], [700, 300]]);
  assert.deepEqual((await sound(pg)).on, ['comb-brush']);
  await P(pg, () => { document.getElementById('stage').dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: window.__id, pointerType: 'mouse' })); });
  s = await sound(pg);
  assert.deepEqual(s.on, [], 'the comb sounds after the touch was cancelled');
  assert.deepEqual(s.info.lacos, []);
  await pg.mouse.up();
  clean(pg); await pg.context().close();
});

test('CA-16: the sound of the hair that falls and the sound of the tonic are not machine-gunned either', async () => {
  const pg = await chair('girl');
  // the clock runs only while the finger passes, as with the snip (CA-3)
  const pass = async (line, id) => {
    const from = await at(pg, line[0][0], line[0][1]), to = await at(pg, line[1][0], line[1][1]), n = (await heard(pg)).length;
    await pg.mouse.move(from.x, from.y); await pg.mouse.down();
    const t = Date.now();
    await pg.mouse.move(to.x, to.y, { steps: 40 });
    const got = (await heard(pg)).slice(n).filter(x => x === id).length, ms = Date.now() - t;
    await pg.mouse.up(); await settled(pg);
    return { got, ms };
  };
  await take(pg, 'clipper');
  let r = await pass([[230, 560], [470, 560]], 'hair-fall');
  assert.ok(r.got >= 1, 'the clipper cut and no hair was heard falling');
  assert.ok(r.got <= 1 + Math.floor(r.ms / 350), r.got + ' sounds of hair falling in ' + r.ms + ' ms');
  await away(pg);
  await take(pg, 'tonic');
  r = await pass([[230, 560], [470, 560]], 'grow-tonic');
  assert.ok(r.got >= 1, 'the tonic made hair grow without a sound');
  assert.ok(r.got <= 1 + Math.floor(r.ms / 500), r.got + ' sounds of the tonic in ' + r.ms + ' ms');
  clean(pg); await pg.context().close();
});
