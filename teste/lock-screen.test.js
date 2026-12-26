// Music with the phone locked (lock-screen.js; spec docs/specs/tela-travada.md, CA-1 to CA-7).
// The locked phone is imitated: the page is told it is hidden and the server stops giving songs.
// From the repository root: node --test teste/lock-screen.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
let browser; const servers = [];
test.before(async () => { browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); });
test.after(async () => { await browser.close(); servers.forEach((s) => { s.closeAllConnections(); s.close(); }); });

// net.mode: 'ok', 'cut' (every song fails) or 'short' (the song begins and the rest never comes)
async function shelf(o) {
  const net = { mode: 'ok', asked: [] };
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, ''); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    if (!p.endsWith('.mp3')) { r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); return fs.createReadStream(f).pipe(r); }
    net.asked.push(p); if (net.mode === 'cut') return q.socket.destroy();
    const all = fs.readFileSync(f), m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : all.length - 1;
    r.writeHead(m ? 206 : 200, Object.assign({ 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 }, m ? { 'Content-Range': 'bytes ' + a + '-' + b + '/' + all.length } : {}));
    if (net.mode === 'short') { if (a < 60000) r.write(all.subarray(a, 60000)); return; }
    r.end(all.subarray(a, b + 1));
  });
  servers.push(srv); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    localStorage.setItem('bolinho:idioma', 'pt'); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); localStorage.setItem('bolinho:radio:pausado', '1');
    window.__sounds = []; const A = window.Audio; window.Audio = function () { const a = new A(...arguments); window.__sounds.push(a); return a; };
    let hidden = false; Object.defineProperty(document, 'hidden', { get: () => hidden }); Object.defineProperty(document, 'visibilityState', { get: () => (hidden ? 'hidden' : 'visible') });
    window.__lock = (v) => { hidden = v; document.dispatchEvent(new Event('visibilitychange')); };
    window.__do = {}; const set = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession); navigator.mediaSession.setActionHandler = (n, f) => { window.__do[n] = f; set(n, f); };
    const pos = navigator.mediaSession.setPositionState.bind(navigator.mediaSession); navigator.mediaSession.setPositionState = (s) => { window.__pos = s; pos(s); };
  });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(), errors = []; pg.on('pageerror', (e) => errors.push(e.message));
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/'); await pg.waitForSelector('.radio');
  pg.net = net; pg.lock = (v) => pg.evaluate((v) => window.__lock(v), v);
  pg.done = async () => { await ctx.close(); assert.deepStrictEqual(errors, []); };
  return pg;
}
// the sound that is really coming out: the clock of the song has to walk
const sounds = (pg, at) => pg.waitForFunction(() => { const a = window.__sounds.find((x) => !x.paused); if (!a) { window.__was = null; return false; } const w = window.__was; if (w && w.a === a && w.s === a.src && a.currentTime > w.t + 0.4) { window.__was = null; return true; } if (!w || w.a !== a || w.s !== a.src) window.__was = { a, s: a.src, t: a.currentTime }; return false; }, null, { timeout: 15000, polling: 100 }).catch(() => assert.fail(at + ': silence'));
const title = (pg) => pg.evaluate(() => navigator.mediaSession.metadata && navigator.mediaSession.metadata.title);
const toEnd = (pg) => pg.evaluate(() => { const a = window.__sounds.find((x) => !x.paused); a.currentTime = a.duration - 0.7; });
const changed = (pg, old, at) => pg.waitForFunction((o) => navigator.mediaSession.metadata.title !== o, old, { timeout: 15000 }).catch(() => assert.fail(at + ': still on ' + old));
const settle = async (pg) => { let n = -1; while (n !== pg.net.asked.length) { n = pg.net.asked.length; await pg.waitForTimeout(1500); } };
async function fm(pg) { await pg.click('#btBiblioteca'); await pg.waitForSelector('.bib:not([hidden]) li .tocar'); await pg.click('.bib li .tocar'); }

test('CA-1 radio: locked and without internet, one song follows the other', async () => {
  const pg = await shelf(); await pg.click('.r-play'); await sounds(pg, 'start');
  await pg.lock(true); await settle(pg); pg.net.mode = 'cut';
  for (let i = 0; i < 7; i++) { const t = await title(pg); await toEnd(pg); await changed(pg, t, 'song ' + i); await sounds(pg, 'song ' + i); }
  await pg.done();
});
test('CA-2 Bolinho FM: the same, only with songs of the chosen list', async () => {
  const pg = await shelf(); await fm(pg); await sounds(pg, 'start');
  const list = await pg.$$eval('.bib li .nm b', (l) => l.map((b) => b.textContent)), heard = [];
  await pg.lock(true); await settle(pg); pg.net.mode = 'cut';
  for (let i = 0; i < 6; i++) { const t = await title(pg); heard.push(t); assert.ok(list.includes(t), t); await toEnd(pg); await changed(pg, t, 'song ' + i); await sounds(pg, 'song ' + i); }
  assert.deepStrictEqual(heard.slice(0, 4), list.slice(0, 4), 'in the order of the list while it is there');
  await pg.done();
});
test('CA-3 nothing downloaded in time: plays what is in the drawers of the device', async () => {
  const pg = await shelf(); await fm(pg); await sounds(pg, 'start');
  const kept = await pg.evaluate(async () => { const u = '/kids/purpurina-nova/musicas/main-character.mp3'; await (await caches.open('purpurinanova-musicas-v1')).put(u, await fetch(u)); return 'Main Character'; });
  pg.net.mode = 'cut'; await pg.lock(true); await pg.waitForTimeout(2500);
  const t = await title(pg); await toEnd(pg); await changed(pg, t, 'next'); assert.strictEqual(await title(pg), kept); await sounds(pg, 'kept song');
  await pg.done();
});
test('CA-4 a song that dies in the middle gives its place to one that is here', async () => {
  const pg = await shelf(); await fm(pg); await sounds(pg, 'start'); await pg.lock(true); await settle(pg);
  pg.net.mode = 'short'; await pg.evaluate(() => { const l = document.querySelectorAll('.bib li .tocar'); l[7].click(); });
  await pg.waitForTimeout(1000); const t = await title(pg); await changed(pg, t, 'stuck song'); await sounds(pg, 'after the stuck song');
  await pg.done();
});
test('CA-5 the lock screen shows and commands whoever is playing', async () => {
  const pg = await shelf(); await pg.click('.r-play'); await sounds(pg, 'radio'); const radio = await title(pg);
  assert.strictEqual(radio, await pg.evaluate(() => BolinhoRadio.musica().t));
  const act = (n, x) => pg.evaluate(([n, x]) => window.__do[n](x), [n, x]);
  await act('nexttrack'); await changed(pg, radio, 'radio next'); await sounds(pg, 'radio next'); await act('pause');
  assert.ok(await pg.evaluate(() => window.__sounds.every((a) => a.paused)));
  await fm(pg); await sounds(pg, 'page'); const list = await pg.$$eval('.bib li .nm b', (l) => l.map((b) => b.textContent));
  assert.strictEqual(await title(pg), list[0]); assert.ok(await pg.evaluate(() => BolinhoRadio.audio.paused));
  await act('nexttrack'); await changed(pg, list[0], 'page next'); assert.strictEqual(await title(pg), list[1]); await sounds(pg, 'page next');
  assert.ok(await pg.evaluate(() => BolinhoRadio.audio.paused), 'the radio stays quiet');
  await act('previoustrack'); await changed(pg, list[1], 'page previous'); assert.strictEqual(await title(pg), list[0]); await sounds(pg, 'page previous');
  await act('seekto', { seekTime: 30 }); await pg.waitForFunction(() => window.__pos.position >= 30 && window.__pos.duration > 60);
  await act('pause'); assert.strictEqual(await pg.evaluate(() => navigator.mediaSession.playbackState), 'paused');
  await act('play'); await sounds(pg, 'play again'); assert.strictEqual(await pg.evaluate(() => navigator.mediaSession.playbackState), 'playing');
  await pg.click('.bib-x'); await act('play'); await sounds(pg, 'page closed'); assert.ok(await pg.evaluate(() => !BolinhoRadio.audio.paused), 'closed page: the radio, whose bar is in sight');
  await pg.done();
});
test('CA-6 in sight the order is the same, and only opening the page downloads nothing more', async () => {
  const pg = await shelf(); await fm(pg); await sounds(pg, 'start'); const list = await pg.$$eval('.bib li .nm b', (l) => l.map((b) => b.textContent)), files = () => new Set(pg.net.asked).size;
  await pg.waitForTimeout(5000); assert.strictEqual(files(), 1, 'one song: ' + pg.net.asked);
  await pg.waitForTimeout(12000); assert.strictEqual(files(), 2, 'and then the next: ' + [...new Set(pg.net.asked)]);
  for (let i = 0; i < 3; i++) { assert.strictEqual(await title(pg), list[i]); await toEnd(pg); await changed(pg, list[i], 'song ' + i); await sounds(pg, 'song ' + i); }
  await pg.done();
});
test('CA-7 refused while locked: comes back with the person; paused by the person: does not', async () => {
  for (const page of [false, true]) {
    const pg = await shelf(); if (page) await fm(pg); else await pg.click('.r-play'); await sounds(pg, 'start'); await pg.lock(true); await settle(pg);
    await pg.evaluate(() => { const a = window.__sounds.find((x) => !x.paused), play = a.play; a.play = () => Promise.reject(new DOMException('no', 'NotAllowedError')); window.__allow = () => { a.play = play; }; });
    await toEnd(pg); await pg.waitForFunction(() => window.__sounds.every((a) => a.paused)); await pg.waitForTimeout(500);
    await pg.evaluate(() => window.__allow()); await pg.lock(false); await sounds(pg, 'back');
    await pg.lock(true); await pg.evaluate(() => window.__do.pause()); await pg.lock(false); await pg.waitForTimeout(800);
    assert.ok(await pg.evaluate(() => window.__sounds.every((a) => a.paused)), 'paused by the person');
    await pg.done();
  }
});
