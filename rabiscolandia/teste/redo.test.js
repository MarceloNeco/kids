// ↪ brings back what ↩ took away — spec docs/specs/toque-certo-e-espelho.md, CA-4 and CA-5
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

const stroke = (pg, tool, pts) => pg.evaluate(async ([tool, pts]) => {
  const m = DesenhoMotor, s = m.tamanhoTela(); m.ferramenta(tool); pts.forEach(([x, y]) => m.apontar('t', x * s.larg, y * s.alt, true)); const l = pts[pts.length - 1]; m.apontar('t', l[0] * s.larg, l[1] * s.alt, false);
}, [tool, pts]);
const line = (x0, y0, x1, y1, n = 12) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
/* everything on the sheet: painted tiles and the rest of the drawing */
const sheet = pg => pg.evaluate(async () => { const l = await DesenhoMotor.pinturaBlob() || [], out = []; for (const q of l) { const b = new Uint8Array(await q.b.arrayBuffer()); let h = 0; for (const v of b) h = (h * 31 + v) >>> 0; out.push(q.k + ':' + h); } const e = DesenhoMotor.estado(); delete e.selNum; e.feitos.sort((a, b) => a - b); return JSON.stringify([out.sort(), e]); });
const off = (pg, id) => pg.locator('#' + id).isDisabled();

const there = async (pg, steps) => {
  const seen = [await sheet(pg)]; assert.ok(await off(pg, 'btRefazer'));
  for (const s of steps) { await s(); await pg.waitForTimeout(30); seen.push(await sheet(pg)); assert.notEqual(seen[seen.length - 1], seen[seen.length - 2], 'the step ' + (seen.length - 1) + ' did nothing'); }
  for (let round = 0; round < 2; round++) {
    for (let k = steps.length - 1; k >= 0; k--) { await pg.click('#btDesfazer'); assert.equal(await sheet(pg), seen[k], 'undo to ' + k); assert.ok(!await off(pg, 'btRefazer')); }
    for (let k = 1; k <= steps.length; k++) { await pg.click('#btRefazer'); assert.equal(await sheet(pg), seen[k], 'redo to ' + k); }
    assert.ok(await off(pg, 'btRefazer'));
  }
};
test('CA-4: free drawing: every kind of step goes back and forth, twice', () => open(async pg => {
  await free(pg);
  await there(pg, [
    () => stroke(pg, { pincel: 'canetinha', cor: '#ff4f6d', tam: 26 }, line(0.2, 0.2, 0.8, 0.3)),
    () => stroke(pg, { pincel: 'giz', cor: '#3a86ff', tam: 46 }, line(0.2, 0.3, 0.8, 0.2)),
    () => stroke(pg, { pincel: 'neon', cor: '#7ed957', tam: 26 }, line(0.2, 0.5, 0.8, 0.5)),
    () => stroke(pg, { pincel: 'adesivo' }, [[0.3, 0.8]]),
    () => stroke(pg, { pincel: 'adesivo' }, [[0.35, 0.82]]),
    () => stroke(pg, { pincel: 'mover' }, line(0.3, 0.78, 0.7, 0.7)),
    () => pg.evaluate(() => DesenhoMotor.fundo({ tipo: 'cor', v: '#ffe0c2' })),
    () => pg.evaluate(() => DesenhoMotor.life.start()),
    () => stroke(pg, { pincel: 'borracha', tam: 46 }, line(0.5, 0.1, 0.5, 0.9)),
    () => pg.evaluate(() => DesenhoMotor.limpar()),
    () => stroke(pg, { pincel: 'canetinha', cor: '#000000', tam: 14 }, line(0.1, 0.9, 0.9, 0.9)),
  ]);
}));
test('CA-4: coloring book (bucket) and paint by numbers', () => open(async pg => {
  await page(pg, 'turma-gatinha'); await there(pg, [() => stroke(pg, { pincel: 'balde', cor: '#ff4f6d' }, [[0.5, 0.4]]), () => stroke(pg, { pincel: 'pincel', cor: '#3a86ff', tam: 46 }, line(0.4, 0.4, 0.6, 0.5))]);
  await page(pg, 'turma-gatinha', 'numeros'); await there(pg, [() => stroke(pg, {}, [[0.1, 0.5]]), () => pg.evaluate(() => { const m = DesenhoMotor, p = m.pagina(), l = DesenhoPintura.rotulosDe(p), i = p.formas.findIndex((f, i) => f.n === 2 && l[i].r > 40), s = m.aTela(3396 + l[i].x * 1.4, 3396 + l[i].y * 1.4); m.numero(2); m.apontar('t', s.x, s.y, true); m.apontar('t', s.x, s.y, false); })]);
}));
test('CA-5: a new stroke forgets what was undone; another drawing starts with nothing to redo', () => open(async pg => {
  await free(pg); assert.ok(await off(pg, 'btRefazer')); const pen = { pincel: 'canetinha', cor: '#ff4f6d', tam: 26 };
  await stroke(pg, pen, line(0.2, 0.2, 0.8, 0.2)); await stroke(pg, pen, line(0.2, 0.4, 0.8, 0.4)); await pg.click('#btDesfazer'); await stroke(pg, pen, line(0.2, 0.6, 0.8, 0.6)); assert.ok(await off(pg, 'btRefazer'));
  await pg.click('#btDesfazer'); assert.ok(!await off(pg, 'btRefazer')); await page(pg, 'gato-chuva'); assert.ok(await off(pg, 'btRefazer'));
}));
test('CA-5: many big steps stay inside the memory limit', () => open(async pg => {
  await free(pg); for (let k = 0; k < 24; k++) await stroke(pg, { pincel: 'canetinha', cor: k % 2 ? '#ff4f6d' : '#3a86ff', tam: 80 }, line(0.05, 0.05 + k * 0.035, 0.95, 0.9 - k * 0.035, 20));
  const most = await pg.evaluate(() => { let most = DesenhoMotor.memoria(); while (DesenhoMotor.desfazer()) most = Math.max(most, DesenhoMotor.memoria()); while (DesenhoMotor.refazer()) most = Math.max(most, DesenhoMotor.memoria()); return most; });
  assert.ok(most <= 112 * 1048576, Math.round(most / 1048576) + ' MB');
  await pg.evaluate(() => { while (DesenhoMotor.desfazer()); }); await pg.evaluate(() => DesenhoMotor.livre()); assert.equal(await pg.evaluate(() => DesenhoMotor.memoria()), 0);
}));
