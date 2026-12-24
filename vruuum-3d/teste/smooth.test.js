// Vruuum!: no freezing on the phone and a menu with nothing on top of anything. Spec: docs/specs/vruuum-sem-travar.md. From the root: node --test vruuum-3d/teste/smooth.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); });
after(async () => { if (browser) await browser.close(); server.close(); });
async function open(game, w, h, lang) {
  const ctx = await browser.newContext({ viewport: { width: w || 360, height: h || 692 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  await ctx.addInitScript(l => {
    window.VruuumForce3D = true; localStorage.setItem('bolinho:idioma', l);
    // what goes to the graphics chip: big pictures, whether they were already unpacked, and in which task. Painting is skipped: here the processor would do it.
    const G = WebGL2RenderingContext.prototype; let task = 0, open = false; window.sent = [];
    ['texImage2D', 'texSubImage2D'].forEach(k => { const f = G[k]; G[k] = function (...a) { const s = a[a.length - 1]; if (s && s.width >= 1024 && s.height !== s.width) { if (!open) { open = true; task++; setTimeout(() => { open = false; }, 0); } sent.push({ task, kind: s.constructor.name, size: s.width + 'x' + s.height }); } return f.apply(this, a); }; });
    ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear'].forEach(k => { G[k] = function () {}; });
  }, lang || 'pt');
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(base + game + '/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo && (!window.VruuumEdicao || window.VruuumMundo3D && VruuumMundo3D.on), null, { timeout: 60000 }); return { ctx, page, errors };
}
const press = (page, id) => page.evaluate(i => document.getElementById(i).click(), id);

for (const game of ['vruuum-3d', 'vruuum']) test('CA-1: ' + game + ', racing again 3 times keeps one drawing per frame', { timeout: 60000 }, async () => {
  const { ctx, page, errors } = await open(game); await press(page, 'btEntrar'); await page.waitForSelector('#menu.ativa'); await press(page, 'btCorrer'); await page.waitForSelector('#jogo.ativa');
  const per = () => page.evaluate(async () => { const D = VruuumDesenho, f = D.desenhar; let n = 0, k = 0; D.desenhar = function () { n++; return f.apply(this, arguments); }; await new Promise(ok => { const step = () => { if (++k > 12) ok(); else requestAnimationFrame(step); }; requestAnimationFrame(step); }); D.desenhar = f; return n / 12; });
  const first = await per(); for (let i = 0; i < 3; i++) { await press(page, 'btPausa'); await press(page, 'btRecomecar'); }
  const last = await per(); assert.ok(first < 1.3 && last < 1.3, 'drawings per frame: ' + first.toFixed(2) + ' at first, ' + last.toFixed(2) + ' after 3 times'); assert.deepEqual(errors, []); await ctx.close();
});

test('CA-2: a race that starts before the menu opens stays on the screen, alone', { timeout: 60000 }, async () => {
  const { ctx, page } = await open('vruuum-3d'); await page.evaluate(() => { document.getElementById('btEntrar').click(); document.getElementById('btCorrer').click(); }); await page.waitForTimeout(900);
  assert.deepEqual(await page.evaluate(() => [document.querySelector('.tela.ativa').id, document.body.classList.contains('com-demo')]), ['jogo', false]); await ctx.close();
});

test('CA-3: the pictures of the worlds reach the graphics chip unpacked, one at a time', { timeout: 60000 }, async () => {
  const { ctx, page, errors } = await open('vruuum-3d'); await page.evaluate(() => Promise.all(['praia', 'canion', 'templo'].map(w => VruuumMundo3D.load(w)))); const sent = await page.evaluate(() => window.sent);
  assert.ok(sent.length >= 6, 'pictures seen: ' + sent.length); assert.deepEqual(sent.filter(s => s.kind === 'HTMLImageElement'), [], 'still packed'); const n = {}; sent.forEach(s => { n[s.task] = (n[s.task] || 0) + 1; }); assert.equal(Math.max(...Object.values(n)), 1, 'at most one big picture per task'); assert.deepEqual(errors, []); await ctx.close();
});

for (const lang of ['pt', 'en', 'es']) test('CA-4: the menu fits narrow phones, ' + lang, { timeout: 60000 }, async () => {
  const { ctx, page } = await open('vruuum-3d', 320, 617, lang); await press(page, 'btEntrar'); await page.waitForSelector('#menu.ativa'); await page.waitForTimeout(500);
  for (const [w, h] of [[320, 617], [360, 692], [412, 780]]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150);
    const bad = await page.evaluate(() => {
      const out = [], see = e => { const g = e.getBoundingClientRect(); return e.offsetParent !== null && g.width > 0 && getComputedStyle(e).visibility !== 'hidden'; }, box = e => { const r = document.createRange(); r.selectNodeContents(e); const g = (e.matches('h1') ? r : e).getBoundingClientRect(); return { l: g.left, t: g.top, r: g.right, b: g.bottom }; };
      const name = e => e.id || e.className, hit = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
      const bar = [...document.querySelectorAll('#bolinhoNav button, #bolinho-nav button, .bolinho-nav button')], top = [...document.querySelectorAll('#menu > h1, #menu > .faixa button, #menu .passos')].concat(bar).filter(see);
      if (!bar.length) out.push('the bar with the exit was not found');
      top.forEach((a, i) => top.slice(i + 1).forEach(b => { if (hit(box(a), box(b))) out.push(name(a) + ' × ' + name(b)); }));
      const list = document.querySelector('#menu .etapas'), room = box(list); top.forEach(a => { if (hit(box(a), room)) out.push(name(a) + ' × the options'); });
      document.querySelectorAll('#menu .opcao').forEach(e => { if (!see(e)) return; const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), g = e.getBoundingClientRect(); if (t.left < g.left + 2 || t.right > g.right - 2) out.push('text out of its button: ' + e.textContent.trim()); });
      return out;
    }); assert.deepEqual(bad, [], w + '×' + h);
  } await ctx.close();
});
