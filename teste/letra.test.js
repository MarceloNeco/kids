// The lyrics screen of the sung songs (spec docs/specs/letra-cantadas.md, CA-1 to CA-13).
// From the repository root: node --test teste/letra.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const CAT = JSON.parse(read('musicas/catalogo.json')).songs;
// sung = has a voice (voz: true in the game, what the library reads too); a song made by us may be only instrumental
const VOICE = [...read('purpurina-nova/som.js').matchAll(/url: '(musicas\/[^']+\.mp3)'[^}]*voz: true/g)].map((m) => 'purpurina-nova/' + m[1]);
const SUNG = CAT.filter((s) => VOICE.includes(s.file));
const LYRICS = fs.existsSync(path.join(root, 'letras.js')) ? new Function('window', read('letras.js') + ';return window.BolinhoLetras')({}) : {};
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const SHOTS = process.env.SHOTS;   // folder for pictures, only when somebody wants to look
let srv, base, browser;
test.before(async () => {
  srv = http.createServer((q, r) => {   // with byte ranges, like the site: without them a song cannot jump
    let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, ''); if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : size - 1, h = { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 };
    if (m) h['Content-Range'] = 'bytes ' + a + '-' + b + '/' + size;
    r.writeHead(m ? 206 : 200, h); fs.createReadStream(f, { start: a, end: b }).pipe(r);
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
    window.__sounds = []; const A = window.Audio; window.Audio = function () { const a = new A(...arguments); a.muted = true; window.__sounds.push(a); return a; };
    window.__locks = 0; Object.defineProperty(navigator, 'wakeLock', { value: { request: () => { window.__locks++; let on = true; return Promise.resolve({ addEventListener() {}, release: () => { if (on) { on = false; window.__locks--; } return Promise.resolve(); } }); } } });
  }, o);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const pg = await ctx.newPage(); pg.errors = []; pg.on('pageerror', (e) => pg.errors.push(e.message)); pg.done = async () => { assert.deepStrictEqual(pg.errors, []); await ctx.close(); };
  await pg.goto(base); await pg.waitForSelector('.radio');
  return pg;
}
const library = async (pg) => { await pg.click('#btBiblioteca'); await pg.waitForSelector('.bib:not([hidden]) .bib-abas'); };
const isOn = (pg) => pg.waitForFunction(() => window.__sounds.some((a) => !a.paused && a.currentTime > 0), null, { timeout: 10000 });
const play = async (pg, id) => { await pg.click('.bib li[data-id="' + id + '"] .tocar'); await isOn(pg); };
const lyrics = async (pg, id) => { await library(pg); await play(pg, id); await pg.click('.bib-agora [data-faz="letra"]', { timeout: 3000 }); await pg.waitForSelector('.let:not([hidden])', { timeout: 3000 }); };
const act = (pg, what) => pg.click('.let [data-let="' + what + '"]');
const title = (pg) => pg.textContent('.let-nome b');
const titleIsNot = (pg, t) => pg.waitForFunction((t) => document.querySelector('.let-nome b').textContent !== t, t, { timeout: 8000 });
// stops the song at an exact second and waits for the screen to follow
const at = async (pg, t) => { await pg.evaluate((t) => new Promise((ok) => { const a = window.__sounds.find((x) => x.currentSrc && /purpurina-nova|blob:/.test(x.currentSrc)); a.pause(); a.addEventListener('seeked', () => requestAnimationFrame(() => requestAnimationFrame(ok)), { once: true }); a.currentTime = t; }), t); };
const state = (pg) => pg.evaluate(() => { const v = document.querySelector('.let-corpo .vez'), lit = (e) => [...e.querySelectorAll('.ja')].map((x) => x.textContent.trim()).join(' '); const sung = (e) => { const c = e.cloneNode(true); c.querySelectorAll('small').forEach((x) => x.remove()); return c.textContent.trim(); }, small = (e) => { const s = e && e.querySelector('small'); return s ? s.textContent : ''; }; return { topSmall: small(document.querySelector('.let-verso')), small: small(v), top: sung(document.querySelector('.let-verso')), topLit: lit(document.querySelector('.let-verso')), line: v && sung(v), lit: v && lit(v), i: v && +v.getAttribute('data-i') }; });
const nowPlaying = (pg) => pg.evaluate(() => window.__sounds.filter((a) => !a.paused).length);

test('CA-1 the ten sung songs have lyrics, in order and inside the song', () => {
  assert.strictEqual(SUNG.length, 10); assert.deepStrictEqual(Object.keys(LYRICS).sort(), SUNG.map((s) => s.id).sort());
  let all = 0, words = 0;
  for (const s of SUNG) {
    const l = LYRICS[s.id].lines; assert.ok(l.length >= 18, s.id); assert.ok(fs.existsSync(path.join(root, 'purpurina-nova/fundos', LYRICS[s.id].scene + '.webp')), s.id); assert.match(LYRICS[s.id].lang, /^(pt|en)$/);
    l.forEach(([t, w, text], i) => {
      assert.ok(t >= 0 && t < s.durationS && (!i || t > l[i - 1][0]), s.id + ' ' + t); all++;
      if (!w) return; words++;
      assert.strictEqual(w.length, text.split(' ').length, text); assert.strictEqual(w[0], 0); w.forEach((x, k) => assert.ok(!k || x >= w[k - 1], text));
      assert.ok(t + w[w.length - 1] < (l[i + 1] ? l[i + 1][0] : s.durationS) + 0.01, s.id + ': ' + text);
    });
  }
  assert.ok(words / all >= 0.8, words + ' of ' + all);
});
test('CA-2 the button is there for a sung song, from the page or by the name, and not for an instrumental one', async () => {
  const pg = await shelf(); await lyrics(pg, 'paper-crown'); assert.strictEqual(await title(pg), 'Paper Crown');
  await act(pg, 'fechar'); assert.ok(await pg.isHidden('.let')); await pg.click('.bib-agora b'); assert.ok(await pg.isVisible('.let'), 'the name opens it too'); await act(pg, 'fechar');
  await pg.click('.bib-abas [data-vista="todas"]'); await play(pg, 'lava'); assert.ok(await pg.isHidden('.bib-agora [data-faz="letra"]')); await pg.click('.bib-agora b'); assert.ok(await pg.isHidden('.let'));
  await pg.done();
});
for (const half of [0, 1]) test('CA-3 the right line and the right words at five moments of each song, part ' + (half + 1), async () => {
  const pg = await shelf(); await library(pg);
  for (const s of SUNG.filter((_, i) => i % 2 === half)) {
    await play(pg, s.id); await pg.click('.bib-agora [data-faz="letra"]', { timeout: 3000 });
    const l = LYRICS[s.id].lines, some = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (l.length - 1)));
    for (const i of some) {
      const [t, w, text] = l[i], k = w ? Math.floor(w.length / 2) : 0, when = t + (w ? w[k] + 0.05 : 0.3);
      await at(pg, when); const r = await state(pg), lit = w ? text.split(' ').filter((_, j) => w[j] <= w[k] + 0.2).join(' ') : text;
      assert.strictEqual(r.i, i, s.id + ' ' + when + ' ' + JSON.stringify(r)); assert.strictEqual(r.line, text); assert.strictEqual(r.top, text);
      assert.ok(r.lit === lit || (w && text.startsWith(r.lit) && r.lit.split(' ').length > k), s.id + ' ' + when + ': "' + r.lit + '" x "' + lit + '"'); assert.strictEqual(r.topLit, r.lit);
      await pg.waitForFunction(() => { const v = document.querySelector('.let-corpo .vez').getBoundingClientRect(), c = document.querySelector('.let-corpo').getBoundingClientRect(); return v.top >= c.top - 1 && v.bottom <= c.bottom + 1; }, null, { timeout: 3000 });
    }
    await act(pg, 'fechar'); await pg.waitForFunction(() => !(history.state && history.state.bolinhoLetra));
  }
  await pg.done();
});
test('CA-4 a stretch with no singing shows a note, and no line stays lit', async () => {
  const pg = await shelf(); await lyrics(pg, 'confetti-sky');
  for (const t of [2, 100, 120]) { await at(pg, t); const r = await state(pg); assert.match(r.top, /♪/, t + ' ' + JSON.stringify(r)); assert.strictEqual(r.line, null, String(t)); }
  await at(pg, 7.6); assert.match((await state(pg)).top, /^Saturday/); await pg.done();
});
test('CA-5 a tap on a line goes to it, and so does the bar', async () => {
  const pg = await shelf(); await lyrics(pg, 'brilha-mais-alto'); await at(pg, 5); const l = LYRICS['brilha-mais-alto'].lines;
  await pg.click('.let-corpo [data-i="3"]'); await pg.waitForFunction((t) => window.__sounds.some((a) => !a.paused && Math.abs(a.currentTime - t) < 1.5), l[3][0], { timeout: 5000 });
  assert.strictEqual((await state(pg)).i, 3);
  const b = await (await pg.$('.let-barra')).boundingBox(); await pg.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await pg.waitForFunction(() => window.__sounds.some((a) => Math.abs(a.currentTime - a.duration / 2) < 4), null, { timeout: 5000 });
  assert.match(await pg.textContent('.let-tempo'), /^1:0\d2:15$/); await pg.done();
});
test('CA-6 scrolling with the finger holds the lyrics, then they come back by themselves', async () => {
  // 640 px tall: the test browser drops what is simulated below its own window
  const pg = await shelf({ h: 640 }); await lyrics(pg, 'verao-que-nao-acaba'); await pg.waitForTimeout(400); const top = () => pg.$eval('.let-corpo', (e) => e.scrollTop), behind = await pg.$eval('.bib', (e) => e.scrollTop);
  const b = await (await pg.$('.let-corpo')).boundingBox(), c = await pg.context().newCDPSession(pg), touch = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 190, y: Math.round(y) }] : [] });
  await touch('touchStart', b.y + 180); for (let k = 1; k <= 10; k++) { await touch('touchMove', b.y + 180 - 16 * k); await pg.waitForTimeout(16); } await touch('touchEnd');
  await pg.waitForTimeout(500); const far = await top(); assert.ok(far > 100, String(far)); await pg.waitForTimeout(1500); assert.ok(await top() > 100, 'still where the finger left it');
  await pg.waitForFunction(() => document.querySelector('.let-corpo').scrollTop < 5, null, { timeout: 7000 }); assert.strictEqual(await pg.$eval('.bib', (e) => e.scrollTop), behind, 'the page behind stays still'); await pg.done();
});
test('CA-7 next, previous and shuffle stay among the sung songs; repeat plays the same one again', async () => {
  const pg = await shelf(); await library(pg); await pg.click('.bib-abas [data-vista="todas"]'); await pg.fill('.bib-busca', 'nova era'); await play(pg, 'electric-heartbeat'); await pg.click('.bib-agora [data-faz="letra"]', { timeout: 3000 });
  const names = SUNG.map((s) => s.title), seen = [await title(pg)];
  for (let i = 0; i < 9; i++) { const t = await title(pg); await act(pg, 'prox'); await titleIsNot(pg, t); seen.push(await title(pg)); }
  assert.deepStrictEqual(seen.slice().sort(), names.slice().sort()); await act(pg, 'ant'); await titleIsNot(pg, seen[9]); assert.strictEqual(await title(pg), seen[8]);
  await act(pg, 'misturar'); assert.strictEqual(await pg.getAttribute('.let [data-let="misturar"]', 'aria-pressed'), 'true'); const mixed = [await title(pg)];
  for (let i = 0; i < 9; i++) { const t = await title(pg); await act(pg, 'prox'); await titleIsNot(pg, t); mixed.push(await title(pg)); }
  assert.deepStrictEqual(mixed.slice().sort(), names.slice().sort(), 'all of them, once each');
  await act(pg, 'repetir'); assert.strictEqual(await pg.getAttribute('.let [data-let="repetir"]', 'aria-pressed'), 'true'); await isOn(pg); const same = await title(pg);
  await pg.evaluate(() => { const a = window.__sounds.find((x) => !x.paused); a.currentTime = a.duration - 0.4; }); await pg.waitForFunction(() => window.__sounds.some((a) => !a.paused && a.currentTime > 0 && a.currentTime < 5), null, { timeout: 8000 });
  assert.strictEqual(await title(pg), same); const t = await title(pg); await act(pg, 'prox'); await titleIsNot(pg, t); assert.strictEqual(await pg.getAttribute('.let [data-let="repetir"]', 'aria-pressed'), 'false', 'repeat belongs to that song');
  await pg.done();
});
test('CA-8 from the radio: same song, same second, one sound only, and the radio is not marked as paused', async () => {
  const pg = await shelf({ radio: true }); await pg.waitForFunction(() => window.BolinhoRadio && !BolinhoRadio.audio.paused, null, { timeout: 8000 });
  for (let i = 0; i < 21 && !(await pg.evaluate((n) => n.includes(BolinhoRadio.musica().t), SUNG.map((s) => s.title))); i++) await pg.evaluate(() => document.querySelector('.radio .r-prox').click());
  const name = await pg.evaluate(() => BolinhoRadio.musica().t); await library(pg); await pg.waitForFunction(() => BolinhoRadio.audio.duration > 0, null, { timeout: 8000 });
  await pg.evaluate(() => { BolinhoRadio.audio.currentTime = 40; }); await pg.waitForFunction(() => BolinhoRadio.audio.currentTime >= 40 && !BolinhoRadio.audio.seeking);
  await pg.click('.bib-agora [data-faz="letra"]', { timeout: 3000 }); assert.strictEqual(await title(pg), name);
  await pg.waitForFunction(() => window.__sounds.some((a) => a !== BolinhoRadio.audio && !a.paused && a.currentTime > 39.5 && a.currentTime < 48), null, { timeout: 8000 });
  assert.strictEqual(await nowPlaying(pg), 1); assert.strictEqual(await pg.evaluate(() => localStorage.getItem('bolinho:radio:pausado')), null); await pg.done();
});
test('CA-9 Back and Esc close only the lyrics, the song goes on, and the clip on top goes back to the lyrics', async () => {
  const pg = await shelf(); await lyrics(pg, 'noite-de-estrelas');
  await act(pg, 'clipe'); await pg.waitForSelector('.clp.aberto'); await pg.goBack(); await pg.waitForFunction(() => !document.querySelector('.clp.aberto')); assert.ok(await pg.isVisible('.let'), 'the clip closes to the lyrics');
  await act(pg, 'clipe'); await pg.waitForSelector('.clp.aberto'); await pg.keyboard.press('Escape'); await pg.waitForFunction(() => !document.querySelector('.clp.aberto')); await pg.waitForTimeout(200); assert.ok(await pg.isVisible('.let'), 'Esc too');
  await pg.goBack(); await pg.waitForFunction(() => document.querySelector('.let').hidden); assert.ok(await pg.isVisible('.bib-abas')); assert.strictEqual(await nowPlaying(pg), 1);
  await pg.click('.bib-agora [data-faz="letra"]'); await pg.keyboard.press('Escape'); assert.ok(await pg.isHidden('.let')); await pg.waitForTimeout(300); assert.ok(await pg.isVisible('.bib-abas')); assert.strictEqual(await nowPlaying(pg), 1);
  await pg.keyboard.press('Escape'); assert.ok(await pg.isHidden('.bib')); await pg.waitForTimeout(200); assert.strictEqual(await pg.evaluate(() => !!(history.state && history.state.bolinhoBiblioteca)), false); await pg.done();
});
test('CA-10 without internet: the lyrics follow, the next song plays, the painting a game kept shows up', async () => {
  const pg = await shelf(); await library(pg);
  await pg.evaluate(async (l) => { const put = async (n, u) => { u = new URL(u, location.href).href; await (await caches.open(n)).put(u, await fetch(u)); }; for (const u of l) await put('purpurinanova-musicas-v1', u); await put('a-game', '/kids/purpurina-nova/fundos/castelo.webp'); }, SUNG.map((s) => '/kids/' + s.file));
  await pg.context().setOffline(true); await play(pg, 'paper-crown'); await pg.click('.bib-agora [data-faz="letra"]', { timeout: 3000 });
  await at(pg, 5.2); assert.match((await state(pg)).top, /^Painted the windows/); await pg.waitForFunction(() => { const i = document.querySelector('.let-fundo img'); return i.naturalWidth > 0 && i.src.startsWith('blob:'); }, null, { timeout: 5000 });
  const t = await title(pg); await act(pg, 'prox'); await titleIsNot(pg, t); await isOn(pg); assert.ok(!/precisa de internet/.test(await pg.textContent('.let'))); await pg.done();
});
for (const lang of ['pt', 'en', 'es']) test('CA-11 ' + lang + ': fits from 320 to 1366 px, upright and lying down, small and big', async () => {
  for (const [w, h] of [[320, 568], [360, 740], [390, 844], [568, 320], [844, 390], [800, 1280], [1366, 768]]) {
    const pg = await shelf({ lang, w, h }); await lyrics(pg, 'moonlight-rooftop-disco');
    for (const big of [false, true]) {
      if (big) await act(pg, 'grande');
      for (const t of [9.5, 67.6, 30, 2]) {   // two long lines, a short one and a note
        await at(pg, t); await pg.waitForTimeout(350);
        const bad = await pg.evaluate(() => {
          const L = document.querySelector('.let'), out = [], box = (e) => e.getBoundingClientRect(), seen = (e) => { const r = box(e); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden'; };
          if (L.scrollWidth > L.clientWidth + 1 || L.scrollHeight > L.clientHeight + 1) out.push('the screen scrolls');
          const parts = [...L.querySelectorAll('[data-let],.let-verso,.let-nome,.let-barra,.let-corpo')].filter(seen);
          for (const e of parts) { const r = box(e); if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push('off the screen ' + (e.dataset.let || e.className)); }
          for (const e of L.querySelectorAll('[data-let],.let-barra,.let-corpo [data-i]')) { if (!seen(e)) continue; const r = box(e); if (r.height < 43.5 || r.width < 43.5) out.push('small ' + (e.dataset.let || e.className || e.textContent) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
          parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => { if (a.contains(b) || b.contains(a)) return; const p = box(a), q = box(b), x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (x > 1 && y > 1) out.push('on top: ' + (a.dataset.let || a.className) + ' x ' + (b.dataset.let || b.className)); }));
          for (const e of L.querySelectorAll('.let-verso,.let-nome b,[data-let] span')) if (seen(e) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) && getComputedStyle(e).display !== 'inline') out.push('cut ' + e.className + ' ' + e.textContent);
          const c = box(L.querySelector('.let-corpo')); if (c.height < 110) out.push('little room for the lyrics: ' + Math.round(c.height));
          return [...new Set(out)];
        });
        if (SHOTS && (lang === 'pt' || w === 390)) await pg.screenshot({ path: path.join(SHOTS, [lang, w, h, big ? 'big' : 'small', t].join('-') + '.png') });
        assert.deepStrictEqual(bad, [], [w, h, big ? 'big' : 'small', t].join(' '));
      }
    }
    await pg.done();
  }
});
test('CA-12 the screen stays on while it plays, and may rest when paused or closed', async () => {
  const pg = await shelf(); const locks = (n) => pg.waitForFunction((n) => window.__locks === n, n, { timeout: 3000 });
  await lyrics(pg, 'main-character'); await locks(1); await act(pg, 'toca'); await locks(0); await act(pg, 'toca'); await locks(1); await act(pg, 'fechar'); await locks(0); await pg.done();
});
test('CA-13 the shelf keeps the lyrics on the device', () => {
  for (const f of ['letra.js', 'letras.js']) { assert.ok(fs.existsSync(path.join(root, f)), f); assert.ok(read('sw.js').includes("'" + f + "'"), f); }
  assert.match(read('sw.js'), /'fontes\/fredoka/);
  assert.match(read('index.html'), /letras\.js[\s\S]*letra\.js[\s\S]*biblioteca\.js/);
  for (const m of read('letra.js').matchAll(/\bT\(('[^']*'), ('[^']*')(, '[^']*')?\)/g)) assert.ok(m[3], 'T() without Spanish: ' + m[0]);
});
// the radio on a song of the kind asked, chosen with its own ⏭
const radioOn = async (pg, sung) => { await pg.waitForFunction(() => window.BolinhoRadio && !BolinhoRadio.audio.paused, null, { timeout: 8000 }); for (let i = 0; i < 21; i++) { const t = await pg.evaluate(() => BolinhoRadio.musica().t); if (SUNG.some((s) => s.title === t) === sung) return t; await pg.click('.radio .r-prox'); } };
const radioPlays = (pg) => pg.waitForFunction(() => !BolinhoRadio.audio.paused && BolinhoRadio.audio.currentTime > 0, null, { timeout: 8000 });
for (const lang of ['pt', 'en', 'es']) test('CA-15 ' + lang + ': on the first page the button is always there, clear of the bar', async () => {
  const says = { pt: ['Letra', 'Músicas com letra'], en: ['Lyrics', 'Songs with lyrics'], es: ['Letra', 'Canciones con letra'] }[lang];
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1366, 768]]) {
    const pg = await shelf({ lang, w, h, radio: true });
    for (const sung of [false, true]) {
      await radioOn(pg, sung); await pg.waitForFunction((t) => document.querySelector('.r-letra').innerText.trim() === t, says[sung ? 0 : 1], { timeout: 3000 });
      const bad = await pg.evaluate(() => { const b = document.querySelector('.r-letra').getBoundingClientRect(), r = document.querySelector('.radio').getBoundingClientRect(), out = []; if (b.height < 44 || b.width < 44) out.push('small'); if (b.left < 0 || b.top < 0 || b.right > innerWidth) out.push('off the screen'); if (b.bottom > r.top + 1) out.push('on top of the bar'); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (!e.closest('.r-letra')) out.push('covered'); return out; });
      assert.deepStrictEqual(bad, [], w + 'x' + h + ' ' + sung);
      if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, ['home', lang, w, h, sung ? 'sung' : 'other'].join('-') + '.png') });
    }
    await pg.done();
  }
});
test('CA-15 the button opens the sung songs when the song has no lyrics', async () => {
  const pg = await shelf({ radio: true }); await radioOn(pg, false); await pg.click('.r-letra'); await pg.waitForSelector('.bib:not([hidden]) .bib-abas');
  assert.strictEqual((await pg.$$('.bib li[data-a]')).length, 10); await pg.done();
});
test('CA-16 from the first page: the radio goes on by itself, only through sung songs, and Back returns there', async () => {
  const pg = await shelf({ radio: true }), names = SUNG.map((s) => s.title), name = await radioOn(pg, true); await radioPlays(pg);
  await pg.evaluate(() => { window.__starts = 0; BolinhoRadio.audio.addEventListener('loadstart', () => window.__starts++); }); await pg.click('.r-letra'); await pg.waitForSelector('.let:not([hidden])');
  assert.strictEqual(await title(pg), name); assert.ok(await pg.isHidden('.bib')); assert.strictEqual(await nowPlaying(pg), 1); assert.strictEqual(await pg.evaluate(() => window.__starts), 0, 'not started again');
  for (const go of ['prox', 'prox', 'ant', 'misturar', 'prox']) { const t = await title(pg); await act(pg, go); if (go !== 'misturar') await titleIsNot(pg, t); assert.ok(names.includes(await title(pg))); }
  for (let i = 0; i < 4; i++) { const t = await title(pg); await pg.evaluate(() => BolinhoRadio.audio.dispatchEvent(new Event('ended'))); await titleIsNot(pg, t); assert.ok(names.includes(await title(pg))); }
  await act(pg, 'clipe'); await pg.waitForSelector('.clp.aberto'); await pg.goBack(); await pg.waitForFunction(() => !document.querySelector('.clp.aberto')); assert.ok(await pg.isVisible('.let:not([hidden])'), 'the clip closes to the lyrics');
  await radioPlays(pg); const url = pg.url(); await pg.goBack(); await pg.waitForFunction(() => document.querySelector('.let:not([hidden])') === null); assert.strictEqual(pg.url(), url); assert.strictEqual(await nowPlaying(pg), 1); assert.ok(await pg.isVisible('.radio'));
  await pg.click('.r-letra'); await pg.keyboard.press('Escape'); await pg.waitForFunction(() => document.querySelector('.let:not([hidden])') === null); assert.strictEqual(await pg.evaluate(() => document.body.className.includes('bib-aberta') || document.documentElement.classList.contains('trava-fundo')), false, 'the page scrolls again');
  await pg.waitForTimeout(200); await pg.click('.radio .r-play'); await pg.waitForFunction(() => BolinhoRadio.audio.paused); await pg.click('.r-letra'); await radioPlays(pg); await pg.done();
});
test('CA-17 the name on the bar of Bolinho FM is whole on phones, also with large letters', async () => {
  const bad = [];
  for (const w of [320, 360, 390]) for (const size of [16, 19]) {
    const pg = await shelf({ w, h: 760 }); await pg.addStyleTag({ content: 'html{font-size:' + size + 'px}' }); await library(pg); await play(pg, 'paper-crown');
    for (const n of SUNG.map((s) => s.title)) {
      const r = await pg.evaluate((n) => { const b = document.querySelector('.bib-agora b'), bar = document.querySelector('.bib-agora'); b.textContent = n; const c = bar.getBoundingClientRect(); return { cut: b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 2, h: c.height, out: [...bar.querySelectorAll('button')].some((x) => { const q = x.getBoundingClientRect(); return q.width < 43.5 || q.right > c.right || q.left < c.left; }) }; }, n);
      if (r.cut || r.h > 104 || r.out) bad.push(w + ' ' + size + ' ' + n + ' ' + JSON.stringify(r));
    }
    if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, 'bar-' + w + '-' + size + '.png') });
    await pg.done();
  }
  assert.deepStrictEqual(bad, []);
});
test('CA-15 the button is in its place also with the radio stopped', async () => {
  for (const [w, h] of [[320, 568], [390, 844]]) for (const size of [16, 19]) {
    const pg = await shelf({ w, h }); await pg.evaluate(() => localStorage.setItem('bolinho:radio:pausado', '1')); await pg.reload(); await pg.waitForSelector('.r-letra'); await pg.waitForTimeout(400);   // the bar grows after everything is in place (large letters, a late font)
    await pg.addStyleTag({ content: 'html{font-size:' + size + 'px}' });
    await pg.waitForFunction(() => { const b = document.querySelector('.r-letra').getBoundingClientRect(), r = document.querySelector('.radio').getBoundingClientRect(); return b.height >= 44 && b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= r.top + 1 && r.top - b.bottom < 20; }, null, { timeout: 3000 });
    assert.ok(await pg.evaluate(() => BolinhoRadio.audio.paused && BolinhoRadio.musica() === null), 'never played'); await pg.done();
  }
});
test('CA-18 a song without lyrics never stays under the open lyrics', async () => {
  const names = SUNG.map((s) => s.title), pg = await shelf({ radio: true });
  await pg.addInitScript(() => { window.__keys = {}; navigator.mediaSession.setActionHandler = (k, f) => { if (!window.__keys[k]) window.__keys[k] = f; }; }); await pg.reload(); await pg.waitForSelector('.radio');
  await radioOn(pg, true); await radioPlays(pg); await pg.click('.r-letra'); await pg.waitForSelector('.let:not([hidden])');
  for (const k of ['nexttrack', 'nexttrack', 'previoustrack']) { const t = await title(pg); await pg.evaluate((k) => __keys[k](), k); await titleIsNot(pg, t); assert.ok(names.includes(await title(pg)), k); }
  // no internet: the radio falls back to its favorite, which has no lyrics, so the lyrics close and the first page is there
  await pg.evaluate(() => { Trilha.offline.tocar = (a, u) => { a.src = u; return Promise.resolve(true); }; BolinhoRadio.audio.dispatchEvent(new Event('error')); });
  await pg.waitForFunction(() => !document.querySelector('.let:not([hidden])'), null, { timeout: 4000 });
  assert.ok(!names.includes(await pg.evaluate(() => BolinhoRadio.musica().t))); assert.ok(await pg.isVisible('.radio'));
  assert.strictEqual(await pg.evaluate(() => document.documentElement.classList.contains('trava-fundo') || document.body.classList.contains('bib-aberta')), false); await pg.done();
});

// ---------- the Lyrics button on the big clip screen (RN-16 to RN-18) ----------
const onClip = '.clp.aberto .let-no-clipe';
const clipOpen = (pg) => pg.waitForSelector('.clp.aberto'), clipShut = (pg) => pg.waitForFunction(() => !document.querySelector('.clp.aberto'));
const letOpen = (pg) => pg.waitForSelector('.let:not([hidden])', { timeout: 4000 });
// changes the song with the clip on top of the bar
const radioBehind = async (pg, sung) => { await pg.waitForFunction(() => window.BolinhoRadio && !BolinhoRadio.audio.paused, null, { timeout: 8000 }); for (let i = 0; i < 21; i++) { const t = await pg.evaluate(() => BolinhoRadio.musica().t); if (SUNG.some((x) => x.title === t) === sung) return t; await pg.evaluate(() => document.querySelector('.radio .r-prox').click()); } };
const pieces = (pg) => pg.evaluate(() => ['.clp', '.clp canvas', '.clp-topo', '.clp-cena', '.clp-cheia', '.clp-x', '.clp-letreiro', '.clp-musica'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return s + ' ' + [r.left, r.top, r.width, r.height].map((n) => n.toFixed(1)).join(' '); }));
for (const lang of ['pt', 'en', 'es']) test('CA-19 ' + lang + ': the button on the clip is in a free place and nothing of the clip moves', async () => {
  const bad = [];
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [568, 320], [667, 375], [844, 390], [768, 1024], [1366, 768]]) {
    const pg = await shelf({ w, h, lang, radio: true }); await radioOn(pg, true); await radioPlays(pg);
    // the clip exactly as it is without the button
    await pg.evaluate(() => BolinhoClipe.abrir({ cenas: 'radio', audio: BolinhoRadio.audio, musica: BolinhoRadio.musica })); await clipOpen(pg); await pg.evaluate(() => BolinhoClipe.cena(0));
    assert.strictEqual(await pg.locator(onClip + ':visible').count(), 0); const before = await pieces(pg); await pg.click('.clp-x'); await clipShut(pg); await pg.waitForTimeout(150);
    await pg.click('.radio .r-clipe'); await clipOpen(pg); await pg.evaluate(() => BolinhoClipe.cena(0)); await pg.waitForSelector(onClip, { timeout: 2000 });
    assert.deepStrictEqual(await pieces(pg), before, w + 'x' + h);
    const r = await pg.evaluate((sel) => { const b = document.querySelector(sel), q = b.getBoundingClientRect(); const hit = ['.clp-cena', '.clp-cheia', '.clp-x', '.clp-letreiro'].filter((s) => { const o = document.querySelector(s).getBoundingClientRect(); return o.width && q.left < o.right && q.right > o.left && q.top < o.bottom && q.bottom > o.top; });
      return { text: b.textContent.trim(), hit, small: q.height < 44 || q.width < 44, out: q.left < 0 || q.top < 0 || q.right > innerWidth || q.bottom > innerHeight, cut: b.scrollWidth > b.clientWidth + 1 }; }, onClip);
    if (r.hit.length || r.small || r.out || r.cut || r.text !== (lang === 'en' ? 'Lyrics' : 'Letra')) bad.push(w + 'x' + h + ' ' + JSON.stringify(r));
    if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, 'clip-' + lang + '-' + w + '.png') });
    await pg.done();
  }
  assert.deepStrictEqual(bad, []);
});
test('CA-20 from the first page: Lyrics on the clip, same sound, not started again, and Back goes to the first page', async () => {
  const pg = await shelf({ radio: true }), name = await radioOn(pg, true); await radioPlays(pg); const url = pg.url();
  await pg.evaluate(() => { window.__starts = 0; BolinhoRadio.audio.addEventListener('loadstart', () => window.__starts++); });
  await pg.click('.radio .r-clipe'); await clipOpen(pg); await pg.click(onClip, { timeout: 3000 }); await letOpen(pg); await pg.waitForTimeout(400);
  assert.ok(await pg.isVisible('.let:not([hidden])'), 'the lyrics stay open'); assert.ok(await pg.isHidden('.clp')); assert.strictEqual(await title(pg), name);
  assert.strictEqual(await pg.evaluate(() => window.__starts), 0); assert.strictEqual(await nowPlaying(pg), 1);
  await pg.goBack(); await pg.waitForFunction(() => !document.querySelector('.let:not([hidden])')); assert.strictEqual(pg.url(), url); assert.ok(await pg.isVisible('.radio')); assert.strictEqual(await nowPlaying(pg), 1);
  assert.strictEqual(await pg.evaluate(() => document.documentElement.classList.contains('trava-fundo') || /bib-aberta|clipe-aberto/.test(document.body.className)), false, 'the page scrolls again'); await pg.done();
});
test('CA-21 from Bolinho FM: the DJ screen with the page or the radio, and back to the lyrics that opened the clip', async () => {
  let pg = await shelf(); await library(pg); await play(pg, 'paper-crown'); await pg.click('.bib-dj button'); await clipOpen(pg); await pg.click(onClip, { timeout: 3000 }); await letOpen(pg); await pg.waitForTimeout(300);
  assert.strictEqual(await title(pg), 'Paper Crown'); assert.strictEqual(await nowPlaying(pg), 1);
  // the clip opened from the lyrics: the button only goes back to them
  await act(pg, 'clipe'); await clipOpen(pg); await pg.click(onClip); await clipShut(pg); await pg.waitForTimeout(300); assert.ok(await pg.isVisible('.let:not([hidden])')); assert.strictEqual(await title(pg), 'Paper Crown');
  await pg.goBack(); await pg.waitForFunction(() => !document.querySelector('.let:not([hidden])')); assert.ok(await pg.isVisible('.bib-abas')); await pg.done();
  pg = await shelf({ radio: true }); const name = await radioOn(pg, true); await radioPlays(pg); await library(pg); await pg.click('.bib-dj button'); await clipOpen(pg); await pg.click(onClip, { timeout: 3000 }); await letOpen(pg); await isOn(pg);
  assert.strictEqual(await title(pg), name); assert.strictEqual(await nowPlaying(pg), 1); await pg.done();
});
test('CA-22 only for sung songs, and the clip closes as before', async () => {
  const pg = await shelf({ radio: true, w: 1366, h: 768 }); await radioBehind(pg, false); await radioPlays(pg);
  await pg.click('.radio .r-clipe'); await clipOpen(pg); await pg.waitForTimeout(700); assert.strictEqual(await pg.locator(onClip + ':visible').count(), 0, 'instrumental');
  await radioBehind(pg, true); await pg.waitForSelector(onClip, { timeout: 2000 });
  // the keyboard reaches it, both ways, and the three close it the same way
  const seen = []; for (const k of ['Tab', 'Tab', 'Tab', 'Tab', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight']) { await pg.keyboard.press(k); seen.push(await pg.evaluate(() => document.activeElement.className)); }
  for (const part of [seen.slice(0, 4), seen.slice(4)]) assert.deepStrictEqual(part.slice().sort(), ['clp-cheia', 'clp-x', 'let-frase', 'let-no-clipe'], seen.join());
  await pg.focus(onClip); await radioBehind(pg, false); await pg.waitForSelector(onClip, { state: 'hidden', timeout: 2000 }); assert.strictEqual(await pg.evaluate(() => document.activeElement.className), 'clp-x', 'the focus is not lost');
  for (const shut of [() => pg.click('.clp-x'), () => pg.keyboard.press('Escape'), () => pg.goBack()]) {
    await radioBehind(pg, true); if (!await pg.isVisible('.clp.aberto')) await pg.click('.radio .r-clipe'); await pg.waitForSelector(onClip, { timeout: 3000 });
    await shut(); await clipShut(pg); await pg.waitForTimeout(250); assert.strictEqual(await pg.locator('.let:not([hidden])').count(), 0); assert.ok(await pg.isVisible('.radio'));
  }
  await pg.click('.radio .r-clipe'); await pg.waitForSelector(onClip); await pg.focus(onClip); await pg.keyboard.press('Enter'); await letOpen(pg); await pg.done();
  assert.ok(!/BolinhoLetra/.test(read('clipe.js') + read('a-garra/app.js')), 'the shared clip screen and the claw game know nothing about it');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (Web0S; Linux/SmartTV) Chrome/79.0' }), tv = await ctx.newPage(); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await tv.goto(base); await tv.waitForSelector('.radio'); await radioBehind(tv, true); await tv.evaluate(() => document.querySelector('.radio .r-clipe').click()); await clipOpen(tv); await tv.waitForTimeout(700); assert.strictEqual(await tv.locator(onClip + ':visible').count(), 0, 'not on the TV'); await ctx.close();
});

// ---------- the translation of the English songs (RN-19) ----------
const ENGLISH = Object.keys(LYRICS).filter((k) => LYRICS[k].lang === 'en'), VOCAL = /^(?:whoa|oh|ooh|la|hey|[\s,!])+$/i;
test('CA-23 every English line has its translation, and the Portuguese songs have none', () => {
  assert.strictEqual(ENGLISH.length, 5);
  for (const id in LYRICS) {
    const s = LYRICS[id], tr = s.tr || {}; if (s.lang !== 'en') { assert.ok(!s.tr, id); continue; }
    const lines = new Set(s.lines.map((l) => l[2])); for (const k in tr) assert.ok(lines.has(k), id + ' left over: ' + k);
    for (const l of lines) { if (VOCAL.test(l)) { assert.ok(!tr[l], l); continue; } assert.ok(tr[l] && tr[l].length === 2 && tr[l].every((x) => x.trim() && x !== l), id + ' ' + l); }
  }
});
for (const lang of ['pt', 'es', 'en']) test('CA-24 ' + lang + ': the translation under each line, small and readable', async () => {
  const pg = await shelf({ lang }), n = { pt: 0, es: 1 }[lang];
  await lyrics(pg, ENGLISH[0]);
  for (let k = 0; k < SUNG.length; k++) {
    const id = await pg.evaluate(() => { const t = document.querySelector('.let-nome b').textContent; return t; }).then((t) => SUNG.find((s) => s.title === t).id), s = LYRICS[id], want = (l) => n === undefined || !s.tr || !s.tr[l[2]] ? '' : s.tr[l[2]][n];
    const all = await pg.evaluate(() => [...document.querySelectorAll('.let-corpo [data-i]')].map((b) => { const t = b.querySelector('small'); return t ? [t.textContent, t.lang, parseFloat(getComputedStyle(t).fontSize) >= 14 && parseFloat(getComputedStyle(t).fontSize) < parseFloat(getComputedStyle(b).fontSize) * .75, t.getBoundingClientRect().top >= b.querySelector('i').getBoundingClientRect().bottom - 6] : ['']; }));
    assert.deepStrictEqual(all.map((x) => x[0]), s.lines.map(want), id); for (const x of all) if (x[0]) assert.deepStrictEqual(x.slice(1), [lang === 'pt' ? 'pt-BR' : 'es-ES', true, true], x[0]);
    const l = s.lines.find((l) => l[1] && l[1].length > 3); await at(pg, l[0] + .3); const now = await state(pg); assert.strictEqual(now.line, l[2]); assert.strictEqual(now.small, want(l)); assert.strictEqual(now.topSmall, want(l)); assert.ok(now.lit && l[2].startsWith(now.lit), now.lit);
    const t = await title(pg); await act(pg, 'prox'); await titleIsNot(pg, t); await isOn(pg);
  }
  await pg.done();
});

// ---------- the line being sung on the clip (RN-20 to RN-22) ----------
const SWITCH = '.clp.aberto .let-frase', LINE = '.clp.aberto .let-legenda';
// opens the clip from the lyrics of a song, so that the test chooses the song
const clipOf = async (pg, id) => { await lyrics(pg, id); await act(pg, 'clipe'); await clipOpen(pg); await pg.waitForSelector(SWITCH, { timeout: 2000 }); };
const caption = (pg) => pg.evaluate((sel) => { const e = document.querySelector(sel); if (!e || !e.getClientRects().length) return null; const c = e.cloneNode(true), s = c.querySelector('small'); if (s) s.remove(); return { text: c.textContent.trim(), lit: [...e.querySelectorAll('i.ja')].map((x) => x.textContent).join(' '), small: s ? s.textContent : '' }; }, LINE);
test('CA-25 the switch shows only the line being sung, inside the clip, and the device remembers', async () => {
  const pg = await shelf(); await clipOf(pg, 'electric-heartbeat'); const s = LYRICS['electric-heartbeat'];
  assert.strictEqual(await caption(pg), null, 'off to begin with'); assert.strictEqual(await pg.getAttribute(SWITCH, 'aria-pressed'), 'false');
  await pg.click(SWITCH); assert.strictEqual(await pg.getAttribute(SWITCH, 'aria-pressed'), 'true'); assert.ok(await pg.isVisible('.clp.aberto'));
  for (const i of [0, 4, 7, 9, 12]) {
    const l = s.lines[i], k = l[1] ? Math.min(2, l[1].length - 1) : 0; await at(pg, l[0] + (l[1] ? l[1][k] : 0) + .02); await pg.waitForTimeout(400); const c = await caption(pg);
    const n = l[1] ? l[1].filter((w) => w <= l[1][k] + .17).length : 99; assert.deepStrictEqual(c, { text: l[2], lit: l[2].split(' ').slice(0, n).join(' '), small: s.tr[l[2]][0] });
  }
  // while it plays the words keep lighting, one by one
  const l = s.lines.find((l) => l[1] && l[1].length >= 6); await at(pg, l[0]); const lit = new Set(); await pg.evaluate(() => window.__sounds.find((x) => /purpurina-nova/.test(x.currentSrc)).play());
  for (let i = 0; i < 45 && lit.size < 4; i++) { const c = await caption(pg); if (c && c.text === l[2]) lit.add(c.lit); await pg.waitForTimeout(90); } assert.ok(lit.size >= 4, [...lit].join(' / '));
  await pg.click('.clp-x'); await clipShut(pg); await pg.waitForTimeout(300); await act(pg, 'clipe'); await clipOpen(pg); await at(pg, s.lines[4][0] + .3); await pg.waitForSelector(LINE, { timeout: 2000 }); assert.strictEqual((await caption(pg)).text, s.lines[4][2], 'remembered');
  await pg.click(SWITCH); assert.strictEqual(await caption(pg), null); assert.strictEqual(await pg.getAttribute(SWITCH, 'aria-pressed'), 'false'); assert.ok(await pg.isVisible('.clp-letreiro')); await pg.done();
});
for (const lang of ['pt', 'en', 'es']) test('CA-26 ' + lang + ': the longest line fits, clear of the faces, the buttons and the name', async () => {
  const bad = [], id = 'main-character', s = LYRICS[id], size = (l) => l[2].length + ((s.tr[l[2]] || ['', ''])[lang === 'es' ? 1 : 0]).length, long = s.lines.slice().sort((a, b) => size(b) - size(a))[0];
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [568, 320], [667, 375], [844, 390], [768, 1024], [1366, 768]]) {
    const pg = await shelf({ w, h, lang }); await clipOf(pg, id); await pg.evaluate(() => BolinhoClipe.cena(0)); await at(pg, long[0] + .3); const before = await pieces(pg);
    await pg.click(SWITCH); await pg.waitForSelector(LINE, { timeout: 2000 }); assert.deepStrictEqual(await pieces(pg), before, w + 'x' + h);
    const r = await pg.evaluate(([a, b]) => { const e = document.querySelector(a), q = e.getBoundingClientRect(), sw = document.querySelector(b).getBoundingClientRect(), vh = Math.min(innerHeight, innerWidth * 9 / 16), seen = (o) => o.getClientRects().length && getComputedStyle(o).visibility !== 'hidden';
      const over = (p, o) => p.left < o.right && p.right > o.left && p.top < o.bottom && p.bottom > o.top;
      const others = ['.clp-cena', '.clp-cheia', '.clp-x', '.clp-letreiro', '.let-no-clipe'].map((x) => document.querySelector(x)).filter(seen);
      return { hit: others.filter((o) => over(q, o.getBoundingClientRect())).map((o) => o.className), swHit: others.filter((o) => over(sw, o.getBoundingClientRect())).map((o) => o.className), small: sw.width < 44 || sw.height < 44, out: q.left < 0 || q.right > innerWidth || q.bottom > innerHeight || sw.left < 0, cut: e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1,
        face: q.top < (innerHeight - vh) / 2 + vh * .7, tiny: [...e.querySelectorAll('small')].some((x) => parseFloat(getComputedStyle(x).fontSize) < 14) }; }, [LINE, SWITCH]);
    if (r.hit.length || r.swHit.length || r.small || r.out || r.cut || r.face || r.tiny) bad.push(w + 'x' + h + ' ' + JSON.stringify(r));
    if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, 'line-' + lang + '-' + w + '.png') });
    await pg.done();
  }
  assert.deepStrictEqual(bad, []);
});
test('CA-27 no singing, another song, an instrumental one, and the TV', async () => {
  let pg = await shelf({ w: 844, h: 390 }); await clipOf(pg, 'electric-heartbeat'); await pg.click(SWITCH);
  await at(pg, 5); await pg.waitForTimeout(400); assert.strictEqual(await caption(pg), null, 'lying down, the name of the song comes back'); assert.strictEqual(await pg.evaluate(() => getComputedStyle(document.querySelector('.clp-letreiro')).visibility), 'visible');
  await at(pg, 16.5); await pg.waitForTimeout(400); assert.strictEqual(await pg.evaluate(() => getComputedStyle(document.querySelector('.clp-letreiro')).visibility), 'hidden');
  await pg.done(); pg = await shelf(); await clipOf(pg, 'electric-heartbeat'); await pg.click(SWITCH); await at(pg, 16.5); await pg.waitForTimeout(400); assert.strictEqual(await pg.evaluate(() => getComputedStyle(document.querySelector('.clp-letreiro')).visibility), 'visible'); await at(pg, 5); await pg.waitForTimeout(400); assert.strictEqual((await caption(pg)).text, '♪'); await pg.done();
  pg = await shelf({ radio: true }); const first = await radioOn(pg, true); await radioPlays(pg); await pg.click('.radio .r-clipe'); await clipOpen(pg); await pg.click(SWITCH); await pg.waitForSelector(LINE);
  await radioBehind(pg, false); await pg.waitForSelector(LINE, { state: 'hidden', timeout: 2000 }); await pg.waitForSelector(SWITCH, { state: 'hidden', timeout: 2000 }); assert.strictEqual(await pg.evaluate(() => getComputedStyle(document.querySelector('.clp-letreiro')).visibility), 'visible');
  await pg.evaluate(() => document.querySelector('.radio .r-prox').click()); const next = await radioBehind(pg, true); await pg.waitForSelector(LINE, { timeout: 2000 });
  const s = LYRICS[SUNG.find((x) => x.title === next).id], l = s.lines[3]; await at(pg, l[0] + .3); await pg.waitForTimeout(400); assert.strictEqual((await caption(pg)).text, l[2]); assert.ok(first); await pg.done();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (Web0S; Linux/SmartTV) Chrome/79.0' }), tv = await ctx.newPage(); await ctx.addInitScript(() => localStorage.setItem('bolinho:clipe-frase', '1')); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await tv.goto(base); await tv.waitForSelector('.radio'); await radioBehind(tv, true); await tv.evaluate(() => document.querySelector('.radio .r-clipe').click()); await clipOpen(tv); await tv.waitForTimeout(700); assert.strictEqual(await tv.locator(SWITCH + ':visible,' + LINE + ':visible').count(), 0); await ctx.close();
});
