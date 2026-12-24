// The party when a paint by numbers is finished — spec docs/specs/continuar-e-festa.md, CA-6 to CA-11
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
const free = async pg => { await pg.click('#btLivre'); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(250); };
const page = async (pg, id, mode = 'colorir') => { await pg.evaluate(([i, m]) => DesenhoApp.abrirPagina(DesenhoPaginas.LISTA.find(p => p.id === i), m, -1), [id, mode]); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(300); };

const info = pg => pg.evaluate(() => DesenhoMotor.life.info());
const windowOpen = pg => pg.locator('#janela').isVisible();
/* everything painted but the first shape; zoom in; then a real tap paints the last one */
const finish = async (pg, id = 'turma-gatinha', zoom = true) => {
  await page(pg, id, 'numeros');
  await pg.evaluate(async () => { const m = DesenhoMotor, p = m.pagina(), e = m.estado(); e.feitos = p.formas.map((_, i) => i).slice(1); e.selNum = p.formas[0].n; await m.carregar(e, null, p); DesenhoApp.montarBarra(); });
  await pg.waitForTimeout(200); const r = await pg.locator('#tela').boundingBox();
  if (zoom) { await pg.evaluate(() => { const c = document.getElementById('tela'), q = c.getBoundingClientRect(); for (let k = 0; k < 6; k++) c.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, clientX: q.x + q.width * 0.3, clientY: q.y + q.height * 0.35, cancelable: true })); }); await pg.waitForTimeout(150); }
  for (const [x, y] of [[0.3, 0.35], [0.1, 0.35], [0.25, 0.3], [0.12, 0.5], [0.5, 0.35], [0.9, 0.35], [0.7, 0.6], [0.1, 0.7]]) { if (await pg.evaluate(() => DesenhoMotor.completo())) break; await pg.touchscreen.tap(r.x + x * r.width, r.y + y * r.height); await pg.waitForTimeout(60); }
  assert.ok(await pg.evaluate(() => DesenhoMotor.completo()), 'the test did not finish the picture');
};
/* the corners of the page on the sheet */
const corners = pg => pg.evaluate(() => { const m = DesenhoMotor, s = m.tamanhoTela(), a = m.aTela(3396, 3396), b = m.aTela(4796, 4796); return { inside: a.x >= 0 && a.y >= 0 && b.x <= s.larg && b.y <= s.alt, size: Math.round(b.x - a.x) }; });
/* strong colors on the sheet outside the page: confetti and fireworks */
const paper = pg => pg.evaluate(() => { const c = document.getElementById('tela'), m = DesenhoMotor, k = c.width / m.tamanhoTela().larg, top = Math.floor(m.aTela(3396, 3396).y * k) - 4, d = c.getContext('2d').getImageData(0, 0, c.width, Math.max(1, top)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 90) n++; return n; });

test('CA-6: the whole drawing, dancing under confetti, and then the window', () => open(async pg => {
  await finish(pg); const before = Date.now(); await pg.waitForTimeout(1700);
  const i = await info(pg), c = await corners(pg); assert.ok(i.moving, 'the character does not dance'); assert.ok(c.inside, 'the drawing is not whole: ' + JSON.stringify(c)); assert.ok(c.size > 340);
  let confetti = 0; for (let k = 0; k < 5; k++) { confetti = Math.max(confetti, await paper(pg)); await pg.waitForTimeout(150); } assert.ok(confetti > 150, 'no confetti: ' + confetti);
  assert.ok(!await windowOpen(pg), 'the window came too soon');
  await pg.waitForSelector('#janela:not([hidden])', { timeout: 6000 }); const s = (Date.now() - before) / 1000; assert.ok(s > 3.5 && s < 7.5, 'party of ' + s + ' s');
  assert.match(await pg.locator('#janelaTitulo').innerText(), /Ficou lindo/); assert.equal(await pg.locator('#janelaBotoes button').count(), 3);
}));

test('CA-7: after the party the drawing rests and nothing of it is saved', () => open(async pg => {
  await finish(pg); const during = await pg.evaluate(() => DesenhoMotor.estado().life); assert.equal(during, null);
  await pg.waitForSelector('#janela:not([hidden])', { timeout: 8000 }); await pg.waitForTimeout(400);
  const same = await pg.evaluate(async () => { const c = document.getElementById('tela'), read = () => c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const a = read(); await new Promise(r => setTimeout(r, 500)); const b = read(); let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; });
  assert.equal(same, 0, 'still moving'); const i = await info(pg); assert.ok(!i.active && !i.moving);
  assert.equal(await pg.locator('#btVida').getAttribute('aria-pressed'), 'false');
  await pg.locator('#janelaBotoes button').first().click(); await pg.waitForTimeout(900); assert.ok((await info(pg)).active, '✨ Dar vida from the window');
}));

test('CA-8: a tap on the sheet skips the party', () => open(async pg => {
  await finish(pg); await pg.waitForTimeout(700); assert.ok(!await windowOpen(pg)); await pg.locator('#tela').tap(); await pg.waitForTimeout(250); assert.ok(await windowOpen(pg));
  await pg.waitForTimeout(5500); await pg.locator('#janelaBotoes button').last().click(); await pg.waitForTimeout(300); assert.ok(!await windowOpen(pg), 'the window came twice');
}));

for (const [name, act] of [['the menu', pg => pg.click('.bolinho-nav [data-nav="inicio"], .bolinho-nav button >> nth=0')], ['undo', pg => pg.click('#btDesfazer')], ['✨ Dar vida', pg => pg.click('#btVida')]]) test('CA-9: ' + name + ' in the middle of the party ends it, with no window', () => open(async pg => {
  await finish(pg); await pg.waitForTimeout(900); await act(pg); await pg.waitForTimeout(5800); assert.ok(!await windowOpen(pg));
  if (name === 'undo') assert.ok(!(await info(pg)).moving); if (name === '✨ Dar vida') assert.ok((await info(pg)).active && await pg.locator('#vidaFaixa').isVisible());
}));

test('CA-10: with "reduce motion" nothing moves and the window comes', () => open(async pg => {
  await finish(pg); await pg.waitForTimeout(500); assert.ok(!(await info(pg)).moving); assert.ok((await corners(pg)).inside); assert.equal(await paper(pg), 0);
  await pg.waitForSelector('#janela:not([hidden])', { timeout: 3000 });
}, { calm: true }));

test('CA-11: every picture dances', () => open(async pg => {
  const bad = []; for (const id of await pg.evaluate(() => DesenhoPaginas.LISTA.map(p => p.id))) {
    await pg.evaluate(async i => { DesenhoApp.abrirPagina(DesenhoPaginas.LISTA.find(p => p.id === i), 'numeros', -1); await new Promise(r => setTimeout(r, 120)); const m = DesenhoMotor, p = m.pagina(), e = m.estado(); e.feitos = p.formas.map((_, k) => k); await m.carregar(e, null, p); m.festejar(); }, id);
    await pg.waitForTimeout(700); const i = await info(pg); if (!i.moving || i.buildMs > 600) bad.push(id + ' ' + i.moving + ' ' + Math.round(i.buildMs));
  }
  assert.deepEqual(bad, []);
}));
