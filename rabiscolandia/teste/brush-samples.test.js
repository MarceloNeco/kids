// Each brush shows the stroke it makes — spec docs/specs/livro-comecado-e-amostras.md, CA-8 to CA-12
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

const panel = async pg => { await pg.click('#ferramentas [data-f="pinceis"]'); if (await pg.locator('#painel').isHidden()) await pg.click('#ferramentas [data-f="pinceis"]'); await pg.waitForSelector('#painel:not([hidden]) .sample'); await pg.waitForTimeout(60); };
/* for each sample: a print of its pixels, how much ink, and the average color of the ink */
const looks = pg => pg.evaluate(() => [...document.querySelectorAll('#painelCorpo .sample')].map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, back = [d[0], d[1], d[2]]; let h = 0, n = 0, r = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) { h = (h * 31 + d[i] * 3 + d[i + 1] * 5 + d[i + 2] * 7 + d[i + 3]) >>> 0; if (Math.abs(d[i] - back[0]) + Math.abs(d[i + 1] - back[1]) + Math.abs(d[i + 2] - back[2]) > 90) { n++; for (let k = 0; k < 3; k++) r[k] += d[i + k]; } } return { h, ink: n / (d.length / 4), avg: r.map(v => Math.round(v / (n || 1))) }; }));
test('CA-8: nine different samples, in the chosen color', () => open(async pg => {
  await free(pg); await pg.evaluate(() => DesenhoMotor.ferramenta({ pincel: 'canetinha', cor: '#2a9d8f' })); await panel(pg); const l = await looks(pg);
  assert.equal(l.length, 9); assert.equal(new Set(l.map(s => s.h)).size, 9); l.forEach((s, i) => assert.ok(s.ink > 0.02 && s.ink < 0.8, i + ': ' + s.ink));
  l.forEach((s, i) => { if (i !== 5) assert.ok(s.avg[1] > s.avg[0] + 15, 'sample ' + i + ' is not green: ' + s.avg); });
  await pg.locator('#painelCorpo .opcao', { hasText: 'Giz de cera' }).click(); assert.equal(await pg.evaluate(() => DesenhoMotor.ferramenta().pincel), 'giz');
}));
test('CA-9: the live ones move, the others do not; closed, nothing is drawn any more', () => open(async pg => {
  await free(pg); await panel(pg); const a = await looks(pg); await pg.waitForTimeout(350); const b = await looks(pg); assert.deepEqual(a.map((s, i) => s.h !== b[i].h), [false, false, false, false, false, true, true, true, true]);
  const calls = await pg.evaluate(async () => { const S = DesenhoPintura.sample; let n = 0; const c = document.querySelectorAll('#painelCorpo .sample')[6], x = c.getContext('2d'), was = x.fillRect; x.fillRect = function () { n++; return was.apply(x, arguments); }; await new Promise(o => setTimeout(o, 300)); const open = n; document.getElementById('painelFechar').click(); await new Promise(o => setTimeout(o, 100)); n = 0; await new Promise(o => setTimeout(o, 300)); return { open, closed: n, has: typeof S }; });
  assert.ok(calls.open > 2 && calls.open <= 11, 'frames in 0.3 s: ' + calls.open); assert.equal(calls.closed, 0);
}));
test('CA-10: reduced motion: still', () => open(async pg => { await free(pg); await panel(pg); const a = await looks(pg); await pg.waitForTimeout(300); assert.deepEqual(await looks(pg), a); }, { calm: true }));
test('CA-11: white and black can both be seen', () => open(async pg => {
  await free(pg);
  for (const cor of ['#ffffff', '#fff3a3', '#000000']) { await pg.evaluate(c => DesenhoMotor.ferramenta({ pincel: 'canetinha', cor: c }), cor); await panel(pg); (await looks(pg)).forEach((s, i) => assert.ok(s.ink > 0.02, cor + ' ' + i + ': ' + s.ink)); await pg.click('#painelFechar'); }
}));
for (const [w, h] of [[360, 740], [412, 780], [412, 915], [768, 1024], [860, 412], [1024, 768]]) for (const lang of ['pt', 'en', 'es']) test('CA-8, CA-12: nine brushes in sight at ' + w + '×' + h + ' ' + lang, () => open(async pg => {
  await free(pg); await panel(pg);
  const r = await pg.evaluate(() => { const b = document.getElementById('painelCorpo'), box = b.getBoundingClientRect(); return { over: b.scrollHeight - b.clientHeight, bad: [...b.querySelectorAll('.opcao')].filter(o => { const r = o.getBoundingClientRect(), s = [...o.querySelectorAll('span')].pop(); return r.width < 44 || r.height < 44 || o.scrollWidth > o.clientWidth + 1 || s.scrollWidth > s.clientWidth + 1 || r.right > box.right || r.bottom > innerHeight; }).map(o => o.innerText), n: b.querySelectorAll('.opcao').length }; });
  assert.equal(r.n, 9); assert.deepEqual(r.bad, []); assert.ok(r.over <= 1, 'has to scroll ' + r.over + ' px');
}, { size: { width: w, height: h }, lang }));
