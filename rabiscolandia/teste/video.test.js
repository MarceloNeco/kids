// "🎬 Gravar vídeo" on the real screen (Chromium): node --test rabiscolandia/teste/video.test.js — spec docs/specs/video-do-desenho.md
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
  if (opt.init) await pg.addInitScript(opt.init);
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

const tapSheet = async (pg, fx, fy) => { const r = await pg.locator('#tela').boundingBox(); await pg.touchscreen.tap(r.x + fx * r.width, r.y + fy * r.height); };
const settle = pg => pg.waitForTimeout(900);
const alive = async (pg, x = 0.4, y = 0.5) => { await blob(pg, x, y); await pg.click('#btVida'); await pg.waitForTimeout(300); };
const short = pg => pg.evaluate(() => { DesenhoVideo.SECONDS = 2; });
const ready = pg => pg.waitForSelector('#janelaFilme video', { timeout: 25000 });
// what is in the finished video: size, length, colors of the first frame and how much the picture changes
const watch = pg => pg.evaluate(async () => {
  const v = document.querySelector('#janelaFilme video'), wait = (e, ms) => new Promise(r => { v.addEventListener(e, r, { once: true }); setTimeout(r, ms || 4000); });
  if (v.readyState < 2) await wait('loadeddata'); v.loop = false; v.pause();
  if (!isFinite(v.duration)) { v.currentTime = 1e6; await wait('seeked'); } const duration = isFinite(v.duration) ? v.duration : v.currentTime;
  const c = document.createElement('canvas'); c.width = 200; c.height = Math.round(200 * v.videoHeight / v.videoWidth); const g = c.getContext('2d', { willReadFrequently: true }), shots = [];
  for (const at of [0.2, 0.5, 0.9, 1.3]) { v.currentTime = at; await wait('seeked'); g.drawImage(v, 0, 0, c.width, c.height); shots.push(g.getImageData(0, 0, c.width, c.height).data); }
  let most = 0; for (const s of shots.slice(1)) { let n = 0; for (let i = 0; i < s.length; i += 4) if (Math.abs(s[i] - shots[0][i]) + Math.abs(s[i + 1] - shots[0][i + 1]) + Math.abs(s[i + 2] - shots[0][i + 2]) > 90) n++; most = Math.max(most, n); }
  const near = (r, gg, b) => { let n = 0; const s = shots[0]; for (let i = 0; i < s.length; i += 4) if (Math.abs(s[i] - r) + Math.abs(s[i + 1] - gg) + Math.abs(s[i + 2] - b) < 90) n++; return n; };
  return { w: v.videoWidth, h: v.videoHeight, duration, most, red: near(255, 79, 109), violet: near(131, 56, 236), blank: near(0, 0, 0) };
});

for (const [lang, name] of [['pt', /Gravar vídeo/], ['en', /Record video/], ['es', /Grabar vídeo/]]) test('CA-1: the button comes with the life, named in ' + lang + ', and leaves when everything stops', () => open(async pg => {
  await free(pg); assert.ok(await pg.locator('#btVideo').isHidden()); await alive(pg);
  assert.ok(await pg.locator('#btVideo').isVisible()); assert.match(await pg.locator('#btVideo').innerText(), name);
  await pg.click('#vidaFaixa [data-m="still"]'); assert.ok(await pg.locator('#btVideo').isHidden()); assert.ok(await pg.locator('#tituloPintar').isVisible());
}, { lang }));

for (const size of [{ width: 360, height: 740 }, { width: 412, height: 860 }, { width: 860, height: 412 }, { width: 1024, height: 768 }]) for (const lang of ['pt', 'en']) test('CA-2: both buttons are whole on a ' + size.width + '×' + size.height + ' screen in ' + lang, () => open(async pg => {
  await free(pg); const before = await pg.locator('#tela').boundingBox(); await alive(pg); await pg.click('#vidaPronto'); await pg.waitForTimeout(200);
  const a = await pg.locator('#btVideo').boundingBox(), b = await pg.locator('#btVida').boundingBox();
  for (const q of [a, b]) assert.ok(q && q.x >= 0 && q.y >= 0 && q.x + q.width <= size.width + 0.5 && q.height >= 40, JSON.stringify([a, b]));
  assert.ok(a.x + a.width <= b.x + 0.5 || b.x + b.width <= a.x + 0.5 || a.y + a.height <= b.y || b.y + b.height <= a.y, 'one covers the other: ' + JSON.stringify([a, b]));
  for (const id of ['#btVideo', '#btVida', '#btFoto', '#btDesfazer']) assert.ok(await pg.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), o = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e.contains(o); }, id), id + ' is covered');
  assert.deepEqual(await pg.locator('#tela').boundingBox(), before, 'the sheet changed size');
}, { size, lang }));

test('CA-3 and CA-8: 8 seconds, plays, moves, is saved with the right name, and nothing goes to the internet', () => open(async pg => {
  const out = []; pg.on('request', r => { if (!/^(blob:|data:|http:\/\/localhost)/.test(r.url())) out.push(r.url()); });
  await free(pg); await alive(pg); await pg.click('#vidaPronto'); const saved = await pg.evaluate(() => JSON.stringify(DesenhoMotor.estado()));
  await pg.click('#btVideo'); await pg.waitForSelector('#janelaFilme canvas'); assert.ok(await pg.locator('#janelaFilme progress').isVisible()); await ready(pg);
  const v = await watch(pg); assert.ok(v.duration > 7 && v.duration < 9.5, 'length ' + v.duration); assert.ok(v.w % 2 === 0 && v.h % 2 === 0 && Math.max(v.w, v.h) <= 720 && Math.max(v.w, v.h) >= 600, v.w + '×' + v.h);
  assert.ok(v.most > 60, 'the video stands still: ' + v.most); assert.ok(v.red > 100, 'the drawing is not in the video'); assert.equal(v.blank, 0, 'black in the video');
  const [file] = await Promise.all([pg.waitForEvent('download'), pg.locator('#janelaBotoes button', { hasText: 'Salvar' }).click()]);
  assert.match(file.suggestedFilename(), /^rabiscolandia-[\d-]+\.(mp4|webm)$/); const head = fs.readFileSync(await file.path()).subarray(0, 12);
  assert.ok(file.suggestedFilename().endsWith('mp4') ? head.toString('latin1', 4, 8) === 'ftyp' : head.readUInt32BE(0) === 0x1A45DFA3, 'the name does not match what is inside');
  assert.equal(await pg.evaluate(() => JSON.stringify(DesenhoMotor.estado())), saved); assert.deepEqual(out, []);
  await pg.locator('#janelaBotoes button', { hasText: 'Fechar' }).click(); await settle(pg); assert.ok(await moves(pg, 0, 0, 1, 1) > 50, 'the sheet must keep moving');
}));

test('CA-4: zoomed in and with a part chosen, the video still shows the whole page and no dashed line', () => open(async pg => {
  await page(pg, 'turma-gatinha'); await short(pg); await pg.click('#btVida'); await settle(pg); await tapSheet(pg, 0.5, 0.5); await pg.waitForTimeout(200); assert.equal((await info(pg)).selected, true);
  await pg.evaluate(() => DesenhoMotor.zoom(4)); await pg.waitForTimeout(600); await pg.click('#btVideo'); await ready(pg);
  const v = await watch(pg); assert.equal(v.violet, 0, 'the dashed line is in the video'); assert.ok(Math.abs(v.w / v.h - 1) < 0.03, 'not the whole page: ' + v.w + '×' + v.h); assert.ok(v.most > 60);
}));

test('CA-5: whatever jumps, walks or flies stays inside the picture', () => open(async pg => {
  await free(pg); await alive(pg);
  for (const id of ['jump', 'dance', 'wave', 'spin', 'pulse', 'fly', 'swim', 'walk', 'jelly']) {
    await pg.click('#vidaFaixa [data-m="' + id + '"]'); await pg.waitForTimeout(700);
    const bad = await pg.evaluate(() => { const f = DesenhoMotor.film(720), c = f.canvas, g = c.getContext('2d'); let bad = 0;
      for (let t = 0; t < 8; t += 0.1) { f.draw(t); const d = g.getImageData(0, 0, c.width, c.height).data, ink = (x, y) => { const i = (y * c.width + x) * 4; return d[i + 1] < 160; };
        for (let x = 0; x < c.width; x++) if (ink(x, 0) || ink(x, c.height - 1)) bad++; for (let y = 0; y < c.height; y++) if (ink(0, y) || ink(c.width - 1, y)) bad++; } return bad; });
    assert.equal(bad, 0, id + ' touches the edge of the video');
  }
}));

test('CA-6: Cancel and the phone Back button stop at once and the sheet goes on', () => open(async pg => {
  await free(pg); await alive(pg); await pg.click('#vidaPronto');
  for (const stop of [() => pg.locator('#janelaBotoes button').first().click(), () => pg.goBack()]) {
    await pg.click('#btVideo'); await pg.waitForSelector('#janelaFilme canvas'); await pg.waitForTimeout(700); await stop(); await pg.waitForTimeout(500);
    assert.ok(await pg.locator('#janela').isHidden()); assert.ok(await pg.locator('#pintar.ativa').isVisible()); await settle(pg); assert.ok(await moves(pg, 0, 0, 1, 1) > 50);
  }
  await pg.waitForTimeout(8500); assert.ok(await pg.locator('#janela').isHidden(), 'a cancelled video came back');
}));

test('CA-7: leaving the game in the middle stops the recording and says so', () => open(async pg => {
  await free(pg); await alive(pg); await pg.click('#btVideo'); await pg.waitForSelector('#janelaFilme canvas'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(300); assert.ok(await pg.locator('#janela').isHidden()); assert.match(await pg.locator('#aviso').innerText(), /vídeo/);
  await pg.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }); await settle(pg); assert.ok(await moves(pg, 0, 0, 1, 1) > 50);
}));

test('CA-9: when a format fails the next one is used; when all fail there is a clear message', () => open(async pg => {
  await free(pg); await short(pg); await alive(pg);
  await pg.evaluate(() => { const Real = MediaRecorder; let n = 0; window.MediaRecorder = function (s, o) { if (n++ < 1) throw new Error('no encoder'); return new Real(s, o); }; window.MediaRecorder.isTypeSupported = t => Real.isTypeSupported(t); });
  await pg.click('#btVideo'); await ready(pg); assert.ok((await watch(pg)).most > 60); await pg.locator('#janelaBotoes button', { hasText: 'Fechar' }).click(); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const f = window.MediaRecorder.isTypeSupported; window.MediaRecorder = function () { throw new Error('no encoder'); }; window.MediaRecorder.isTypeSupported = f; });
  await pg.click('#btVideo'); await pg.waitForFunction(() => /vídeo/.test(document.getElementById('aviso').textContent) && document.getElementById('janela').hidden, null, { timeout: 5000 }); await settle(pg); assert.ok(await moves(pg, 0, 0, 1, 1) > 50);
}));

test('CA-10: a browser that cannot record, or a TV, does not show the button', async () => {
  await open(async pg => { await free(pg); await alive(pg); assert.equal((await info(pg)).active, true); assert.ok(await pg.locator('#btVideo').isHidden()); }, { init: () => { delete window.MediaRecorder; } });
});

test('CA-10: on the TV the button stays away even with life', () => open(async pg => {
  await pg.goto(base + '&tv=auto'); await pg.waitForFunction(() => window.DesenhoApp); await pg.evaluate(() => DesenhoApp.abrirPagina(DesenhoPaginas.LISTA[0], 'colorir', -1)); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(400);
  await pg.evaluate(() => document.getElementById('btVida').click()); await pg.waitForTimeout(300); assert.equal((await info(pg)).active, true); assert.ok(await pg.locator('#btVideo').isHidden());
}));

test('CA-4: in the 33 coloring pages, the page is in the middle of the video and not too small', () => open(async pg => {
  await page(pg, 'gato-chuva');
  const bad = await pg.evaluate(async () => { const bad = [], P = DesenhoFolha.PAGINA; let seen = 0;
    for (const p of DesenhoPaginas.LISTA) { DesenhoMotor.abrirPagina(p, 'colorir', -1); if (!DesenhoMotor.life.start()) continue; const f = DesenhoMotor.film(720); if (!f) { bad.push(p.id + ' no film'); continue; } seen++;
      const a = f.area, dx = a.x + a.w / 2 - P.x - P.w / 2, dy = a.y + a.h / 2 - P.y - P.h / 2; if (Math.abs(dx) > 2 || Math.abs(dy) > 2 || P.w / a.w < 0.6 || a.x > P.x || a.y > P.y) bad.push([p.id, Math.round(dx), Math.round(dy), (P.w / a.w).toFixed(2)].join(' ')); await new Promise(r => setTimeout(r)); }
    return seen < 33 ? bad.concat('only ' + seen) : bad; });
  assert.deepEqual(bad, []);
}));

test('CA-8: Share hands the video file to the phone, only when tapped', () => open(async pg => {
  await free(pg); await short(pg); await alive(pg); await pg.evaluate(() => { window.shared = []; navigator.canShare = d => !!d.files; navigator.share = d => { window.shared.push([d.files[0].name, d.files[0].type, d.files[0].size]); return Promise.resolve(); }; });
  await pg.click('#btVideo'); await ready(pg); assert.deepEqual(await pg.evaluate(() => shared), []);
  const first = pg.locator('#janelaBotoes button').first(); assert.match(await first.innerText(), /Compartilhar/); await first.click();
  const [[name, type, size]] = await pg.evaluate(() => shared); assert.match(name, /\.(mp4|webm)$/); assert.equal(type, 'video/' + name.split('.').pop()); assert.ok(size > 5000);
}));

test('CA-11: the photo window also offers the video, only with life', () => open(async pg => {
  await free(pg); await blob(pg, 0.4, 0.5); await short(pg); await pg.click('#btFoto'); await pg.waitForSelector('#janela:not([hidden])'); const b = pg.locator('#janelaBotoes button', { hasText: 'Gravar vídeo' }); assert.equal(await b.count(), 0);
  await pg.locator('#janelaBotoes button', { hasText: 'Fechar' }).click(); await pg.waitForTimeout(200); await pg.click('#btVida'); await pg.click('#btFoto'); await pg.waitForSelector('#janela:not([hidden])'); await b.click(); await ready(pg);
}));
