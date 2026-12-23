// "✨ Dar vida" on the real screen (Chromium): node --test rabiscolandia/teste/life.test.js — spec docs/specs/dar-vida.md, CA-4 to CA-12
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
// a filled blob drawn with the engine, in screen fractions
const blob = (pg, fx, fy, color = '#ff4f6d', r = 26) => pg.evaluate(async ([fx, fy, color, r]) => {
  const m = DesenhoMotor, s = m.tamanhoTela(), x = fx * s.larg, y = fy * s.alt; m.ferramenta({ pincel: 'canetinha', cor: color, tam: 46 });
  m.apontar('test', x - r, y, true); for (let a = 0; a < 7; a += 0.3) m.apontar('test', x - r * Math.cos(a), y + r * Math.sin(a), true); m.apontar('test', x, y, true); m.apontar('test', x, y, false);
  for (let k = 0; k < 6; k++) await new Promise(requestAnimationFrame);   // until the stroke is on the screen (the game draws at most every other frame)
}, [fx, fy, color, r]);
const info = pg => pg.evaluate(() => DesenhoMotor.life.info());
// does this area of the sheet (screen fractions) change by itself?
const moves = (pg, x, y, w, h) => pg.evaluate(async ([x, y, w, h]) => {
  const c = document.getElementById('tela'), g = c.getContext('2d'), read = () => g.getImageData(x * c.width, y * c.height, w * c.width, h * c.height).data; let most = 0, a = read();
  for (let k = 0; k < 8; k++) { await new Promise(r => setTimeout(r, 130)); const b = read(); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; most = Math.max(most, n); }
  return most;
}, [x, y, w, h]);
const paint = pg => pg.evaluate(async () => { const l = await DesenhoMotor.pinturaBlob() || []; const out = []; for (const q of l) { const b = new Uint8Array(await q.b.arrayBuffer()); let h = 0; for (const v of b) h = (h * 31 + v) >>> 0; out.push(q.k + ':' + b.length + ':' + h); } return out.sort().join(); });
const tapSheet = async (pg, fx, fy) => { const r = await pg.locator('#tela').boundingBox(); await pg.touchscreen.tap(r.x + fx * r.width, r.y + fy * r.height); };
const settle = pg => pg.waitForTimeout(900);

for (const [lang, name] of [['pt', /Dar vida/], ['en', /Bring to life/], ['es', /Dar vida/]]) test('CA-4: the button has its name in ' + lang + ' and one tap makes the sheet move', () => open(async pg => {
  await free(pg); await blob(pg, 0.3, 0.6);
  assert.match(await pg.locator('#btVida').innerText(), name);
  assert.equal(await moves(pg, 0, 0, 1, 1), 0);
  await pg.click('#btVida'); await settle(pg);
  assert.ok(await moves(pg, 0, 0, 1, 1) > 50, 'nothing moves');
}, { lang }));

for (const size of [{ width: 360, height: 740 }, { width: 412, height: 860 }, { width: 860, height: 412 }, { width: 1024, height: 768 }]) test('CA-4: the 12 choices are all inside a ' + size.width + '×' + size.height + ' screen, with names, and each one works', () => open(async pg => {
  await free(pg); await blob(pg, 0.5, 0.5); await pg.click('#btVida'); await settle(pg);
  const bts = pg.locator('#vidaFaixa button'); assert.equal(await bts.count(), 12);
  for (let i = 0; i < 12; i++) {
    const b = await bts.nth(i).boundingBox();
    assert.ok(b && b.x >= 0 && b.y >= 0 && b.x + b.width <= size.width + 0.5 && b.y + b.height <= size.height + 0.5, 'choice ' + i + ' outside the screen: ' + JSON.stringify(b));
    assert.ok(b.width >= 44 && b.height >= 44, 'choice ' + i + ' too small');
    assert.ok((await bts.nth(i).innerText()).replace(/[^\p{L}]/gu, '').length > 2, 'choice ' + i + ' without a written name');
  }
  for (const id of ['jump', 'dance', 'wave', 'spin', 'pulse', 'fly', 'swim', 'walk', 'jelly']) {
    await pg.click('#vidaFaixa [data-m="' + id + '"]'); await settle(pg);
    assert.equal((await info(pg)).parts[0].motion, id); assert.ok(await moves(pg, 0, 0, 1, 1) > 50, id + ' does not move');
  }
  await pg.click('#vidaFaixa [data-m="still"]'); await settle(pg); assert.equal(await moves(pg, 0, 0, 1, 1), 0);
  await pg.click('#vidaFaixa [data-m="magic"]'); await settle(pg); assert.ok(await moves(pg, 0, 0, 1, 1) > 50);
  await pg.click('#vidaPronto'); assert.ok(await pg.locator('#vidaFaixa').isHidden()); assert.ok(await pg.locator('#ferramentas').isVisible());
  assert.ok(await moves(pg, 0, 0, 1, 1) > 50, 'the drawing must stay alive after Done');
}, { size }));

test('CA-5: tapping one thing and stopping it leaves only the other moving', () => open(async pg => {
  await free(pg); await blob(pg, 0.25, 0.75); await blob(pg, 0.75, 0.25, '#3a86ff'); await pg.click('#btVida'); await pg.click('#vidaFaixa [data-m="jelly"]'); await settle(pg);
  assert.equal((await info(pg)).parts.length, 2);
  await tapSheet(pg, 0.25, 0.75); await pg.waitForTimeout(100); assert.ok((await info(pg)).selected, 'nothing selected');
  await pg.click('#vidaFaixa [data-m="still"]'); await pg.click('#vidaPronto'); await settle(pg);
  assert.equal(await moves(pg, 0, 0.55, 0.5, 0.45), 0, 'the stopped one still moves'); assert.ok(await moves(pg, 0.5, 0, 0.5, 0.5) > 50, 'the other one stopped too');
}));

test('CA-6: in the coloring book the character moves and the far sky stays the same', () => open(async pg => {
  await page(pg, 'urso-acampamento'); await pg.click('#btVida'); await settle(pg);
  assert.ok((await info(pg)).parts.length >= 3);
  const r = await pg.evaluate(() => { const m = DesenhoMotor, s = m.tamanhoTela(), a = m.aTela(4096 - 700 + 20, 4096 - 700 + 250), b = m.aTela(4096 - 700 + 120, 4096 - 700 + 330); return [a.x / s.larg, a.y / s.alt, (b.x - a.x) / s.larg, (b.y - a.y) / s.alt]; });
  assert.equal(await moves(pg, ...r), 0, 'the sky moves'); assert.ok(await moves(pg, 0, 0, 1, 1) > 50);
}));

test('CA-7: a circled arm becomes a part attached to the character and waves', () => open(async pg => {
  await page(pg, 'turma-gatinha'); await pg.click('#btVida'); await settle(pg); const n = (await info(pg)).parts.length;
  await pg.evaluate(() => { const m = DesenhoMotor, P = (x, y) => m.aTela(4096 - 700 + x * 1.4, 4096 - 700 + y * 1.4), l = [[590, 545], [700, 440], [790, 440], [790, 560], [740, 660], [600, 660], [590, 545]]; let q = P(...l[0]); m.apontar('test', q.x, q.y, true); for (let i = 1; i < l.length; i++) for (let k = 1; k <= 8; k++) { q = P(l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k / 8, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k / 8); m.apontar('test', q.x, q.y, true); } m.apontar('test', q.x, q.y, false); });
  await pg.click('#vidaFaixa [data-m="wave"]'); await settle(pg);
  const i = await info(pg); assert.equal(i.parts.length, n + 1); const arm = i.parts.find(p => p.motion === 'wave'); assert.ok(arm, 'no arm'); assert.ok(arm.parent >= 0, 'the arm is loose'); assert.ok(arm.box.w < 400, 'took more than the arm');
}));

test('CA-8 and CA-9: drawing keeps the stroke under the finger; painting is untouched; undo, clear, save and reopen', () => open(async pg => {
  await free(pg); await blob(pg, 0.3, 0.6); const before = await paint(pg);
  await pg.click('#btVida'); await pg.click('#vidaPronto'); await settle(pg); assert.equal(await paint(pg), before);
  const px = await pg.evaluate(async () => { const m = DesenhoMotor, c = document.getElementById('tela'), s = m.tamanhoTela(), x = s.larg * 0.7, y = s.alt * 0.3; m.ferramenta({ pincel: 'canetinha', cor: '#3a86ff', tam: 26 }); m.apontar('test', x, y, true); m.apontar('test', x + 30, y, true); await new Promise(r => setTimeout(r, 120)); const k = c.width / s.larg, d = c.getContext('2d').getImageData((x + 15) * k, y * k, 1, 1).data; const still = !m.life.info().moving; m.apontar('test', x + 30, y, false); return { d: [...d].slice(0, 3), still }; });
  assert.deepEqual(px.d, [58, 134, 255], 'the stroke is not under the finger'); assert.ok(px.still, 'must wait while drawing');
  await settle(pg); assert.equal((await info(pg)).parts.length, 2); assert.ok((await info(pg)).moving);
  const saved = await pg.evaluate(async () => { const m = DesenhoMotor, e = JSON.parse(JSON.stringify(m.estado())), b = await m.pinturaBlob(); m.livre(); const empty = m.life.info().active; await m.carregar(e, b, null); return { empty, life: e.life }; });
  assert.equal(saved.empty, false); assert.equal(saved.life.all, 'magic'); await settle(pg); assert.ok((await info(pg)).moving, 'the motion must come back when reopened');
  await pg.evaluate(() => DesenhoMotor.limpar()); assert.equal((await info(pg)).active, false);
  await pg.evaluate(() => DesenhoMotor.desfazer()); assert.equal((await info(pg)).active, true);
}));

test('CA-9: ↩ takes the motion away', () => open(async pg => {
  await free(pg); await blob(pg, 0.3, 0.6); await pg.click('#btVida'); assert.equal((await info(pg)).active, true);
  await pg.click('#btDesfazer'); assert.equal((await info(pg)).active, false); await settle(pg); assert.equal(await moves(pg, 0, 0, 1, 1), 0);
}));

test('CA-10: on an empty sheet it asks to draw first', () => open(async pg => {
  await free(pg); await pg.click('#btVida'); assert.ok(await pg.locator('#aviso').isVisible()); assert.match(await pg.locator('#aviso').innerText(), /[Dd]esenhe/); assert.ok(await pg.locator('#vidaFaixa').isHidden());
}));

test('CA-11: every coloring page comes alive, quickly', () => open(async pg => {
  const ids = await pg.evaluate(() => DesenhoPaginas.LISTA.map(p => p.id)); await page(pg, ids[0]);
  for (const id of ids) {
    const r = await pg.evaluate(async id => { const m = DesenhoMotor; m.abrirPagina(DesenhoPaginas.LISTA.find(p => p.id === id), 'colorir', -1); await new Promise(r => setTimeout(r, 60)); m.life.start(); await new Promise(r => setTimeout(r, 1300)); return m.life.info(); }, id);
    assert.ok(r.parts.length >= 1 && r.parts.length <= 24, id + ': ' + r.parts.length + ' parts'); assert.ok(r.moving, id + ' does not move');
    assert.ok(r.buildMs < 1000, id + ' took ' + Math.round(r.buildMs) + ' ms to prepare'); assert.ok(r.frameMs < 33, id + ' takes ' + r.frameMs.toFixed(1) + ' ms per frame');
  }
}));

test('CA-12: the phone Back button closes only the choices', () => open(async pg => {
  await free(pg); await blob(pg, 0.3, 0.6); await pg.click('#btVida'); assert.ok(await pg.locator('#vidaFaixa').isVisible()); await pg.goBack();
  await pg.waitForTimeout(200); assert.ok(await pg.locator('#vidaFaixa').isHidden()); assert.ok(await pg.locator('#pintar.ativa').isVisible()); assert.equal((await info(pg)).active, true);
}));

test('RN-2: paint by numbers offers it only when finished', () => open(async pg => {
  await page(pg, 'turma-gatinha', 'numeros'); assert.ok(await pg.locator('#btVida').isHidden());
  await pg.evaluate(async () => { const m = DesenhoMotor, p = m.pagina(); const e = m.estado(); e.feitos = p.formas.map((_, i) => i); await m.carregar(e, null, p); DesenhoApp.montarBarra(); });
  assert.ok(await pg.locator('#btVida').isVisible()); await pg.click('#btVida'); await settle(pg); assert.ok((await info(pg)).moving);
}));

test('RN-10: with "reduce motion" on, the button still works', () => open(async pg => {
  await free(pg); await blob(pg, 0.3, 0.6); await pg.click('#btVida'); await settle(pg); assert.ok(await moves(pg, 0, 0, 1, 1) > 20);
}, { calm: true }));

test('a line that ties two parts keeps them together (the kitty holds the umbrella) and changing the motion does not cut again', () => open(async pg => {
  await page(pg, 'gato-chuva'); await pg.click('#btVida'); await settle(pg); const i = await info(pg);
  const big = i.parts.filter(p => p.box.w > 650 && p.box.h > 700); assert.equal(big.length, 1, 'kitty and umbrella must be one part');
  await pg.click('#vidaFaixa [data-m="fly"]'); await settle(pg); assert.ok((await info(pg)).buildMs < i.buildMs / 2 + 20, 'the pictures were made again');
}));

test('the tour shows the new button in free drawing and in the coloring book', () => open(async pg => {
  const n = await pg.evaluate(() => ['livre', 'colorir'].map(k => DesenhoTour.PASSOS[k].filter(p => p.alvo === '#btVida').length)); assert.deepEqual(n, [1, 1]);
}));
