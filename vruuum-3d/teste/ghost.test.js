// Vruuum! 2.0: the ghost car (race against your own best race). Spec: docs/specs/vruuum-fantasma-garagem.md. From the root: node --test vruuum-3d/teste/ghost.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const F = (() => { try { return require('../ghost.js'); } catch (e) { return null; } })(), M = require('../../vruuum/motor.js'), P = require('../../vruuum/pista.js');
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); });
after(async () => { if (browser) await browser.close(); server.close(); });

// ---------- rules, without a page ----------
const race = (level, seed, mod) => { const e = M.novaCorrida(level, seed, 1, [], ['praia'], { plus: true }); e.jogadores[0].mod = mod || { vel: 1, curva: 1 }; return e; };
// drives the race to the end with a steering that depends only on the race; look: called after every step
function drive(e, look) { const dts = [0.016, 0.017, 0.033, 0.016]; for (let k = 0; k < 60000 && e.fase !== 'fim'; k++) { const j = e.jogadores[0], w = Math.sin(e.t * 0.9) * 0.55 - j.x; M.atualizar(e, [{ dir: Math.abs(w) < 0.12 ? 0 : Math.sign(w), pular: k % 190 === 0 }], dts[k % 4]); look && look(e); } return e; }
const record = (level, seed, mod) => { const e = race(level, seed, mod), rec = F.begin(), path = []; drive(e, x => { F.track(rec, x); if (x.fase === 'corrida' && !x.jogadores[0].chegou) path.push([x.t, x.jogadores[0].z, x.jogadores[0].x]); }); return { e, path, g: F.pack(rec, e, { level, seed, worlds: ['praia'], veic: 'gt', cor: '#ff4fa3', corpo: 'menina', kit: { rodas: 'ouro' } }) }; };

test('CA-1 the ghost repeats the race: at every moment less than half a car away, same time at the finish', t => {
  let n = 1; t.mock.method(Math, 'random', () => (n = n * 16807 % 2147483647) / 2147483647);   // the same luck every time: in the tenth of a second of a crash the ghost may be up to 360 away (docs/specs/vruuum-fantasma-garagem.md)
  for (const [level, seed, mod] of [['crianca', 5, null], ['normal', 77, null], ['turbo', 1234, { vel: 1.05, curva: 1.1 }], ['normal', 9, { vel: 1, curva: 1, bruxa: true }]]) {
    const { e, path, g } = record(level, seed, mod); assert.equal(e.jogadores[0].chegou, true); assert.ok(Math.abs(g.time - e.jogadores[0].tempo) < 0.011); let z = 0, x = 0;
    path.forEach(([t, a, b]) => { const q = F.at(g, t); z = Math.max(z, Math.abs(q.z - a)); x = Math.max(x, Math.abs(q.x - b)); }); assert.ok(z < 300, level + ' z ' + z); assert.ok(x < 0.16, level + ' x ' + x);
    assert.ok(JSON.stringify(g).length < 14000, level + ' ' + JSON.stringify(g).length); if (mod && mod.bruxa) assert.ok(path.some(([t]) => F.at(g, t).sky > 0.9) && path.some(([t]) => F.at(g, t).sky < 0.1), 'the witch flies and lands');
  }
});
test('CA-2 the race with the ghost is the same race: it touches nothing', t => {
  let n = 1; t.mock.method(Math, 'random', () => (n = n * 16807 % 2147483647) / 2147483647);   // the same luck in both races
  const { g } = record('normal', 31), a = (n = 1, drive(race('normal', 31))), b = (n = 1, race('normal', 31)); assert.equal(F.join(b, g), true); drive(b, x => F.step(x)); const j = e => { const { z, x, tempo, pontos, estrelas, batidas, lugar } = e.jogadores[0]; return { z, x, tempo, pontos, estrelas, batidas, lugar, total: e.total, rivals: e.rivais.length }; };
  assert.deepEqual(j(b), j(a)); assert.ok(b.fantasma.z > 0);
});
test('RN-3 RN-6 it fades when it is on top of me, and the gap is told in seconds', () => {
  const { g } = record('normal', 31), e = race('normal', 31); F.join(e, g); e.fase = 'corrida'; e.t = 20; const q = F.at(g, 20), me = e.jogadores[0];
  me.z = q.z; me.x = q.x; F.step(e); assert.equal(e.fantasma.alfa, 0); assert.ok(Math.abs(e.fantasma.gap) < 0.05);
  me.x = q.x > 0 ? -0.9 : 0.9; F.step(e); assert.ok(e.fantasma.alfa > 0.3, 'beside me it shows'); me.x = q.x; me.z = F.at(g, 17).z; F.step(e); assert.ok(Math.abs(e.fantasma.gap + 3) < 0.1, 'it is 3 s ahead: ' + e.fantasma.gap); assert.ok(e.fantasma.alfa > 0.4);
  me.z = F.at(g, 22).z; F.step(e); assert.ok(Math.abs(e.fantasma.gap - 2) < 0.1, 'I am 2 s ahead: ' + e.fantasma.gap); e.t = g.time + 5; F.step(e); assert.equal(e.fantasma.alfa, 0, 'it leaves after the finish');
});
test('CA-3 a broken record, another track or other worlds: ignored', () => {
  const { g } = record('crianca', 5), ok = x => F.clean(x, 'crianca', ['praia']); assert.ok(ok(JSON.parse(JSON.stringify(g))));
  assert.equal(ok(null), null); assert.equal(ok('x'), null); assert.equal(ok({}), null); assert.equal(F.clean(g, 'turbo', ['praia']), null); assert.equal(F.clean(g, 'crianca', []), null); assert.equal(F.clean(g, 'crianca', ['praia', 'neve']), null);
  for (const [k, v] of [['time', 'x'], ['time', -3], ['seed', 1.5], ['cor', 'red'], ['veic', '<b>'], ['way', null], ['way', [1, 2]], ['way', g.way.map((n, i) => i === 40 ? null : n)], ['way', g.way.map((n, i) => i === 40 ? 1e12 : n)], ['kit', { rodas: '<b>' }]]) { const r = ok({ ...g, [k]: v }); if (k === 'kit') assert.deepEqual(r && r.kit, {}); else assert.equal(r, null, k + ' ' + String(v).slice(0, 20)); }
  assert.equal(F.join(race('crianca', 6), g), false, 'another track'); assert.equal(F.join(race('crianca', 5), g), true); assert.equal(F.pack(F.begin(), race('crianca', 5), { level: 'crianca', seed: 5, worlds: [] }), null, 'who did not arrive leaves no ghost');
});

// ---------- on the page ----------
const tap = (page, sel) => page.evaluate(q => document.querySelector(q).click(), sel);
async function open(game, w, h, o) {
  o = o || {}; const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: true });
  await ctx.addInitScript(o => { localStorage.setItem('bolinho:idioma', o.lang || 'pt'); if (!localStorage.getItem('seen')) { localStorage.setItem('seen', '1'); Object.keys(o.store || {}).forEach(k => localStorage.setItem(k, typeof o.store[k] === 'string' ? o.store[k] : JSON.stringify(o.store[k]))); } if (o.real) window.VruuumForce3D = true;
    let m; Object.defineProperty(window, 'VruuumMotor', { configurable: true, get: () => m, set: v => { m = v; const f = v.novaCorrida; v.novaCorrida = function () { const e = f.apply(this, arguments); window.seeds = (window.seeds || []).concat(arguments[1]); window.race = e; return e; }; } }); }, o);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + game + '/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); return { ctx, page, errors };
}
const begin = async page => { await tap(page, '#btEntrar'); await page.waitForSelector('#menu.ativa'); };
// the race of the page is driven quickly to the finish; late: seconds added to the time of the arrival
const finish = async (page, late) => { await page.waitForSelector('#jogo.ativa'); await page.evaluate(late => { const e = window.race, j = e.jogadores[0], end = e.pista.zChegada, M = VruuumMotor; for (let k = 0; k < 90000 && j.z < end - 9000; k++) { const w = -j.x; M.atualizar(e, e.jogadores.map(() => ({ dir: Math.abs(w) < 0.1 ? 0 : Math.sign(w) })), 0.02); if (window.VruuumFantasma) VruuumFantasma.watch(e); } e.t += late || 0; }, late); await page.waitForSelector('#fim.ativa', { timeout: 60000 }); };
const saved = page => page.evaluate(() => { const g = JSON.parse(localStorage.getItem('vruuum.fantasma') || '{}'); return Object.fromEntries(Object.entries(g).map(([k, v]) => [k, { seed: v.seed, time: v.time }])); });
const seen = (page, q) => page.evaluate(q => { const e = document.querySelector(q); return !!e && e.offsetParent !== null; }, q);
const PREF = (o) => ({ 'vruuum.pref': { jogadores: 1, nivel: 'crianca', rivais: 'com', mundos: [], carros: [{ veic: 'gt', cor: 1, piloto: 0, kit: { rodas: 'rosa' } }, { veic: 'moto', cor: 2, piloto: 1 }], ...o } });

test('CA-4 at the end of a race, "race against me": same track, with the ghost of that race', async () => {
  const { ctx, page, errors } = await open('vruuum-3d', 390, 844, { store: PREF() }); await begin(page); await tap(page, '#btCorrer'); await finish(page);
  assert.equal(await seen(page, '#btFantasma'), true); assert.match(await page.textContent('#btFantasma'), /Correr contra mim/); assert.deepEqual(await saved(page), {}, 'nothing is kept without asking'); const time = await page.evaluate(() => race.jogadores[0].tempo);
  await tap(page, '#btFantasma'); await page.waitForSelector('#jogo.ativa'); const r = await page.evaluate(() => ({ seeds, ghost: race.fantasma && { veic: race.fantasma.veic, cor: race.fantasma.cor, kit: race.fantasma.kit }, rivals: race.rivais.length }));
  assert.equal(r.seeds.at(-1), r.seeds.at(-2)); assert.equal(r.rivals, 0); assert.equal(r.ghost.veic, 'gt'); assert.deepEqual(r.ghost.kit, { rodas: 'rosa' }); assert.ok(Math.abs((await saved(page)).crianca.time - time) < 0.011); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-4 no such button with two players nor in the cup; the option hides with two players', async () => {
  for (const o of [{ jogadores: 2 }, { rivais: 'copa' }]) { const { ctx, page, errors } = await open('vruuum-3d', 1280, 720, { store: PREF(o) }); await begin(page); await tap(page, '[data-jogadores="' + (o.jogadores || 1) + '"]'); if (o.jogadores) await tap(page, '#btTvControles'); assert.equal(await seen(page, '[data-rivais="fantasma"]'), !o.jogadores); await tap(page, '#btCorrer'); await finish(page); assert.equal(await seen(page, '#btFantasma'), false, JSON.stringify(o)); assert.deepEqual(errors, []); await ctx.close(); }
});
test('CA-5 the option "ghost": born in the first race, runs in the second; the better time stays; a new track when asked', async () => {   // seconds added: more than luck alone changes between two races (up to 8 s in 300)
  const { ctx, page, errors } = await open('vruuum-3d', 780, 360, { store: PREF({ rivais: 'fantasma' }) }); await begin(page); await tap(page, '#btCorrer'); await page.waitForSelector('#jogo.ativa');
  assert.equal(await page.evaluate(() => !race.fantasma && race.rivais.length === 0), true); await finish(page, 15); const first = (await saved(page)).crianca; assert.ok(first.time > 5); assert.match(await page.textContent('#extras'), /👻.*pronto/);
  await tap(page, '#btDeNovo'); await page.waitForSelector('#jogo.ativa'); assert.deepEqual(await page.evaluate(() => [race.fantasma.veic, seeds.at(-1)]), ['gt', first.seed]); await finish(page, 0); const second = (await saved(page)).crianca; assert.ok(second.time < first.time, 'the better one stays'); assert.match(await page.textContent('#extras'), /ganhou.*fantasma.*\d,\d s/);
  await tap(page, '#btDeNovo'); await finish(page, 30); assert.deepEqual((await saved(page)).crianca, second, 'the old one stays'); assert.match(await page.textContent('#extras'), /Faltaram.*\d,\d s/);
  assert.match(await page.textContent('#btFantasma'), /Pista nova/); await tap(page, '#btFantasma'); await page.waitForSelector('#jogo.ativa'); assert.equal(await page.evaluate(() => race.fantasma || null), null); assert.notEqual(await page.evaluate(() => seeds.at(-1)), first.seed); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-4 the ghost chosen before, now two players: the menu shows "with rivals", and one player gets the ghost back', async () => {
  const { ctx, page, errors } = await open('vruuum-3d', 390, 844, { store: PREF({ rivais: 'fantasma' }) }); await begin(page); const on = () => page.evaluate(() => [...document.querySelectorAll('[data-rivais][aria-pressed="true"]')].map(b => b.getAttribute('data-rivais')));
  assert.deepEqual(await on(), ['fantasma']); await tap(page, '[data-jogadores="2"]'); assert.deepEqual(await on(), ['com']); await tap(page, '[data-jogadores="1"]'); assert.deepEqual(await on(), ['fantasma']); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-3 a broken record on the device does not stop the game', async () => {
  for (const bad of ['{{', 'null', '[]', { crianca: { seed: 5, way: [1] } }]) { const { ctx, page, errors } = await open('vruuum-3d', 640, 360, { store: { ...PREF({ rivais: 'fantasma' }), 'vruuum.fantasma': bad } }); await begin(page); await tap(page, '#btCorrer'); await page.waitForSelector('#jogo.ativa'); assert.equal(await page.evaluate(() => race.fantasma || null), null); assert.deepEqual(errors, []); await ctx.close(); }
});

// a still picture of the race with the ghost at a distance (alone, on an empty road); how much changed inside a box around its place
const shot = (page, o) => page.evaluate(async o => {
  const D = VruuumDesenho, M = VruuumMotor, F = VruuumFantasma, car = { cor: '#2f6fe0', piloto: '🐱', veic: 'classico', corpo: 'menina' }, real = Date.now; Date.now = () => 50000;
  const pic = ghost => { const e = M.novaCorrida('crianca', 7, 1, [], ['praia'], { plus: true }), g = { level: 'crianca', seed: 7, worlds: ['praia'], veic: o.veic, cor: '#ff2020', corpo: 'menina', kit: {}, time: 60, way: [] }; e.carros = []; e.pista.segs.forEach(s => { s.coisas = []; }); e.fase = 'corrida'; e.t = 20; const j = e.jogadores[0]; j.z = 9000; j.vel = 4000; j.lugar = 1; e.total = 1; j.mod = { vel: 1, curva: 1 };
    if (ghost) e.fantasma = { ...g, z: 9000 + o.dz, x: o.x, sky: 0, jump: 0, alfa: 0, gap: -1.4 }; if (ghost) e.fantasma.alfa = F.show(e.fantasma, j); D.preparar(e, [car], 'pt', 'colorido'); const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; const boxes = []; for (let k = 0; k < 3; k++) { boxes.length = 0; D.desenhar(c.getContext('2d'), innerWidth, innerHeight, e, { toque: true, guia: false, jogadores: [car], margem: {}, botoes: 56, boxes }); } const out = document.createElement('canvas'); out.width = innerWidth; out.height = innerHeight; const x = out.getContext('2d', { willReadFrequently: true });
    if (window.VruuumMundo3D && VruuumMundo3D.on) x.drawImage(document.getElementById('mundo3d'), 0, 0, innerWidth, innerHeight); return { d: x.getImageData(0, 0, innerWidth, innerHeight).data, flat: c.getContext('2d').getImageData(0, 0, innerWidth, innerHeight).data, boxes, on: !!(window.VruuumMundo3D && VruuumMundo3D.on) }; };
  const a = pic(false), b = pic(true), A = a.on ? a.d : a.flat, B = b.on ? b.d : b.flat; Date.now = real; let n = 0, clear = 0; const W = innerWidth, H = innerHeight; for (let y = Math.round(H * 0.3); y < H * 0.95; y++) for (let x = Math.round(W * 0.25); x < W * 0.75; x++) { const i = (y * W + x) * 4, dr = Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]); if (dr > 24) { n++; if (B[i] < 235 || B[i + 1] > 60) clear++; } }
  return { n, clear, on: b.on, boxes: b.boxes };
}, o);
test('CA-6 the ghost in both drawings: a see-through car, gone when on top of mine', async () => {
  for (const real of [true, false]) {
    const { ctx, page, errors } = await open('vruuum-3d', 640, 360, { real }); await page.waitForFunction(() => window.VruuumFantasma); if (real) await page.waitForFunction(() => window.VruuumMundo3D && VruuumMundo3D.on, null, { timeout: 60000 }); else await page.evaluate(() => { Object.defineProperty(window, 'VruuumMundo3D', { value: { on: false }, configurable: true }); });
    await page.evaluate(() => { window.requestAnimationFrame = () => 0; return new Promise(ok => setTimeout(ok, 80)); });
    for (const veic of ['gt', 'moto', 'cavalo']) { const far = await shot(page, { veic, dz: 1500, x: 0.45 }), on = await shot(page, { veic, dz: 0, x: 0 }); assert.equal(far.on, real); assert.ok(far.n > 250, (real ? '3D ' : 'simple ') + veic + ' shows: ' + far.n); assert.ok(far.clear > far.n * 0.9, veic + ' is see-through'); assert.ok(on.n < 40, (real ? '3D ' : 'simple ') + veic + ' on top of me: ' + on.n); }
    assert.deepEqual(errors, []); await ctx.close();
  }
});
test('CA-6 the mark and the seconds touch nothing on the score', async () => {
  for (const [w, h] of [[780, 360], [640, 360], [390, 844], [1280, 720], [768, 1024]]) {
    const { ctx, page } = await open('vruuum-3d', w, h); await page.waitForFunction(() => window.VruuumFantasma); await page.evaluate(() => { window.requestAnimationFrame = () => 0; return new Promise(ok => setTimeout(ok, 60)); });
    const { boxes } = await shot(page, { veic: 'gt', dz: 1500, x: 0.4 }), names = boxes.map(b => b.n), bad = []; assert.ok(names.includes('ghost'), w + ' ' + names); boxes.push({ n: 'buttons', v: 0, x: w - 60, y: 8, w: 50, h: 162 });
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => { if (a.v === b.v && Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1) bad.push(a.n + ' × ' + b.n); })); assert.deepEqual(bad, [], w + '×' + h); await ctx.close();
  }
});
test('CA-10 the first Vruuum! has no ghost', async () => {
  const { ctx, page, errors } = await open('vruuum', 640, 360, { store: PREF({ rivais: 'fantasma' }) }); await begin(page); assert.equal(await page.evaluate(() => document.querySelectorAll('[data-rivais="fantasma"], #btFantasma').length + (typeof VruuumFantasma === 'undefined' ? 0 : 1)), 0); await tap(page, '#btCorrer'); await page.waitForSelector('#jogo.ativa'); assert.equal(await page.evaluate(() => race.rivais.length), 5); assert.deepEqual(errors, []); await ctx.close();
});
