// Paint by numbers: a tap close to a tiny part paints it — spec docs/specs/toque-certo-e-espelho.md, CA-1 and CA-2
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
  const pg = await ctx.newPage(), errors = []; pg.setDefaultTimeout(8000);
  pg.on('pageerror', e => errors.push(e.message));
  await pg.addInitScript(lang => {
    Element.prototype.requestFullscreen = () => Promise.resolve();
    localStorage.setItem('rabiscolandia.pref', JSON.stringify({ musica: false, efeitos: false, voz: false, tour: { livre: 1, colorir: 1, numeros: 1 } }));
    if (lang) localStorage.setItem('bolinho:idioma', lang);
  }, opt.lang);
  await pg.goto(base); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa');
  try { await run(pg); assert.deepEqual(errors, []); } finally { await ctx.close(); }
}
const free = async pg => { await pg.click('#btLivre'); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(250); };
const page = async (pg, id, mode = 'colorir') => { await pg.evaluate(([i, m]) => DesenhoApp.abrirPagina(DesenhoPaginas.LISTA.find(p => p.id === i), m, -1), [id, mode]); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(300); };

/* where to tap for each tiny part, in screen points: outside it, at about `far` points from what is seen of it */
const tiny = (pg, far) => pg.evaluate(far => {
  const m = DesenhoMotor, p = m.pagina(), N = 500, a = m.aTela(3396, 3396), b = m.aTela(4796, 4796), k = (b.x - a.x) / N, own = new Int16Array(N * N).fill(-1);
  const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
  p.formas.forEach((f, i) => { x.clearRect(0, 0, N, N); x.save(); x.scale(N / 1000, N / 1000); x.fill(new Path2D(f.d)); x.restore(); const d = x.getImageData(0, 0, N, N).data; for (let j = 0; j < N * N; j++) if (d[j * 4 + 3] > 128) own[j] = i; });
  const labels = DesenhoPintura.rotulosDe(p), out = [];
  p.formas.forEach((f, i) => {
    let mine = []; for (let j = 0; j < N * N; j++) if (own[j] === i) mine.push([j % N, Math.floor(j / N)]);
    const seen = mine.filter(([x, y]) => [-1, 0, 1].every(a => [-1, 0, 1].every(b => own[(y + b) * N + x + a] === i))); if (seen.length) mine = seen;   // a sliver under the outline is not seen by anybody
    if (mine.length < 4 || labels[i].r * N / 1000 * k >= 13) return;
    let best = null; const near = (px, py) => mine.reduce((s, q) => Math.min(s, Math.hypot(q[0] - px, q[1] - py)), 1e9) * k, m0 = mine[Math.floor(mine.length / 2)];
    for (let an = 0; an < 24 && !best; an++) for (let r = 0; r < 60 / k; r += 1) { const px = Math.round(m0[0] + Math.cos(an * 0.2618) * r), py = Math.round(m0[1] + Math.sin(an * 0.2618) * r); if (px < 1 || py < 1 || px >= N - 1 || py >= N - 1) break; const d = near(px, py); if (Math.abs(d - far) < 1.5) { best = [px, py]; break; } }
    if (best) out.push({ i, n: f.n, x: a.x + (best[0] + 0.5) * k, y: a.y + (best[1] + 0.5) * k });
  });
  return out;
}, far);
/* paints everything but part i, picks its number and taps */
const tapNear = (pg, list) => pg.evaluate(async list => {
  const m = DesenhoMotor, p = m.pagina(), missed = [], e = m.estado();
  for (const q of list) { e.feitos = p.formas.map((_, i) => i).filter(i => i !== q.i && i !== p.formas.findIndex(f => f.n !== q.n)); e.selNum = q.n; await m.carregar(e, null, p); m.apontar('t', q.x, q.y, true); m.apontar('t', q.x, q.y, false); if (!m.estado().feitos.includes(q.i)) missed.push(q.i); }
  return missed;
}, list);

test('CA-1: every tiny part of every picture catches a tap that lands close', () => open(async pg => {
  const missed = []; let parts = 0, first = true;
  for (const id of await pg.evaluate(() => DesenhoPaginas.LISTA.map(p => p.id))) {
    if (first) { await page(pg, id, 'numeros'); first = false; } else { await pg.evaluate(i => DesenhoApp.abrirPagina(DesenhoPaginas.LISTA.find(p => p.id === i), 'numeros', -1), id); await pg.waitForTimeout(80); }
    const list = await tiny(pg, 18); parts += list.length; const m = await tapNear(pg, list); if (m.length) missed.push(id + ': ' + m);
  }
  assert.ok(parts > 100, 'only ' + parts + ' tiny parts found'); assert.deepEqual(missed, []);
}));

test('CA-1: a real finger tap; and far from the part nothing happens', () => open(async pg => {
  await page(pg, 'turma-gatinha', 'numeros'); const [q] = await tiny(pg, 18), [far] = (await tiny(pg, 40)).filter(p => p.i === q.i), r = await pg.locator('#tela').boundingBox();
  await pg.evaluate(async q => { const m = DesenhoMotor, p = m.pagina(), e = m.estado(); e.feitos = p.formas.map((_, i) => i).filter(i => i !== q.i && i !== 1); e.selNum = q.n; await m.carregar(e, null, p); }, q);
  const done = () => pg.evaluate(i => DesenhoMotor.estado().feitos.includes(i), q.i);
  if (far) { await pg.touchscreen.tap(r.x + far.x, r.y + far.y); await pg.waitForTimeout(80); assert.ok(!await done(), 'caught from too far'); }
  await pg.touchscreen.tap(r.x + q.x, r.y + q.y); await pg.waitForTimeout(80); assert.ok(await done());
}));

test('CA-2: a wrong number still says so, and a big part never pulls the tap', () => open(async pg => {
  await page(pg, 'turma-gatinha', 'numeros');
  const r = await pg.evaluate(async () => {
    const m = DesenhoMotor, p = m.pagina(), l = DesenhoPintura.rotulosDe(p), big = p.formas.map((f, i) => ({ i, n: f.n, r: l[i].r, x: l[i].x, y: l[i].y })).sort((a, b) => b.r - a.r), t = big[0], other = big.find(b => b.n !== t.n);
    const at = q => m.aTela(3396 + q.x * 1.4, 3396 + q.y * 1.4), tap = s => { m.apontar('t', s.x, s.y, true); m.apontar('t', s.x, s.y, false); };
    // only the two biggest parts are left: whatever is tapped, a tiny part cannot be what catches it
    const e = m.estado(); e.feitos = p.formas.map((_, i) => i).filter(i => i !== t.i && i !== other.i); e.selNum = other.n; await m.carregar(e, null, p); const before = m.estado().feitos.length;
    tap(at(t)); const middle = m.estado().feitos.length - before, said = document.getElementById('aviso').hidden ? '' : document.getElementById('aviso').textContent;
    const out = document.createElement('canvas').getContext('2d'), path = new Path2D(p.formas[other.i].d); let q = null;   // 6 points outside the other big part
    for (let x = other.x; x < 1000 && !q; x += 1) if (!out.isPointInPath(path, x, other.y)) q = { x: x + 6 / (at({ x: 1, y: 0 }).x - at({ x: 0, y: 0 }).x), y: other.y };
    tap(at(q)); return { middle, said, edge: m.estado().feitos.includes(other.i), n: t.n };
  });
  assert.equal(r.middle, 0); assert.match(r.said, new RegExp('\\b' + r.n + '\\b')); assert.equal(r.edge, false, 'a big part pulled the tap');
}));

test('CA-2: a tiny part of another number stays out of it: the warning is about the part that was tapped', () => open(async pg => {
  await page(pg, 'turma-gatinha', 'numeros'); const list = await tiny(pg, 14);
  const r = await pg.evaluate(async list => {
    const m = DesenhoMotor, p = m.pagina(), a = m.aTela(3396, 3396), k = (m.aTela(4796, 4796).x - a.x) / 1000, c = document.createElement('canvas').getContext('2d'), own = q => { for (let i = p.formas.length - 1; i >= 0; i--) if (c.isPointInPath(new Path2D(p.formas[i].d), (q.x - a.x) / k, (q.y - a.y) / k)) return i; return -1; }, bad = [], l = DesenhoPintura.rotulosDe(p); let seen = 0;
    for (const q of list) {
      const under = own(q); if (under < 0 || p.formas[under].n === q.n) continue; const third = p.formas.map((f, i) => i).filter(i => p.formas[i].n !== q.n && p.formas[i].n !== p.formas[under].n).sort((x, y) => l[y].r - l[x].r)[0]; seen++;   // a big one: nothing of the chosen number can pull
     
      const e = m.estado(); e.feitos = p.formas.map((_, i) => i).filter(i => i !== under && i !== q.i && i !== third); e.selNum = p.formas[third].n; await m.carregar(e, null, p);
      m.apontar('t', q.x, q.y, true); m.apontar('t', q.x, q.y, false); const said = document.getElementById('aviso').textContent;
      if (m.estado().feitos.length !== e.feitos.length || !new RegExp('\\b' + p.formas[under].n + '\\b').test(said)) bad.push([q.i, under, p.formas[under].n, said]);
    }
    return { seen, bad };
  }, list);
  assert.ok(r.seen > 0); assert.deepEqual(r.bad, []);
}));
