// Haircut module of the Peluqueria, fifteenth slice: the music (spec docs/specs/estudio-fatia-15.md, CA-84 to CA-95).
// Run: node --test peluqueria/teste/estudio-musica.test.js (from the root of the kids repository)
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const MUTE = 'sonarone-efeitos-mudo:peluqueria';
const SONG = /\/peluqueria\/musicas\/[a-z0-9-]+\.mp3$/;
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const lists = () => { const w = {}; vm.runInNewContext(read('peluqueria/estudio/clients.js'), { window: w }); return w.StudioData; };
let server, browser, game;

test.before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  game = 'http://localhost:' + server.address().port + '/peluqueria/';
  browser = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] });   // as on a phone: no sound before a tap
});
test.after(async () => { await browser.close(); server.close(); });

const ready = async pg => {
  await pg.waitForFunction(() => window.__studio && window.__studio.ready, null, { timeout: 15000 });
  await pg.waitForFunction(() => window.__studio.sound().loaded, null, { timeout: 15000 });
};
// a page of the module. opts.viewport; opts.context; opts.block: addresses that never arrive; opts.init: code that runs before the page's
async function open(opts = {}) {
  const ctx = opts.context || await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, locale: 'pt-BR', hasTouch: true, serviceWorkers: 'block' });
  const pg = await ctx.newPage(); pg.errors = []; pg.songs = [];
  if (opts.init) await pg.addInitScript(opts.init);
  if (opts.block) await pg.route(opts.block, r => r.abort());
  pg.on('pageerror', e => pg.errors.push(e.message));
  pg.on('request', r => { if (SONG.test(r.url())) pg.songs.push(r.url()); });
  await pg.goto(game + 'estudio/index.html?teste');
  await ready(pg);
  return pg;
}
// the player of the page: is it sounding, what, how loud (null: there is no player)
const music = pg => pg.evaluate(() => { const a = window.Trilha && window.Trilha._audio; return a ? { on: !a.paused && !a.muted, src: a.src, time: a.currentTime, volume: a.volume } : { on: false, src: '', time: 0, volume: 0 }; });
const playing = pg => pg.waitForFunction(() => { const a = window.Trilha && window.Trilha._audio; return !!a && !a.paused && !a.muted && a.currentTime > 0.05; }, null, { timeout: 8000 });
const stopped = (pg, timeout) => pg.waitForFunction(() => { const a = window.Trilha && window.Trilha._audio; return !!a && a.paused; }, null, { timeout: timeout || 1500 });
// nothing sounds now nor in the next moments: watched all along, not only at the end
const silent = (pg, ms) => pg.evaluate(ms => new Promise(ok => {
  const from = Date.now(), t = () => { const a = window.Trilha && window.Trilha._audio; return a ? a.currentTime : 0; }; let last = t(), moved = 0;
  (function look() { const n = t(); if (n !== last) { moved++; last = n; } if (Date.now() - from > ms) ok(moved === 0); else setTimeout(look, 50); })();
}), ms || 900);
const sit = async pg => { await pg.tap('.client-card'); await pg.waitForFunction(() => window.__studio.screen() === 'salon'); };
// the button that shows the finished hair is offered once the hair is tidy
const combed = async pg => { await pg.evaluate(() => { window.__studio.tidy(); }); await pg.waitForSelector('#done', { state: 'visible' }); };
const away = (pg, yes) => pg.evaluate(y => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => y });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => y ? 'hidden' : 'visible' });
  document.dispatchEvent(new Event('visibilitychange'));
}, yes);

// waits for an answer the page gives later: waitForFunction with an async question never waits (a promise counts as yes)
async function until(pg, ask, arg, ms, what) {
  for (const end = Date.now() + ms; ; ) {
    if (await pg.evaluate(ask, arg)) return;
    assert.ok(Date.now() < end, what);
    await pg.waitForTimeout(200);
  }
}
test('CA-84: the songs of the module are the songs of the game, played by the shared player', () => {
  const songs = lists().songs, all = JSON.parse(read('peluqueria/musicas/musicas.json')), html = read('peluqueria/estudio/index.html');
  assert.ok(Array.isArray(songs), 'clients.js has no list of songs');
  assert.deepEqual(JSON.parse(JSON.stringify(songs)), all.map(m => ({ a: '../musicas/' + m.arquivo, t: m.titulo, au: m.autor, lic: m.licenca })));
  for (const s of songs) assert.ok(fs.existsSync(path.join(root, 'peluqueria/estudio', s.a)), 'missing ' + s.a);
  const at = html.indexOf('src="../../trilha.js"');
  assert.ok(at > 0 && at < html.indexOf('src="studio.js"'), 'the page does not load the shared player before the screens');
  assert.match(html, /media-src 'self' blob:/, 'the page refuses the song kept on the device');
  assert.ok(read('peluqueria/sw.js').includes("'../trilha.js'"), 'the device does not keep the shared player');
});

test('CA-85: opened by its address it waits for a tap; choosing the client starts a song of the game, softly', async () => {
  const pg = await open();
  assert.ok(await silent(pg), 'music before any tap');
  await sit(pg); await playing(pg);
  const m = await music(pg);
  assert.match(m.src, SONG); assert.ok(Math.abs(m.volume - 0.3) < 0.001, 'volume ' + m.volume);
  assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-86: from the entry of the game the music is on without another tap', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', hasTouch: true, serviceWorkers: 'block' });
  const pg = await ctx.newPage(); await pg.goto(game);
  const link = pg.locator('#btCortar'); await link.waitFor();
  await Promise.all([pg.waitForURL(/\/estudio\//), link.tap()]);
  await playing(pg);
  await ctx.close();
});

test('CA-87: one button silences the sounds and the music, and it is remembered', async () => {
  const pg = await open(); await sit(pg); await playing(pg);
  await pg.tap('#sound'); await stopped(pg);
  assert.equal(await pg.evaluate(k => localStorage.getItem(k), MUTE), '1'); assert.ok(await silent(pg));
  await pg.tap('#sound'); await playing(pg); assert.equal((await pg.evaluate(() => window.__studio.sound())).muted, false);
  await pg.tap('#sound'); await stopped(pg);
  await pg.evaluate(() => window.Trilha._audio.dispatchEvent(new Event('error')));   // a song that fails now: the player goes on to the next one, by itself
  assert.ok(await silent(pg), 'a song that failed turned the music on again');
  const again = await open({ context: pg.context() });
  await sit(again); await again.touchscreen.tap(195, 300);
  assert.ok(await silent(again), 'music for who had turned the sound off');
  assert.deepEqual(again.songs, [], 'a song was asked for nobody');
  await again.tap('#sound'); await playing(again);
  await pg.context().close();
});

test('CA-88: the first tap on the sound button leaves everything silent, and the next taps too', async () => {
  const pg = await open(); await pg.tap('#sound');
  assert.ok(await silent(pg), 'the tap that silences started the music');
  assert.deepEqual(pg.songs, [], 'the tap that silences asked for a song');
  await sit(pg); await pg.touchscreen.tap(195, 300);
  assert.ok(await silent(pg), 'a later tap started the music');
  await pg.tap('#sound'); await playing(pg);
  await pg.context().close();
});

test('CA-89: the tune of the finished hair is alone; the music comes back by itself, or at once for who leaves', async () => {
  const pg = await open(); await sit(pg); await playing(pg); await combed(pg);
  await pg.tap('#done'); await stopped(pg);
  assert.ok((await pg.evaluate(() => window.__studio.sound())).heard.includes('finished-tune'));
  assert.ok(await silent(pg, 4000), 'music over the tune');
  await playing(pg);
  await pg.tap('#more'); await pg.tap('#done'); await stopped(pg);
  await pg.tap('#more'); await pg.waitForFunction(() => !window.Trilha._audio.paused, null, { timeout: 1000 });
  await pg.waitForTimeout(5500); assert.ok((await music(pg)).on);
  await pg.tap('#done'); await stopped(pg); await pg.tap('#sound');      // silenced during the tune: the music does not come back
  assert.ok(await silent(pg, 5800), 'the end of the tune turned the music on for who had silenced it');
  await pg.context().close();
});

test('CA-90: away from the screen, silence; back, the music goes on, unless it was silenced', async () => {
  const pg = await open(); await sit(pg); await playing(pg);
  await away(pg, true); await stopped(pg); const at = (await music(pg)).time;
  await away(pg, false); await playing(pg); assert.ok((await music(pg)).time >= at, 'the song began again');
  await pg.tap('#sound'); await stopped(pg); await away(pg, true); await away(pg, false);
  assert.ok(await silent(pg));
  await pg.context().close();
});

test('CA-91: the credit is whole on the choosing screen, touches nothing and takes no tap; elsewhere nothing of the player shows', async () => {
  for (const [width, height] of [[320, 568], [390, 844], [568, 320], [844, 390]]) {
    const pg = await open({ viewport: { width, height } }), size = width + 'x' + height;
    const look = () => pg.evaluate(() => {
      const box = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
      const seen = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0;
      const n = document.querySelector('.trilha .tr-nome');
      return { line: seen(n) ? box(n) : null, cut: !!n && n.scrollWidth > n.clientWidth, text: n ? n.textContent : '', buttons: [...document.querySelectorAll('.trilha button')].filter(seen).length,
        others: [...document.querySelectorAll('.client-card, #draw, .dot, #sound, #entry, .bolinho-nav')].filter(seen).map(box),
        hit: seen(n) ? !!document.elementFromPoint((box(n).l + box(n).r) / 2, (box(n).t + box(n).b) / 2).closest('.trilha') : false };
    });
    const whole = async when => {
      const s = await look();
      assert.ok(s.line, size + ': no credit ' + when);
      assert.ok(s.line.l >= 0 && s.line.t >= 0 && s.line.r <= width && s.line.b <= height && !s.cut, size + ': the credit is cut ' + when + ' ' + JSON.stringify(s.line));
      for (const o of s.others) assert.ok(s.line.r <= o.l || o.r <= s.line.l || s.line.b <= o.t || o.b <= s.line.t, size + ': the credit is over something ' + JSON.stringify([s.line, o]));
      assert.equal(s.hit, false, size + ': the credit takes the tap'); assert.equal(s.buttons, 0, size + ': buttons of the player');
      return s;
    };
    await pg.tap('.dot'); await playing(pg);
    assert.match((await whole('at once')).text, /Kevin MacLeod.*CC BY 4\.0/);
    await pg.waitForTimeout(5400);                          // the shared player folds itself after 5 s: the credit stays
    const longest = lists().songs.map(s => '🎵 ' + s.t + ' · ' + s.au + ' · ' + s.lic + ' ').sort((a, b) => b.length - a.length)[0];
    await pg.evaluate(t => { document.querySelector('.trilha .tr-nome').textContent = t; }, longest);
    await whole('after 5 s, with the longest name');
    await sit(pg); let s = await look(); assert.equal(s.line, null, size + ': credit in the salon'); assert.equal(s.buttons, 0);
    await combed(pg); await pg.tap('#done'); s = await look(); assert.equal(s.line, null, size + ': credit in the reveal'); assert.equal(s.buttons, 0);
    await pg.context().close();
  }
});

test('CA-92: without internet the favourite kept on the device plays', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', hasTouch: true, serviceWorkers: 'block' });
  const first = await open({ context: ctx }); await sit(first); await playing(first);
  await until(first, async () => !!(await (await caches.open('bolinho-musicas')).match(window.Trilha.offline.FAVORITAS.peluqueria)), null, 8000, 'the favourite was not kept on the device');
  const pg = await open({ context: ctx, init: () => Object.defineProperty(navigator, 'onLine', { get: () => false }) });
  await sit(pg); await playing(pg);
  assert.match((await music(pg)).src, /^blob:/); assert.deepEqual(pg.songs, []);
  await ctx.close();
});

test('CA-92: without internet and without the favourite, silence, even when the device has other songs', async () => {
  const pg = await open({ init: () => Object.defineProperty(navigator, 'onLine', { get: () => false }) });   // the server answers, as the copy kept by the game's sw.js does
  await sit(pg); await pg.touchscreen.tap(195, 300);
  assert.ok(await silent(pg, 1500), 'a song that is not the favourite plays without internet');
  assert.deepEqual(pg.errors, []); await pg.context().close();
});

test('CA-94: a device without audio, which has no sound button, has no music', async () => {
  const pg = await open({ init: () => { delete window.AudioContext; delete window.webkitAudioContext; } });
  assert.equal(await pg.isVisible('#sound'), false);
  await sit(pg); await pg.touchscreen.tap(195, 300);
  assert.ok(await silent(pg)); assert.deepEqual(pg.songs, []);
  await pg.context().close();
});

test('CA-95: who turned the sound off in the falling-items game finds the haircut silent, and turns it on there', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', hasTouch: true, serviceWorkers: 'block' });
  const pg = await ctx.newPage(); pg.songs = [];
  await pg.goto(game); await pg.waitForSelector('#btCortar');
  const press = () => pg.evaluate(() => document.getElementById('btSom').click());   // the button is on the screen of the round
  const cut = async () => { await Promise.all([pg.waitForURL(/\/estudio\//), pg.tap('#btCortar')]); await pg.waitForSelector('.client-card', { state: 'visible' }); };
  await press(); await cut();
  pg.on('request', q => { if (SONG.test(q.url())) pg.songs.push(q.url()); });
  await pg.tap('.client-card'); assert.ok(await silent(pg)); assert.deepEqual(pg.songs, []);
  await pg.tap('#sound'); await playing(pg);                // turned on here, it stays on when coming again
  await pg.goto(game); await cut(); await pg.tap('.client-card'); await playing(pg);
  await pg.tap('#sound'); await stopped(pg);
  await pg.goto(game); await press(); await cut(); await pg.tap('.client-card'); await playing(pg);   // turned on again in the game (it was still off there): on here too
  await ctx.close();
});

test('CA-93: without the player, or without the songs, the play is the same and nothing fails', async () => {
  for (const block of ['**/trilha.js', '**/musicas/*.mp3']) {
    const pg = await open({ block }); await sit(pg);
    await pg.tap('[data-tool="comb"]'); await pg.touchscreen.tap(195, 300); await pg.tap('#putaway'); await combed(pg);
    await pg.tap('#sound'); await pg.tap('#sound'); await pg.tap('#done');
    assert.equal(await pg.evaluate(() => window.__studio.screen()), 'reveal');
    await pg.tap('#next'); assert.equal(await pg.evaluate(() => window.__studio.screen()), 'pick');
    assert.deepEqual(pg.errors, [], block); await pg.context().close();
  }
});
