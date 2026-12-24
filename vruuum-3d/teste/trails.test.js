// Vruuum! 2.0: trails of each world, tyre marks and the wet road. Spec: docs/specs/vruuum-rastros-replay.md. From the root: node --test vruuum-3d/teste/trails.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const WORLDS = ['praia', 'floresta', 'doces', 'neve', 'neon', 'canion', 'templo', 'lava', 'flutuante', 'lanche', 'blocos'];
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); });
after(async () => { if (browser) await browser.close(); server.close(); });
async function open(game, o) {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 }, serviceWorkers: 'block', ...o }); await ctx.addInitScript(() => { window.VruuumForce3D = true; }); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(base + game + '/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo && (!window.VruuumEdicao || window.VruuumMundo3D && VruuumMundo3D.on), null, { timeout: 60000 });
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; window.car = { cor: '#2f6fe0', piloto: '🐱', veic: 'classico', corpo: 'menina' };
    window.make = (world, o) => { o = o || {}; const e = VruuumMotor.novaCorrida('crianca', 7, 1, o.rivals || [], [world], { plus: true }); e.carros = []; e.pista.segs.forEach(s => { s.coisas = []; }); e.fase = 'corrida'; e.t = 20; e.total = 1; const j = e.jogadores[0], at = e.pista.mundos.indexOf(world), s = e.pista.segs.find(q => q.mundo === at && q.i > (at ? e.pista.chegada / 4 * at + 100 : 45) && !q.loop && !q.tunel && !q.agua && !e.pista.segs.slice(q.i, q.i + 12).some(z => z.loop || z.tunel || z.agua)); j.z = s.i * 200; j.vel = o.vel == null ? 9000 : o.vel; j.lugar = 1; j.mod = { vel: 1, curva: 1 }; Object.assign(j, o.j || {}); return e; };
    window.cv = document.createElement('canvas'); cv.width = 640; cv.height = 360;
    window.draw = (e, n, c2) => { for (let k = 0; k < (n || 1); k++) { VruuumDesenho.desenhar(cv.getContext('2d'), 640, 360, e, { toque: true, guia: false, jogadores: [c2 || car], margem: {}, botoes: 56 }); } };
    window.pixels = () => { const o = document.createElement('canvas'); o.width = 640; o.height = 360; const c = o.getContext('2d', { willReadFrequently: true }); c.drawImage(document.getElementById('mundo3d'), 0, 0, 640, 360); return c.getImageData(0, 0, 640, 360).data; };
  }); return { ctx, page, errors };
}

test('CA-1 every world has its own trail, behind the vehicle; none when stopped, jumping or flying', async () => {
  const { ctx, page, errors } = await open('vruuum-3d'); const r = await page.evaluate(worlds => {
    const D = VruuumDesenho, M3 = VruuumMundo3D, out = {}; const go = (w, o, c2) => { const e = make(w, o); D.preparar(e, [c2 || car], 'pt', 'colorido'); draw(e, 2, c2); return JSON.parse(JSON.stringify(M3.trails())); };
    worlds.forEach(w => { out[w] = go(w); }); return { out, still: go('praia', { vel: 0 }), slow: go('praia', { vel: 3000 }), jump: go('praia', { j: { pulo: 0.5, puloMax: 1.1 } }), fly: go('praia', {}, { ...car, veic: 'aviao' }), horse: go('praia', {}, { ...car, veic: 'cavalo' }) };
  }, WORLDS);
  const kinds = new Set(); WORLDS.forEach(w => { const t = r.out[w]; assert.ok(t.grains >= 8 && t.grains <= 90, w + ' ' + t.grains); assert.ok(t.kind, w); kinds.add(t.kind + t.colour); assert.ok(t.box.y0 > 360 * 0.45, w + ' stays by the ground ' + JSON.stringify(t.box)); }); assert.equal(kinds.size, 11, 'one for each world');
  assert.equal(r.still.grains, 0); assert.ok(r.slow.grains < r.out.praia.grains, 'the faster the more'); assert.equal(r.jump.grains, 0); assert.equal(r.fly.grains, 0); assert.ok(r.horse.grains > 0, 'hooves too'); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-2 tyre marks: two lines where the wheels went, only when skidding or changing lanes fast, with a limit', async () => {
  const { ctx, page, errors } = await open('vruuum-3d'); const r = await page.evaluate(() => {
    const D = VruuumDesenho, M3 = VruuumMundo3D, rival = [{ id: 'gato', cor: '#ff4040', veic: 'gt', r: 0 }]; const run = (veic, swerve, steps) => {
      const e = make('praia'), j = e.jogadores[0]; j.vel = 6000; e.rivais = [{ r: 0, id: 'gato', cor: '#ff4040', veic, z: j.z + 1600, x: 0, faixa: 0, vel: 6000, pulo: 0 }]; D.preparar(e, [car], 'pt', 'colorido'); const at = [];
      for (let k = 0; k < steps; k++) { e.t += 0.033; j.z += 200; e.rivais[0].z += 200; if (swerve) { e.rivais[0].faixa = 0.8; e.rivais[0].x = Math.min(0.7, e.rivais[0].x + 0.05); at.push([e.rivais[0].z, e.rivais[0].x]); } draw(e); } return { marks: M3.marks(), at, drawn: M3.trails().marks }; };
    const sw = run('gt', true, 12), still = run('gt', false, 12), horse = run('cavalo', true, 12); M3.again();
    const e = make('praia', { j: { derrapa: 1, ladoDerrapa: 1 } }), j = e.jogadores[0]; D.preparar(e, [car], 'pt', 'colorido'); for (let k = 0; k < 160; k++) { e.t += 0.033; j.z += 200; draw(e); } return { sw, still, horse, long: M3.marks().length, drawn: M3.trails().marks };
  });
  assert.ok(r.sw.marks.length >= 6, 'swerving leaves marks: ' + r.sw.marks.length); assert.ok(r.sw.drawn > 0, 'and I see them'); r.sw.marks.forEach(m => assert.ok(r.sw.at.some(([z, x]) => Math.abs(z - m.z) <= 200 && Math.abs(x - m.x) < 0.06), 'on the way of the car'));
  assert.equal(r.still.marks.length, 0); assert.equal(r.horse.marks.length, 0, 'no wheels, no marks'); assert.ok(r.long > 20 && r.long <= 64, 'limit ' + r.long); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-3 the road is wet only in the temple: darker, with puddles that shine', async () => {
  const { ctx, page, errors } = await open('vruuum-3d'); const r = await page.evaluate(async () => {
    const D = VruuumDesenho, M3 = VruuumMundo3D, out = {}; for (const w of ['templo', 'praia']) { await M3.load(w); const real = Date.now; Date.now = () => 50000; const pic = wet => { M3.wet = wet; const e = make(w, { vel: 0 }); D.preparar(e, [car], 'pt', 'colorido'); draw(e, 3); return pixels(); }, a = pic(false), b = pic(true); Date.now = real; let changed = 0, light = 0, dark = 0, sky = 0, high = 360;
      for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) { const i = (y * 640 + x) * 4, d = b[i] + b[i + 1] + b[i + 2] - a[i] - a[i + 1] - a[i + 2]; if (Math.abs(d) > 9) { high = Math.min(high, y); if (y < 90) sky++; else { changed++; if (d > 0) light++; else dark++; } } } out[w] = { changed, light, dark, sky, high }; } M3.wet = true; return out; });
  assert.ok(r.templo.changed > 4000, JSON.stringify(r)); assert.ok(r.templo.dark > 800 && r.templo.light > 400, 'dark asphalt and bright puddles ' + JSON.stringify(r)); assert.ok(r.templo.sky < 200, 'only the road ' + JSON.stringify(r)); assert.ok(r.praia.changed < 60, 'dry elsewhere ' + JSON.stringify(r)); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-4 and CA-8 no drawing call more; less on slow devices, none when the person asks for less movement', async () => {
  const { ctx, page, errors } = await open('vruuum-3d'); const r = await page.evaluate(() => {
    const D = VruuumDesenho, M3 = VruuumMundo3D, go = v => { const e = make('templo', { vel: v }); D.preparar(e, [car], 'pt', 'colorido'); draw(e, 3); return { calls: M3.stats().calls, grains: M3.trails().grains }; }; const moving = go(9000), stopped = go(0), levels = [moving.grains]; let n = 0; while (M3.level() < 3 && n++ < 900) { const l = M3.level(); M3.pace(200); if (M3.level() !== l) levels.push(go(9000).grains); } return { moving, stopped, levels };
  });
  assert.equal(r.moving.calls, r.stopped.calls); assert.equal(r.levels.length, 4); assert.ok(r.levels[1] < r.levels[0], String(r.levels)); assert.equal(r.levels[3], 0, String(r.levels)); assert.deepEqual(errors, []); await ctx.close();
  const calm = await open('vruuum-3d', { reducedMotion: 'reduce' }); assert.equal(await calm.page.evaluate(() => { const e = make('praia'); VruuumDesenho.preparar(e, [car], 'pt', 'colorido'); draw(e, 2); return VruuumMundo3D.trails().grains; }), 0); await calm.ctx.close();
});
