// The book shows the pictures already started — spec docs/specs/livro-comecado-e-amostras.md, CA-1 to CA-7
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

const PIC = 'turma-gatinha', START = { pt: ['Continuar', 'Folha nova'], en: ['Continue', 'New sheet'], es: ['Seguir', 'Hoja nueva'] };
const state = pg => pg.evaluate(() => { const e = DesenhoMotor.estado(); return { mode: e.modo, page: e.pagina, ink: e.temPintura, done: e.feitos.length }; });
const book = async (pg, mode) => { await pg.evaluate(m => document.getElementById(m === 'numeros' ? 'btNumeros' : 'btLivro').click(), mode); await pg.waitForSelector('#livro.ativa'); await pg.waitForTimeout(500); };
const leave = async pg => { await pg.evaluate(() => document.querySelector('.bolinho-nav button').click()); await pg.waitForSelector('#menu.ativa'); await pg.waitForTimeout(500); };
const wide = async (pg, cor) => { await pg.evaluate(() => DesenhoMotor.insideLines(false)); await stroke(pg, { pincel: 'canetinha', cor, tam: 80 }, line(0.2, 0.3, 0.8, 0.7)); }, paint = pg => wide(pg, '#e63946');
const numbers = (pg, n) => pg.evaluate(n => { const m = DesenhoMotor, p = m.pagina(), l = DesenhoPintura.rotulosDe(p); let k = 0; p.formas.forEach((f, i) => { if (l[i].r <= 0 || k >= n || m.estado().feitos.includes(i)) return; const s = m.aTela(3396 + l[i].x * 1.4, 3396 + l[i].y * 1.4); m.numero(f.n); m.apontar('t', s.x, s.y, true); m.apontar('t', s.x, s.y, false); k++; }); return m.estado().feitos.length; }, n);
const card = pg => pg.locator('#livroGrade .carta', { hasText: 'Gatinha de jardineira' });
/* share of red on a card's picture */
const red = pg => card(pg).evaluate(async c => { const e = c.querySelector('img, canvas'); if (e.decode) await e.decode(); const x = document.createElement('canvas'); x.width = x.height = 80; const g = x.getContext('2d'); g.drawImage(e, 0, 0, 80, 80); const d = g.getImageData(0, 0, 80, 80).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 190 && d[i + 1] < 110 && d[i + 2] < 120) n++; return n / 6400; });
const started = pg => pg.locator('#livroGrade .carta.started').count();

test('CA-1, CA-2: a picture half painted shows what was painted, and one tap goes on', () => open(async pg => {
  await book(pg, 'colorir'); const order = await pg.locator('#livroGrade .nome').allInnerTexts(); assert.equal(await started(pg), 0); assert.ok(await red(pg) < 0.002, 'red on the blank one'); await leave(pg);
  await page(pg, PIC); await paint(pg); await pg.waitForTimeout(100); await leave(pg); await book(pg, 'colorir');
  assert.equal(await started(pg), 1); const share = await red(pg); assert.ok(share > 0.02, 'the picture on the card is not the painted one: ' + share); assert.ok((await card(pg).innerText()).includes('▶ Continuar')); assert.deepEqual(await pg.locator('#livroGrade .nome').allInnerTexts(), order, 'the cards changed place');
  await card(pg).locator('button').first().click(); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(500); assert.deepEqual(await state(pg), { mode: 'colorir', page: PIC, ink: true, done: 0 });
  await paint(pg); await leave(pg); assert.equal(await pg.locator('#qtdMeus').innerText(), '1');
}));
test('CA-3: a new sheet of the same picture; the started one stays', () => open(async pg => {
  await page(pg, PIC); await paint(pg); await leave(pg); await book(pg, 'colorir');
  await card(pg).locator('button', { hasText: 'Folha nova' }).click(); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(400); assert.deepEqual(await state(pg), { mode: 'colorir', page: PIC, ink: false, done: 0 });
  await leave(pg); assert.equal(await pg.locator('#qtdMeus').innerText(), '1'); await book(pg, 'colorir'); assert.equal(await started(pg), 1);
}));
test('CA-1, CA-2, CA-4: numbers on their own', () => open(async pg => {
  await page(pg, PIC); await paint(pg); await leave(pg); await book(pg, 'numeros'); assert.equal(await started(pg), 0, 'the coloring one showed in the numbers'); await leave(pg);
  await page(pg, PIC, 'numeros'); const n = await numbers(pg, 4); assert.ok(n >= 3); await leave(pg); await book(pg, 'numeros'); assert.equal(await started(pg), 1); assert.ok(await red(pg) < 0.015, 'the picture of the coloring book');
  await card(pg).locator('button').first().click(); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(500); assert.deepEqual(await state(pg), { mode: 'numeros', page: PIC, ink: false, done: n });
}));
test('CA-2: the newest one of the picture; deleted from My drawings, the card is blank again', () => open(async pg => {
  await page(pg, PIC); await paint(pg); await leave(pg); await pg.waitForTimeout(30); await page(pg, PIC); await wide(pg, '#3a86ff'); await leave(pg);
  await book(pg, 'colorir'); assert.equal(await started(pg), 1); assert.ok(await red(pg) < 0.005, 'the older one'); await leave(pg);
  for (let k = 0; k < 2; k++) { await pg.click('#btMeus'); await pg.waitForSelector('#meusGrade .carta'); await pg.waitForTimeout(200); await pg.locator('#meusGrade .apagar').first().click(); await pg.locator('#janelaBotoes button').first().click(); await pg.waitForTimeout(300); await leave(pg); }
  await book(pg, 'colorir'); assert.equal(await started(pg), 0);
}));
test('CA-5: a finished one keeps the ✓ and starts again', () => open(async pg => {
  await page(pg, PIC, 'numeros'); await pg.evaluate(async () => { const m = DesenhoMotor, p = m.pagina(), e = m.estado(); e.feitos = p.formas.map((_, i) => i); await m.carregar(e, null, p); });
  await leave(pg); assert.equal(await pg.locator('#qtdMeus').innerText(), '1');
  await pg.addInitScript(id => { const f = JSON.parse(localStorage.getItem('rabiscolandia.pref')); f.feitas = { [id + ':numeros']: 1 }; localStorage.setItem('rabiscolandia.pref', JSON.stringify(f)); }, PIC); await pg.reload(); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa'); await pg.waitForTimeout(300); await book(pg, 'numeros'); assert.equal(await started(pg), 0); assert.ok((await card(pg).innerText()).includes('✓')); await card(pg).click(); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(400); assert.equal((await state(pg)).done, 0);
}));
test('CA-6: out of the drawing and into the card at once: the last stroke is there', () => open(async pg => {
  await book(pg, 'colorir'); await card(pg).click(); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(400); await paint(pg);
  await pg.evaluate(() => { history.back(); }); await pg.waitForSelector('#livro.ativa'); await pg.evaluate(() => [...document.querySelectorAll('#livroGrade .carta')].find(c => c.innerText.includes('Gatinha de jardineira')).closest('.carta').matches('button') ? [...document.querySelectorAll('#livroGrade .carta')].find(c => c.innerText.includes('Gatinha de jardineira')).click() : [...document.querySelectorAll('#livroGrade .carta')].find(c => c.innerText.includes('Gatinha de jardineira')).querySelector('button').click());
  await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(700); assert.deepEqual(await state(pg), { mode: 'colorir', page: PIC, ink: true, done: 0 });
}));
for (const [w, h] of [[360, 740], [412, 860], [768, 1024], [860, 412]]) test('CA-7: the card fits at ' + w + '×' + h, () => open(async pg => {
  for (const lang of ['pt', 'en', 'es']) {
    if (lang !== 'pt') { await pg.addInitScript(l => localStorage.setItem('bolinho:idioma', l), lang); await pg.reload(); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa'); await pg.waitForTimeout(300); } else { await page(pg, PIC); await paint(pg); await leave(pg); }
    await book(pg, 'colorir'); const r = await pg.evaluate(() => { const c = document.querySelector('.carta.started'); c.scrollIntoView({ block: 'center' }); const box = c.getBoundingClientRect(); return { text: c.innerText, bad: [...c.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 40 || b.scrollWidth > b.clientWidth + 1 || r.left < box.left || r.right > box.right || r.bottom > box.bottom; }).map(b => b.innerText), n: c.querySelectorAll('button').length }; });
    assert.equal(r.n, 2); assert.deepEqual(r.bad, []); START[lang].forEach(s => assert.ok(r.text.includes(s), lang + ': ' + r.text)); await leave(pg);
  }
}, { size: { width: w, height: h } }));
