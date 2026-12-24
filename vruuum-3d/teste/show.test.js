// Vruuum! 2.0, phase 4: weather and podium in 3D. Spec: docs/specs/vruuum-jogabilidade.md. From the root: node --test vruuum-3d/teste/show.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let server, browser, base;
before(async () => {
  server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => server.listen(0, ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
});
after(async () => { await browser.close(); server.close(); });
async function open(three, still) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 300 }, serviceWorkers: 'block', reducedMotion: still ? 'reduce' : 'no-preference' }); await ctx.addInitScript(t => { localStorage.setItem('bolinho:idioma', 'pt'); window.VruuumForce3D = t; }, three); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(base + 'vruuum-3d/?teste'); await page.waitForFunction(t => window.VruuumDesenho && VruuumDesenho.nucleo && window.VruuumMundo3D && VruuumMundo3D.on === t, three, { timeout: 30000 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; return new Promise(ok => setTimeout(ok, 60)); });
  await page.evaluate(() => { const D = VruuumDesenho, M = VruuumMotor, W = VruuumMundo3D, me = [{ cor: D.CORES[0], piloto: D.PILOTOS[0], veic: 'classico' }];
    window.shot = (world, tunnel) => { const e = M.novaCorrida('normal', 7, 1, [], [world, 'neon', 'praia', 'doces'].filter((w, i, l) => l.indexOf(w) === i), { plus: true }), S = e.pista.segs, i = S.findIndex((s, k) => k > 120 && e.pista.mundos[s.mundo] === world && !!s.tunel === !!tunnel && (tunnel || !s.agua && !s.loop && [40, 80].every(d => !S[k + d].loop && !S[k + d].tunel))); if (i < 0) return null; e.fase = 'corrida'; e.t = 9; D.preparar(e, me, 'pt', 'colorido');
      const j = e.jogadores[0]; j.z = (i + (tunnel ? 6 : 0)) * 200; j.vel = 9000; const c = document.createElement('canvas'); c.width = 480; c.height = 300; W.capture = true; D.desenhar(c.getContext('2d'), 480, 300, e, { jogadores: me, margem: {}, semPlacar: true }); W.capture = false; return { weather: W.weather(), calls: W.stats().calls }; }; });
  return { ctx, page, errors };
}
const WORLDS = ['praia', 'floresta', 'doces', 'neve', 'neon', 'canion', 'templo', 'lava', 'flutuante', 'lanche', 'blocos'];
test('CA-14 every world has its weather, in the same drawing call; none in a tunnel or with "reduce motion"; a slow device draws less', async () => {
  const a = await open(true), b = await open(true, true), kinds = {};
  for (const w of WORLDS) { const r = await a.page.evaluate(w => shot(w), w), q = await b.page.evaluate(w => shot(w), w); assert.ok(r.weather.n >= 20 && r.weather.n <= 90, w + ' ' + JSON.stringify(r)); assert.equal(q.weather.n, 0, w); assert.ok(r.calls <= q.calls, w + ' calls ' + r.calls + ' > ' + q.calls); kinds[w] = r.weather.kind; }
  assert.equal(kinds.neve, 'snow'); assert.equal(kinds.floresta, 'leaves'); assert.equal(kinds.templo, 'rain'); assert.equal(kinds.lava, 'embers'); assert.ok(new Set(Object.values(kinds)).size >= 7, JSON.stringify(kinds));
  let seen = 0; for (const w of WORLDS) { const r = await a.page.evaluate(w => shot(w, true), w); if (r) { seen++; assert.equal(r.weather.n, 0, w + ' tunnel'); } } assert.ok(seen > 0, 'a tunnel was measured');
  const slow = await a.page.evaluate(() => { const real = Date.now, count = () => { let n = 0; for (let k = 0; k < 12; k++) { Date.now = () => 1e9 + k * 1370; n += shot('neve').weather.n; } Date.now = real; return n; }, full = count(); while (VruuumMundo3D.level() < 2) VruuumMundo3D.pace(200); return [full, count()]; }); /* the same 12 moments for both: how many flakes are in sight changes with the moment */ assert.ok(slow[1] > 0 && slow[1] < slow[0] / 2, slow.join()); assert.deepEqual(a.errors.concat(b.errors), []); await a.ctx.close(); await b.ctx.close();
});
test('CA-15 the podium in 3D: three vehicles that turn, every vehicle of the game fits, and the old podium without 3D', async () => {
  for (const three of [true, false]) {
    const { ctx, page, errors } = await open(three); const r = await page.evaluate(three => {
      const D = VruuumDesenho, M = VruuumMotor, V = VruuumVeiculos.LISTA.filter(v => !v.urso), W = VruuumMundo3D, out = { bad: [], turn: 0, n: 0 }, cv = document.createElement('canvas'); cv.width = 720; cv.height = 420; const now = Date.now; let clock = now(); Date.now = () => clock;
      for (let k = 0; k < V.length; k += 3) { const ids = [0, 1, 2].map(d => V[(k + d) % V.length].id), e = M.novaCorrida('normal', 7, 1, [1, 2].map(d => ({ id: 'juju', veic: ids[d], cor: '#4cc9f0', mod: {} })), null, { plus: true }), me = [{ cor: D.CORES[0], piloto: D.PILOTOS[0], veic: ids[0] }]; D.preparar(e, me, 'pt', 'colorido'); e.fase = 'corrida'; e.t = 9; e.jogadores[0].z = 30000; e.jogadores[0].chegou = true; e.jogadores[0].tempo = 1; e.rivais.forEach((q, d) => { q.chegou = true; q.tempo = 2 + d; q.z = 30000; });
        const c0 = document.createElement('canvas'); c0.width = 480; c0.height = 300; D.desenhar(c0.getContext('2d'), 480, 300, e, { jogadores: me, margem: {}, semPlacar: true });
        clock += 100; D.podio(cv, e, 3); const s = W.stand && W.stand(); out.n++; if (!three) { if (s && s.length) out.bad.push('3D without 3D'); continue; } if (!s || s.length !== 3) { out.bad.push(ids + ' ' + JSON.stringify(s)); continue; }
        s.forEach(q => { if (q.x0 < -2 || q.x1 > 722 || q.y0 < 40 || q.y1 > 420 || q.x1 - q.x0 < 40) out.bad.push(q.id + ' ' + [q.x0, q.x1, q.y0, q.y1].map(Math.round)); }); const y = s.map(q => q.yaw); clock += 1300; D.podio(cv, e, 4); if (W.stand().every((q, d) => Math.abs(q.yaw - y[d]) > 0.05)) out.turn++;
        const px = cv.getContext('2d').getImageData(0, 0, 720, 420).data, colours = new Set(); for (let i = 0; i < px.length; i += 400) colours.add(px[i] >> 4 << 8 | px[i + 1] >> 4 << 4 | px[i + 2] >> 4); if (colours.size < 40) out.bad.push('empty picture ' + colours.size); }
      return out; }, three);
    assert.deepEqual(r.bad, []); if (three) assert.equal(r.turn, r.n); assert.deepEqual(errors, []); await ctx.close();
  }
});
