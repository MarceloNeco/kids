// Bolinho FM: finding and choosing songs (spec docs/specs/bolinho-fm-navegacao.md, CA-1 to CA-18).
// From the repository root: node --test teste/bolinho-fm.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const CAT = JSON.parse(fs.readFileSync(path.join(root, 'musicas/catalogo.json'), 'utf8')).songs;
const LISTS = require('./listas-musica.js');
const ID = {}; for (const s of CAT) ID['/kids/' + s.file] = s.id;
const ALL = new Set(Object.values(LISTS).flatMap((f) => f()).map((f) => ID['/kids/' + f]));
// sung = has a voice (voz: true in the game, what the library reads too); a song made by us may be only instrumental
const VOICE = [...fs.readFileSync(path.join(root, 'purpurina-nova/som.js'), 'utf8').matchAll(/url: '(musicas\/[^']+\.mp3)'[^}]*voz: true/g)].map((m) => 'purpurina-nova/' + m[1]);
const SUNG = CAT.filter((s) => VOICE.includes(s.file)).map((s) => s.id);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
let srv, base, browser;
test.before(async () => {
  srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, ''); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); base = 'http://127.0.0.1:' + srv.address().port + '/kids/';
  browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

async function shelf(o) {
  o = Object.assign({ w: 390, h: 844, lang: 'pt', radio: false }, o);
  const ctx = await browser.newContext({ viewport: { width: o.w, height: o.h }, hasTouch: o.w < 1000, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => {
    localStorage.setItem('bolinho:idioma', o.lang); localStorage.setItem('bolinho:novidades-ocultas', '["*"]'); if (!o.radio) localStorage.setItem('bolinho:radio:pausado', '1');
    window.__sounds = []; const A = window.Audio; window.Audio = function () { const a = new A(...arguments); window.__sounds.push(a); return a; };
  }, o);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(); pg.errors = []; pg.on('pageerror', (e) => pg.errors.push(e.message)); pg.done = async () => { assert.deepStrictEqual(pg.errors, []); await ctx.close(); };
  await pg.goto(base); await pg.waitForSelector('.radio');
  return pg;
}
const open = async (pg) => { await pg.click('#btBiblioteca'); await pg.waitForSelector('.bib:not([hidden]) .bib-abas'); };
const tab = (pg, v) => pg.click('.bib-abas [data-vista="' + v + '"]');
const songs = (pg) => pg.$$eval('.bib li[data-a]', (l) => l.map((x) => x.getAttribute('data-a')));
const game = async (pg, id) => { if (!(await pg.$('.bib-jogos'))) await tab(pg, 'jogo'); await pg.click('.bib-jogos [data-ver="' + id + '"]'); };
// how many songs are whole on the screen, between the buttons at the top and the bar at the bottom
const inSight = (pg) => pg.evaluate(() => { const top = document.querySelector('.bib-abas').getBoundingClientRect().bottom, bar = document.querySelector('.bib-agora'), low = bar && !bar.hidden ? bar.getBoundingClientRect().top : innerHeight; return [...document.querySelectorAll('.bib li[data-a]')].filter((l) => { const r = l.getBoundingClientRect(); return r.top >= top - 1 && r.bottom <= low + 1; }).map((l) => l.getAttribute('data-a')); });
const screens = (pg) => pg.evaluate(() => { const b = document.querySelector('.bib'); return b.scrollHeight / b.clientHeight; });
const playing = (pg) => pg.$eval('.bib-agora b', (b) => b.textContent);

test('CA-1 opens on the sung songs, at least 4 of them in sight', async () => {
  const pg = await shelf(); await open(pg);
  assert.strictEqual(await pg.getAttribute('.bib-abas [data-vista="cantadas"]', 'aria-pressed'), 'true');
  assert.deepStrictEqual((await songs(pg)).map((a) => ID[a]).sort(), SUNG.slice().sort()); assert.strictEqual(SUNG.length, 10);
  assert.ok((await inSight(pg)).length >= 4, 'in sight: ' + (await inSight(pg)).length);
  await pg.done();
});
test('CA-2 Purpurina Nova Era in two taps, with a sung song in sight', async () => {
  const pg = await shelf(); await open(pg); await tab(pg, 'jogo');
  const r = await pg.$eval('.bib-jogos [data-ver="purpurina-nova"]', (e) => { const c = e.getBoundingClientRect(); return [c.top, c.bottom, innerHeight]; });
  assert.ok(r[0] >= 0 && r[1] <= r[2], 'the game is in sight without scrolling: ' + r);
  await pg.click('.bib-jogos [data-ver="purpurina-nova"]');
  const first = (await songs(pg))[0]; assert.ok(SUNG.includes(ID[first]), first); assert.ok((await inSight(pg)).includes(first));
  assert.match(await pg.textContent('.bib-cab b'), /Purpurina Nova Era/);
  await pg.click('.bib-cab button'); assert.ok(await pg.isVisible('.bib-jogos'), 'Outro jogo goes back to the games');
  await pg.click('.bib-jogos [data-ver="vruuum"]'); await tab(pg, 'jogo'); assert.ok(await pg.isVisible('.bib-jogos'), 'and so does Por jogo');
  await pg.done();
});
test('CA-3 and CA-4 no song twice in any list, nothing left out, and short lists', async () => {
  const pg = await shelf(); await open(pg); const sizes = {};
  const check = async (name, max) => { const l = (await songs(pg)).map((a) => ID[a]); assert.strictEqual(new Set(l).size, l.length, name + ': repeated song'); sizes[name] = +(await screens(pg)).toFixed(1); assert.ok(sizes[name] <= max, name + ': ' + sizes[name] + ' screens'); return l; };
  await check('sung', 2); await tab(pg, 'todas');
  assert.deepStrictEqual((await check('all', 10)).sort(), [...ALL].sort());
  for (const g of Object.keys(LISTS)) { await game(pg, g); const l = await check(g, 6); assert.deepStrictEqual(l.sort(), [...new Set(LISTS[g]().map((f) => ID['/kids/' + f]))].sort(), g); }
  assert.ok(!/purpurina\b/.test(await pg.evaluate(() => { document.querySelector('.bib-abas [data-vista="jogo"]').click(); return document.querySelector('.bib-jogos').textContent; })), 'every game has its real name');
  console.log('screens', JSON.stringify(sizes)); await pg.done();
});
test('CA-5 the three buttons stay in sight, and a new list starts from its beginning', async () => {
  const pg = await shelf(); await open(pg); await tab(pg, 'todas');
  await pg.evaluate(() => { document.querySelector('.bib').scrollTop = 4000; }); await pg.waitForTimeout(100);
  const c = await pg.evaluate(() => { const a = document.querySelector('.bib-abas').getBoundingClientRect(), t = document.querySelector('.bib-topo').getBoundingClientRect(); return [t.top, t.bottom, a.top, a.bottom]; });
  assert.ok(Math.abs(c[2] - c[1]) <= 2 && c[3] < 200, 'stuck under the title: ' + c);
  await tab(pg, 'cantadas'); const first = (await songs(pg))[0]; assert.ok((await inSight(pg)).includes(first));
  await pg.done();
});
test('CA-6 the search ignores accents and finds by song, author and game', async () => {
  const pg = await shelf(); await open(pg); await tab(pg, 'todas'); const find = async (q) => { await pg.fill('.bib-busca', q); return pg.$$eval('.bib li[data-a] b', (l) => l.map((x) => x.textContent)); };
  assert.deepStrictEqual(await find('verao que'), ['Verão Que Não Acaba']);
  assert.ok((await find('holizna')).length >= 3); const era = await find('nova era'); assert.ok(era.includes('Paper Crown') && era.length < 60);
  assert.deepStrictEqual(await find('zzzz'), []); assert.match(await pg.textContent('.bib-lista'), /Nenhuma música com/);
  await pg.fill('.bib-busca', ''); assert.strictEqual((await songs(pg)).length, ALL.size); assert.ok(await pg.$eval('.bib-busca', (e) => document.activeElement === e), 'keeps the keyboard');
  await pg.done();
});
test('CA-7 the next song follows, and the bar at the bottom shows, pauses and changes', async () => {
  const pg = await shelf(); await open(pg); const names = await pg.$$eval('.bib li[data-a] b', (l) => l.map((x) => x.textContent));
  assert.ok(await pg.isHidden('.bib-agora'), 'nothing played yet: no bar');
  await pg.click('.bib li >> nth=1 >> .nm'); await pg.waitForSelector('.bib li.toca'); assert.strictEqual(await playing(pg), names[1]);
  const end = () => pg.evaluate(() => { const a = window.__sounds.find((x) => !x.paused); a.dispatchEvent(new Event('ended')); });
  await end(); await pg.waitForFunction((n) => document.querySelector('.bib-agora b').textContent === n, names[2]); await pg.waitForFunction(() => document.querySelectorAll('.bib li')[2].classList.contains('toca'));
  await tab(pg, 'todas'); assert.strictEqual(await playing(pg), names[2]); assert.ok(await pg.evaluate(() => window.__sounds.some((x) => !x.paused)), 'still playing');
  await pg.click('.bib-agora [data-faz="prox"]'); await pg.waitForFunction((n) => document.querySelector('.bib-agora b').textContent === n, names[3]);   // the list where it was chosen, not the one on the screen
  await pg.click('.bib-agora [data-faz="ant"]'); await pg.waitForFunction((n) => document.querySelector('.bib-agora b').textContent === n, names[2]);
  await pg.waitForFunction(() => window.__sounds.some((x) => !x.paused)); await pg.click('.bib-agora [data-faz="toca"]'); await pg.waitForFunction(() => window.__sounds.every((x) => x.paused));
  await pg.done();
});
test('CA-8 with the shelf radio on, the bar shows its song, and tapping that song pauses it', async () => {
  const pg = await shelf({ radio: true }); await pg.waitForFunction(() => BolinhoRadio.audio && !BolinhoRadio.audio.paused, null, { timeout: 8000 }); await open(pg);
  const name = await pg.evaluate(() => BolinhoRadio.musica().t); assert.strictEqual(await playing(pg), name);
  await tab(pg, 'todas'); await pg.fill('.bib-busca', name); assert.ok(await pg.$('.bib li.toca'), 'marked in the list');
  await pg.click('.bib li.toca .tocar'); await pg.waitForFunction(() => window.__sounds.every((x) => x.paused));
  await pg.click('.bib-agora [data-faz="toca"]'); await pg.waitForFunction(() => !BolinhoRadio.audio.paused);
  await pg.click('.bib-agora [data-faz="prox"]'); await pg.waitForFunction((n) => { const b = document.querySelector('.bib-agora b').textContent; return b !== n && b === BolinhoRadio.musica().t; }, name);
  await pg.done();
});
test('CA-14 on a computer, the search takes spaces and the keyboard works the buttons', async () => {
  const pg = await shelf({ w: 1366, h: 768 }); await open(pg); await tab(pg, 'todas'); const url = pg.url();
  await pg.click('.bib-busca'); await pg.keyboard.type('nova era', { delay: 30 }); await pg.waitForTimeout(400);
  assert.strictEqual(pg.url(), url, 'still on the shelf'); assert.strictEqual(await pg.inputValue('.bib-busca'), 'nova era');
  assert.ok((await pg.$$eval('.bib li b', (l) => l.map((x) => x.textContent))).includes('Paper Crown'));
  await pg.keyboard.press('ArrowLeft'); await pg.keyboard.type('x'); assert.strictEqual(await pg.inputValue('.bib-busca'), 'nova erxa', 'the arrows move the cursor');
  await pg.focus('.bib-abas [data-vista="jogo"]'); await pg.keyboard.press('Enter'); await pg.waitForSelector('.bib-jogos', { timeout: 3000 });
  await pg.click('.bib-x'); await pg.keyboard.press('ArrowDown'); assert.ok(await pg.evaluate(() => document.activeElement.classList.contains('c-jogar')), 'closed: the arrows are the shelf\'s again');
  await pg.done();
});
test('CA-13 without internet, the warning stays when the list changes', async () => {
  const pg = await shelf(); await open(pg); await pg.context().setOffline(true); await pg.click('.bib li .tocar');
  const warned = () => pg.waitForFunction(() => /precisa de internet/.test(document.querySelector('.bib-agora').textContent) && /precisa de internet/.test(document.querySelector('.bib li.vez').textContent), null, { timeout: 5000 });
  await warned(); await tab(pg, 'todas'); await tab(pg, 'cantadas'); await warned();
  await pg.done();
});
for (const lang of ['pt', 'en', 'es']) test('CA-10 ' + lang + ': fits from 320 to 1366 px, upright and lying down', async () => {
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [800, 1280], [1366, 768]]) {
    const pg = await shelf({ lang, w, h }); await open(pg);
    for (const v of ['cantadas', 'todas', 'jogo', 'peluqueria', 'purpurina-nova']) {
      if (v === 'peluqueria' || v === 'purpurina-nova') await game(pg, v); else { await tab(pg, v); if (v === 'jogo' && !(await pg.$('.bib-jogos'))) await tab(pg, v); }
      if (v === 'cantadas') await pg.evaluate(() => { const b = document.querySelector('.bib-agora'); if (b.hidden) document.querySelector('.bib li .tocar').click(); });
      const bad = await pg.evaluate(() => {
        const b = document.querySelector('.bib'), out = []; if (b.scrollWidth > b.clientWidth) out.push('scrolls sideways');
        for (const e of b.querySelectorAll('button,input')) { const r = e.getBoundingClientRect(); if (!r.width || e.closest('.bib-dj')) continue; if (r.height < 43.5 || r.width < 43.5) out.push('small ' + e.className + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); if (r.left < -1 || r.right > innerWidth + 1) out.push('cut ' + e.className); }
        for (const e of b.querySelectorAll('.bib-abas button span,.bib-jogos button span,.bib-cab b,.bib-cab button,.liga')) if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push('text cut ' + e.textContent);
        return [...new Set(out)];
      });
      assert.deepStrictEqual(bad, [], w + 'x' + h + ' ' + v);
    }
    await pg.done();
  }
});
test('CA-11 on the shelf, the name of the song opens Bolinho FM', async () => {
  const pg = await shelf(); await pg.click('.radio .r-lista'); await pg.waitForSelector('.bib:not([hidden]) .bib-abas');
  await pg.goBack(); assert.ok(await pg.isHidden('.bib')); await pg.done();
});
for (const lang of ['pt', 'en', 'es']) test('CA-15 ' + lang + ': the name on the radio bar is whole on phones', async () => {
  for (const w of [320, 360, 390]) {
    const pg = await shelf({ lang, w, h: 700 }), bad = [];
    const cut = async (what) => { const r = await pg.evaluate(() => { const t = document.querySelector('.r-titulo'), b = document.querySelector('.radio'); return { t: t.textContent, cut: t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1, h: b.offsetHeight, small: [...b.querySelectorAll('.r-ant,.r-play,.r-prox,.r-clipe')].filter((x) => x.offsetWidth < 44 || x.offsetHeight < 44).length }; });
      if (r.cut || r.h > 90 || r.small) bad.push(what + ' ' + JSON.stringify(r)); };
    await pg.waitForFunction(() => /FM/.test(document.querySelector('.r-titulo').textContent)); await pg.waitForTimeout(300); await cut('stopped');
    const names = await pg.$$eval('.r-bolinhas button', (l) => l.map((x) => x.getAttribute('aria-label').replace(/^\d+: /, ''))); assert.strictEqual(names.length, 20);
    for (const n of names) { await pg.evaluate((n) => { document.querySelector('.r-titulo').textContent = n; }, n); await cut(n); }
    assert.deepStrictEqual(bad, [], w + ' px'); await pg.done();
  }
});
// ---------- songs kept on the device ----------
const DRAWER = 'purpurinanova-musicas-v1';
const kept = (pg, drawer) => pg.evaluate((n) => caches.open(n).then((c) => c.keys()).then((l) => l.map((r) => new URL(r.url).pathname)), drawer);
const keptAll = async (pg, drawer, n) => { for (let i = 0; i < 120; i++) { if ((await kept(pg, drawer)).length === n) return; await pg.waitForTimeout(500); } assert.fail(drawer + ': ' + (await kept(pg, drawer)).length + ' of ' + n); };
const sungFiles = CAT.filter((s) => SUNG.includes(s.id) && /^purpurina-nova\//.test(s.file)).map((s) => '/kids/' + s.file).sort();
test('CA-16 "Guardar todos" keeps the sung songs too, in the drawer the game already uses', async () => {
  assert.ok(fs.readFileSync(path.join(root, 'purpurina-nova/sw.js'), 'utf8').includes("CACHE_NOVAS = '" + DRAWER + "'"), 'same drawer as the game');
  const pg = await shelf(); await pg.click('#todos button.forte');
  await pg.waitForFunction(() => /10 de 10 cantadas/.test(document.querySelector('#todos .st').textContent), null, { timeout: 90000 });
  assert.match(await pg.textContent('#todos .st'), /20 de 20 músicas favoritas guardadas/);
  assert.deepStrictEqual((await kept(pg, DRAWER)).sort(), sungFiles); assert.strictEqual(sungFiles.length, 10);
  assert.strictEqual((await kept(pg, 'bolinho-musicas')).length, 20, 'no second copy of the sung ones');
  // opening again: the panel says how many songs play without internet (the games are made to look saved)
  await pg.addInitScript(() => { navigator.serviceWorker.getRegistrations = () => Promise.resolve([...document.querySelectorAll('.card[data-sw]')].map((c) => ({ scope: new URL(c.getAttribute('data-sw').replace(/[^\/]*$/, ''), location.href).href, active: {} })).concat({ scope: new URL('./', location.href).href, active: {} })); });   // active: a game counts as kept only when its keeper is active (docs/specs/estante-pronto-sem-internet.md, RN-2)
  await pg.evaluate(() => caches.open('made-to-look-saved').then((c) => Promise.all([...document.querySelectorAll('.card[data-sw]')].map((k) => c.put(new URL(k.getAttribute('data-sw').replace(/[^\/]*$/, ''), location.href).href, new Response('page'))))));   // and its page is on the device
  await pg.evaluate(() => caches.open('dgo-kids-v0').then((c) => Promise.all([new URL('./', location.href).href, ...[...document.querySelectorAll('script[src], link[rel="stylesheet"]')].map((x) => (x.src || x.href).split('?')[0])].map((u) => c.put(u, new Response('x'))))));   // and so is the shelf
  await pg.reload(); await pg.waitForFunction(() => /30 músicas/.test(document.querySelector('#todos .st').textContent), null, { timeout: 10000 });
  await pg.done();
});
test('CA-17 on mobile data the sung songs do not download by themselves', async () => {
  for (const type of ['cellular', 'wifi']) {
    const pg = await shelf(); await pg.addInitScript((type) => { localStorage.setItem('bolinho:guardar-todos', '1'); Object.defineProperty(navigator, 'connection', { value: { type, saveData: false } }); }, type);
    await pg.reload(); await keptAll(pg, 'bolinho-musicas', 20);
    if (type === 'wifi') await keptAll(pg, DRAWER, 10);
    else { await pg.waitForTimeout(3000); assert.deepStrictEqual(await kept(pg, DRAWER), []); }
    await pg.done();
  }
});
test('CA-18 without internet, plays what is on the device: the sung ones, one after the other, and a song kept by a game', async () => {
  const pg = await shelf(); await open(pg);
  const race = CAT.find((s) => s.file === 'vruuum/musicas/lava.mp3');
  await pg.evaluate(async ([drawer, sung, race]) => {
    const put = async (n, u) => { u = new URL(u, location.href).href; await (await caches.open(n)).put(u, await fetch(u)); };
    for (const u of sung) await put(drawer, u); await put('vruuum-musicas-v1', race);
  }, [DRAWER, sungFiles, '/kids/' + race.file]);
  await pg.context().setOffline(true);
  const sounds = () => pg.waitForFunction(() => window.__sounds.some((a) => !a.paused && a.currentTime > 0 && a.src.startsWith('blob:')) && !/precisa de internet/.test(document.querySelector('.bib-agora').textContent), null, { timeout: 8000 });
  await pg.click('.bib li .tocar'); await sounds(); const one = await playing(pg);
  await pg.evaluate(() => { const a = window.__sounds.find((a) => !a.paused); a.currentTime = a.duration - 0.3; });
  await pg.waitForFunction((n) => document.querySelector('.bib-agora b').textContent !== n, one, { timeout: 8000 }); await sounds();
  await tab(pg, 'todas'); await pg.fill('.bib-busca', race.title); await pg.click('.bib li .tocar'); await sounds(); assert.strictEqual(await playing(pg), race.title);
  await pg.done();
});
