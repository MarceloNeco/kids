// Vruuum! 2.0, phase 1: a clean screen. Spec: docs/specs/vruuum-jogabilidade.md. From the root: node --test vruuum-3d/teste/plus.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, ''));
  if (!/^\/(kids|motor-pixel)\//.test(p) || !f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); });
after(async () => { if (browser) await browser.close(); server.close(); });
async function open(game, w, h, real) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: true });
  await ctx.addInitScript(() => localStorage.setItem('bolinho:idioma', 'pt')); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  if (real) await ctx.addInitScript(() => { window.VruuumForce3D = true; });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + game + '/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); await page.evaluate(() => document.fonts.ready); return { ctx, page, errors };
}
// where each piece of the score is, in the pixels of the screen: [{ n: name, v: view, x, y, w, h }]
// the race shown behind the menu stops first: it uses the same drawing
const boxes = async (page, o) => { await page.evaluate(() => { window.requestAnimationFrame = () => 0; return new Promise(ok => setTimeout(ok, 60)); }); return page.evaluate(o => {
  const D = VruuumDesenho, M = VruuumMotor, players = ['classico', 'moto'].slice(0, o.two ? 2 : 1).map((v, k) => ({ cor: D.CORES[k], piloto: D.PILOTOS[k], veic: v }));
  const rivals = ['moto', 'gt', 'escolar', 'ovo', 'urso'].map((v, k) => ({ id: 'juju', veic: v, cor: ['#4cc9f0', '#80ed99', '#ffd166', '#c77dff', '#ff9f1c'][k] })), e = M.novaCorrida('crianca', 7, players.length, rivals, null, { plus: !!(window.VruuumEdicao && VruuumEdicao.plus) }); D.preparar(e, players, 'pt', 'colorido');
  if (o.count) e.contagem = o.count; else { e.fase = 'corrida'; e.t = o.t || 2; e.jogadores.forEach((j, k) => { j.z = 9000; j.vel = 6000; if (o.power) { j.z = (e.pista.atalhos || [{ ini: 60 }])[0].ini * 200 - 6000; j.escudo = 3; D.evento({ tipo: 'checkpoint', j: k, numero: 1, bonus: 480 }, e); } j.lugar = 3 + k; j.pontos = 12350; j.estrelas = 24; }); e.total = 5 + players.length; }
  const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const out = [];
  D.desenhar(cv.getContext('2d'), innerWidth, innerHeight, e, { toque: true, guia: true, jogadores: players, margem: o.nav ? { t: 52, r: 0, b: 0, l: 0, t0: 0, nav: { r: 146, y: 6, h: 48 } } : {}, botoes: 56, boxes: out });
  out.push({ n: 'buttons', v: players.length > 1 && innerWidth > innerHeight ? 1 : 0, x: innerWidth - 60, y: 8, w: 50, h: 162 }); if (o.nav) out.push({ n: 'nav', v: 0, x: 6, y: 6, w: 140, h: 48 }); return out;   // the column of buttons of the page: pause, sound, turn the screen
}, o); };
const hits = list => { const bad = []; list.forEach((a, i) => list.slice(i + 1).forEach(b => { if (a.v === b.v && Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1) bad.push(a.n + ' × ' + b.n); })); return bad; };
const SIZES = [[780, 360], [640, 360], [390, 844], [1280, 720], [768, 1024]];

test('CA-1 nothing on the score touches anything else, on five screens, with 1 and 2 players', async () => {
  const bad = [];
  for (const [w, h] of SIZES) {
    const { ctx, page, errors } = await open('vruuum-3d', w, h);
    for (const nav of [true, false]) for (const two of [false, true]) for (const when of [{ count: 2.5 }, { count: 1.5 }, { count: 0.5 }, { t: 2 }, { t: 9, power: true }]) {
      const list = await boxes(page, { ...when, two, nav }), at = w + '×' + h + (two ? ' two ' : ' one ') + (nav ? 'bar ' : '') + JSON.stringify(when), names = list.map(b => b.n);
      for (const n of ['points', 'path', 'speed', 'left', 'right', 'jump'].concat(when.count ? ['phrase', 'lights', 'start'] : ['faces', 'place'].concat(when.power ? ['power', 'band', 'cut'] : ['tip']))) assert.ok(names.includes(n), at + ': no ' + n);
      assert.ok(!names.includes('map'), at + ': the round map is still there'); hits(list).forEach(x => bad.push(at + ' ' + x));
      for (const b of list) if (b.x < -1 || b.y < -1 || b.x + b.w > w + 1 || b.y + b.h > h + 1) bad.push(at + ' ' + b.n + ' leaves the screen');
      const f = list.filter(b => b.n === 'faces'); f.forEach(b => { if (b.w < Math.min(w, h) / 18) bad.push(at + ' small faces ' + b.w); });
    }
    assert.deepEqual(errors, []); await ctx.close();
  }
  assert.deepEqual(bad, []);
});
test('CA-2 the first Vruuum! keeps its map and its whole phrase (and the measure sees the phrase over the button)', async () => {
  const { ctx, page } = await open('vruuum', 780, 360), list = await boxes(page, { count: 0.5 });
  assert.ok(list.some(b => b.n === 'map')); assert.ok(hits(list).includes('phrase × jump') || hits(list).includes('jump × phrase'), hits(list).join()); await ctx.close();
});
test('CA-3 the tips leave once the child has steered and jumped', async () => {
  const { ctx, page, errors } = await open('vruuum-3d', 780, 360);
  await page.evaluate(() => { const D = VruuumDesenho, real = D.desenhar; window.tips = []; D.desenhar = function (c, w, h, e, op) { if (c.canvas.id === 'tela' && !op.semPlacar) { window.tips.push(op.guia); window.race = e; op.boxes = window.seen = []; } return real.apply(this, arguments); }; document.getElementById('btEntrar').click(); });
  await page.waitForSelector('#menu.ativa'); await page.evaluate(() => document.getElementById('btCorrer').click()); await page.waitForSelector('#jogo.ativa'); await page.waitForFunction(() => window.tips.length > 2);
  assert.equal(await page.evaluate(() => window.tips[window.tips.length - 1]), true);
  const over = await page.evaluate(() => new Promise(ok => setTimeout(() => { const n = document.querySelector('.bolinho-nav').getBoundingClientRect(), k = innerWidth / document.getElementById('tela').width; ok(window.seen.filter(b => b.x * k < n.right - 1 && b.y * k < n.bottom - 1).map(b => b.n)); }, 900)));
  assert.deepEqual(over, [], 'under the bar with the house and the door');
  await page.waitForFunction(() => window.race.fase === 'corrida', null, { timeout: 20000 });
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(700); await page.keyboard.up('ArrowLeft'); await page.keyboard.press('ArrowUp'); await page.waitForTimeout(300);
  await page.evaluate(() => { document.getElementById('btPausa').click(); document.getElementById('btRecomecar').click(); window.tips = []; }); await page.waitForFunction(() => window.tips.length > 2);
  assert.equal(await page.evaluate(() => window.tips[window.tips.length - 1]), false); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-4 the choice of rivals is whole above the Race button', async () => {
  for (const [w, h] of [[640, 360], [780, 360], [360, 740]]) {
    const { ctx, page } = await open('vruuum-3d', w, h); await page.evaluate(() => document.getElementById('btEntrar').click()); await page.waitForSelector('#menu.ativa'); await page.waitForTimeout(400);
    const r = await page.evaluate(() => { const race = document.getElementById('menuBaixo').getBoundingClientRect(), box = document.getElementById('etapas').getBoundingClientRect(); return [...document.querySelectorAll('[data-rivais]')].map(b => { const q = b.getBoundingClientRect(); return { top: q.top - box.top, room: Math.min(race.top, box.bottom) - q.bottom, h: q.height }; }); });
    r.forEach(b => { assert.ok(b.h > 24 && b.top >= 0 && b.room >= -0.5, w + '×' + h + ' ' + JSON.stringify(b)); }); await ctx.close();
  }
});
test('CA-8 the living camera keeps its limits, never shows an empty corner, and stands still with "reduce motion"', async () => {
  for (const [game, still] of [['vruuum-3d', false], ['vruuum-3d', true], ['vruuum', false]]) {
    const { ctx, page } = await open(game, 780, 360); await page.emulateMedia({ reducedMotion: still ? 'reduce' : 'no-preference' });
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0; const D = VruuumDesenho, M = VruuumMotor, e = M.novaCorrida('normal', 7, 1, [], null, { plus: true }), j = e.jogadores[0], out = []; D.preparar(e, [{ cor: D.CORES[0], piloto: D.PILOTOS[0], veic: 'classico' }], 'pt', 'colorido'); e.fase = 'corrida'; e.t = 20;
      const curve = e.pista.segs.findIndex((s, i) => i > 200 && Math.abs(s.curva) > 3 && !s.loop), see = () => { const c = D.camera ? D.camera(0) : { zoom: 0, roll: 0 }; out.push([c.zoom, c.roll]); };
      j.vel = e.pista.cfg.velMax; j.z = 100 * 200; for (let k = 0; k < 60; k++) D.passo(1 / 60, e, [{ dir: 0 }]); see(); j.turbo = 2; for (let k = 0; k < 60; k++) D.passo(1 / 60, e, [{ dir: 0 }]); see();
      j.turbo = 0; j.z = curve * 200; for (let k = 0; k < 90; k++) D.passo(1 / 60, e, [{ dir: Math.sign(e.pista.segs[curve].curva) }]); see(); D.evento({ tipo: 'batida', j: 0 }, e); D.passo(1 / 60, e, [{ dir: 0 }]); D.passo(1 / 60, e, [{ dir: 0 }]); see(); return { out, curve: Math.sign(e.pista.segs[curve].curva) };
    });
    const [calm, fast, bend, hit] = r.out;
    if (still || game === 'vruuum') r.out.forEach(x => assert.deepEqual(x, [0, 0], game + still)); else {
      assert.ok(Math.abs(calm[0]) < 0.05 && Math.abs(calm[1]) < 0.004, calm.join()); assert.ok(fast[0] > 0.7 && fast[0] <= 1, fast.join()); assert.ok(bend[1] * r.curve > 0.01 && Math.abs(bend[1]) <= 0.04, bend.join()); assert.ok(Math.abs(hit[1] - bend[1]) > 0.004 && Math.abs(hit[1]) <= 0.06, hit.join());
      for (const [w, h] of SIZES) for (const a of [0.01, -0.03, 0.06]) { const s = await page.evaluate(([w, h, a]) => VruuumDesenho.folga(w, h, a), [w, h, a]), c = Math.cos(a), n = Math.sin(a); for (const [x, y] of [[w, h], [w, -h], [-w, h], [-w, -h]]) assert.ok(Math.abs(x * c + y * n) / s <= w + 0.01 && Math.abs(-x * n + y * c) / s <= h + 0.01, w + '×' + h + ' ' + a); }
    }
    await ctx.close();
  }
});
test('CA-9 the golden strip shows on its side, in 3D and in the simple drawing', async () => {
  for (const real of [true, false]) {
    const { ctx, page, errors } = await open('vruuum-3d', 480, 300, real); if (real) await page.waitForFunction(() => window.VruuumMundo3D && VruuumMundo3D.on, null, { timeout: 30000 });
    const r = await page.evaluate(async real => {
      window.requestAnimationFrame = () => 0; await new Promise(ok => setTimeout(ok, 60)); const D = VruuumDesenho, M = VruuumMotor, e = M.novaCorrida('normal', 7, 1, [], ['praia', 'floresta', 'doces', 'neve'], { plus: true }), j = e.jogadores[0]; e.fase = 'corrida'; e.t = 9; D.definirEstilo('colorido'); D.preparar(e, [{ cor: D.CORES[0], piloto: D.PILOTOS[0], veic: 'classico' }], 'pt', 'colorido'); const out = [];
      if (real) await VruuumMundo3D.load(e.pista.mundos[0]);
      const gold = side => { e.pista.segs.forEach(s => { s.atalho = side[s.i]; }); D.preparar(e, [{ cor: D.CORES[0], piloto: D.PILOTOS[0], veic: 'classico' }], 'pt', 'colorido'); if (real) VruuumMundo3D.again();
        return e.pista.atalhos.slice(0, 3).map(a => { j.z = (a.ini + 6) * 200; j.x = a.lado * 0.8; const cv = document.createElement('canvas'); cv.width = 480; cv.height = 300; if (real) VruuumMundo3D.capture = true; D.desenhar(cv.getContext('2d'), 480, 300, e, { toque: false, jogadores: [{ cor: '#e63946', piloto: '🐱', veic: 'classico' }], margem: {}, semPlacar: true }); if (real) VruuumMundo3D.capture = false;
          const px = cv.getContext('2d').getImageData(0, 0, 480, 300).data; let left = 0, right = 0; for (let y = 120; y < 298; y++) for (let x = 0; x < 480; x++) { const i = (y * 480 + x) * 4; if (px[i] > 190 && px[i + 1] > 130 && px[i + 1] < 220 && px[i + 2] < 100) { if (x < 240) left++; else right++; } } return [left, right]; }); };
      const real2 = e.pista.segs.map(s => s.atalho), on = gold(real2), off = gold(real2.map(() => undefined)); e.pista.atalhos.slice(0, 3).forEach((a, k) => out.push([a.lado, on[k][0] - off[k][0], on[k][1] - off[k][1]]));
      return out;
    }, real);
    for (const [side, left, right] of r) { const on = side < 0 ? left : right, off = side < 0 ? right : left; assert.ok(on > 500 && on > Math.abs(off) * 3, (real ? '3D ' : 'simple ') + JSON.stringify(r)); }
    assert.deepEqual(errors, []); await ctx.close();
  }
});
