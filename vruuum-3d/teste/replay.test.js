// Vruuum! 2.0: the replay of the best moment, in the frame of the podium. Spec: docs/specs/vruuum-rastros-replay.md. From the root: node --test vruuum-3d/teste/replay.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const R = (() => { try { return require('../replay.js'); } catch (e) { return null; } })(), M = require('../../vruuum/motor.js');
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); });
after(async () => { if (browser) await browser.close(); server.close(); });

// ---------- rules, without a page ----------
// a whole race; plant: { second: event } put in the list of that moment
function race(plant, o) {
  const e = M.novaCorrida('crianca', 5, 1, [], ['praia'], { plus: true }), rec = R.begin(), path = [], left = { ...plant }; for (let k = 0; k < 9000 && e.fase !== 'fim'; k++) {
    const j = e.jogadores[0]; M.atualizar(e, [{ dir: Math.abs(j.x) < 0.1 ? 0 : -Math.sign(j.x) }], 0.033); e.eventos = e.eventos.filter(v => v.tipo === 'chegou'); Object.keys(left).forEach(s => { if (e.t >= +s) { e.eventos.push(left[s]); delete left[s]; } }); R.watch(rec, e, [{ lado: 0.2 }]); path.push([e.t, j.z, j.x]); }
  return { e, rec, path, clip: R.best(rec) };
}
test('CA-5 the best moment: the biggest skid wins over the rest, a crash never; with nothing, the arrival', () => {
  const a = race({ 10: { tipo: 'loopFeito', j: 0 }, 25: { tipo: 'miniturbo', j: 0, nivel: 3 }, 40: { tipo: 'batida', j: 0 }, 50: { tipo: 'lugar', j: 0, lugar: 3, subiu: false } }); assert.equal(a.clip.what, 'miniturbo'); assert.ok(a.clip.at >= 25 && a.clip.at < 25.2);
  assert.equal(race({ 30: { tipo: 'batida', j: 0 } }).clip.what, 'chegou'); assert.equal(race({ 20: { tipo: 'lugar', j: 0, lugar: 2, subiu: true }, 40: { tipo: 'loopFeito', j: 0 } }).clip.what, 'lugar');
  for (const c of [a.clip, race({}).clip]) { const n = c.shots.length, long = c.shots[n - 1].t - c.shots[0].t; assert.ok(long > 2.5 && long <= 6, 'long ' + long); assert.ok(n <= 6 * 20 + 2, 'shots ' + n); assert.ok(c.shots[0].t < c.at && c.shots[n - 1].t >= c.at, 'the moment is inside'); }
  assert.ok(a.rec.last.length <= 122, 'only the last seconds stay in memory'); assert.equal(R.best(R.begin()), null);
});
test('CA-5 the replay goes by the same way, and the race it came from does not change', () => {
  const { e, path, clip } = race({ 25: { tipo: 'miniturbo', j: 0, nivel: 3 } }), before = JSON.stringify(e.jogadores[0]), long = R.long(clip); let worst = 0;
  for (let t = 0; t <= long; t += 0.02) { const f = R.frame(clip, e, t), j = f.jogadores[0], p = path.reduce((a, b) => Math.abs(b[0] - f.t) < Math.abs(a[0] - f.t) ? b : a); worst = Math.max(worst, Math.abs(j.z - p[1])); assert.equal(f.fase, 'corrida'); assert.equal(f.pista, e.pista); assert.ok(f.view && isFinite(f.view.th) && f.view.zoom >= 0); assert.equal(f.eventos.length, 0); }
  assert.ok(worst < 400, 'way ' + worst); assert.equal(JSON.stringify(e.jogadores[0]), before); assert.equal(e.fase, 'fim');
});

// ---------- on the page ----------
const tap = (page, sel) => page.evaluate(q => document.querySelector(q).click(), sel);
async function atEnd(game, o) {
  const ctx = await browser.newContext({ viewport: { width: o.w || 640, height: o.h || 360 }, serviceWorkers: 'block', hasTouch: true, reducedMotion: o.calm ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(o => { localStorage.setItem('bolinho:idioma', o.lang || 'pt'); localStorage.setItem('vruuum.pref', JSON.stringify({ jogadores: 1, nivel: 'crianca', rivais: 'com', mundos: [], carros: [{ veic: 'gt', cor: 1, piloto: 0 }, { veic: 'moto', cor: 2, piloto: 1 }] })); if (o.real) window.VruuumForce3D = true;
    let m; Object.defineProperty(window, 'VruuumMotor', { configurable: true, get: () => m, set: v => { m = v; const f = v.novaCorrida; v.novaCorrida = function () { return window.race = f.apply(this, arguments); }; } }); }, o);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(base + game + '/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); if (o.real) await page.waitForFunction(() => window.VruuumMundo3D && VruuumMundo3D.on, null, { timeout: 60000 });
  await tap(page, '#btEntrar'); await page.waitForSelector('#menu.ativa'); if (o.two) { await tap(page, '[data-jogadores="2"]'); await tap(page, '#btTvControles'); } await tap(page, '#btCorrer'); await page.waitForSelector('#jogo.ativa');
  await page.evaluate(() => { const e = window.race, end = e.pista.zChegada, rep = window.VruuumReplay; for (let k = 0; k < 90000 && e.jogadores.some(j => j.z < end - 6000); k++) { VruuumMotor.atualizar(e, e.jogadores.map(j => ({ dir: Math.abs(j.x) < 0.1 ? 0 : -Math.sign(j.x) })), 0.03); if (rep && rep.rec) rep.watch(rep.rec, e, VruuumDesenho.nucleo.VS); } });
  await page.waitForSelector('#fim.ativa', { timeout: 60000 }); return { ctx, page, errors };
}
const playing = page => page.evaluate(() => !!(window.VruuumReplay && VruuumReplay.playing()));
const NAME = { pt: /Ver de novo/, en: /Watch again/, es: /Ver otra vez/ };
for (const o of [{ real: true, lang: 'pt' }, { real: false, lang: 'en', two: true, w: 1280, h: 720 }, { real: false, lang: 'es', w: 390, h: 844 }, { real: false, lang: 'pt', w: 780, h: 360 }]) test('CA-6 it plays once in the frame of the podium, the podium comes back, "watch again" repeats: ' + JSON.stringify(o), async () => {
  const { ctx, page, errors } = await atEnd('vruuum-3d', o); const result = await page.textContent('#resultado'), z = await page.evaluate(() => race.jogadores[0].z); await page.waitForFunction(() => VruuumReplay.playing(), null, { timeout: 15000 });
  const b = page.locator('#btReplay'); assert.match(await b.textContent(), NAME[o.lang]); assert.equal(await page.evaluate(() => { const c = document.getElementById('podio'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4 * 97) s.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); return s.size > 25; }), true, 'there is a picture');
  const at = await page.evaluate(() => { const b = document.getElementById('btReplay'), r = b.getBoundingClientRect(), q = document.getElementById('podio').getBoundingClientRect(); return { h: r.height, inside: r.left >= q.left && r.right <= q.right + 1 && r.top >= q.top - 1 && r.bottom <= q.bottom, half: r.width / q.width, top: [0.1, 0.5, 0.9].every(k => document.elementFromPoint(r.left + r.width * k, r.top + r.height * 0.5) === b) }; });
  assert.ok(at.h >= 40 && at.inside && at.half < 0.5 && at.top, 'in the corner of the picture, nothing over it ' + JSON.stringify(at));
  await page.waitForFunction(() => !VruuumReplay.playing(), null, { timeout: 25000 }); await page.waitForTimeout(1500); assert.equal(await playing(page), false, 'only once by itself'); await tap(page, '#btReplay'); assert.equal(await playing(page), true); assert.equal(await page.textContent('#resultado'), result); assert.equal(await page.evaluate(() => race.jogadores[0].z), z); assert.equal(await page.evaluate(() => document.getElementById('btDeNovo').offsetParent !== null), true); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-6 in 3D the vehicle is in the middle of the picture all the time, also who flies', async () => {
  const ctx = await browser.newContext({ serviceWorkers: 'block' }); await ctx.addInitScript(() => { window.VruuumForce3D = true; }); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(base + 'vruuum-3d/?teste'); await page.waitForFunction(() => window.VruuumMundo3D && VruuumMundo3D.on, null, { timeout: 60000 });
  const r = await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; const D = VruuumDesenho, M = VruuumMotor, R = VruuumReplay, out = {}, real = Date.now; Date.now = () => 1e9; for (const veic of ['gt', 'moto', 'aviao', 'jato', 'heli']) {
      const e = M.novaCorrida('crianca', 7, 1, [], ['praia'], { plus: true }), rec = R.begin(), cars = [{ cor: '#ff0000', piloto: '🐱', veic, corpo: 'menina' }]; e.fase = 'corrida'; e.contagem = 0; e.jogadores[0].z = 12000; D.preparar(e, cars, 'pt', 'colorido'); for (let k = 0; k < 170; k++) { M.atualizar(e, [{ dir: 0 }], 0.033); if (k === 90) e.eventos.push({ tipo: 'lugar', j: 0, lugar: 1, subiu: true }); R.watch(rec, e, D.nucleo.VS); }
      const clip = R.best(rec), cv = document.createElement('canvas'); cv.width = 360; cv.height = 210; const pic = (t, cor) => { D.nucleo.INFO[0].cor = cor; const f = R.frame(clip, e, t); f.who = 0; f.what = ['', '', '']; f.part = 0; for (let k = 0; k < 4; k++) D.replay(cv, f, cars); return cv.getContext('2d').getImageData(0, 0, 360, 210).data; };
      out[veic] = [0.05, 0.35, 0.65, 0.95].map(p => { const a = pic(R.long(clip) * p, '#ff0000'), b = pic(R.long(clip) * p, '#00c000'); let n = 0, x = 0, y = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 40) { n++; x += i / 4 % 360; y += Math.floor(i / 1440); } return [n, Math.round(x / n), Math.round(y / n)]; }); } Date.now = real; return out; });
  for (const v in r) r[v].forEach(([n, x, y]) => assert.ok(n > 250 && x > 90 && x < 270 && y > 50 && y < 190, v + ' ' + JSON.stringify(r))); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-7 another race or the menu while it plays: at once and without errors', async () => {
  const { ctx, page, errors } = await atEnd('vruuum-3d', { real: true }); await tap(page, '#btReplay'); assert.equal(await playing(page), true); await tap(page, '#btDeNovo'); await page.waitForSelector('#jogo.ativa'); assert.equal(await playing(page), false); await page.waitForTimeout(500); assert.ok(await page.evaluate(() => race.t >= 0 && race.fase !== 'fim' && race.jogadores[0].z < 20000)); assert.deepEqual(errors, []); await ctx.close();
  const b = await atEnd('vruuum-3d', {}); await tap(b.page, '#btReplay'); await tap(b.page, '#btMenu'); await b.page.waitForSelector('#menu.ativa'); assert.equal(await playing(b.page), false); await b.page.waitForTimeout(400); assert.deepEqual(b.errors, []); await b.ctx.close();
});
test('CA-8 less movement: it only plays when asked', async () => {
  const { ctx, page, errors } = await atEnd('vruuum-3d', { calm: true }); await page.waitForTimeout(7000); assert.equal(await playing(page), false); await tap(page, '#btReplay'); assert.equal(await playing(page), true); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-9 the first Vruuum! has no replay', async () => {
  const { ctx, page, errors } = await atEnd('vruuum', {}); assert.equal(await page.evaluate(() => (document.getElementById('btReplay') ? 1 : 0) + (typeof VruuumReplay === 'undefined' ? 0 : 1)), 0); assert.deepEqual(errors, []); await ctx.close();
});
