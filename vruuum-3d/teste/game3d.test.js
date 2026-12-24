// Vruuum! 2.0: the race in real 3D. Spec: docs/specs/vruuum-3d.md. Needs the motor-pixel copy at the root (Three.js).
// From the repository root: node --test vruuum-3d/teste/game3d.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p.replace(/^\/kids/, ''));
  if (!/^\/(kids|motor-pixel)\//.test(p) || !f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); });
after(async () => { if (browser) await browser.close(); server.close(); });
// force: this machine has no graphics chip, so the 3D is asked for by hand (CA-11 checks what happens without asking)
async function open(url, init, force) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 300 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => localStorage.setItem('bolinho:idioma', 'pt')); if (force !== false) await ctx.addInitScript(() => { window.VruuumForce3D = true; }); if (init) await ctx.addInitScript(init);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const page = await ctx.newPage(), errors = [], asked = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('request', r => asked.push(new URL(r.url()).pathname));
  await page.goto(base + url); return { ctx, page, errors, asked };
}
const ready = page => page.waitForFunction(() => window.VruuumMundo3D && VruuumMundo3D.on, null, { timeout: 30000 });
// a race drawn by hand, without the clock of the game: worlds, style, vehicles, place on the track
const scene = (page, o) => page.evaluate(async o => {
  if (!window.still) { window.still = true; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = () => 0; await new Promise(ok => raf(() => raf(ok))); }   // the demo behind the menu stops: two races at once share the same cameras
  const D = VruuumDesenho, M = VruuumMotor, W = VruuumMundo3D, w = o.w || 480, h = o.h || 300;
  const players = o.vehicles.map((v, k) => ({ cor: D.CORES[k], piloto: D.PILOTOS[k], veic: v })), rivals = (o.rivals || []).map((v, k) => ({ id: 'juju', veic: v, cor: D.CORES[(k + 2) % D.CORES.length], mod: {} }));
  const e = M.novaCorrida(o.level || 'normal', o.seed || 7, players.length, rivals, o.worlds); e.fase = 'corrida'; e.t = 1;
  D.definirEstilo(o.style || 'colorido'); D.preparar(e, players, 'pt', o.style || 'colorido');
  const at = o.at === 'loop' ? e.pista.loops[0].ini + 60 : o.at === 'tunnel' ? e.pista.tuneis[0][0] + 20 : o.at === 'river' ? e.pista.rios[0][0] + 20 : o.at || 60;
  e.jogadores.forEach(j => { j.z = at * 200; j.vel = 6000; }); e.rivais.forEach((r, k) => { r.z = at * 200 + 900 + k * 500; r.x = [-0.6, 0.6, 0][k % 3]; });
  for (const m of e.pista.mundos.slice(0, 1)) await W.load(m);
  D.passo(0.016, e, [{ dir: 0.4 }, { dir: -0.4 }]);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; W.capture = true;
  D.desenhar(cv.getContext('2d'), w, h, e, { toque: false, jogadores: players, margem: {}, semPlacar: true }); W.capture = false;
  const px = cv.getContext('2d').getImageData(0, 0, w, h).data, part = (x0, y0, x1, y1) => { const s = new Set(); for (let y = y0 * h | 0; y < y1 * h; y += 3) for (let x = x0 * w | 0; x < x1 * w; x += 3) { const i = (y * w + x) * 4; s.add((px[i] >> 4) * 256 + (px[i + 1] >> 4) * 16 + (px[i + 2] >> 4)); } return s.size; };
  return { world: e.pista.mundos[0], stats: W.stats(), sky: part(0, 0, 1, 0.3), ground: part(0, 0.5, 1, 1), url: o.picture && cv.toDataURL() };
}, o);

test('CA-1 the race is drawn in 3D behind the score', async () => {
  const { ctx, page, errors } = await open('vruuum-3d/?teste'); await ready(page);
  await page.evaluate(() => document.getElementById('btEntrar').click()); await page.waitForSelector('#menu.ativa'); await page.evaluate(() => document.getElementById('btCorrer').click());
  await page.waitForSelector('#jogo.ativa'); const before = await page.evaluate(() => VruuumMundo3D.stats().frames);
  await page.waitForFunction(n => VruuumMundo3D.stats().frames > n + 5, before, { timeout: 30000 });
  assert.ok(await page.evaluate(() => { const c = document.getElementById('mundo3d'), t = document.getElementById('tela'); return c.parentNode === t.parentNode && c.getBoundingClientRect().width === t.getBoundingClientRect().width && !!(c.compareDocumentPosition(t) & 4); }), 'the 3D picture is right behind the score');
  assert.deepEqual(errors, []); await ctx.close();
});
test('CA-2, CA-5 every world by day and at night, within the budget', async () => {
  const { ctx, page, errors } = await open('vruuum-3d/?teste'); await ready(page);
  for (const w of await page.evaluate(() => VruuumPista.MUNDOS)) for (const style of ['colorido', 'neon']) {
    const s = await scene(page, { worlds: [w], style, vehicles: ['classico'], rivals: ['moto', 'gt', 'escolar', 'ovo', 'urso'] });
    assert.equal(s.world, w); assert.ok(s.ground > 25, w + ' ' + style + ': ground too plain ' + s.ground); assert.ok(s.sky > 4, w + ' ' + style + ': sky too plain ' + s.sky);
    assert.ok(s.stats.calls > 5 && s.stats.calls <= 220, w + ' ' + style + ' draw calls ' + s.stats.calls); assert.ok(s.stats.triangles <= 260000, w + ' ' + style + ' triangles ' + s.stats.triangles);
  }
  assert.deepEqual(errors, []); await ctx.close();
});
test('CA-3 every vehicle: one body, on the ground, on the axis, right size', async () => {
  const { ctx, page, errors } = await open('vruuum-3d/?teste'); await ready(page);
  const all = await page.evaluate(() => VruuumVeiculos.LISTA.map(v => ({ id: v.id, w: v.w / 1000, h: v.h / 1000, fly: v.grupo === 'ar', least: v.cavalo ? 0.3 : 0.4, box: VruuumMundo3D.measure(v.id),
    cycle: Array.from({ length: 16 }, (_, k) => k / 16).map(f => VruuumMundo3D.measure(v.id, f)) })));   // cycle: axis and ground are taken over a whole cycle of movement (the stop sign of the bus opens, the skater kicks one leg at a time, the water ball hops)
  assert.equal(all.length, 37);   // least: the frame of the horse and of the dinosaur leaves room for the tail and the legs, seen from behind they are a third of it (as in the drawing of today)
  for (const v of all) {
    const b = v.box, wide = b.max[0] - b.min[0], tall = b.max[1] - b.min[1];
    const axis = v.cycle.reduce((sum, m) => sum + (m.min[0] + m.max[0]) / 2, 0) / v.cycle.length, foot = Math.min(...v.cycle.map(m => m.min[1]));
    assert.ok(b.parts > 3, v.id + ' parts ' + b.parts); assert.ok(b.calls <= 8, v.id + ' draws ' + b.calls);
    assert.ok(Math.abs(axis) < wide * 0.12, v.id + ' off the axis ' + axis + JSON.stringify(b));
    assert.ok(v.fly || Math.abs(foot) < 0.06, v.id + ' not on the ground ' + foot);
    assert.ok(tall > v.h * 0.4 && tall < v.h * 1.25 && wide > v.w * v.least && wide < v.w * 1.35, v.id + ' size ' + wide.toFixed(2) + 'x' + tall.toFixed(2) + ' for ' + v.w + 'x' + v.h);
    assert.ok(b.loose < 0.16, v.id + ' has a loose part, ' + b.loose + ' away');
  }
  assert.deepEqual(errors, []); await ctx.close();
});
test('CA-4 without 3D the race goes on with the drawing of today', async () => {
  const { ctx, page, errors } = await open('vruuum-3d/?teste', () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return /webgl/.test(k) ? null : g.call(this, k, o); }; });
  await page.evaluate(() => document.getElementById('btEntrar').click()); await page.waitForSelector('#menu.ativa'); await page.evaluate(() => document.getElementById('btCorrer').click()); await page.waitForSelector('#jogo.ativa'); await page.waitForTimeout(800);
  // the middle of the lower part: road, painted lines and the car, without the score
  const s = await page.evaluate(() => { const c = document.getElementById('tela'), d = c.getContext('2d').getImageData(c.width * 0.25 | 0, c.height * 0.6 | 0, c.width * 0.5 | 0, c.height * 0.38 | 0).data, k = new Set(); for (let i = 0; i < d.length; i += 4) k.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ',' + d[i + 3]); return { on: !!(window.VruuumMundo3D && VruuumMundo3D.on), colours: k.size }; });
  assert.equal(s.on, false); assert.ok(s.colours > 8, 'the road is drawn'); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-11 a device that would draw the 3D without a graphics chip uses the drawing of today', async () => {
  const { ctx, page, errors } = await open('vruuum-3d/?teste', null, false); await page.waitForFunction(() => window.VruuumMundo3D, null, { timeout: 30000 });
  await page.evaluate(() => document.getElementById('btEntrar').click()); await page.waitForSelector('#menu.ativa'); await page.evaluate(() => document.getElementById('btCorrer').click()); await page.waitForSelector('.bolinho-nav .bn-casa:not([hidden])', { timeout: 3000 });
  assert.equal(await page.evaluate(() => VruuumMundo3D.on), false); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-6 the path is continuous and the loop goes all the way round', async () => {
  const { ctx, page } = await open('vruuum-3d/?teste'); await ready(page);
  const r = await page.evaluate(() => { const out = []; for (const level of ['crianca', 'normal', 'turbo']) for (let seed = 1; seed < 9; seed++) {
    // seen from a camera every 60 segments, as in the race; units of 1000. bend: how much the step from one point to the next changes
    const p = VruuumPista.montar(level, seed), T = VruuumMundo3D.path(p); let bend = 0, back = 0, up = 1;
    for (let from = 0; from + 330 < p.segs.length; from += 60) { let a = null, b = null; for (let i = from; i < from + 320; i++) { const c = T.at(i, from), d = b && c.p.map((v, k) => v - b.p[k]); if (a) bend = Math.max(bend, Math.hypot(...d.map((v, k) => v - (b.p[k] - a.p[k])))); if (d && !p.segs[i - 1].loop && d[2] < 0.19) back++; up = Math.min(up, c.u[1]); a = b; b = c; } }
    out.push({ level, seed, bend, back, up }); } return out; });
  for (const p of r) { assert.ok(p.bend < 0.05 && p.back === 0, 'a jump in the road ' + JSON.stringify(p)); assert.ok(p.up < -0.99, 'loop upside down at the top ' + JSON.stringify(p)); }
  await ctx.close();
});
test('CA-7 the Vruuum! of today asks for nothing of the 2.0', async () => {
  const { ctx, page, asked, errors } = await open('vruuum/?teste'); await page.evaluate(() => document.getElementById('btEntrar').click()); await page.waitForSelector('#menu.ativa'); await page.evaluate(() => document.getElementById('btCorrer').click()); await page.waitForTimeout(1500);
  assert.deepEqual(asked.filter(u => /vruuum-3d|motor-pixel|three/.test(u)), []); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-9 two players, in the air, loop, tunnel and river', async () => {
  const { ctx, page, errors } = await open('vruuum-3d/?teste'); await ready(page);
  for (const o of [{ vehicles: ['policia', 'palhaco'] }, { vehicles: ['aviao', 'bolha'] }, { vehicles: ['jato'] }, { vehicles: ['bruxa'] }, { vehicles: ['gt'], at: 'loop' }, { vehicles: ['gt'], at: 'tunnel' }, { vehicles: ['gt'], at: 'river' }, { vehicles: ['cavalo'] }, { vehicles: ['dino'] }]) {
    const s = await scene(page, { worlds: ['floresta'], rivals: ['kart', 'heli'], ...o }); assert.ok(s.ground > 15, JSON.stringify(o) + ' too plain ' + s.ground); assert.ok(s.stats.calls <= 220 * o.vehicles.length, JSON.stringify(o) + ' draw calls ' + s.stats.calls);
  }
  assert.deepEqual(errors, []); await ctx.close();
});
test('CA-10 a slow device loses details step by step and they do not come back', async () => {
  const { ctx, page } = await open('vruuum-3d/?teste'); await ready(page);
  const r = await page.evaluate(() => { const W = VruuumMundo3D, out = [W.level()]; for (let k = 0; k < 4; k++) { for (let i = 0; i < 60; i++) W.pace(60); out.push(W.level()); } for (let i = 0; i < 300; i++) W.pace(16); out.push(W.level()); return out; });
  assert.equal(r[0], 0); assert.ok(r[1] >= 1 && r[2] > r[1], r.join()); assert.equal(r[5], r[4]); await ctx.close();
});
test('CA-12 a device too slow even with the least detail goes back to the drawing of today, in the middle of the race', async () => {
  const { ctx, page, errors } = await open('vruuum-3d/?teste'); await ready(page);
  await page.evaluate(() => document.getElementById('btEntrar').click()); await page.waitForSelector('#menu.ativa'); await page.evaluate(() => document.getElementById('btCorrer').click()); await page.waitForSelector('#jogo.ativa');
  const r = await page.evaluate(() => { const W = VruuumMundo3D, out = []; window.VruuumForce3D = false; for (let i = 0; i < 300; i++) W.pace(45); out.push(W.on, W.level()); for (let i = 0; i < 60; i++) W.pace(400); out.push(W.on); return out; });
  assert.deepEqual(r, [true, 3, false]);   // 45 ms a frame is still played in 3D; 400 ms is not
  await page.waitForTimeout(1500); const colours = await page.evaluate(() => { const c = document.getElementById('tela'), d = c.getContext('2d').getImageData(0, c.height * 0.8 | 0, c.width, 1).data, k = new Set(); for (let i = 0; i < d.length; i += 4) k.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ',' + d[i + 3]); return k.size; });
  assert.ok(colours > 8, 'the road is drawn'); assert.deepEqual(errors, []); await ctx.close();
});
