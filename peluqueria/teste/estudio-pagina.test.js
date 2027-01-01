// Haircut module of the Peluqueria, first playable slice: the screens in Chromium (spec docs/specs/estudio-fatia-1.md,
// CA-1 to CA-18, CA-20, CA-22 to CA-27). Run: node --test peluqueria/teste/estudio-pagina.test.js (from the root of the kids repository)
// Places are in points of the paintings (1040 x 1400), the same as in the hair proofs (prova-cabelo/teste).
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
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

async function page(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, hasTouch: !!opts.touch, isMobile: !!opts.mobile, locale: opts.locale || 'pt-BR', serviceWorkers: 'block' });
  const pg = await ctx.newPage(); const errors = [], outside = [];
  if (opts.before) await opts.before(pg);
  await pg.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  // the platform switches (recursos.js) are asked from a folder beside the site, which the test server does not have
  pg.on('console', m => { if (m.type() === 'error' && !/\/solverone-dados\/recursos\//.test(m.location().url)) errors.push(m.text()); });
  pg.on('pageerror', e => errors.push('pageerror: ' + e.message));
  pg.on('request', r => { if (!r.url().startsWith('http://localhost:')) outside.push(r.url()); });
  pg.errors = errors; pg.outside = outside;
  return pg;
}
// the module, open on the screen of choosing the client
async function open(opts = {}) {
  const pg = await page(opts);
  await pg.goto(game + 'estudio/index.html?teste' + (opts.query || ''));
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  return pg;
}
// the module with a client in the chair, with the hair already tidy: since the second slice the client arrives messy and
// the comb comes first (spec docs/specs/estudio-fatia-2.md, tests in estudio-pente.test.js); what is tested here starts after it
async function chair(who, opts) {
  const pg = await open(opts);
  await pg.click('.client-card[data-client="' + who + '"]');
  await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
  await pg.evaluate(() => window.__studio.tidy());
  await pg.waitForFunction(() => !window.__studio.messy());
  await still(pg);
  return pg;
}
const P = (pg, f, a) => pg.evaluate(f, a);
const S = (pg, name, ...args) => P(pg, ([n, a]) => window.__studio[n].apply(null, a), [name, args]);
const at = (pg, x, y) => S(pg, 'at', x, y);
const count = (pg, box) => P(pg, b => window.__studio.count.apply(null, b || []), box);
const alpha = (pg, x, y) => S(pg, 'alpha', x, y);
const settled = pg => pg.waitForFunction(() => !window.__studio.busy(), null, { timeout: 5000 });
// the camera has stopped: the client has the same size and place in two looks, one after the other, from now on
const still = async pg => {
  await pg.evaluate(() => { window.__k = null; });
  await pg.waitForFunction(() => { const r = document.getElementById('client').getBoundingClientRect(), k = [r.left, r.top, r.width].map(v => v.toFixed(2)).join(); const same = window.__k === k; window.__k = k; return same; }, null, { polling: 120, timeout: 5000 });
};
const size = pg => P(pg, () => document.getElementById('client').getBoundingClientRect().width / 1040);
const shown = (pg, sel) => P(pg, s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; }, sel);
const ink = pg => P(pg, () => { let t = 0; for (const c of document.querySelectorAll('#client canvas.hair')) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) t += d[i]; } return t; });
const keep = (pg, name) => P(pg, n => { window.__kept = window.__kept || {}; window.__kept[n] = [].map.call(document.querySelectorAll('#client canvas.hair'), c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data); }, name);
const differ = (pg, name) => P(pg, n => { let worst = 0; [].forEach.call(document.querySelectorAll('#client canvas.hair'), (c, k) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, o = window.__kept[n][k]; for (let i = 0; i < d.length; i++) { const e = Math.abs(d[i] - o[i]); if (e > worst) worst = e; } }); return worst; }, name);
async function swipe(pg, points, steps = 14) {
  const p = []; for (const q of points) p.push(await at(pg, q[0], q[1]));
  await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
  for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps });
  await pg.mouse.up();
  await settled(pg);
}
const take = async (pg, tool) => { await pg.click('.tool[data-tool="' + tool + '"]'); await still(pg); };
const around = (r, from, to, n = 8) => { const out = []; for (let i = 0; i <= n; i++) { const a = (from + (to - from) * i / n) * Math.PI / 180; out.push([520 + r * Math.sin(a), 330 - r * Math.cos(a)]); } return out; };
const LOCK = [[250, 460], [470, 460]], TOP = [[360, 175], [680, 175]], RIM = [470, 95, 570, 112];
const IN_LOCK = []; for (const y of [520, 560, 600]) for (let x = 320; x <= 390; x += 10) IN_LOCK.push([x, y]);
const alphas = async (pg, pts) => { const out = []; for (const p of pts) out.push(await alpha(pg, p[0], p[1])); return out; };
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const clean = pg => { assert.deepEqual(pg.errors, [], 'errors on the page'); assert.deepEqual(pg.outside, [], 'asked something from outside'); };

/* ---------- the entry of the game ---------- */

// waits for an answer the page gives later: waitForFunction with an async question never waits (a promise counts as yes)
async function until(pg, ask, arg, ms, what) {
  for (const end = Date.now() + ms; ; ) {
    if (await pg.evaluate(ask, arg)) return;
    assert.ok(Date.now() < end, what);
    await pg.waitForTimeout(500);
  }
}
test('CA-1: the entry of the game has "Cortar cabelo" in the three languages and a tap opens the screen of choosing the client', async () => {
  const want = { pt: '✂️ Cortar cabelo', en: '✂️ Cut hair', es: '✂️ Cortar el pelo' };
  for (const lang of ['pt', 'en', 'es']) {
    const pg = await page({ before: p => p.addInitScript(l => { try { localStorage.setItem('bolinho:idioma', l); } catch (e) {} }, lang) });
    await pg.goto(game + '?teste&idioma=' + lang);
    await pg.waitForFunction(() => window.PeluqueriaDebug && window.PeluqueriaDebug.pronto);
    assert.equal((await pg.textContent('#btCortar')).trim(), want[lang], 'name in ' + lang);
    if (lang === 'pt') {
      await pg.click('#btCortar');
      await pg.waitForFunction(() => document.body.getAttribute('data-screen') === 'pick', null, { timeout: 15000 });   // the link opens the module as people get it, without the test hook
      assert.match(pg.url(), /\/peluqueria\/estudio\/index\.html/);
      assert.ok(await shown(pg, '.client-card'));
    }
    await pg.context().close();
  }
});

test('CA-2: on phones, upright and lying down, both choices are whole on the screen, apart, and clear of the full-screen tab; not on the TV', async () => {
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [640, 360], [844, 390]]) {
    const pg = await page({ viewport: { width: w, height: h }, touch: true, mobile: true });   // the full-screen tab only exists on a touch device
    await pg.goto(game + '?teste');
    await pg.waitForFunction(() => window.PeluqueriaDebug && window.PeluqueriaDebug.pronto);
    await pg.waitForFunction(() => document.querySelector('.tela-inteira-bt'), null, { timeout: 5000 });
    const r = await P(pg, () => {
      const box = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom, w: b.width, h: b.height }; };
      return { cut: box('#btCortar'), go: box('#btEntrar'), tab: box('.tela-inteira-bt'), scroll: document.documentElement.scrollHeight - innerHeight };
    });
    const where = w + '×' + h;
    assert.ok(r.cut && r.cut.w >= 120 && r.cut.h >= 44, where + ': "Cortar cabelo" is too small or missing: ' + JSON.stringify(r.cut));
    for (const b of [r.cut, r.go]) assert.ok(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= w + 0.5 && b.y1 <= h + 0.5, where + ': a choice is cut by the screen: ' + JSON.stringify(b));
    assert.ok(r.cut.y1 <= r.go.y0 + 0.5 || r.cut.x1 <= r.go.x0 + 0.5 || r.go.x1 <= r.cut.x0 + 0.5, where + ': the two choices are one over the other');
    assert.ok(r.scroll <= 1, where + ': the entry scrolls');
    assert.ok(r.tab && r.tab.w > 0 && r.tab.h > 0, where + ': no full-screen tab to measure against');
    for (const b of [r.cut, r.go]) assert.ok(b.x0 >= r.tab.x1 || b.y1 <= r.tab.y0 || b.y0 >= r.tab.y1, where + ': a choice is under the full-screen tab');
    await pg.context().close();
  }
  const tv = await page({ viewport: { width: 1280, height: 720 } });
  await tv.goto(game + '?teste&tv=auto');
  await tv.waitForFunction(() => window.PeluqueriaDebug && window.PeluqueriaDebug.pronto);
  // the entry screen is in sight on the TV only until the room opens: what is asked is that the link is never drawn there
  assert.equal(await tv.evaluate(() => getComputedStyle(document.getElementById('btCortar')).display), 'none', 'the haircut is offered on the TV');
  await tv.context().close();
});

test('CA-3: the button of today still opens the start screen of the falling-items game with Play in sight', async () => {
  const pg = await page();
  await pg.goto(game + '?teste');
  await pg.waitForFunction(() => window.PeluqueriaDebug && window.PeluqueriaDebug.pronto);
  await pg.click('#btEntrar');
  await pg.waitForFunction(() => document.getElementById('inicio').classList.contains('ativa'));
  assert.ok(await shown(pg, '#btJogar'));
  await pg.context().close();
});

/* ---------- choosing the client ---------- */

test('CA-4: one card for each client of the list, with a name and a picture with hair; a tap puts that client in the chair with whole hair', async () => {
  const pg = await open();
  const list = await S(pg, 'clients');
  assert.ok(list.length >= 2);
  const cards = await P(pg, () => [].map.call(document.querySelectorAll('.client-card'), b => ({ id: b.getAttribute('data-client'), name: b.getAttribute('aria-label'), pics: [].filter.call(b.querySelectorAll('img'), i => i.complete && i.naturalWidth > 0).length, w: b.getBoundingClientRect().width })));
  assert.deepEqual(cards.map(c => c.id), list);
  for (const c of cards) { assert.ok(c.name && c.name.trim(), c.id + ': no name'); assert.ok(c.pics >= 2, c.id + ': the picture has no hair over the body'); assert.ok(c.w >= 120, c.id + ': the card is too small'); }
  assert.ok(await shown(pg, '#draw'));
  for (const who of list) {
    await pg.click('.client-card[data-client="' + who + '"]');
    await pg.waitForFunction(w => window.__studio.screen() === 'salon' && window.__studio.who() === w, who);
    assert.ok(await count(pg) > 3000, who + ': no hair in the chair');
    assert.equal(await S(pg, 'undoable'), 0);
    await S(pg, 'go', 'pick');
    await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  }
  clean(pg); await pg.context().close();
});

test('CA-4: the names of the clients and of the buttons come in English and in Spanish too', async () => {
  const seen = {};
  for (const lang of ['pt', 'en', 'es']) {
    const pg = await open({ query: '&idioma=' + lang, before: p => p.addInitScript(l => { try { localStorage.setItem('bolinho:idioma', l); } catch (e) {} }, lang) });
    seen[lang] = await P(pg, () => [].map.call(document.querySelectorAll('.client-card, #draw, .tool, #putaway, #undo, #done, #more, #next'), b => b.getAttribute('aria-label')));
    assert.ok(seen[lang].length >= 9 && seen[lang].every(s => s && s.trim()), lang + ': a button without a name: ' + JSON.stringify(seen[lang]));
    await pg.context().close();
  }
  assert.notDeepEqual(seen.pt, seen.en); assert.notDeepEqual(seen.pt, seen.es); assert.notDeepEqual(seen.en, seen.es);
});

test('CA-5: the dice puts a client of the list in the chair', async () => {
  const pg = await open();
  const list = await S(pg, 'clients'), got = new Set();
  for (let i = 0; i < 12; i++) {
    await pg.click('#draw');
    await pg.waitForFunction(() => window.__studio.screen() === 'salon');
    const who = await S(pg, 'who'); assert.ok(list.includes(who)); got.add(who);
    await S(pg, 'go', 'pick'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  }
  assert.ok(got.size >= 2, 'the dice always gives the same client');
  clean(pg); await pg.context().close();
});

/* ---------- the salon ---------- */

test('CA-6: without a tool the drawer is in sight and the finger changes nothing', async () => {
  const pg = await chair('girl');
  for (const sel of ['.tool[data-tool="scissors"]', '.tool[data-tool="tonic"]', '#undo', '#done']) assert.ok(await shown(pg, sel), sel + ' is not in sight');
  assert.equal(await shown(pg, '#putaway'), false);
  assert.equal(await P(pg, () => document.getElementById('undo').disabled), true);
  assert.equal(await S(pg, 'tool'), null);
  const before = await ink(pg);
  await swipe(pg, LOCK); await swipe(pg, TOP);
  assert.equal(await ink(pg), before, 'the bare finger changed the hair');
  assert.equal(await S(pg, 'undoable'), 0);
  clean(pg); await pg.context().close();
});

test('CA-7: with a tool in hand the drawer goes away and the camera gets close; putting it away brings both back', async () => {
  const pg = await chair('girl');
  const far = await size(pg);
  await take(pg, 'scissors');
  assert.equal(await S(pg, 'tool'), 'scissors');
  for (const sel of ['.tool[data-tool="scissors"]', '.tool[data-tool="tonic"]', '#done']) assert.equal(await shown(pg, sel), false, sel + ' is still in sight');
  assert.ok(await shown(pg, '#putaway') && await shown(pg, '#undo'));
  const near = await size(pg);
  assert.ok(near >= far * 1.25, 'the camera did not get close: ' + far + ' to ' + near);
  await pg.click('#putaway'); await still(pg);
  assert.equal(await S(pg, 'tool'), null);
  assert.ok(await shown(pg, '.tool[data-tool="scissors"]') && await shown(pg, '#done'));
  assert.equal(await shown(pg, '#putaway'), false);
  assert.ok(Math.abs(await size(pg) - far) < 0.002, 'the camera did not go back');
  clean(pg); await pg.context().close();
});

test('CA-8: one pass of the scissors thins the lock, three passes take it away below the cut', async () => {
  const pg = await chair('girl');
  await take(pg, 'scissors');
  const full = mean(await alphas(pg, IN_LOCK));
  assert.ok(full > 240, 'the lock is not full at the start: ' + full);
  await swipe(pg, LOCK);
  const one = mean(await alphas(pg, IN_LOCK));
  assert.ok(one > 40 && one < full - 25, 'after one pass the lock is not thinner: ' + full + ' to ' + one);
  await swipe(pg, LOCK); await swipe(pg, LOCK);
  const three = mean(await alphas(pg, IN_LOCK));
  assert.ok(three < 10, 'after three passes there is still hair below the cut: ' + three);
  assert.ok(await count(pg, [540, 100, 800, 720]) > 1500, 'the other side was cut too');
  clean(pg); await pg.context().close();
});

test('CA-9: undo brings the hair back to what it was before the gesture', async () => {
  const pg = await chair('girl');
  await take(pg, 'scissors');
  await keep(pg, 'start');
  await swipe(pg, LOCK);
  await keep(pg, 'one');
  assert.equal(await P(pg, () => document.getElementById('undo').disabled), false);
  await swipe(pg, LOCK);
  await pg.click('#undo'); await settled(pg);
  assert.equal(await differ(pg, 'one'), 0, 'undo did not bring the hair of one pass back');
  await pg.click('#undo'); await settled(pg);
  assert.equal(await differ(pg, 'start'), 0, 'undo did not bring the whole hair back');
  assert.equal(await P(pg, () => document.getElementById('undo').disabled), true);
  clean(pg); await pg.context().close();
});

test('CA-10: the tonic makes the cut hair grow back where it passes', async () => {
  const pg = await chair('girl');
  await take(pg, 'scissors');
  for (let i = 0; i < 3; i++) await swipe(pg, LOCK);
  assert.ok(mean(await alphas(pg, IN_LOCK)) < 10);
  await pg.click('#putaway'); await still(pg);
  await take(pg, 'tonic');
  assert.equal(await S(pg, 'tool'), 'tonic');
  for (let i = 0; i < 14; i++) await swipe(pg, [[250, 470 + i * 12], [470, 470 + i * 12], [250, 480 + i * 12]], 8);
  assert.ok(mean(await alphas(pg, IN_LOCK)) > 200, 'the hair did not grow back: ' + mean(await alphas(pg, IN_LOCK)));
  clean(pg); await pg.context().close();
});

test('CA-11: cutting on top startles the client, and the face goes back to calm', async () => {
  const pg = await chair('girl');
  await take(pg, 'scissors');
  assert.equal(await S(pg, 'face'), 'calm');
  let scared = false;
  for (let i = 0; i < 3 && !scared; i++) { await swipe(pg, TOP); scared = await S(pg, 'face') === 'oh'; }
  assert.ok(scared, 'no startled face after cutting on top');
  assert.ok(await P(pg, () => +getComputedStyle(document.querySelector('#client img.oh')).opacity > 0.9 || document.getElementById('client').classList.contains('oh')));
  await pg.waitForFunction(() => window.__studio.face() === 'calm', null, { timeout: 4000 });
  clean(pg); await pg.context().close();
});

test('CA-12: the tool is seen at the finger while it is on the screen; the scissors open and close while they move', async () => {
  const pg = await chair('girl');
  await take(pg, 'scissors');
  assert.equal(await shown(pg, '#hand'), false, 'the tool is seen with no finger on the screen');
  const a = await at(pg, 300, 460), b = await at(pg, 440, 460);
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y, { steps: 6 });
  const r = await P(pg, () => { const e = document.getElementById('hand'), q = e.getBoundingClientRect(); return { tool: e.getAttribute('data-tool'), snip: e.classList.contains('snip'), x0: q.left, y0: q.top, x1: q.right, y1: q.bottom, moving: getComputedStyle(e.querySelector('.blade')).animationName }; });
  assert.ok(await shown(pg, '#hand'));
  assert.equal(r.tool, 'scissors');
  assert.ok(r.snip && r.moving !== 'none', 'the scissors do not open and close while they cut');
  assert.ok(b.x >= r.x0 - 24 && b.x <= r.x1 + 24 && b.y >= r.y0 - 24 && b.y <= r.y1 + 24, 'the tool is not at the finger: ' + JSON.stringify([b, r]));
  await pg.mouse.up(); await settled(pg);
  assert.equal(await shown(pg, '#hand'), false, 'the tool stays on the screen after the finger left');
  await pg.click('#putaway'); await still(pg);
  await take(pg, 'tonic');
  await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y, { steps: 4 });
  assert.equal(await P(pg, () => document.getElementById('hand').getAttribute('data-tool')), 'tonic');
  await pg.mouse.up();
  clean(pg); await pg.context().close();
});

test('CA-13: the little hand shows where to pass until the first touch; the scissors of the drawer pulse until a tool is taken', async () => {
  const pg = await chair('girl');
  assert.equal(await shown(pg, '#guide'), false, 'the little hand is seen with no tool in hand');
  assert.ok(await P(pg, () => document.querySelector('.tool[data-tool="scissors"]').classList.contains('nudge')), 'the scissors of the drawer do not pulse');
  await take(pg, 'scissors');
  assert.ok(await shown(pg, '#guide'), 'no little hand with the scissors in hand');
  const g = await P(pg, () => { const q = document.getElementById('guide').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
  const a = await at(pg, 200, 300), b = await at(pg, 840, 800);
  assert.ok(g.x > a.x && g.x < b.x && g.y > a.y && g.y < b.y, 'the little hand is not over the hair');
  await swipe(pg, LOCK);
  assert.equal(await shown(pg, '#guide'), false, 'the little hand stayed after the first touch');
  await pg.click('#putaway'); await still(pg);
  assert.equal(await P(pg, () => document.querySelector('.tool[data-tool="scissors"]').classList.contains('nudge')), false, 'the scissors still pulse');
  await take(pg, 'scissors');
  assert.equal(await shown(pg, '#guide'), false, 'the little hand came back');
  clean(pg); await pg.context().close();
});

/* ---------- the reveal ---------- */

test('CA-14: done shows the client smiling with the hair as it was left, and the finger changes nothing there', async () => {
  const pg = await chair('girl');
  await take(pg, 'scissors');
  for (let i = 0; i < 3; i++) await swipe(pg, LOCK);
  await pg.click('#putaway'); await still(pg);
  await keep(pg, 'cut');
  await pg.click('#done');
  await pg.waitForFunction(() => window.__studio.screen() === 'reveal'); await still(pg);
  assert.equal(await S(pg, 'face'), 'smile');
  await pg.waitForFunction(() => +getComputedStyle(document.querySelector('#client img.smile')).opacity > 0.9, null, { timeout: 3000 });   // the smile comes in softly
  assert.ok(await P(pg, () => +getComputedStyle(document.querySelector('#client img.oh')).opacity < 0.1), 'the startled face is seen with the smile');
  assert.ok(await shown(pg, '#more') && await shown(pg, '#next'));
  for (const sel of ['.tool[data-tool="scissors"]', '#done', '#undo', '#putaway']) assert.equal(await shown(pg, sel), false, sel + ' is in sight at the reveal');
  assert.equal(await differ(pg, 'cut'), 0, 'the hair of the reveal is not the hair that was left');
  await swipe(pg, [[560, 460], [780, 460]]);
  assert.equal(await differ(pg, 'cut'), 0, 'the finger changed the hair at the reveal');
  clean(pg); await pg.context().close();
});

test('CA-15: back to cutting keeps the hair; another client goes to the choice, and the client chosen again has whole hair', async () => {
  const pg = await chair('girl');
  const whole = await count(pg);
  await take(pg, 'scissors');
  for (let i = 0; i < 3; i++) await swipe(pg, LOCK);
  await pg.click('#putaway'); await still(pg);
  const cut = await count(pg); assert.ok(cut < whole - 500);
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  await pg.click('#more'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); await still(pg);
  assert.equal(await count(pg), cut);
  assert.equal(await S(pg, 'face'), 'calm');
  assert.ok(await shown(pg, '.tool[data-tool="scissors"]'));
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="girl"]'); await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  await settled(pg);
  assert.equal(await count(pg), whole, 'the client came back with the hair cut');
  assert.equal(await S(pg, 'undoable'), 0);
  clean(pg); await pg.context().close();
});

test('CA-16: the coily hair of the boy gets smaller around the head, and the reveal shows his smile', async () => {
  const pg = await chair('boy');
  await take(pg, 'scissors');
  const rim = await count(pg, RIM), all = await count(pg);
  assert.ok(rim > 20, 'no hair at the rim at the start');
  for (let i = 0; i < 3; i++) await swipe(pg, around(200, -60, 60));
  assert.equal(await count(pg, RIM), 0, 'the rim is still there after three passes');
  assert.ok(await count(pg, [440, 170, 600, 240]) > 100, 'the hair near the head was cut too');
  assert.ok(await count(pg) < all);
  await pg.click('#putaway'); await still(pg);
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.equal(await S(pg, 'face'), 'smile');
  const src = await P(pg, () => document.querySelector('#client img.smile').currentSrc || document.querySelector('#client img.smile').src);
  const list = await P(pg, () => window.StudioData.clients.filter(c => c.id === 'boy')[0].smile);
  assert.ok(src.includes(list), 'the smile on the screen is not his: ' + src);
  clean(pg); await pg.context().close();
});

/* ---------- getting around ---------- */

test('CA-17: the house and the Back key go back to the choice of the client', async () => {
  const pg = await chair('girl');
  assert.ok(await shown(pg, '.bolinho-nav'), 'no navigation bar');
  await pg.click('.bolinho-nav button:first-child');
  await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  await pg.click('.client-card[data-client="boy"]');
  await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  await pg.goBack();
  await pg.waitForFunction(() => window.__studio.screen() === 'pick');
  assert.match(pg.url(), /estudio\/index\.html/);
  clean(pg); await pg.context().close();
});

test('CA-18: on small and lying screens every button is whole, apart from the others and clear of the navigation bar, the head is whole and the client does not end in the air', async () => {
  const HEAD = [300, 70, 740, 640];
  for (const [w, h] of [[320, 568], [390, 844], [844, 390]]) {
    const pg = await chair('girl', { viewport: { width: w, height: h } });
    const check = async (where, sels, head) => {
      const r = await P(pg, s => {
        const box = e => { const b = e.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom, id: e.id || e.getAttribute('data-tool') || e.getAttribute('data-client') }; };
        const seen = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05; };
        const nav = document.querySelector('.bolinho-nav');
        return { list: [].filter.call(document.querySelectorAll(s), seen).map(box), nav: nav ? box(nav) : null };
      }, sels);
      assert.ok(r.list.length >= 2, where + ': buttons missing');
      for (const b of r.list) {
        assert.ok(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= w + 0.5 && b.y1 <= h + 0.5, where + ': ' + b.id + ' is cut by the screen');
        assert.ok(b.x1 - b.x0 >= 44 && b.y1 - b.y0 >= 44, where + ': ' + b.id + ' is too small to touch');
        if (r.nav) assert.ok(b.x0 >= r.nav.x1 || b.y0 >= r.nav.y1 || b.x1 <= r.nav.x0, where + ': ' + b.id + ' is under the navigation bar');
        for (const o of r.list) if (o !== b) assert.ok(b.x1 <= o.x0 + 0.5 || o.x1 <= b.x0 + 0.5 || b.y1 <= o.y0 + 0.5 || o.y1 <= b.y0 + 0.5, where + ': ' + b.id + ' is over ' + o.id);
      }
      if (head) {
        const a = await at(pg, HEAD[0], HEAD[1]), z = await at(pg, HEAD[2], HEAD[3]), top = Math.min.apply(null, r.list.map(b => b.y0));
        assert.ok(a.x >= 0 && a.y >= 0 && z.x <= w && z.y <= top + 0.5, where + ': the head is not whole above the buttons: ' + JSON.stringify([a, z, top]));
        // the painting ends at the knees: its end stays behind the buttons or beyond the screen, never in the air above them
        const end = await at(pg, 0, 1400);
        assert.ok(end.y >= top - 0.5, where + ': the client ends in the air, ' + Math.round(top - end.y) + ' px above the buttons');
      }
    };
    const where = w + '×' + h;
    await check(where + ' salon, drawer', '#bar button', true);
    await take(pg, 'scissors');
    await check(where + ' salon, tool in hand', '#bar button', true);
    await pg.click('#putaway'); await still(pg);
    await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal'); await still(pg);
    await check(where + ' reveal', '#bar button', true);
    await pg.click('#next'); await pg.waitForFunction(() => window.__studio.screen() === 'pick');
    await check(where + ' choice', '.client-card, #draw', false);
    assert.ok(await P(pg, () => document.documentElement.scrollHeight - innerHeight <= 1), where + ': the choice scrolls');
    clean(pg); await pg.context().close();
  }
});

/* ---------- devices ---------- */

test('CA-20: a device that cannot open WebP gets the PNG copies and the salon works', async () => {
  const pg = await chair('girl', { before: p => p.route('**/*.webp', r => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })) });
  assert.ok(await count(pg) > 3000);
  assert.ok(await P(pg, () => /\.png$/.test(document.querySelector('#client img.body').currentSrc || document.querySelector('#client img.body').src)), 'the body is not the PNG copy');
  await take(pg, 'scissors');
  for (let i = 0; i < 3; i++) await swipe(pg, LOCK);
  assert.ok(mean(await alphas(pg, IN_LOCK)) < 10);
  await pg.context().close();
});

test('CA-22: a long gesture of the scissors keeps the work of each move under 8 ms on average', async () => {
  const pg = await chair('girl');
  await take(pg, 'scissors');
  const pts = []; for (let i = 0; i < 10; i++) pts.push([i % 2 ? 780 : 250, 380 + i * 30]);
  await swipe(pg, pts, 20);
  const s = await S(pg, 'stats');
  assert.ok(s.moves >= 100, 'few moves measured: ' + s.moves);
  assert.ok(s.work / s.moves < 8, 'the work of a move takes ' + (s.work / s.moves).toFixed(2) + ' ms on average');
  clean(pg); await pg.context().close();
});

test('CA-23: the page opens without an error or a blocked piece, from a touch screen too', async () => {
  const pg = await chair('boy', { touch: true });
  await pg.tap('.tool[data-tool="scissors"]'); await still(pg);
  const a = await at(pg, 520, 130);
  await pg.touchscreen.tap(a.x, a.y); await settled(pg);
  assert.deepEqual(await P(pg, () => window.__csp), []);
  clean(pg); await pg.context().close();
});

/* ---------- after the independent review ---------- */

test('CA-27: eleven gestures that cut leave exactly ten to undo', async () => {
  const pg = await chair('girl');
  await take(pg, 'scissors');
  const X = [260, 290, 320, 350, 380, 410, 440, 620, 650, 680, 710];   // short gestures side by side, on both sides of the face: each one cuts strands of its own
  for (let i = 0; i < X.length; i++) {
    await swipe(pg, [[X[i], 580], [X[i] + 24, 580]], 4);
    assert.equal(await S(pg, 'undoable'), Math.min(i + 1, 10), 'after gesture ' + (i + 1));
  }
  clean(pg); await pg.context().close();
});

test('CA-26: the same gesture of the scissors leaves the same hair in the approved proof and in the module, girl and boy', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block' });
  const proof = await ctx.newPage();
  await proof.goto(game.replace('/peluqueria/', '/prova-cabelo/') + 'layers.html?teste');
  await proof.waitForFunction(() => window.__salon && window.__salon.ready, null, { timeout: 15000 });
  const PTS = []; for (let y = 50; y <= 760; y += 14) for (let x = 214; x <= 826; x += 12) PTS.push([x, y]);
  const paint = (pg, hook) => pg.evaluate(([h, pts]) => pts.reduce((t, p) => t + window[h].alpha(p[0], p[1]), 0), [hook, PTS]);
  const run = async (pg, hook, gestures) => {
    const out = [await paint(pg, hook)];
    for (const g of gestures) {
      const p = []; for (const q of g) p.push(await pg.evaluate(([h, x, y]) => window[h].at(x, y), [hook, q[0], q[1]]));
      await pg.mouse.move(p[0].x, p[0].y); await pg.mouse.down();
      for (let i = 1; i < p.length; i++) await pg.mouse.move(p[i].x, p[i].y, { steps: 14 });
      await pg.mouse.up();
      await pg.waitForFunction(h => !window[h].busy(), hook, { timeout: 5000 });
      out.push(await paint(pg, hook));
    }
    return out;
  };
  const GIRL = [LOCK, LOCK, [[560, 520], [800, 520]], TOP], BOY = [around(200, -60, 60), around(200, -60, 60), around(150, 20, 80)];
  for (const [who, gestures] of [['girl', GIRL], ['boy', BOY]]) {
    if (who === 'boy') { await proof.click('#swap'); assert.equal(await proof.evaluate(() => window.__salon.who()), 'boy'); }
    assert.equal(await proof.evaluate(() => window.__salon.tool()), 'scissors');
    const want = await run(proof, '__salon', gestures);
    const pg = await chair(who);
    await take(pg, 'scissors');
    const got = await run(pg, '__studio', gestures);
    assert.equal(got[0], want[0], who + ': the whole hair is not the same as in the proof');
    for (let i = 1; i < want.length; i++) {
      assert.ok(want[i] < want[i - 1], who + ': gesture ' + i + ' cut nothing in the proof: ' + want.join(', '));
      assert.ok(Math.abs(got[i] - want[i]) <= want[0] * 0.002, who + ': after gesture ' + i + ' the paint of the hair is ' + want[i] + ' in the proof and ' + got[i] + ' in the module (whole: ' + want[0] + ')');
    }
    await pg.context().close();
  }
  await ctx.close();
});

test('CA-24: with the game kept on the device, the folder address of the module opens the choice of the client, with and without internet', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
  const pg = await ctx.newPage();
  await pg.goto(game + 'estudio/index.html');
  await pg.evaluate(() => navigator.serviceWorker.register('../sw.js'));
  await pg.waitForFunction(() => navigator.serviceWorker.getRegistration('../').then(r => !!(r && r.active && r.active.state === 'activated')), null, { timeout: 90000 });
  // the whole game is kept: the first page of the game, the page of the module and the last file of the list are in its drawer
  const last = fs.readFileSync(path.join(root, 'peluqueria', 'sw.js'), 'utf8').match(/var ARQUIVOS = \[([^\]]*)\]/)[1].match(/'([^']+)'\s*$/)[1];
  await until(pg, async files => {
    for (const k of await caches.keys()) {
      if (k.indexOf('peluqueria-') !== 0) continue;
      const c = await caches.open(k); let all = true;
      for (const f of files) if (!await c.match(new URL(f, location.href).href)) all = false;
      if (all) return true;
    }
    return false;
  }, ['../', 'index.html', '../' + last], 90000, 'the game was not kept whole on the device');
  for (const offline of [false, true]) {
    await ctx.setOffline(offline);
    for (const address of ['estudio/', 'estudio/index.html']) {
      await pg.goto(game + address);
      assert.ok(await pg.evaluate(() => !!navigator.serviceWorker.controller), 'the page is not answered from what the device keeps');
      const what = address + (offline ? ' without internet' : ' with internet');
      await pg.waitForFunction(() => document.body && document.body.getAttribute('data-screen') === 'pick', null, { timeout: 15000 }).catch(() => assert.fail(what + ': the choice of the client did not open'));
      assert.equal(await pg.locator('.client-card').count(), 2, what);
      assert.ok(await shown(pg, '.client-card[data-client="girl"] img'), what + ': the card has no picture');
    }
  }
  await ctx.close();
});

test('CA-25: a painting that fails once is asked again and the module opens whole', async () => {
  let n = 0;
  const pg = await open({ before: p => p.route('**/estudio/face-boy-smile.*', r => (n++ < 2 ? r.abort() : r.continue())) });
  assert.ok(n > 2, 'the painting was not asked again');
  assert.equal(await pg.locator('.client-card:visible').count(), 2);
  await pg.click('.client-card[data-client="boy"]'); await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  await pg.evaluate(() => window.__studio.tidy());        // he arrives messy since the second slice
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  await pg.waitForFunction(() => { const e = document.querySelector('#client img.smile'); return e && e.naturalWidth > 0 && +getComputedStyle(e).opacity > 0.9; }, null, { timeout: 3000 })   // the smile comes in softly
    .catch(() => assert.fail('the smile that arrived at the second try is not in sight'));
  await pg.context().close();
});

test('CA-25: a face piece that never arrives does not lock the module, and a client whose body never arrives is left out of the choice and of the draw', async () => {
  let pg = await open({ before: p => p.route('**/estudio/face-boy-smile.*', r => r.abort()) });
  assert.equal(await pg.locator('.client-card:visible').count(), 2, 'a missing face piece took a client away');
  await pg.click('.client-card[data-client="boy"]'); await pg.waitForFunction(() => window.__studio.screen() === 'salon');
  await pg.evaluate(() => window.__studio.tidy());        // he arrives messy since the second slice
  assert.ok(await count(pg) > 1000);
  await pg.click('#done'); await pg.waitForFunction(() => window.__studio.screen() === 'reveal');
  assert.equal(await S(pg, 'face'), 'smile');
  assert.equal(await shown(pg, '#client img.smile'), false, 'a broken picture is in sight');
  await pg.context().close();
  // the draw is told to take the last of its list every time: with the boy still in the list, it would be him
  pg = await open({ before: async p => { await p.route('**/estudio/client-boy.*', r => r.abort()); await p.addInitScript(() => { Math.random = () => 0.999; }); } });
  assert.deepEqual(await P(pg, () => [].filter.call(document.querySelectorAll('.client-card'), b => b.getBoundingClientRect().width > 0).map(b => b.getAttribute('data-client'))), ['girl']);
  for (let i = 0; i < 4; i++) {
    await pg.click('#draw'); await pg.waitForFunction(() => window.__studio.screen() === 'salon');
    assert.equal(await S(pg, 'who'), 'girl', 'the draw gave a client that cannot be shown');
    await S(pg, 'go', 'pick');
  }
  await pg.context().close();
});

test('CA-25: when no client can be shown, the waiting wheel gives way to a button to try again, with a name in the three languages, which opens the page again', async () => {
  const names = { pt: 'Tentar de novo', en: 'Try again', es: 'Intentar de nuevo' };
  for (const lang of ['pt', 'en', 'es']) {
    const pg = await page({ before: p => p.addInitScript(l => { try { localStorage.setItem('bolinho:idioma', l); } catch (e) {} }, lang) });
    const block = r => r.abort();
    await pg.route('**/estudio/*.{webp,png}', block);
    await pg.goto(game + 'estudio/index.html?teste&idioma=' + lang);
    await pg.waitForFunction(() => { const b = document.getElementById('retry'); return b && b.getBoundingClientRect().width > 0; }, null, { timeout: 20000 }).catch(() => assert.fail(lang + ': no way out of the waiting wheel'));
    assert.equal(await pg.getAttribute('#retry', 'aria-label'), names[lang]);
    assert.equal(await P(pg, () => document.body.getAttribute('data-screen')), 'load');
    assert.equal(await P(pg, () => getComputedStyle(document.body, '::after').display), 'none', lang + ': the wheel still turns beside the button');
    const r = await P(pg, () => { const b = document.getElementById('retry').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; });
    assert.ok(r[0] >= 0 && r[1] >= 0 && r[2] <= 390 && r[3] <= 844 && r[2] - r[0] >= 60 && r[3] - r[1] >= 60, lang + ': the button is cut or small');
    if (lang === 'pt') {
      await pg.unroute('**/estudio/*.{webp,png}', block);
      await pg.click('#retry');
      await pg.waitForFunction(() => window.__studio && window.__studio.ready && window.__studio.screen() === 'pick', null, { timeout: 15000 }).catch(() => assert.fail('the button did not open the page again'));
      assert.equal(await pg.locator('.client-card:visible').count(), 2);
    }
    await pg.context().close();
  }
});
