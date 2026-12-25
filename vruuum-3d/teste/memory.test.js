// Vruuum!: pictures in memory, the 3D taken away by the phone and loops that never die. Spec: docs/specs/vruuum-memoria.md. From the root: node --test vruuum-3d/teste/memory.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let browser, base, stuck = false;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--js-flags=--expose-gc'] }); });
after(async () => { if (browser) await browser.close(); server.close(); if (stuck) setTimeout(() => process.exit(1), 500); });
async function open(game, o) {
  o = o || {}; const ctx = await browser.newContext(Object.assign({ viewport: { width: 360, height: 692 }, deviceScaleFactor: 2.5, hasTouch: !o.desk, isMobile: !o.desk, serviceWorkers: 'block' }));
  await ctx.addInitScript(o => {
    window.VruuumForce3D = true; localStorage.setItem('bolinho:idioma', o.lang || 'pt'); localStorage.setItem('vruuum.pref', JSON.stringify({ nivel: 'normal', rivais: 'com', carros: [{ veic: o.veic || 'classico', cor: 0, piloto: 0, personagem: 'faisca' }, { veic: 'super', cor: 2, piloto: 1 }] }));
    // every picture in memory: canvases still alive, unpacked images still open, textures of the graphics chip. Painting in 3D is skipped: here the processor would do it
    const make = document.createElement.bind(document), G = WebGL2RenderingContext.prototype, get = HTMLCanvasElement.prototype.getContext; let cur = null, canvases = [], bitmaps = []; const tex = new Map();
    document.createElement = function (t) { const e = make.apply(null, arguments); if (String(t).toLowerCase() === 'canvas') canvases.push([new WeakRef(e), /scenery\.js/.test((new Error().stack || '').split('\n')[2] + (new Error().stack || '').split('\n')[3])]); return e; };
    if (window.createImageBitmap) { const cb = window.createImageBitmap; window.createImageBitmap = function () { return cb.apply(window, arguments).then(b => { bitmaps.push(new WeakRef(b)); return b; }); }; }
    HTMLCanvasElement.prototype.getContext = function (t) { const c = get.apply(this, arguments); if (this.id === 'mundo3d' && /webgl/.test(t)) window.chip = c; return c; };
    ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'].forEach(k => { G[k] = function () { window.painted = (window.painted || 0) + 1; }; }); G.clear = function () {};
    const bind = G.bindTexture, drop = G.deleteTexture, img = G.texImage2D, room = G.texStorage2D;
    G.bindTexture = function (t, x) { cur = x; return bind.apply(this, arguments); }; G.deleteTexture = function (x) { tex.delete(x); return drop.apply(this, arguments); };
    G.texImage2D = function (...a) { const s = a[a.length - 1]; if (a[1] === 0 && cur) tex.set(cur, (a.length === 6 ? s.width * s.height : a[3] * a[4]) * 4); return img.apply(this, a); };
    G.texStorage2D = function (t, l, f, w, h) { if (cur) tex.set(cur, w * h * 4 * (l > 1 ? 4 / 3 : 1)); return room.apply(this, arguments); };
    window.memory = async () => { for (let i = 0; i < 3; i++) { gc(); await new Promise(ok => setTimeout(ok, 30)); } let c = 0, flat = 0, t = 0; canvases = canvases.filter(q => q[0].deref()); canvases.forEach(([r, s]) => { const k = r.deref(); if (k) { c += k.width * k.height * 4; if (s) flat += k.width * k.height * 4; } }); bitmaps = bitmaps.filter(b => b.deref()); bitmaps.forEach(r => { const b = r.deref(); if (b) c += b.width * b.height * 4; }); tex.forEach(v => { t += v; }); return { drawings: Math.round(c / 1e6), flat: Math.round(flat / 1e6), chip: Math.round(t / 1e6) }; };
    if (o.hz) { let k = 0; const list = []; window.requestAnimationFrame = f => { list.push([++k, f]); return k; }; window.cancelAnimationFrame = i => { const at = list.findIndex(q => q[0] === i); if (at >= 0) list.splice(at, 1); }; let clock = 0; window.screenFrames = (hz, n) => { for (let i = 0; i < n; i++) { clock = Math.max(clock, performance.now()) + 1000 / hz; list.splice(0).forEach(q => q[1](clock)); } }; setInterval(() => { if (!window.byHand) screenFrames(60, 1); }, 16); }
  }, o);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(base + game + '/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo && (!window.VruuumEdicao || window.VruuumMundo3D && VruuumMundo3D.on), null, { timeout: 60000 });
  await page.evaluate(() => { const M = VruuumMotor, f = M.novaCorrida; M.novaCorrida = function () { return window.race = f.apply(this, arguments); }; }); return { ctx, page, errors };
}
const press = (page, id) => page.evaluate(i => document.getElementById(i).click(), id), menu = async (page, step) => { await press(page, 'btEntrar'); await page.waitForSelector('#menu.ativa'); for (let k = 0; k < (step || 0); k++) await press(page, 'btProximo'); };
const race = async page => { await press(page, 'btCorrer'); await page.waitForSelector('#jogo.ativa'); await page.waitForFunction(() => window.race && race.fase === 'corrida', null, { timeout: 40000 }); }, rest = page => page.waitForTimeout(1800);
const GAMES = ['vruuum-3d', 'vruuum'];

for (const game of GAMES) test('CA-1 and CA-2: ' + game + ', the drawings of the menu are few and do not grow', { timeout: 90000 }, async () => {
  const { ctx, page, errors } = await open(game); await menu(page, 2); await rest(page); const one = await page.evaluate(() => memory()), top = game === 'vruuum' ? 130 : 90;
  assert.ok(one.drawings <= top, 'menu: ' + one.drawings + ' MB, at most ' + top);
  for (const q of ['[data-cor="1"]', '[data-cor="2"]', '[data-cor="3"]', '[data-corpo="menino"]', '[data-cor="4"]', '[data-cor="5"]', '[data-corpo="menina"]', '[data-cor="0"]', '[data-veic="skate"]', '[data-veic="dino"]', '[data-veic="cavalo"]', '[data-veic="urso"]', '[data-veic="patins"]', '[data-veic="bolha"]']) { await page.evaluate(q => { const b = document.querySelector(q); if (!b) throw new Error('not found: ' + q); b.click(); }, q); await page.waitForTimeout(350); }
  await rest(page); const two = await page.evaluate(() => memory()); assert.ok(two.drawings - one.drawings <= 10, 'after 14 changes: from ' + one.drawings + ' to ' + two.drawings + ' MB'); assert.deepEqual(errors, []); await ctx.close();
});

for (const game of GAMES) test('CA-3: ' + game + ', the little pictures of the vehicles come a few at a time and only when they change', { timeout: 60000 }, async () => {
  const { ctx, page, errors } = await open(game); await page.evaluate(() => { const D = VruuumDesenho, f = D.miniatura; window.per = {}; let n = 0; const next = () => { n++; requestAnimationFrame(next); }; next(); D.miniatura = function (cv) { per[n] = (per[n] || 0) + 1; cv.done = (cv.done || 0) + 1; return f.apply(this, arguments); }; window.count = () => { const v = Object.values(per), r = { most: Math.max(0, ...v), all: v.reduce((a, b) => a + b, 0) }; per = {}; return r; }; });
  await menu(page, 2); const cards = await page.evaluate(() => document.querySelectorAll('.cartao-veic').length), ready = n => page.waitForFunction(n => [...document.querySelectorAll('.cartao-veic canvas')].every(c => c.done >= n), n, { timeout: 15000 });
  await ready(1); const at = await page.evaluate(() => count()); assert.ok(at.most <= 3, 'opening: ' + at.most + ' in one frame');
  await page.evaluate(() => document.querySelector('[data-cor="4"]').click()); await ready(2); const colour = await page.evaluate(() => count()); assert.ok(colour.most <= 3, 'colour: ' + colour.most + ' in one frame'); assert.equal(colour.all, cards, 'each one once');
  const painted = await page.evaluate(() => [...document.querySelectorAll('.cartao-veic canvas')].filter(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 60) n++; return n < 200; }).length); assert.equal(painted, 0, 'empty cards');
  await page.evaluate(() => { document.querySelector('[data-nivel="turbo"]').click(); document.querySelector('[data-veic="gt"]').click(); }); await page.waitForTimeout(600); assert.equal((await page.evaluate(() => count())).all, 0, 'nothing changed in the pictures'); assert.deepEqual(errors, []); await ctx.close();
});

test('CA-4: the race in 3D keeps no drawings of the menu nor of the flat world', { timeout: 90000 }, async () => {
  const { ctx, page, errors } = await open('vruuum-3d', { veic: 'urso' }); await menu(page, 2); await rest(page); await race(page); await rest(page); const m = await page.evaluate(() => memory());
  assert.equal(m.flat > 6, false, 'flat world: ' + m.flat + ' MB'); assert.ok(m.drawings + m.chip <= 260, 'race: ' + m.drawings + ' + ' + m.chip + ' MB'); assert.deepEqual(errors, []); await ctx.close();
});

for (const where of ['race', 'menu']) test('CA-5: the phone takes the 3D away and gives it back, ' + where, { timeout: 90000 }, async () => {
  const { ctx, page, errors } = await open('vruuum-3d'); await menu(page, 0); if (where === 'race') await race(page); await page.waitForTimeout(800);
  await page.evaluate(() => { window.hold = chip.getExtension('WEBGL_lose_context'); hold.loseContext(); }); await page.waitForFunction(() => !VruuumMundo3D.on); if (where === 'race') { const z = await page.evaluate(() => race.jogadores[0].z); await page.waitForFunction(z => race.jogadores[0].z > z + 500, z, { timeout: 15000 }); }
  await page.evaluate(() => hold.restoreContext()); await page.waitForFunction(() => VruuumMundo3D.on, null, { timeout: 10000 }); if (where === 'menu') await race(page);
  await page.evaluate(() => { window.painted = 0; }); await page.waitForFunction(() => window.painted > 60, null, { timeout: 15000 }); await page.waitForFunction(() => VruuumMundo3D.ready(race.pista.mundos[0]), null, { timeout: 15000 });
  assert.deepEqual(errors, []); await ctx.close();
});

for (const game of GAMES) test('CA-6: ' + game + ', an error in one frame does not stop the presentation, the menu nor the race', { timeout: 60000 }, async () => {
  const { ctx, page, errors } = await open(game); const fail = async (what, name) => { await page.evaluate(w => { const D = VruuumDesenho, f = D[w]; window.after = 0; let n = 0; D[w] = function () { if (n++ < 2) throw new Error('planted'); window.after++; return f.apply(this, arguments); }; window.back = () => { D[w] = f; }; }, what); await page.waitForFunction(() => window.after > 3, null, { timeout: 6000 }).catch(() => assert.fail(name + ' stopped for good')); await page.evaluate(() => back()); };
  await fail('desenhar', 'the presentation'); await menu(page, 2); await fail('previa', 'the preview'); await race(page); await fail('desenhar', 'the race');
  const z = await page.evaluate(() => race.jogadores[0].z); await page.waitForFunction(z => race.jogadores[0].z > z + 500, z, { timeout: 15000 }); assert.deepEqual([...new Set(errors)], ['planted'], 'the error still shows in the log'); await ctx.close();
});

for (const desk of [false, true]) test('CA-7: the race behind the menu, ' + (desk ? 'computer: goes on' : 'phone: stands still'), { timeout: 60000 }, async () => {
  const { ctx, page } = await open('vruuum-3d', { desk }); await menu(page, 0); await page.waitForFunction(() => { const w = VruuumMundo3D; return !w.ready || ['praia', 'floresta', 'doces', 'neve', 'neon', 'canion', 'templo', 'lava', 'lanche', 'blocos', 'flutuante'].some(k => w.ready(k)); }); await page.waitForTimeout(1500); const n = await page.evaluate(async () => { const D = VruuumDesenho, f = D.desenhar; let n = 0; D.desenhar = function () { n++; return f.apply(this, arguments); }; await new Promise(ok => setTimeout(ok, 1200)); D.desenhar = f; return n; });
  if (desk) assert.ok(n > 3, 'drawings: ' + n); else assert.equal(n, 0, 'drawings behind the menu'); assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('demo')).display), 'block'); await ctx.close();
});

test('CA-8: a fast screen does not double the work of the race', { timeout: 60000 }, async () => {
  const { ctx, page, errors } = await open('vruuum-3d', { hz: true }); await menu(page, 0); await race(page);
  const [slow, mid, fast] = await page.evaluate(() => { window.byHand = true; const D = VruuumDesenho, f = D.desenhar; let n = 0; D.desenhar = function () { n++; return f.apply(this, arguments); }; const out = [60, 90, 120].map(hz => { screenFrames(hz, 4); n = 0; screenFrames(hz, hz / 2); return n * 2; }); return out; });
  assert.ok(slow >= 58, 'at 60: ' + slow); assert.ok(mid >= 86, 'at 90: ' + mid); assert.ok(fast >= 56 && fast <= 64, 'at 120: ' + fast); assert.deepEqual(errors, []); await ctx.close();
});

for (const lang of ['pt', 'en', 'es']) test('CA-9: nothing over the bars of the vehicle, ' + lang, { timeout: 60000 }, async () => {
  const { ctx, page } = await open('vruuum-3d', { lang, veic: 'bolha' }); await menu(page, 2); await page.waitForTimeout(700);
  for (const [w, h, size] of [[360, 692, 100], [360, 692, 125], [320, 617, 100], [412, 780, 125]]) { await page.setViewportSize({ width: w, height: h }); await page.evaluate(s => { document.documentElement.style.fontSize = s + '%'; }, size); await page.waitForTimeout(200);   // 125: phones with large letters, where the page scrolls
    for (const down of [0, 1]) assert.deepEqual(await page.evaluate(down => { document.getElementById('etapas').scrollTop = down * 9999; const out = [], cards = document.getElementById('veiculos').getBoundingClientRect(); ['barraVel', 'barraCurva'].forEach(id => { const r = document.getElementById(id).parentNode.parentNode.getBoundingClientRect(); if (!r.height) out.push(id + ' is not on the screen'); if (r.bottom > cards.top + 0.5 && r.top < cards.bottom) out.push(id + ' ends at ' + Math.round(r.bottom) + ', the cards start at ' + Math.round(cards.top)); }); const n = document.getElementById('nomeVeic').getBoundingClientRect(); if (n.bottom > cards.top + 0.5) out.push('name under the cards'); return out; }, down), [], w + '×' + h + ' ' + size + '% ' + (down ? 'at the bottom' : 'at the top')); }
  await ctx.close();
});

for (const game of GAMES) for (const look of ['colorido', 'misto', 'neon']) test('CA-10: ' + game + ', every looping of every world is drawn to the end, ' + look, { timeout: 90000 }, async () => {
  const { ctx, page, errors } = await open(game); await page.evaluate(() => { const next = requestAnimationFrame.bind(window); window.requestAnimationFrame = () => 0; return new Promise(ok => next(() => next(ok))); });   // the demo stops, after the frame it had already asked for: here only one race draws
  await page.evaluate(look => {
    window.walk = world => {   // the whole looping, from before it to after it, half a stretch at a time, seen by a car, the teddy and the witch
      const M = VruuumMotor, D = VruuumDesenho, SEG = VruuumPista.SEG, cv = document.createElement('canvas'); cv.width = 360; cv.height = 692; let seen = 0;
      ['classico', 'urso', 'bruxa'].forEach((veic, k) => { const e = M.novaCorrida('turbo', 7 + k, 1, [], [world]), l = e.pista.loops[0]; if (!l) return; D.preparar(e, [{ cor: '#ff4fa3', piloto: '🐱', veic, foto: null, personagem: null, corpo: 'menina' }], 'pt', look); e.fase = 'corrida';
        for (let i = l.ini - 6; i <= l.fim + 6; i += k ? 1.5 : 0.5) { window.where = [world, veic, i - l.ini]; e.jogadores[0].z = i * SEG; D.desenhar(cv.getContext('2d'), 360, 692, e, { toque: true, jogadores: [], margem: {}, so: 0, semPlacar: true }); seen++; } }); return seen;
    };
  }, look);
  for (const world of ['praia', 'floresta', 'doces', 'neve', 'neon', 'canion', 'templo', 'lava', 'lanche', 'blocos', 'flutuante']) {
    const seen = await Promise.race([page.evaluate(w => walk(w), world), new Promise(ok => setTimeout(() => ok('stuck'), 9000).unref())]); if (seen === 'stuck') { stuck = true; assert.fail('the page froze in the looping of ' + world); } assert.ok(seen > 60, world + ': ' + seen + ' drawings');
  } assert.deepEqual(errors, []); await ctx.close();
});
