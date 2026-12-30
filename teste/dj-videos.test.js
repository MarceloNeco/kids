// The 3D DJ videos on a weak connection (dj-videos.js and sw.js; spec docs/specs/clipe-dj-videos.md, CA-7 to CA-10).
// From the repository root: node --test teste/dj-videos.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), SHOTS = process.env.SHOTS;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
let browser; const servers = [];
test.before(async () => { browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); });
test.after(async () => { await browser.close(); servers.forEach((s) => { s.closeAllConnections(); s.close(); }); });
// net.wait = ms before a video leaves the server; net.drop = how many times it breaks in the middle; net.off = no videos at all
async function shelf(o) {
  const net = Object.assign({ wait: 0, drop: 0, off: false, asked: [] }, o);
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, ''); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    const all = fs.readFileSync(f), give = () => { r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Content-Length': all.length, 'Cache-Control': 'no-store' }); r.end(all); };
    if (!p.endsWith('.mp4')) return give();
    net.asked.push(p); if (net.off) return q.socket.destroy();
    if (net.drop > 0) { net.drop--; r.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': all.length }); r.write(all.subarray(0, 90000)); return setTimeout(() => q.socket.destroy(), 300); }
    setTimeout(give, net.wait);
  });
  servers.push(srv); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const ctx = await browser.newContext({ viewport: { width: 412, height: 892 }, hasTouch: true });
  await ctx.addInitScript(() => { localStorage.setItem('bolinho:idioma', 'pt'); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); localStorage.setItem('bolinho:radio:pausado', '1'); });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(), errors = []; pg.on('pageerror', (e) => errors.push(e.message)); pg.net = net;
  pg.enter = async () => { await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/'); await pg.waitForSelector('.radio'); await pg.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 }); };
  pg.done = async () => { await ctx.close(); assert.deepStrictEqual(errors, []); };
  await pg.enter(); return pg;
}
const fm = async (pg) => { await pg.click('#btBiblioteca'); await pg.waitForSelector('.bib .bib-tela video'); await pg.click('.bib li .tocar'); };
// what the eye sees in the box: the colours of the picture, not the ones of the drawing
const photo = (pg, sel) => pg.waitForFunction((sel) => { const v = document.querySelector(sel + ' video'); return v && /clipes\/dj-\w+\.webp$/.test(v.poster) && v.poster.split('.webp')[0] === v.src.split('.mp4')[0] && getComputedStyle(v).opacity === '1'; }, sel, { timeout: 5000 });
const plays = (pg, sel) => pg.waitForFunction((sel) => { const v = document.querySelector(sel + ' video'); return v && !v.paused && v.currentTime > 0.3; }, sel, { timeout: 20000 });
const scenes = ['clipes/dj-piscina.mp4', 'clipes/dj-discoteca.mp4', 'clipes/dj-luau.mp4'];
// how many videos the device keeps. Asked in a loop: waitForFunction takes the promise of an async question for a yes
const kept = async (pg, n) => { const t = Date.now(), ask = () => pg.evaluate(async () => (await (await caches.open('bolinho-clipes-v1')).keys()).length); let got; while ((got = await ask()) !== n) { assert.ok(Date.now() - t < 20000, 'videos kept on the device: ' + got + ', expected ' + n); await new Promise((r) => setTimeout(r, 100)); } };

test('CA-7 and CA-10 slow internet: the 3D picture first, then the video; the lyrics buttons stay over it', async () => {
  for (const s of scenes) assert.ok(fs.statSync(path.join(root, s.replace('.mp4', '.webp'))).size < 130000, s + ': light picture');
  const pg = await shelf({ wait: 5000 }); await fm(pg); await photo(pg, '.bib-tela');
  await pg.click('.bib-tela'); await pg.waitForSelector('.clp.aberto'); await photo(pg, '.clp');
  assert.ok(!(await pg.$('.clp.com-video')), 'the video has not arrived yet');
  assert.strictEqual(await pg.$eval('.clp-cena', (e) => getComputedStyle(e).visibility), 'hidden', 'no name of a drawn scene over the picture');
  if (SHOTS) { await pg.waitForTimeout(600); await pg.screenshot({ path: path.join(SHOTS, 'dj-foto.png') }); }
  const top = (sel) => pg.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); });
  assert.ok(await top('.let-frase') && await top('.clp-x'), 'buttons over the picture');
  await plays(pg, '.clp'); assert.ok(await top('.let-frase') && await top('.clp-x'), 'buttons over the video');
  await pg.click('.let-frase'); await pg.waitForSelector('.let-legenda', { state: 'attached' });
  if (SHOTS) { await pg.waitForTimeout(600); await pg.screenshot({ path: path.join(SHOTS, 'dj-video.png') }); }
  await pg.done();
});
test('CA-8 seen once, they play from the device and are never downloaded again', async () => {
  const pg = await shelf(); await fm(pg); await plays(pg, '.bib-tela');
  await kept(pg, scenes.length);
  assert.deepStrictEqual(pg.net.asked.slice().sort(), scenes.slice().sort(), 'each one once');
  pg.net.asked.length = 0; pg.net.off = true;
  await pg.enter(); await fm(pg); await plays(pg, '.bib-tela'); await pg.click('.bib-tela'); await plays(pg, '.clp');
  const first = await pg.$eval('.clp video', (v) => v.src);
  await pg.$eval('.clp video', (v) => { v.currentTime = v.duration - 0.2; }); await pg.waitForFunction((f) => document.querySelector('.clp video').src !== f, first, { timeout: 8000 }); await plays(pg, '.clp');
  assert.deepStrictEqual(pg.net.asked, [], 'nothing asked again'); await pg.done();
});
test('CA-9 the internet falls in the middle: tries again and plays', async () => {
  const pg = await shelf({ drop: 2 }); await fm(pg); await photo(pg, '.bib-tela'); await plays(pg, '.bib-tela'); await pg.done();
});
