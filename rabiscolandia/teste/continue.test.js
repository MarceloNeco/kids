// "Continue my drawing" in the menu — spec docs/specs/continuar-e-festa.md, CA-1 to CA-5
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

const stroke = (pg, y = 0.5, color = '#ff4f6d') => pg.evaluate(async ([y, color]) => {
  const m = DesenhoMotor, s = m.tamanhoTela(); m.ferramenta({ pincel: 'canetinha', cor: color, tam: 46 });
  for (let k = 0; k <= 20; k++) m.apontar('test', s.larg * (0.2 + k * 0.03), s.alt * y, true); m.apontar('test', s.larg * 0.8, s.alt * y, false); await new Promise(requestAnimationFrame);
}, [y, color]);
const menu = async pg => { await pg.click('.bolinho-nav [data-nav="inicio"], .bolinho-nav button >> nth=0'); await pg.waitForSelector('#menu.ativa'); await pg.waitForTimeout(600); };
const card = pg => pg.evaluate(() => { const b = document.getElementById('btContinuar'); return b && b.offsetParent ? { text: b.innerText.replace(/\s+/g, ' ').trim(), img: b.querySelector('img').naturalWidth } : null; });
// the painted tiles, as a picture fingerprint
const paint = pg => pg.evaluate(async () => { const l = await DesenhoMotor.pinturaBlob() || [], out = []; for (const q of l) { const b = new Uint8Array(await q.b.arrayBuffer()); let h = 0; for (const v of b) h = (h * 31 + v) >>> 0; out.push(q.k + ':' + h); } return out.sort().join(); });
const count = pg => pg.locator('#qtdMeus').innerText();
const done = (pg, all) => pg.evaluate(async all => { const m = DesenhoMotor, p = m.pagina(), e = m.estado(); e.feitos = p.formas.map((_, i) => i).slice(all ? 0 : Math.floor(p.formas.length / 2)); await m.carregar(e, null, p); DesenhoApp.montarBarra(); }, all);

test('CA-1: nothing saved, no card', () => open(async pg => {
  await pg.waitForTimeout(400); assert.equal(await card(pg), null); assert.equal(await pg.locator('#btContinuar').count(), 1);
}));

test('CA-2: free drawing: picture, name, and one tap opens it as it was', () => open(async pg => {
  await free(pg); await stroke(pg); const was = await paint(pg); await menu(pg);
  const c = await card(pg); assert.match(c.text, /Continuar meu desenho/); assert.match(c.text, /Desenho livre/); assert.ok(c.img > 50, 'no picture');
  await pg.click('#btContinuar'); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(500);
  assert.equal(await paint(pg), was); await stroke(pg, 0.7, '#3a86ff'); const more = await paint(pg); assert.notEqual(more, was);
  await menu(pg); assert.equal(await count(pg), '1', 'it must stay the same drawing');
  await pg.click('#btContinuar'); await pg.waitForTimeout(500); assert.equal(await paint(pg), more);
}));

for (const mode of ['colorir', 'numeros']) test('CA-2: ' + mode + ' half way: opens in the same way of playing', () => open(async pg => {
  await page(pg, 'turma-gatinha', mode); if (mode === 'numeros') await done(pg, false); else await stroke(pg);
  const was = await pg.evaluate(() => JSON.stringify(DesenhoMotor.estado())); await menu(pg);
  assert.match((await card(pg)).text, /Gatinha de jardineira/); await pg.click('#btContinuar'); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(500);
  assert.equal(await pg.evaluate(() => JSON.stringify(DesenhoMotor.estado())), was);
  assert.equal(await pg.locator('#paleta').isVisible(), mode === 'numeros');
}));

test('CA-3: a finished paint by numbers is not offered; deleting updates the card', () => open(async pg => {
  await page(pg, 'turma-gatinha', 'numeros'); await done(pg, true); await menu(pg); assert.equal(await count(pg), '1'); assert.equal(await card(pg), null);
  await free(pg); await stroke(pg); await menu(pg); assert.match((await card(pg)).text, /Desenho livre/);
  await page(pg, 'gato-chuva', 'numeros'); await done(pg, true); await menu(pg); assert.equal(await count(pg), '3'); assert.match((await card(pg)).text, /Desenho livre/);
  await pg.click('#btMeus'); await pg.waitForTimeout(300); await pg.locator('#meusGrade .carta', { hasText: 'Desenho livre' }).locator('.apagar').click(); await pg.locator('#janelaBotoes button').first().click(); await pg.waitForTimeout(500);
  await menu(pg); assert.equal(await count(pg), '2'); assert.equal(await card(pg), null);
}));

for (const [w, h] of [[360, 640], [360, 740], [412, 780], [412, 915], [768, 1024], [860, 412], [1024, 768]]) for (const lang of ['pt', 'en', 'es']) test('CA-4: ' + w + '×' + h + ' ' + lang, () => open(async pg => {
  await page(pg, 'turma-gatinha'); await stroke(pg); await menu(pg);
  // the shared "Tela inteira" tab folds by itself after some seconds; and the phone may offer to install the game: one more button
  await pg.evaluate(() => { document.querySelectorAll('.tela-inteira-bt').forEach(b => { b.style.display = 'none'; }); document.getElementById('btInstalar').hidden = false; });
  assert.match((await card(pg)).text, { pt: /Continuar meu desenho/, en: /Continue my drawing/, es: /Seguir mi dibujo/ }[lang]);
  const r = await pg.evaluate(upright => {
    const bad = [], boxes = [];
    for (const b of document.querySelectorAll(upright ? '#menu button' : '#btContinuar, #btLivre')) {
      if (!b.offsetParent) continue; const q = b.getBoundingClientRect(), name = b.id || b.innerText; boxes.push([name, q]);
      if (q.left < 0 || q.right > innerWidth || q.top < 0 || q.bottom > innerHeight) bad.push('outside: ' + name + ' ' + Math.round(q.top) + '-' + Math.round(q.bottom));
      const o = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); if (!o || !b.contains(o)) bad.push('covered: ' + name);
      if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) bad.push('text cut: ' + name);
      if (q.height < 44) bad.push('low: ' + name + ' ' + q.height);
    }
    boxes.forEach(([n, a], i) => boxes.slice(i + 1).forEach(([m, b]) => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(n + ' over ' + m); }));
    return { bad, high: document.getElementById('btContinuar').offsetHeight, scroll: upright ? document.documentElement.scrollHeight - innerHeight : 0 };
  }, h > w);
  assert.deepEqual(r.bad, []); assert.ok(r.high >= 84, 'low card: ' + r.high); assert.ok(r.scroll <= 0, 'the menu scrolls ' + r.scroll);
}, { size: { width: w, height: h }, lang }));

test('CA-5: a stroke made while the game is saving is kept too', () => open(async pg => {
  await free(pg); await stroke(pg, 0.3); await pg.waitForTimeout(100);
  // the first save starts and, before it ends, one more stroke and out
  await pg.evaluate(() => { const real = HTMLCanvasElement.prototype.toBlob; let slow = true; HTMLCanvasElement.prototype.toBlob = function (f, ...a) { const wait = slow; return real.call(this, b => setTimeout(() => f(b), wait ? 500 : 0), ...a); }; setTimeout(() => { slow = false; }, 2700); });
  await pg.waitForTimeout(2550); await stroke(pg, 0.7, '#3a86ff');
  const was = await pg.evaluate(() => JSON.stringify(DesenhoMotor.estado().caixa)); await menu(pg); await pg.waitForTimeout(900);
  await pg.click('#btContinuar'); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(500);
  assert.equal(await pg.evaluate(() => JSON.stringify(DesenhoMotor.estado().caixa)), was);
}));

test('CA-5: opening another drawing while the last one is still being saved mixes nothing', () => open(async pg => {
  await free(pg); await stroke(pg, 0.3, '#2a9d8f'); const first = await paint(pg); await menu(pg);
  await free(pg); await stroke(pg, 0.5); await pg.waitForTimeout(100);
  await pg.evaluate(() => { const real = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (f, ...a) { return real.call(this, b => setTimeout(() => f(b), 500), ...a); }; });
  await pg.waitForTimeout(2550); await stroke(pg, 0.7, '#3a86ff'); const second = await pg.evaluate(() => JSON.stringify(DesenhoMotor.estado().caixa));
  // out, and at once into the first drawing
  await pg.evaluate(() => document.querySelector('.bolinho-nav button').click()); await pg.waitForSelector('#menu.ativa');
  await pg.evaluate(() => document.getElementById('btMeus').click()); await pg.waitForSelector('#meusGrade .carta');
  await pg.evaluate(() => { const l = document.querySelectorAll('#meusGrade .carta'); (l[l.length - 1].querySelector('button:not(.apagar)') || l[l.length - 1]).click(); });
  await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(3500); assert.equal(await paint(pg), first, 'the first drawing opened wrong');
  await menu(pg); await pg.waitForTimeout(1500); assert.equal(await count(pg), '2');
  const kept = await pg.evaluate(() => new Promise(ok => { const q = indexedDB.open('rabiscolandia'); q.onsuccess = () => { const g = q.result.transaction('desenhos').objectStore('desenhos').getAll(); g.onsuccess = () => ok(g.result.map(d => ({ box: JSON.stringify(d.estado.caixa), tiles: d.pintura ? d.pintura.length : 0 }))); }; }));
  assert.ok(kept.some(k => k.box === second), 'the last stroke of the second drawing was lost'); assert.ok(kept.every(k => k.tiles > 0), 'a drawing was saved without its paint');
}));
