// The "new version" notice of the shelf (shelf-update.js; spec docs/specs/aviso-versao-estante.md).
// The server here publishes any version it is told to, so the page can be left open while a new one comes out.
// Run from the root of the repository: node --test teste/shelf-update.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..'), SHOTS = process.env.SHOTS;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const NOW = +/var VERSAO = (\d+);/.exec(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'))[1];
let browser; const servers = [];
before(async () => { browser = await require('playwright').chromium.launch(); });
after(async () => { await browser.close(); servers.forEach((s) => { s.closeAllConnections(); s.close(); }); });

async function shelf(o) {
  o = Object.assign({ w: 390, h: 844, lang: 'pt', url: '', site: NOW }, o);
  const site = { version: o.site };
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (!p.startsWith('/kids/')) { r.writeHead(404); return r.end(); }
    p = p.slice(6); if (!p || p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
    if (/\.mp3$/.test(p) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let body = fs.readFileSync(f);
    if (p === 'sw.js') body = String(body).replace(/var VERSAO = \d+;/, 'var VERSAO = ' + site.version + ';');
    if (p === 'index.html') body = String(body).replace(/data-versao="\d+"/, 'data-versao="' + site.version + '"');
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }); r.end(body);
  });
  servers.push(srv); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const ctx = await browser.newContext({ viewport: { width: o.w, height: o.h }, hasTouch: o.w < 1000 });
  await ctx.addInitScript((l) => { localStorage.setItem('bolinho:idioma', l); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); localStorage.setItem('bolinho:radio:pausado', '1'); }, o.lang);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(), errors = []; pg.on('pageerror', (e) => errors.push(e.message));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/' + o.url); await pg.waitForSelector('.radio');
  await pg.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 });
  pg.publish = (v) => { site.version = v; };
  pg.comeBack = () => pg.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  pg.done = async () => { await ctx.close(); assert.deepStrictEqual(errors, []); };
  return pg;
}
const NOTICE = '.bc-nova';
const appears = (pg) => pg.waitForSelector(NOTICE, { state: 'visible', timeout: 4000 });
const footer = (pg) => pg.textContent('.versao-rodape');

test('CA-1 no notice with the same version, an older one on the site, or no internet', async () => {
  const pg = await shelf();
  await pg.comeBack(); await pg.waitForTimeout(900); assert.strictEqual(await pg.$(NOTICE), null, 'same version');
  pg.publish(NOW - 1); await pg.comeBack(); await pg.waitForTimeout(900); assert.strictEqual(await pg.$(NOTICE), null, 'older');
  pg.publish(NOW + 1); await pg.context().setOffline(true); await pg.comeBack(); await pg.waitForTimeout(900); assert.strictEqual(await pg.$(NOTICE), null, 'offline');
  await pg.context().setOffline(false); await appears(pg);   // the internet came back
  await pg.done();
});
for (const lang of ['pt', 'en', 'es']) test('CA-2 ' + lang + ': the notice fits whole, with big buttons', async () => {
  const says = { pt: ['Versão nova do Bolinho de Chuva', 'Atualizar', 'Depois'], en: ['New version of Rainy Day Donuts', 'Update', 'Later'], es: ['Versión nueva de Buñuelos de Lluvia', 'Actualizar', 'Después'] }[lang];
  const pg = await shelf({ lang }); pg.publish(NOW + 1); await pg.comeBack(); await appears(pg);
  for (const s of says) assert.ok((await pg.innerText(NOTICE)).includes(s), s);
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1366, 768]]) {
    await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(400);
    const bad = await pg.evaluate(() => { const n = document.querySelector('.bc-nova'), r = n.getBoundingClientRect(), out = []; if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push('off the screen');
      if (n.scrollWidth > n.clientWidth + 1) out.push('cut'); if (r.bottom > document.querySelector('.r-letra').getBoundingClientRect().top) out.push('over the radio');
      n.querySelectorAll('button').forEach((b) => { const q = b.getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (q.height < 44 || q.width < 44) out.push('small'); if (!e || e.closest('button') !== b) out.push('covered'); }); return out; });
    assert.deepStrictEqual(bad, [], w + 'x' + h);
    if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, ['new', lang, w, h].join('-') + '.png') });
  }
  await pg.done();
});
test('CA-3 Update opens the new version, also offline afterwards, and the notice is gone', async () => {
  const pg = await shelf(); assert.match(await footer(pg), new RegExp('v' + NOW + '$'));
  pg.publish(NOW + 1); await pg.comeBack(); await appears(pg); await pg.click('.bc-nova-sim');
  await pg.waitForFunction((v) => { const f = document.querySelector('.versao-rodape'); return f && f.textContent.endsWith('v' + v); }, NOW + 1, { timeout: 20000 });
  await pg.comeBack(); await pg.waitForTimeout(900); assert.strictEqual(await pg.$(NOTICE), null);
  await pg.context().setOffline(true); await pg.reload(); await pg.waitForSelector('.versao-rodape'); assert.match(await footer(pg), new RegExp('v' + (NOW + 1) + '$')); await pg.done();
});
test('CA-4 Later closes it, and only a newer version asks again', async () => {
  const pg = await shelf(); pg.publish(NOW + 1); await pg.comeBack(); await appears(pg); await pg.click('.bc-nova-nao'); await pg.waitForSelector(NOTICE, { state: 'detached' });
  await pg.comeBack(); await pg.waitForTimeout(900); assert.strictEqual(await pg.$(NOTICE), null);
  pg.publish(NOW + 2); await pg.comeBack(); await appears(pg); assert.match(await footer(pg), new RegExp('v' + NOW + '$'), 'never reloads by itself'); await pg.done();
});
test('CA-5 with Bolinho FM open the notice waits behind it', async () => {
  const pg = await shelf(); await pg.click('#btBiblioteca'); await pg.waitForSelector('.bib:not([hidden]) .bib-abas'); pg.publish(NOW + 1); await pg.comeBack(); await pg.waitForSelector(NOTICE, { state: 'attached', timeout: 4000 }); await pg.waitForTimeout(400);
  const onTop = () => pg.evaluate(() => { const b = document.querySelector('.bc-nova-sim').getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!(e && e.closest('.bc-nova')); });
  assert.strictEqual(await onTop(), false); await pg.click('.bib-x'); await pg.waitForFunction(() => document.querySelector('.bib').hidden); assert.strictEqual(await onTop(), true); await pg.done();
});
test('CA-6 on the TV the arrows reach it and OK updates', async () => {
  const pg = await shelf({ w: 1366, h: 768, url: '?tv=lg' }); pg.publish(NOW + 1); await pg.comeBack(); await appears(pg);
  let there = false;
  for (let i = 0; i < 6 && !there; i++) { await pg.keyboard.press('ArrowLeft'); await pg.waitForTimeout(380); there = await pg.evaluate(() => document.activeElement.classList.contains('bc-nova-sim')); }
  assert.ok(there, 'focus on Update'); await pg.keyboard.press('Enter');
  await pg.waitForFunction((v) => { const f = document.querySelector('.versao-rodape'); return f && f.textContent.endsWith('v' + v); }, NOW + 1, { timeout: 20000 }); await pg.done();
});
test('CA-7 it shows up by itself 5 seconds after an old copy opens', async () => {
  const pg = await shelf(); pg.publish(NOW + 1); await pg.waitForSelector(NOTICE, { state: 'visible', timeout: 9000 }); await pg.done();
});
