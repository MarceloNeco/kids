// Peluqueria: the entry screen with two buttons of the same size and the loading picture with the scissors (spec
// docs/specs/peluqueria-entrada-e-carregando.md, CA-1 to CA-6). Run: node --test peluqueria/teste/entrada.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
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
const SIZES = [[320, 568], [360, 640], [390, 844], [844, 390], [568, 320]];
const NAMES = { pt: ['✂️ Cortar cabelo', '🎩 Provar perucas'], en: ['✂️ Cut hair', '🎩 Try on wigs'], es: ['✂️ Cortar el pelo', '🎩 Probar pelucas'] };
async function entry(lang, size, more = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: size[0], height: size[1] }, locale: 'pt-BR', serviceWorkers: 'block' }, more));
  const pg = await ctx.newPage();
  await pg.addInitScript(v => { try { localStorage.setItem('bolinho:idioma', v); } catch (e) {} }, lang);
  await pg.goto(game + 'index.html?teste&idioma=' + lang);
  await pg.waitForFunction(() => window.PeluqueriaDebug && window.PeluqueriaDebug.pronto && !document.documentElement.classList.contains('bc-carregando'), null, { timeout: 20000 });
  await pg.waitForSelector('#btEntrar', { state: 'visible' });
  return pg;
}
// where a button is, and how its name lies in it
const button = (pg, sel) => P(pg, s => {
  const e = document.querySelector(s), r = e.getBoundingClientRect(), range = document.createRange(); range.selectNodeContents(e);
  const lines = [].map.call(range.getClientRects(), q => Math.round(q.top)).filter((v, i, a) => a.findIndex(w => Math.abs(w - v) <= 4) === i).length;
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height, lines, text: e.textContent.trim(), cut: e.scrollWidth > e.clientWidth + 1 };
}, sel);

test('CA-1, CA-2: on five screens and in three languages the two buttons are whole, of the same size, each name on one line, the haircut first', async () => {
  for (const lang of ['pt', 'en', 'es']) for (const size of SIZES) {
    const pg = await entry(lang, size), tag = lang + ' ' + size.join('×') + ': ';
    const a = await button(pg, '#btCortar'), b = await button(pg, '#btEntrar');
    assert.deepEqual([a.text, b.text], NAMES[lang], tag + 'the names of the buttons');
    for (const q of [a, b]) {
      assert.ok(q.left >= 0 && q.top >= 0 && q.right <= size[0] && q.bottom <= size[1], tag + q.text + ' is not whole on the screen');
      assert.equal(q.lines, 1, tag + q.text + ' takes ' + q.lines + ' lines');
      assert.ok(!q.cut, tag + q.text + ' does not fit its button');
    }
    assert.ok(Math.abs(a.width - b.width) <= 1 && Math.abs(a.height - b.height) <= 1, tag + 'the buttons are not of the same size: ' + a.width.toFixed(0) + '×' + a.height.toFixed(0) + ' and ' + b.width.toFixed(0) + '×' + b.height.toFixed(0));
    assert.ok(a.bottom <= b.top + 1 || a.right <= b.left + 1, tag + 'the haircut does not come first');
    await pg.context().close();
  }
});

test('CA-3: each button does what it did: the first opens the haircut, the second the start of the falling-items game', async () => {
  const pg = await entry('pt', [390, 844]);
  await pg.click('#btEntrar');
  await pg.waitForFunction(() => document.getElementById('inicio').classList.contains('ativa'), null, { timeout: 5000 });
  await pg.context().close();
  const p2 = await entry('pt', [390, 844]);
  await p2.click('#btCortar');
  await p2.waitForSelector('.client-card', { state: 'visible', timeout: 15000 });
  assert.ok(/\/estudio\//.test(p2.url()), 'the haircut did not open: ' + p2.url());
  await p2.context().close();
});

// the loading screen of the game, put back on a page that has already loaded
const loading = pg => P(pg, () => { document.documentElement.classList.add('bc-carregando'); return getComputedStyle(document.documentElement, '::before').backgroundImage; });
test('CA-4: the loading screen of the game shows the scissors, which move; with less motion asked for they stand still', async () => {
  const clip = { x: 95, y: 250, width: 200, height: 200 };
  const pg = await entry('pt', [390, 844]);
  assert.ok(/loading\.svg/.test(await loading(pg)), 'the loading screen does not show loading.svg: ' + await loading(pg));
  await pg.waitForTimeout(300);
  const one = (await pg.screenshot({ clip })).toString('base64'); await pg.waitForTimeout(400);
  assert.ok((await pg.screenshot({ clip })).toString('base64') !== one, 'the picture of the loading screen does not move');
  await pg.context().close();
  const calm = await entry('pt', [390, 844], { reducedMotion: 'reduce' });
  assert.ok(/loading-still\.svg/.test(await loading(calm)), 'with less motion asked for the loading screen does not show loading-still.svg'); await calm.waitForTimeout(300);
  const two = (await calm.screenshot({ clip })).toString('base64'); await calm.waitForTimeout(400);
  assert.ok((await calm.screenshot({ clip })).toString('base64') === two, 'with less motion asked for the picture still moves');
  await calm.context().close();
});

test('CA-5: the wait of the haircut module shows the same picture', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block' }), pg = await ctx.newPage();
  await pg.goto(game + 'estudio/index.html?teste');
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  const wait = p => P(p, () => { document.body.setAttribute('data-screen', 'load'); const c = getComputedStyle(document.body, '::after'); return { pic: c.backgroundImage, w: parseFloat(c.width) }; });
  const seen = await wait(pg);
  assert.ok(/loading\.svg/.test(seen.pic) && seen.w >= 100, 'the wait of the module does not show loading.svg: ' + JSON.stringify(seen));
  await ctx.close();
  const calm = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: 'reduce' }), p2 = await calm.newPage();
  await p2.goto(game + 'estudio/index.html?teste');
  await p2.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  assert.ok(/loading-still\.svg/.test((await wait(p2)).pic), 'with less motion asked for the wait of the module does not show loading-still.svg');
  await calm.close();
});

test('CA-6: the two pictures of the loading are there, small, kept on the device, without script; one moves, the other stands still', () => {
  const list = fs.readFileSync(path.join(root, 'peluqueria', 'sw.js'), 'utf8');
  for (const name of ['loading.svg', 'loading-still.svg']) {
    const file = path.join(root, 'peluqueria', name);
    assert.ok(fs.existsSync(file), 'peluqueria/' + name + ' is missing');
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(text.length < 4096, name + ' has ' + text.length + ' bytes');
    assert.ok(!/<script|javascript:|\son[a-z]+=|href=/i.test(text), name + ' has script or a link');
    assert.equal(/@keyframes/.test(text), name === 'loading.svg', name + (name === 'loading.svg' ? ' does not move' : ' moves'));
    assert.ok(list.includes("'" + name + "'"), name + ' is not in the list the device keeps');
  }
});
