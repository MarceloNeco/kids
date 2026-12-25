// Vruuum! 2.0: driving feel, help that adapts, gentle crashes. Spec: docs/specs/vruuum-direcao.md. From the root: node --test vruuum-3d/teste/drive.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..', '..'), P = require('../../vruuum/pista.js'), M = require('../../vruuum/motor.js'), SEG = P.SEG, DT = 1 / 60, LEVELS = ['crianca', 'normal', 'turbo'];
// a race already running; empty: no things on the road and no traffic
function race(plus, o = {}) { const e = M.novaCorrida(o.level || 'normal', o.seed || 7, o.two ? 2 : 1, [], null, plus ? { plus: true, apoio: o.help == null ? undefined : [o.help] } : undefined); e.jogadores.forEach(j => { j.mod = { vel: 1, curva: 1 }; j.vel = e.pista.cfg.velMax; }); e.fase = 'corrida'; e.contagem = 0; if (!o.full) { e.carros = []; e.pista.segs.forEach(s => { s.coisas = []; }); } return e; }
const straight = (e, n = 60) => { const S = e.pista.segs; return S.findIndex((s, i) => i > 150 && S.slice(i, i + n).every(q => !q.curva && !q.tunel && !q.agua && !q.loop && !q.atalho)); };

test('CA-1 the wheel answers at once and lets go softly; Vruuum! 1 stays as it was', () => {
  const trace = plus => { const e = race(plus, { help: 0 }), j = e.jogadores[0], out = []; j.z = straight(e) * SEG; j.x = 0; for (let k = 0; k < 48; k++) { const dir = k < 18 ? 1 : k < 36 ? 0 : -1, x = j.x; M.atualizar(e, [{ dir }], DT); out.push((j.x - x) / (DT * 2)); } return out; };
  const a = trace(true), b = trace(false); assert.ok(b.slice(0, 18).every(v => Math.abs(v - 1) < 0.01) && b.slice(18, 36).every(v => v === 0), 'Vruuum! 1: all or nothing');
  assert.ok(a[0] > 0.25 && a[0] < 0.75, 'first frame ' + a[0]); assert.ok(a[6] > 0.99, 'full in 0.1 s: ' + a[6]); for (let k = 1; k < 18; k++) assert.ok(a[k] >= a[k - 1] - 1e-9);
  assert.ok(a[19] > 0.3, 'does not stop dead'); for (let k = 19; k < 36; k++) assert.ok(a[k] <= a[k - 1] + 1e-9 && a[k] >= 0, 'never back'); assert.equal(a[30], 0, 'straight in 0.2 s'); assert.ok(a[36] < -0.25 && a[42] < -0.99, 'the other side at once');
});
test('CA-2 the help goes up with mistakes, down with a clean race, inside the limits of the level', () => {
  const LIM = { crianca: [0.25, 0.5, 1], normal: [0, 0.1, 0.7], turbo: [0, 0, 0.4] };
  for (const level of LEVELS) {
    const [lo, ini, hi] = LIM[level], bad = race(true, { level }), jb = bad.jogadores[0]; assert.equal(jb.apoio, ini, level); let last = ini;
    for (let k = 0; k < 14; k++) { jb.livre = 0; const s = P.achar(bad.pista, jb.z + 3 * SEG); s.coisas.push({ tipo: 'cone', x: jb.x, alt: 0, pego: [false, false] }); for (let q = 0; q < 40; q++) { M.atualizar(bad, [{ dir: 0 }], DT); } assert.ok(jb.apoio >= last - 0.02, level); last = jb.apoio; }
    assert.ok(Math.abs(jb.apoio - hi) < 0.02, level + ' top ' + jb.apoio);
    const good = race(true, { level, help: hi }), jg = good.jogadores[0], i = straight(good); for (let t = 0; t < 130; t += DT) { jg.z = i * SEG; jg.x = 0; M.atualizar(good, [{ dir: 0 }], DT); } assert.ok(Math.abs(jg.apoio - lo) < 0.3 && jg.apoio >= lo, level + ' low ' + jg.apoio);
  }
  assert.equal(race(true, { help: 9 }).jogadores[0].apoio, 0.7); assert.equal(race(true, { help: 'x' }).jogadores[0].apoio, 0.1); assert.equal(race(false).jogadores[0].apoio, undefined);
});
// somebody slow to react: looks at where the car was 0.4 s ago and swings to a lane chosen now and then
function child(level, seed, help) { const e = race(true, { level, seed, help, full: true }), j = e.jogadores[0]; let r = seed * 77, off = 0, hits = 0, lane = 0, next = 0; const rnd = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647, past = [];
  for (let t = 0; t < 45; t += DT) { j.apoio = help; if (t > next) { lane = (rnd() - 0.5) * 2; next = t + 1 + rnd(); } past.push(j.x); const x = past.length > 24 ? past[past.length - 24] : 0, d = lane - x; M.atualizar(e, [{ dir: Math.abs(d) < 0.12 ? 0 : Math.sign(d) }], DT); if (j.fora) off += DT; hits += e.eventos.filter(v => v.tipo === 'cone' || v.tipo === 'batida').length; } return { off, hits }; }
test('CA-3 with help, who reacts slowly leaves the road less and hits less', () => {
  // 300 races and always the same luck: with 8, chance alone decided who hit less (measured: 1470 hits without help and 1290 with it in 500 races)
  const luck = Math.random; let r = 2024; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; try {
  for (const [level, top] of [['crianca', 1], ['normal', 0.7]]) { const sum = help => { let off = 0, hits = 0; for (let s = 1; s <= 300; s++) { const r = child(level, s, help); off += r.off; hits += r.hits; } return { off, hits }; }; const a = sum(0), b = sum(top); assert.ok(b.off < a.off * 0.6, level + ' off the road ' + JSON.stringify([a, b])); assert.ok(b.hits < a.hits, level + ' hits ' + JSON.stringify([a, b])); }
  } finally { Math.random = luck; }
});
test('CA-4 full help never closes the golden shortcut', () => {
  for (const level of LEVELS) for (let seed = 1; seed <= 15; seed++) for (const a of race(true, { level, seed }).pista.atalhos) { const e = race(true, { level, seed, help: 1 }), j = e.jogadores[0]; j.z = (a.ini - 6) * SEG; j.x = a.lado * 0.7; let inside = false; while (j.z < (a.ini + 25) * SEG) { M.atualizar(e, [{ dir: a.lado }], DT); if (j.corta) inside = true; } assert.ok(inside, level + ' ' + seed); }
});
test('CA-5 a crash: once, back on the way in 2 s with one push; Vruuum! 1 as before', () => {
  for (const lane of [-0.66, 0, 0.66]) for (const level of LEVELS) {
    const go = plus => { const e = race(plus, { level, help: 0 }), j = e.jogadores[0], max = e.pista.cfg.velMax, i = straight(e, 80), n = {}; j.z = i * SEG; j.x = lane; e.carros = [{ z: j.z + 3 * SEG, x: lane, vel: max * 0.3, tipo: 'carro1' }]; let hit = null, at = null; for (let t = 0; t < 4; t += DT) { M.atualizar(e, [{ dir: 0 }], DT); e.eventos.forEach(v => { n[v.tipo] = (n[v.tipo] || 0) + 1; if (v.tipo === 'batida' && hit == null) hit = t; }); if (hit != null && t > hit + 0.1 && at == null && j.vel > max * 0.8) at = t - hit; } return { n, at, x: j.x, j }; };
    const a = go(true), say = level + ' ' + lane + ' ' + JSON.stringify(a.n) + ' ' + a.at; assert.equal(a.n.batida, 1, say); assert.equal(a.n.volta, 1, say); assert.ok(a.at != null && a.at <= 2, say); assert.ok(Math.abs(a.x) <= 0.9, say + ' x ' + a.x); assert.equal(a.j.batidas, 1);
    const b = go(false); assert.ok(b.n.batida === 1 && !b.n.volta && b.at > a.at + 0.3, 'Vruuum! 1 ' + JSON.stringify(b.n) + ' ' + b.at);
  }
});
test('CA-6 a cone and the grass slow the car, and it soon runs again', () => {
  const back = (e, max) => { const j = e.jogadores[0]; let low = 1e9, t = 0, tl = 0; for (; t < 3; t += DT) { M.atualizar(e, [{ dir: 0 }], DT); if (j.vel < low) { low = j.vel; tl = t; } else if (j.vel >= max * 0.95 && low < max * 0.9) return { low: low / max, t: t - tl }; } return { low: low / max, t: 99 }; };
  const e = race(true, { help: 0 }), j = e.jogadores[0], max = e.pista.cfg.velMax, i = straight(e); j.z = i * SEG; e.pista.segs[i + 3].coisas.push({ tipo: 'cone', x: 0, alt: 0, pego: [false, false] }); const a = back(e, max); assert.ok(a.low < 0.85 && a.low > 0.6 && a.t < 1.2, JSON.stringify(a));
  const g = race(true, { help: 0 }), k = g.jogadores[0]; k.z = i * SEG; k.x = 1.3; for (let t = 0; t < 1; t += DT) M.atualizar(g, [{ dir: 0 }], DT); assert.ok(k.fora && k.vel < max * 0.7 && k.vel > max * 0.45, 'grass ' + k.vel / max); k.x = 0.7; assert.ok(back(g, max).t < 1.2, 'back on the road');
});

/* ---------- on the page ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let server, browser, base;
before(async () => {
  server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => server.listen(0, ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await require('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
});
after(async () => { await browser.close(); server.close(); });
const tap = (page, q) => page.evaluate(s => document.querySelector(s).click(), q);
async function open(lang, store, three) {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 }, serviceWorkers: 'block' }); await ctx.addInitScript(([l, s, t]) => { if (!sessionStorage.ok) { sessionStorage.ok = 1; localStorage.setItem('bolinho:idioma', l); Object.keys(s).forEach(k => localStorage.setItem(k, s[k])); } window.VruuumForce3D = t; let m; Object.defineProperty(window, 'VruuumMotor', { configurable: true, get: () => m, set: v => { m = v; const f = v.novaCorrida; v.novaCorrida = function () { const e = f.apply(this, arguments); if (arguments[5]) window.race = e; return e; }; } }); }, [lang, store || {}, !!three]);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(base + 'vruuum-3d/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); return { ctx, page, errors };
}
const enter = async page => { await tap(page, '#btEntrar'); await page.waitForSelector('#menu.ativa'); }, start = async page => { await page.evaluate(() => { window.race = null; }); await tap(page, '#btCorrer'); await page.waitForFunction(() => window.race); };
const finish = async page => { await page.evaluate(() => { const e = race; e.fase = 'corrida'; e.t = 30; e.jogadores.forEach((j, k) => { j.apoio = 0.61; j.chegou = true; j.tempo = 20 + k; j.z = e.pista.zChegada + 100; }); e.depoisDoFim = 2.9; }); await page.waitForSelector('#fim.ativa', { timeout: 15000 }); };
test('CA-7 the help is kept on the device, by level, only for one player', async () => {
  const { ctx, page, errors } = await open('pt', { 'vruuum.ajuda': '{"crianca":0.9,"normal":"oops","turbo":7}' }); await enter(page); const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem('vruuum.ajuda')));
  await tap(page, '[data-nivel="crianca"]'); await start(page); assert.ok(Math.abs(await page.evaluate(() => race.jogadores[0].apoio) - 0.9) < 0.02); await finish(page); const k = await kept(); assert.ok(Math.abs(k.crianca - 0.61) < 0.02, JSON.stringify(k));
  await page.reload(); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); await enter(page); await start(page); assert.ok(Math.abs(await page.evaluate(() => race.jogadores[0].apoio) - k.crianca) < 0.02, 'after opening again'); await finish(page); await tap(page, '#btMenu'); await page.waitForSelector('#menu.ativa');
  await tap(page, '[data-nivel="normal"]'); await start(page); assert.ok(Math.abs(await page.evaluate(() => race.jogadores[0].apoio) - 0.1) < 0.02, 'a broken value is ignored'); await finish(page); await tap(page, '#btMenu'); await page.waitForSelector('#menu.ativa'); const one = await kept();
  await page.evaluate(() => { localStorage.setItem('vruuum.ajuda', '{"normal":0.33}'); }); await tap(page, '[data-jogadores="2"]'); await tap(page, '#btTvControles'); await start(page); assert.equal(await page.evaluate(() => race.jogadores.length), 2); await finish(page); assert.deepEqual(await kept(), { normal: 0.33 }, 'two players: nothing kept ' + JSON.stringify(one)); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-8 after the crash: the word, clear of the other one, in three languages, and the light under the car', async () => {
  for (const [lang, word] of [['pt', 'VAMOS!'], ['en', 'GO GO GO!'], ['es', '¡VAMOS!']]) {
    const { ctx, page, errors } = await open(lang, {}, true); await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(80);
    const r = await page.evaluate(lang => {
      const D = VruuumDesenho, M = VruuumMotor, me = [{ cor: D.CORES[0], piloto: D.PILOTOS[0], veic: 'classico' }], e = M.novaCorrida('normal', 7, 1, [], ['floresta', 'praia', 'doces', 'neve'], { plus: true }), S = e.pista.segs, i = S.findIndex((s, k) => k > 150 && S.slice(k, k + 60).every(q => !q.curva && !q.tunel && !q.agua && !q.loop)), j = e.jogadores[0], said = [], now = Date.now(); Date.now = () => now;
      D.preparar(e, me, lang, 'colorido'); e.fase = 'corrida'; e.t = 9; j.z = i * 200; j.vel = 9000; S.forEach(s => { s.coisas = []; }); e.carros = [{ z: j.z + 600, x: 0, vel: 2500, tipo: 'carro1' }]; const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; const c = cv.getContext('2d'), F = CanvasRenderingContext2D.prototype.fillText; let list = [];
      CanvasRenderingContext2D.prototype.fillText = function (t, x, y) { if (this === c) { const m = this.getTransform(), w = this.measureText(t); list.push({ t: String(t), y: m.b * x + m.d * y + m.f, h: parseFloat(/(\d+(\.\d+)?)px/.exec(this.font)[1]) * m.d, a: this.globalAlpha }); } return F.apply(this, arguments); };
      const op = { jogadores: me, margem: {} }; let clash = 0, most = 0; [0, 5, 9, 26, 30, 34].forEach(n => S[i + n].coisas.push({ tipo: 'estrela', x: 0, alt: 0, pego: [false, false] })); for (let k = 0; k < 110; k++) { M.atualizar(e, [{ dir: 0 }], 1 / 60); e.eventos.forEach(v => D.evento(v, e)); D.passo(1 / 60, e, [{ dir: 0 }]); if (k % 3) continue; list = []; D.desenhar(c, 640, 360, e, op); const a = list.filter(q => /^(Opa!|Oops!|¡Uy!)$/.test(q.t) && q.a > 0.3)[0], b = list.filter(q => /^(VAMOS!|GO GO GO!|¡VAMOS!)$/.test(q.t))[0]; if (b) said.push(b.t); const all = list.filter(q => q.a > 0.3 && (q === a || q === b || /^[+-]\d+$/.test(q.t))).sort((p, q) => p.y - q.y); if (all.some((q, n) => n && q.y - all[n - 1].y < (q.h + all[n - 1].h) * 0.4)) clash++; if (all.length > most) most = all.length; }
      CanvasRenderingContext2D.prototype.fillText = F; const W = VruuumMundo3D, shot = free => { j.livre = free; j.tremor = j.turbo = j.rodando = 0; W.capture = true; D.desenhar(c, 640, 360, e, Object.assign({ semPlacar: true }, op)); W.capture = false; return c.getImageData(180, 250, 280, 110).data; }; shot(0); const p = shot(0), q = shot(2); let light = 0; for (let k = 0; k < p.length; k += 4) if (q[k] + q[k + 1] + q[k + 2] - p[k] - p[k + 1] - p[k + 2] > 30) light++; return { said: [...new Set(said)], clash, most, light }; }, lang);
    assert.deepEqual(r.said, [word], lang); assert.ok(r.most >= 2, lang + ' ' + r.most); assert.equal(r.clash, 0, lang + ': words on top of each other'); assert.ok(r.light > 300, 'light under the car: ' + r.light); assert.deepEqual(errors, []); await ctx.close();
  }
});
