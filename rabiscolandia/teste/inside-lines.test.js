// The brush that stays inside the lines — spec docs/specs/tela-de-pintar.md, CA-9 to CA-14
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const http = require('http');
const fs = require('fs');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]).replace(/^\/kids/, '').replace(/\/$/, '/index.html'), f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, ok)); base = 'http://localhost:' + server.address().port + '/kids/rabiscolandia/?teste'; browser = await chromium.launch(); });
after(async () => { await browser.close(); server.close(); });

async function open(run, opt = {}) {
  const ctx = await browser.newContext({ viewport: opt.size || { width: 412, height: 860 }, hasTouch: true, isMobile: true, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: opt.calm ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(e.message));
  await pg.addInitScript(lang => {
    Element.prototype.requestFullscreen = () => Promise.resolve();
    localStorage.setItem('rabiscolandia.pref', JSON.stringify({ musica: false, efeitos: false, voz: false, tour: { livre: 1, colorir: 1, numeros: 1 } }));
    if (lang) localStorage.setItem('bolinho:idioma', lang);
  }, opt.lang);
  await pg.goto(base); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa');
  try { await run(pg); assert.deepEqual(errors, []); } finally { await ctx.close(); }
}
const page = async (pg, id, mode = 'colorir') => { await pg.evaluate(([i, m]) => DesenhoApp.abrirPagina(DesenhoPaginas.LISTA.find(p => p.id === i), m, -1), [id, mode]); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(350); };
const free = async pg => { await pg.click('#btLivre'); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(350); };

/* helpers inside the page. Points in page units (0 to 1000). ink(): alpha of the painted tiles over the page, 1400×1400.
   shot(): the drawing as it is seen (photo without the frame), 700×700. */
const tools = pg => pg.evaluate(() => {
  const P = 3396, U = 1.4, m = () => DesenhoMotor;
  const T = window.T = {
    tool: (pincel, cor = '#ff00c8', tam = 80) => m().ferramenta({ pincel, cor, tam }),
    go: (list, up = true) => { list.forEach(([x, y]) => { const s = m().aTela(P + x * U, P + y * U); m().apontar('t', s.x, s.y, true); }); if (up) { const e = list[list.length - 1], s = m().aTela(P + e[0] * U, P + e[1] * U); m().apontar('t', s.x, s.y, false); } },
    // from the start point, all over the page and beyond
    // slide: with the points in between, like a real finger
    slide: l => { const o = [l[0]]; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], n = Math.ceil(Math.hypot(c - a, d - b) / 30); for (let k = 1; k <= n; k++) o.push([a + (c - a) * k / n, b + (d - b) * k / n]); } T.go(o); },
    scribble: (x, y, step = 40, how = T.go) => { const l = [[x, y]]; for (let r = -60, k = 0; r <= 1060; r += step, k++) l.push([k % 2 ? 1060 : -60, r], [k % 2 ? -60 : 1060, r]); how(l); },
    ink: async () => { const c = document.createElement('canvas'); c.width = c.height = 1400; const g = c.getContext('2d', { willReadFrequently: true }); for (const q of await m().pinturaBlob() || []) g.drawImage(await createImageBitmap(q.b), q.k % 16 * 512 - P, Math.floor(q.k / 16) * 512 - P); const d = g.getImageData(0, 0, 1400, 1400).data, a = new Uint8Array(1400 * 1400); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return a; },
    shot: async () => { const b = await createImageBitmap(await m().foto(720)), c = document.createElement('canvas'); c.width = c.height = 700; const g = c.getContext('2d', { willReadFrequently: true }), k = b.width / 1440; g.drawImage(b, 20 * k, 20 * k, 1400 * k, 1400 * k, 0, 0, 700, 700); return g.getImageData(0, 0, 700, 700).data; },
    near: (a, n, i, r) => { const x = i % n, y = (i - x) / n; for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const X = x + u, Y = y + v; if (X >= 0 && Y >= 0 && X < n && Y < n && a[Y * n + X] > 128) return true; } return false; },
    // the first point from here to the right that is not on the outline
    paper: async (x, y) => { const s = await T.shot(); for (;; x += 3) { let dark = false; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) if (s[((Math.round(y * 0.7) + v) * 700 + Math.round(x * 0.7) + u) * 4] < 200) dark = true; if (!dark) return [x, y]; } },
    clean: () => { while (m().podeDesfazer()) m().desfazer(); },
  };
});
/* ink that escaped from the part (more than 8 units beyond what the bucket fills) and paper left inside it, in pixels */
const compare = (pg, x, y) => pg.evaluate(async ([x, y]) => {
  T.tool('balde', '#00aa00'); T.go([[x, y]]); const part = await T.ink(); T.clean();
  T.tool('canetinha'); T.scribble(x, y); const ink = await T.ink(); T.clean();
  let out = 0, left = 0, size = 0; for (let i = 0; i < ink.length; i++) { if (part[i] > 128) { size++; if (ink[i] < 128) left++; } else if (ink[i] > 60 && !T.near(part, 1400, i, 8)) out++; }
  return { out, left, size };
}, [x, y]);

test('CA-9: in all the pages the ink stays in the part where it began and reaches the outline', { timeout: 600000 }, () => open(async pg => {
  await page(pg, 'turma-gatinha'); await tools(pg); const ids = await pg.evaluate(() => DesenhoPaginas.LISTA.map(p => p.id)), bad = []; let parts = 0;
  for (const [n, id] of ids.entries()) {
    await pg.evaluate(i => DesenhoApp.abrirPagina(DesenhoPaginas.LISTA.find(p => p.id === i), 'colorir', -1), id); await pg.waitForTimeout(120);
    for (const [x, y] of [[500, 420], [120 + n * 23 % 700, 150 + n * 61 % 700]]) { const q = await pg.evaluate(p => T.paper(...p), [x, y]), r = await compare(pg, ...q); parts++; if (r.out > 12 || r.left > r.size * 0.004 + 40 || !r.size) bad.push(id + ' ' + x + ',' + y + ' ' + JSON.stringify(r)); }
  }
  assert.deepEqual(bad, []); assert.ok(parts === 66);
}));

/* pixels that changed outside the part of (x, y), and inside it */
const changed = async (pg, x, y, fn, arg) => {
  await pg.evaluate(async ([x, y]) => { T.tool('balde', '#00aa00'); T.go([[x, y]]); const full = await T.ink(); T.clean(); T.part = new Uint8Array(700 * 700); for (let i = 0; i < T.part.length; i++) T.part[i] = full[(Math.floor(i / 700) * 2) * 1400 + i % 700 * 2]; T.was = await T.shot(); }, [x, y]);
  await pg.evaluate(fn, arg);
  return pg.evaluate(async () => { const { part, was } = T, is = await T.shot(); let out = 0, inn = 0;
    for (let i = 0; i < part.length; i++) if (Math.abs(was[i * 4] - is[i * 4]) + Math.abs(was[i * 4 + 1] - is[i * 4 + 1]) + Math.abs(was[i * 4 + 2] - is[i * 4 + 2]) > 40) { if (part[i] > 128) inn++; else if (!T.near(part, 700, i, 5)) out++; }
    return { out, inn }; });
};
const BRUSHES = ['canetinha', 'lapis', 'giz', 'pincel', 'spray', 'arcoiris', 'neon', 'purpurina', 'minhoca'];

test('CA-10: each of the 9 brushes stays inside', { timeout: 240000 }, () => open(async pg => {
  await page(pg, 'turma-gatinha'); await tools(pg);
  for (const b of BRUSHES) { const r = await changed(pg, 500, 380, b => { T.tool(b); T.scribble(500, 380, 60); }, b); assert.equal(r.out, 0, b + ' got out: ' + JSON.stringify(r)); assert.ok(r.inn > (b === 'spray' ? 60 : 1500), b + ' painted nothing: ' + JSON.stringify(r)); await pg.evaluate(() => T.clean()); }
}));

test('CA-11: the switch, with its name, turns it off, and the choice is remembered', { timeout: 240000 }, () => open(async pg => {
  await page(pg, 'turma-gatinha'); await tools(pg); const sw = pg.locator('#btLinha');
  assert.equal(await sw.getAttribute('aria-pressed'), 'true');
  await sw.click(); assert.equal(await sw.getAttribute('aria-pressed'), 'false');
  for (const b of ['canetinha', 'arcoiris']) { const r = await changed(pg, 500, 380, b => { T.tool(b); T.scribble(500, 380, 60); }, b); assert.ok(r.out > 5000, b + ' should cross the line: ' + JSON.stringify(r)); await pg.evaluate(() => T.clean()); }
  assert.equal(await pg.evaluate(() => JSON.parse(localStorage.getItem('rabiscolandia.pref')).linha), 0);
  await pg.evaluate(() => { const p = JSON.parse(localStorage.getItem('rabiscolandia.pref')); sessionStorage.setItem('keep', JSON.stringify(p)); });
  await pg.addInitScript(() => { const k = sessionStorage.getItem('keep'); if (k) localStorage.setItem('rabiscolandia.pref', k); });
  await pg.reload(); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa'); await page(pg, 'turma-gatinha'); await tools(pg);
  assert.equal(await sw.getAttribute('aria-pressed'), 'false'); assert.ok((await changed(pg, 500, 380, b => { T.tool(b); T.scribble(500, 380, 60); }, 'canetinha')).out > 5000);
  await pg.evaluate(() => T.clean()); await sw.click(); assert.equal((await changed(pg, 500, 380, b => { T.tool(b); T.scribble(500, 380, 60); }, 'canetinha')).out, 0);
}));

test('CA-12: undo brings it back; the eraser and the free drawing are as before', { timeout: 240000 }, () => open(async pg => {
  await page(pg, 'turma-gatinha'); await tools(pg);
  assert.equal(await pg.evaluate(async () => { T.tool('canetinha'); T.scribble(500, 380); DesenhoMotor.desfazer(); return (await T.ink()).some(v => v > 0); }), false, 'undo left ink');
  const e = await pg.evaluate(async () => { DesenhoMotor.ferramenta({ cor: '#0000ff', pincel: 'balde' }); for (const p of [[500, 380], [60, 60]]) T.go([p]); const a = (await T.ink()).reduce((n, v) => n + (v > 128), 0); T.tool('borracha'); T.scribble(500, 380); return [a, (await T.ink()).reduce((n, v) => n + (v > 128), 0)]; });
  assert.ok(e[0] > 100000 && e[1] < e[0] * 0.02, 'the eraser must erase everything it passes: ' + e);
}));

test('CA-12: free drawing has no lines to respect', () => open(async pg => {
  await free(pg); await tools(pg); assert.ok(await pg.locator('#btLinha').isHidden());
  const n = await pg.evaluate(async () => { T.tool('canetinha'); T.go([[100, 500], [900, 500]]); return (await T.ink()).reduce((s, v) => s + (v > 128), 0); }); assert.ok(n > 80000, 'line cut: ' + n);
}));

test('CA-13: on the line, the nearest part; outside the drawing, never into it', { timeout: 240000 }, () => open(async pg => {
  await page(pg, 'turma-gatinha'); await tools(pg);
  // walk from the middle of the head to the right until the outline: the first dark pixel of the photo
  const x = await pg.evaluate(async () => { const s = await T.shot(), y = 266; for (let i = 350; i < 700; i++) if (s[(y * 700 + i) * 4] < 90) return (i + 1.5) / 0.7; }); assert.ok(x > 520);
  const r = await pg.evaluate(async x => { T.tool('canetinha'); T.scribble(x, 380); const a = await T.ink(); T.clean(); return a.reduce((n, v) => n + (v > 128), 0); }, x); assert.ok(r > 3000, 'a stroke that begins on the line paints: ' + r);
  const face = await pg.evaluate(async () => { T.tool('canetinha'); T.scribble(-40, 500); const a = await T.ink(); return [a[Math.round(380 * 1.4) * 1400 + 700], a[60 * 1400 + 60], DesenhoMotor.estado().caixa.x < 3396]; });
  assert.deepEqual(face, [0, 0, true], 'began outside this page, which has a frame: paints around it only');
}));

test('CA-14: a living stroke keeps its place when saved, opened, brought to life and next to the eraser', { timeout: 240000 }, () => open(async pg => {
  await page(pg, 'turma-gatinha'); await tools(pg); 
  const again = await changed(pg, 500, 380, async () => { T.tool('neon', '#ff00c8'); T.scribble(500, 380, 60, T.slide); const e = JSON.parse(JSON.stringify(DesenhoMotor.estado())), p = await DesenhoMotor.pinturaBlob(); await DesenhoMotor.carregar(e, p, DesenhoMotor.pagina()); }); assert.equal(again.out, 0, 'reopened'); assert.ok(again.inn > 3000);
  // the eraser over a place where the stroke passed but is not seen
  assert.equal(await pg.evaluate(() => { const n = () => DesenhoMotor.estado().vivos.length; T.tool('borracha', '#000000', 20); T.go([[60, 60], [70, 60]]); const kept = n(); T.go([[500, 380], [505, 380]]); return kept + ',' + n(); }), '1,0');
  await pg.evaluate(() => T.clean());
  // alive: count the neon pixels far from the body of the kitten, in every frame of the video
  const far = await pg.evaluate(async () => { T.tool('neon', '#ff00c8'); T.scribble(500, 380, 60); DesenhoMotor.life.start(); const f = DesenhoMotor.film(700); let most = 0, seen = 0; const pink = (d, i) => d[i] > 200 && d[i + 1] < 190 && d[i + 2] > 180 && d[i] - d[i + 1] > 50;
    for (const s of [0, 1.3, 2.6]) { f.draw(s); const g = f.canvas.getContext('2d'), k = f.canvas.width / f.area.w, q = (x, y, w, h) => { const d = g.getImageData((3396 + x * 1.4 - f.area.x) * k, (3396 + y * 1.4 - f.area.y) * k, w * 1.4 * k, h * 1.4 * k).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (pink(d, i)) n++; return n; }; most = Math.max(most, q(15, 15, 120, 900), q(870, 15, 110, 300)); seen = Math.max(seen, q(250, 100, 500, 400)); } return [most, seen]; });
  // jumping: the stroke goes with its part, whole, not cut where the part used to be
  const jump = await pg.evaluate(() => { DesenhoMotor.life.set('jump'); const f = DesenhoMotor.film(700), n = []; for (const s of [0, 1.9, 2.05, 2.2, 2.35, 2.5, 2.65, 2.8]) { f.draw(s); const c = f.canvas, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 190 && d[i + 2] > 180 && d[i] - d[i + 1] > 50) k++; n.push(k); } return n; });
  assert.ok(Math.min(...jump) > jump[0] * 0.97, 'the stroke was cut while its part jumped: ' + jump);
  assert.equal(far[0], 0, 'alive, the stroke got out'); assert.ok(far[1] > 500, 'alive, the stroke vanished');
}));

test('section 6: the first stroke in a new part begins at once', () => open(async pg => {
  await page(pg, 'unicornio'); await tools(pg);
  const ms = await pg.evaluate(() => { T.tool('canetinha'); return [[30, 30], [500, 500], [700, 300]].map(p => { const t = performance.now(); T.go([p]); return performance.now() - t; }); });
  assert.ok(Math.max(...ms) < 150, 'slow: ' + ms.map(Math.round));
}));
