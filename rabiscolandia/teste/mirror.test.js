// 🦋 the mirror brush — spec docs/specs/toque-certo-e-espelho.md, CA-6 to CA-9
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

/* ink of a clean photo of the sheet, left and right of the middle, and how much of it has no pair on the other side (some slack for crayon and spray) */
const pair = pg => pg.evaluate(async () => {
  const b = await DesenhoMotor.foto(600), i = await createImageBitmap(b), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data, w = c.width, ink = (x, y) => { const q = (y * w + x) * 4; return x >= 0 && x < w && y >= 0 && y < c.height && Math.min(d[q], d[q + 1], d[q + 2]) < 225; }; let left = 0, right = 0, alone = 0, all = 0;
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < w; x += 2) if (ink(x, y)) { all++; if (x < w / 2) left++; else right++; let ok = false; for (let a = -8; a <= 8 && !ok; a += 2) for (let b = -8; b <= 8 && !ok; b += 2) ok = ink(w - 1 - x + a, y + b); if (!ok) alone++; }
  return { left, right, alone: all ? alone / all : 1, all };
});
const on = async pg => { await pg.click('#btEspelho'); assert.equal(await pg.getAttribute('#btEspelho', 'aria-pressed'), 'true'); };
for (const brush of ['canetinha', 'lapis', 'giz', 'pincel', 'spray', 'arcoiris', 'neon', 'purpurina', 'minhoca']) test('CA-6: ' + brush + ' on both sides, and one undo takes both', () => open(async pg => {
  await free(pg); const clean = await sheet(pg); await on(pg); await stroke(pg, { pincel: brush, cor: '#8338ec', tam: 26 }, line(0.12, 0.25, 0.4, 0.6, 30)); await pg.waitForTimeout(80);
  const r = await pair(pg); assert.ok(r.left > 40 && r.right > 40 && Math.abs(r.left - r.right) < (r.left + r.right) * 0.2 && r.alone < 0.05, JSON.stringify(r));
  await pg.click('#btDesfazer'); const back = JSON.parse(await sheet(pg)), was = JSON.parse(clean); assert.deepEqual(back[0], was[0]); assert.deepEqual(back[1].vivos, []); await pg.click('#btRefazer'); assert.deepEqual((await pair(pg)).all > 80, true);
}, { calm: true }));
test('CA-6: bucket, sticker and eraser', () => open(async pg => {
  await free(pg); await on(pg); const box = [[0.1, 0.2], ...line(0.1, 0.2, 0.4, 0.2), ...line(0.4, 0.2, 0.4, 0.4), ...line(0.4, 0.4, 0.1, 0.4), ...line(0.1, 0.4, 0.1, 0.2)];
  await stroke(pg, { pincel: 'canetinha', cor: '#000000', tam: 26 }, box); const outline = await pair(pg);
  await stroke(pg, { pincel: 'balde', cor: '#ff4f6d' }, [[0.25, 0.3]]); const full = await pair(pg); assert.ok(full.left > outline.left * 1.5 && full.right > outline.right * 1.5 && full.alone < 0.05, JSON.stringify([outline, full]));
  await pg.click('#btDesfazer'); assert.deepEqual(await pair(pg), outline); await pg.click('#btRefazer'); assert.deepEqual(await pair(pg), full);
  await stroke(pg, { pincel: 'adesivo', adesivo: { tipo: 'emoji', v: '🐶', mov: 'parado' } }, [[0.2, 0.7]]); assert.equal(await pg.evaluate(() => DesenhoMotor.estado().adesivos.length), 2);
  await pg.click('#btDesfazer'); assert.equal(await pg.evaluate(() => DesenhoMotor.estado().adesivos.length), 0); await pg.click('#btRefazer');
  await stroke(pg, { pincel: 'borracha', tam: 46 }, line(0.2, 0.7, 0.22, 0.7)); assert.equal(await pg.evaluate(() => DesenhoMotor.estado().adesivos.length), 0);
  await pg.click('#btDesfazer'); assert.equal(await pg.evaluate(() => DesenhoMotor.estado().adesivos.length), 2);
}));
test('CA-6: the bucket on one closed side does not change the paper from the other side', () => open(async pg => {
  await free(pg); await stroke(pg, { pincel: 'canetinha', cor: '#000000', tam: 26 }, [[0.1, 0.2], ...line(0.1, 0.2, 0.4, 0.2), ...line(0.4, 0.2, 0.4, 0.4), ...line(0.4, 0.4, 0.1, 0.4), ...line(0.1, 0.4, 0.1, 0.2)]);
  await on(pg); await stroke(pg, { pincel: 'balde', cor: '#ff4f6d' }, [[0.25, 0.3]]); assert.equal((await pg.evaluate(() => DesenhoMotor.fundo())).v, '#ffffff');
  await pg.click('#btEspelho'); assert.equal(await pg.getAttribute('#btEspelho', 'aria-pressed'), 'false'); const was = (await pair(pg)).right; await stroke(pg, { pincel: 'canetinha', cor: '#000000', tam: 26 }, line(0.1, 0.8, 0.3, 0.8)); assert.ok((await pair(pg)).right <= was + 40, 'off: only one side');
}));
/* pink of the line in the middle column of the sheet */
const axisAt = pg => pg.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => {
  const c = document.getElementById('tela'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, col = new Map(); for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x++) { const q = (y * c.width + x) * 4; if (d[q] > 200 && d[q + 1] < 140 && d[q + 2] > 130) col.set(x, (col.get(x) || 0) + 1); }
  const best = [...col].sort((a, b) => b[1] - a[1])[0]; ok(best && best[1] > c.height / 10 ? best[0] / c.width : null);
}))));
test('CA-7: the line shows on the sheet and not in the photo', () => open(async pg => {
  await free(pg); await stroke(pg, { pincel: 'canetinha', cor: '#000000', tam: 26 }, line(0.2, 0.2, 0.8, 0.8)); const ink = async () => (await pair(pg)).all, was = await ink(); assert.equal(await axisAt(pg), null);
  await on(pg); const at = await axisAt(pg); assert.ok(at && Math.abs(at - 0.5) < 0.02, 'line at ' + at); assert.equal(await ink(), was);
}));
test('CA-8: after moving the sheet, leaving and coming back, the line is the same', () => open(async pg => {
  await free(pg); await on(pg); await stroke(pg, { pincel: 'canetinha', cor: '#3a86ff', tam: 26 }, line(0.1, 0.3, 0.45, 0.6)); await pg.waitForTimeout(100);
  const axis = await pg.evaluate(() => DesenhoMotor.estado().espelho); assert.ok(axis > 0);
  await pg.evaluate(() => document.querySelector('.bolinho-nav button').click()); await pg.waitForSelector('#btContinuar:not([hidden])'); await pg.waitForTimeout(500); await pg.click('#btContinuar'); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(500);
  assert.equal(await pg.getAttribute('#btEspelho', 'aria-pressed'), 'false'); assert.equal(await axisAt(pg), null); const r = await pg.locator('#tela').boundingBox(); await pg.evaluate(([x, y]) => { for (let k = 0; k < 4; k++) document.getElementById('tela').dispatchEvent(new WheelEvent('wheel', { deltaY: -100, clientX: x, clientY: y, cancelable: true })); }, [r.x + r.width * 0.2, r.y + 60]); await pg.waitForTimeout(100);   // the middle of the view is another one now
  await on(pg); assert.equal(await pg.evaluate(() => DesenhoMotor.estado().espelho), axis);
}));
test('CA-9: only in the free drawing', () => open(async pg => {
  await free(pg); await on(pg); await page(pg, 'turma-gatinha'); assert.ok(await pg.locator('#btEspelho').isHidden()); await stroke(pg, { pincel: 'canetinha', cor: '#000000', tam: 14 }, line(0.1, 0.1, 0.2, 0.1)); assert.equal(await axisAt(pg), null);
  assert.equal(await pg.evaluate(() => DesenhoMotor.mirror(true)), false);
  await page(pg, 'turma-gatinha', 'numeros'); assert.ok(await pg.locator('#btEspelho').isHidden()); await free(pg).catch(() => pg.evaluate(() => DesenhoApp.abrirLivre && DesenhoApp.abrirLivre()));
}));
