// The phone as the steering wheel of the TV. Spec: docs/specs/vruuum-volante-tv.md.
// TV and phone are two tabs of the same browser (?teste: BroadcastChannel). From the repository root: node --test vruuum/teste/wheel.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p.replace(/^\/kids/, ''));
  if (!p.startsWith('/kids/') || !f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/vruuum/'; browser = await chromium.launch(); });
after(async () => { if (browser) await browser.close(); server.close(); });

async function context(opt) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block', ...opt });
  await ctx.addInitScript(() => { localStorage.setItem('bolinho:idioma', 'pt'); });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); return ctx;
}
const tap = (page, id) => page.evaluate(i => document.getElementById(i).click(), id);
const visible = (page, id) => page.evaluate(i => { const e = document.getElementById(i); return !!e && e.getBoundingClientRect().width > 0; }, id);
async function until(what, fn, ms = 8000) { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await fn(); if (v) return v; await new Promise(ok => setTimeout(ok, 60)); } assert.fail('never happened: ' + what); }
// the TV: opens the 📺 panel and records what the race engine receives
async function openTv(ctx, vehicle) {
  const tv = await ctx.newPage(); await tv.setViewportSize({ width: 1280, height: 720 });
  await tv.goto(base + '?tv=auto&teste'); await tap(tv, 'btEntrar'); await tv.waitForSelector('#menu.ativa');
  if (vehicle) await tv.evaluate(v => document.querySelector('[data-veic="' + v + '"]').click(), vehicle);
  await tv.evaluate(() => { const M = window.VruuumMotor, o = M.atualizar; window.got = { dir: 0, jumps: 0, rays: 0 }; M.atualizar = function (e, ent) { if (ent[0]) { got.dir = ent[0].dir; if (ent[0].pular) got.jumps++; if (ent[0].raio) got.rays++; } return o.apply(this, arguments); }; });
  await tap(tv, 'btTvControles'); const link = await until('link on the TV', () => tv.evaluate(() => { const q = document.getElementById('tvQr'); return q && q.width > 100 && q.getAttribute('data-link'); }));
  return { tv, link };
}
async function openPhone(ctx, link) { const ph = await ctx.newPage(); await ph.goto(link); await tap(ph, 'btEntrar'); await ph.waitForSelector('#controle.ativa'); return ph; }
// what the sensor of a phone held upright says when leaning by some degrees (positive = to the right); push = a flick upwards
const lean = (page, deg, push) => page.evaluate(([d, up]) => {
  clearInterval(window.__m); const a = d * Math.PI / 180, g = 9.8;
  const send = u => window.dispatchEvent(new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x: -Math.sin(a) * g, y: Math.cos(a) * g + u, z: 0.5 }, acceleration: { x: 0, y: u, z: 0 } }));
  if (up) send(up); window.__m = setInterval(() => send(0), 16);
}, [deg, push || 0]);
const start = async (ph, tv) => { await tap(ph, 'ctlComecar'); await tv.waitForSelector('#jogo.ativa', { timeout: 8000 }); };
const dir = tv => tv.evaluate(() => got.dir);

test('CA-1 the QR code on the TV leads to the game as a controller, with the code shown', async () => {
  const ctx = await context(), { tv, link } = await openTv(ctx);
  const code = (await tv.textContent('#tvCod')).trim().slice(-6); assert.match(link, new RegExp('/kids/vruuum/\\?controle=' + code));
  await tv.addScriptTag({ url: '/kids/libs/jsQR.js' });
  const read = await tv.evaluate(() => { const q = document.getElementById('tvQr'), c = q.getContext('2d'), d = c.getImageData(0, 0, q.width, q.height), r = jsQR(d.data, q.width, q.height); return r && r.data; });
  assert.equal(read, link); await ctx.close();
});

test('CA-2, CA-3, CA-4 leaning the phone steers the car on the TV, a flick jumps', async () => {
  const ctx = await context(), { tv, link } = await openTv(ctx), ph = await openPhone(ctx, link);
  await lean(ph, 0); await until('player 1 on the TV', async () => /1 ✓/.test(await tv.textContent('#tvStatus')));
  await until('wheel on the phone', () => visible(ph, 'ctlRoda')); assert.equal(await visible(ph, 'ctlEsq'), false);
  await start(ph, tv);
  await lean(ph, 10); await until('small curve', async () => { const d = await dir(tv); return d > 0.1 && d < 0.6; });
  await lean(ph, 30); await until('full curve', async () => await dir(tv) > 0.95);
  assert.ok(await ph.evaluate(() => new DOMMatrix(getComputedStyle(document.getElementById('ctlRoda')).transform).b) > 0.5, 'the wheel turns to the right');
  await lean(ph, -30); await until('full curve to the left', async () => await dir(tv) < -0.95);
  await lean(ph, 0); await until('straight again', async () => Math.abs(await dir(tv)) < 0.02);
  const j0 = await tv.evaluate(() => got.jumps); await lean(ph, 0, 18); await until('jump by flick', () => tv.evaluate(n => got.jumps > n, j0));
  const j1 = await tv.evaluate(() => got.jumps); await ph.dispatchEvent('#ctlPular', 'pointerdown'); await until('jump by button', () => tv.evaluate(n => got.jumps > n, j1));
  await ctx.close();
});

test('CA-5 without a sensor the buttons show up and steer; the switch works both ways', async () => {
  const ctx = await context(), { tv, link } = await openTv(ctx), ph = await openPhone(ctx, link);
  await until('buttons on their own', () => visible(ph, 'ctlEsq')); assert.match(await ph.textContent('#ctlDica'), /botões/);
  await start(ph, tv); await ph.dispatchEvent('#ctlDir', 'pointerdown'); await until('right', async () => await dir(tv) > 0.95);
  await ph.dispatchEvent('#ctlDir', 'pointerup'); await until('straight', async () => Math.abs(await dir(tv)) < 0.02);
  assert.match(await ph.textContent('#ctlModo'), /Volante/); await tap(ph, 'ctlModo'); await lean(ph, 0);
  await until('wheel', () => visible(ph, 'ctlRoda')); assert.match(await ph.textContent('#ctlModo'), /Botões/);
  await tap(ph, 'ctlModo'); assert.ok(await visible(ph, 'ctlEsq')); await lean(ph, 30); await new Promise(ok => setTimeout(ok, 500)); assert.ok(Math.abs(await dir(tv)) < 0.02, 'with the buttons, leaning does nothing');
  await ctx.close();
});

test('CA-6 the ray button shows up only for the little witch', async () => {
  for (const [v, has] of [['bruxa', true], ['classico', false]]) {
    const ctx = await context(), { tv, link } = await openTv(ctx, v), ph = await openPhone(ctx, link); await lean(ph, 0);
    assert.equal(await visible(ph, 'ctlRaio'), false); await start(ph, tv);
    if (has) { await until('ray button', () => visible(ph, 'ctlRaio')); await ph.dispatchEvent('#ctlRaio', 'pointerdown'); await until('ray', () => tv.evaluate(() => got.rays > 0)); }
    else { await new Promise(ok => setTimeout(ok, 2600)); assert.equal(await visible(ph, 'ctlRaio'), false); }
    await ctx.close();
  }
});

test('CA-7 the controller fits the screen, upright and lying down', async () => {
  const ctx = await context(); await ctx.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.resolve(); });   // a full screen window cannot be resized
  const { link } = await openTv(ctx, 'bruxa'), ph = await openPhone(ctx, link); await lean(ph, 0);
  await ph.evaluate(() => { document.getElementById('ctlRaio').hidden = false; });
  for (const [w, h] of [[360, 640], [390, 844], [667, 375], [844, 390]]) for (const mode of ['wheel', 'buttons']) {
    await ph.setViewportSize({ width: w, height: h });
    if (await visible(ph, 'ctlRoda') !== (mode === 'wheel')) await tap(ph, 'ctlModo');
    const out = await ph.evaluate(() => { document.getElementById('ctlRaio').hidden = false; const bad = []; document.querySelectorAll('#controle button, #ctlRoda, #ctlQuem').forEach(e => { if (!e.offsetWidth && !(e instanceof SVGElement)) return; const r = e.getBoundingClientRect(); if (!r.width) return; if (r.top < 0 || r.left < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1) bad.push(e.id); }); if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('scrolls'); return bad; });
    assert.deepEqual(out, [], w + '×' + h + ' ' + mode);
  }
  await ctx.close();
});

test('CA-8 an old browser gets the old-syntax copy of the room library, a new one the usual copy', async () => {
  for (const old of [true, false]) {
    const ctx = await context(), asked = []; if (old) await ctx.addInitScript(() => { delete String.prototype.replaceAll; });
    await ctx.route('**/libs/supabase*.js', r => { asked.push(r.request().url().replace(/.*\//, '')); r.fulfill({ contentType: 'text/javascript', body: 'window.supabase={createClient(){return{channel(){return{on(){},subscribe(f){setTimeout(()=>f("SUBSCRIBED"),10)},send(){}}},removeChannel(){}}}}' }); });
    const p = await ctx.newPage(); await p.goto(base); await tap(p, 'btEntrar'); await p.waitForSelector('#menu.ativa'); await tap(p, 'btTvControles');
    await until('connected', async () => /esperando/.test(await p.textContent('#tvStatus')) && !/Conectando/.test(await p.textContent('#tvStatus')));
    assert.deepEqual(asked, [old ? 'supabase-es2019.js' : 'supabase.js']); await ctx.close();
  }
});

test('CA-9 messages of older versions are still good, broken ones are refused', () => {
  const DU = require('../duelo.js'), id = 'abcd1234';
  assert.deepEqual(DU.validar({ t: 'ctl', id, d: 0.25, p: 3, g: 1 }), { t: 'ctl', id, d: 0.25, p: 3, g: 1 });
  assert.deepEqual(DU.validar({ t: 'ctl', id, d: 0, p: 0, g: 0, r: 2 }), { t: 'ctl', id, d: 0, p: 0, g: 0, r: 2 });
  assert.equal(DU.validar({ t: 'ctl', id, d: 0, p: 0, g: 0, r: 'x' }), null);
  assert.deepEqual(DU.validar({ t: 'vaga', id, alvo: id, j: 0 }), { t: 'vaga', id, alvo: id, j: 0 });
  assert.deepEqual(DU.validar({ t: 'vaga', id, alvo: id, j: 0, b: 1 }), { t: 'vaga', id, alvo: id, j: 0, b: 1 });
  assert.equal(DU.validar({ t: 'vaga', id, alvo: id, j: 0, b: 7 }), null);
});

test('CA-10 while it is a wheel the screen does not rotate; leaving lets it go', async () => {
  const ctx = await context();
  await ctx.addInitScript(() => { window.calls = []; Element.prototype.requestFullscreen = function () { calls.push('full'); return Promise.resolve(); };
    ScreenOrientation.prototype.lock = function (o) { calls.push('lock ' + o); return Promise.resolve(); }; ScreenOrientation.prototype.unlock = function () { calls.push('unlock'); }; });
  const { link } = await openTv(ctx), ph = await openPhone(ctx, link);
  await until('lock', () => ph.evaluate(() => calls.includes('full') && calls.some(c => /^lock/.test(c)))); await tap(ph, 'ctlSair');
  await until('unlock', () => ph.evaluate(() => calls.includes('unlock'))); await ph.waitForSelector('#menu.ativa #btCorrer', { state: 'visible' }); await ctx.close();
});
