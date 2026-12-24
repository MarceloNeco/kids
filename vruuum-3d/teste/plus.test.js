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
  if (!p.startsWith('/kids/') || !f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch(); });
after(async () => { if (browser) await browser.close(); server.close(); });
async function open(game, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: true });
  await ctx.addInitScript(() => localStorage.setItem('bolinho:idioma', 'pt')); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + game + '/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); await page.evaluate(() => document.fonts.ready); return { ctx, page, errors };
}
// where each piece of the score is, in the pixels of the screen: [{ n: name, v: view, x, y, w, h }]
// the race shown behind the menu stops first: it uses the same drawing
const boxes = async (page, o) => { await page.evaluate(() => { window.requestAnimationFrame = () => 0; return new Promise(ok => setTimeout(ok, 60)); }); return page.evaluate(o => {
  const D = VruuumDesenho, M = VruuumMotor, players = ['classico', 'moto'].slice(0, o.two ? 2 : 1).map((v, k) => ({ cor: D.CORES[k], piloto: D.PILOTOS[k], veic: v }));
  const rivals = ['moto', 'gt', 'escolar', 'ovo', 'urso'].map((v, k) => ({ id: 'juju', veic: v, cor: ['#4cc9f0', '#80ed99', '#ffd166', '#c77dff', '#ff9f1c'][k] })), e = M.novaCorrida('crianca', 7, players.length, rivals); D.preparar(e, players, 'pt', 'colorido');
  if (o.count) e.contagem = o.count; else { e.fase = 'corrida'; e.t = o.t || 2; e.jogadores.forEach((j, k) => { j.z = 9000; j.vel = 6000; if (o.power) { j.escudo = 3; D.evento({ tipo: 'checkpoint', j: k, numero: 1, bonus: 480 }, e); } j.lugar = 3 + k; j.pontos = 12350; j.estrelas = 24; }); e.total = 5 + players.length; }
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
      for (const n of ['points', 'path', 'speed', 'left', 'right', 'jump'].concat(when.count ? ['phrase', 'lights'] : ['faces', 'place'].concat(when.power ? ['power', 'band'] : ['tip']))) assert.ok(names.includes(n), at + ': no ' + n);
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
