// Vruuum! 2.0, phase 3 rules (no browser): cup, album, mission. Spec: docs/specs/vruuum-jogabilidade.md. From the root: node --test vruuum-3d/teste/extras.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const X = require('../extras.js'), P = require('../../vruuum/pista.js');

test('CA-11 24 stickers: every world and 13 feats, each one with its text in three languages', () => {
  assert.equal(X.STICKERS.length, 24); assert.equal(new Set(X.STICKERS.map(s => s.id)).size, 24); assert.equal(new Set(X.STICKERS.map(s => s.pic)).size, 24);
  assert.deepEqual(X.STICKERS.filter(s => s.world).map(s => s.id).sort(), P.MUNDOS.slice().sort());
  X.STICKERS.filter(s => !s.world).forEach(s => { assert.equal(s.name.length, 3); assert.equal(s.how.length, 3); s.name.concat(s.how).forEach(x => assert.ok(x.length > 3, s.id)); });
});
test('CA-11 a sticker is won once and stays', () => {
  const r = X.begin('normal', { rivals: true, draw: 0 }); let album = {};
  assert.deepEqual(X.event(r, album, { tipo: 'largadaTurbo' }), [{ sticker: 'largada' }]); assert.deepEqual(X.event(r, album, { tipo: 'largadaTurbo' }), []);
  album = X.end(r, album, { worlds: ['praia', 'neve'], place: 2, rivals: true, crashes: 1 }); assert.deepEqual(Object.keys(album).sort(), ['largada', 'neve', 'praia']);
  const q = X.begin('normal', { rivals: true, draw: 0 }); assert.deepEqual(X.event(q, album, { tipo: 'largadaTurbo' }), []);
  album = X.end(q, album, { worlds: ['praia'], place: 1, rivals: true, crashes: 0, cup: true }); assert.deepEqual(q.won.sort(), ['copa', 'cuidado', 'vitoria']); assert.equal(Object.keys(album).length, 6);
  assert.deepEqual(X.clean({ praia: 1, other: 1 }), { praia: 1 }); assert.deepEqual(X.clean(null), {});
  const s = X.begin('normal', { draw: 0 }); X.end(s, {}, { worlds: [], place: 1, rivals: false, crashes: 1 }); assert.deepEqual(s.won, [], 'alone there is no first place');
});
test('CA-11 every feat can be won', () => {
  const r = X.begin('turbo', { rivals: true, draw: 0 }), all = ['largadaTurbo', 'vacuo', 'atalho', 'loopFeito', 'agua'].map(tipo => ({ tipo })).concat({ tipo: 'miniturbo', nivel: 3 }, Array.from({ length: 40 }, () => ({ tipo: 'estrela' })), Array.from({ length: 12 }, () => ({ tipo: 'pulo' })), Array.from({ length: 4 }, () => ({ tipo: 'caixa' })));
  all.forEach(e => X.event(r, {}, e)); const a = X.end(r, {}, { worlds: P.MUNDOS, place: 1, rivals: true, crashes: 0, cup: true }); assert.equal(Object.keys(a).length, 24, X.STICKERS.filter(s => !a[s.id]).map(s => s.id).join());
});
test('CA-12 every mission: the notice comes once, and only missions the race can give', () => {
  for (const level of ['crianca', 'normal', 'turbo']) X.MISSIONS.forEach((m, i) => {
    const r = X.begin(level, { rivals: true, draw: (i + 0.5) / X.MISSIONS.length }); assert.equal(r.mission.id, m.id); let told = 0;
    for (let k = 0; k < r.mission.n + 5; k++) told += X.event(r, {}, { tipo: m.on, nivel: 1 }).filter(x => x.mission).length; assert.equal(told, 1, m.id); assert.ok(r.mission.done && r.won.includes('missao'));
    r.mission.txt.forEach(x => assert.ok(x.includes(String(r.mission.n)) && !/[#()/]/.test(x), x));
  });
  for (let k = 0; k < 200; k++) { const m = X.mission('normal', { rivals: false, fly: true, last: 'pulos' }); assert.ok(['estrelas', 'caixas'].includes(m.id), m.id); }
});
test('CA-10 the cup: 3 races, points by place, the last race decides a tie', () => {
  const c = X.cup(['a', 'b']); X.score(c, ['a', 'me', 'b']); assert.equal(c.over, false); X.score(c, ['me', 'a', 'b']); const t = X.score(c, ['b', 'me', 'a']);
  assert.equal(c.over, true); assert.deepEqual(t, [{ key: 'me', points: 26 }, { key: 'a', points: 24 }, { key: 'b', points: 22 }]);
  const d = X.cup([]); X.score(d, ['a', 'me']); assert.equal(X.score(d, ['me', 'a'])[0].key, 'me');
});

// ---------- on the page ----------
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let server, browser, base;
test.before(async () => {
  server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => server.listen(0, ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });
const tap = (page, sel) => page.evaluate(q => document.querySelector(q).click(), sel);   // some buttons never stand still (they pulse)
async function open(game, w, h, lang, store) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: true });
  await ctx.addInitScript(o => { localStorage.setItem('bolinho:idioma', o.lang); if (!localStorage.getItem('seen')) { localStorage.setItem('seen', '1'); Object.keys(o.store).forEach(k => localStorage.setItem(k, o.store[k])); }
    // a race in a moment: the test keeps the race that starts, runs the rules quickly and hands the arrival to the page
    let m; Object.defineProperty(window, 'VruuumMotor', { configurable: true, get: () => m, set: v => { m = v; const f = v.novaCorrida; v.novaCorrida = function () { const e = f.apply(this, arguments); if (arguments[5]) window.race = e; return e; }; } }); }, { lang: lang || 'pt', store: store || {} });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + game + '/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); await tap(page, '#btEntrar'); await page.waitForSelector('#menu.ativa'); return { ctx, page, errors };
}
const finish = async (page, place) => {   // the race of the page arrives: me in this place
  await page.waitForFunction(() => window.race && race.fase !== undefined && document.getElementById('jogo').classList.contains('ativa'));
  return page.evaluate(place => { const e = window.race, end = e.pista.zChegada; e.fase = 'corrida'; e.t = 30; e.jogadores[0].tempo = 20 + place - 0.5; e.jogadores[0].chegou = true; e.jogadores[0].z = end + 100; e.rivais.forEach((r, k) => { r.chegou = true; r.tempo = 21 + k; r.z = end + 50; }); const ids = e.rivais.map(r => r.id); return ids; }, place);
};

test('CA-10 the cup on the page: same rivals, points add up, next race, champion, and a new cup after', async () => {
  const { ctx, page, errors } = await open('vruuum-3d', 780, 360); await tap(page, '[data-rivais="copa"]'); assert.equal(await page.getAttribute('[data-rivais="copa"]', 'aria-pressed'), 'true');
  await tap(page, '#btCorrer'); const seen = []; let before = null;
  for (let k = 1; k <= 3; k++) {
    await page.waitForFunction(b => window.race && race !== window.old, null); seen.push((await finish(page, 1)).join()); await page.waitForSelector('#fim.ativa', { timeout: 15000 });
    const cup = await page.textContent('#extras .copa'), again = await page.textContent('#btDeNovo'); assert.ok(cup.includes(k + ' de 3') || k === 3, cup); assert.ok(cup.includes(String(10 * k)), k + ': ' + cup);
    if (k < 3) assert.match(again, /Próxima corrida/); else { assert.match(cup, /Campe/); assert.match(again, /Nova copa/); }
    await page.evaluate(() => { window.old = window.race; }); await tap(page, '#btDeNovo');
  }
  assert.equal(new Set(seen).size, 1, 'the same rivals'); await page.waitForFunction(() => race !== old); await finish(page, 2); await page.waitForSelector('#fim.ativa', { timeout: 15000 });
  assert.match(await page.textContent('#extras .copa'), /1 de 3/); await tap(page, '#btMenu'); await page.waitForSelector('#menu.ativa'); await tap(page, '[data-rivais="com"]'); await page.evaluate(() => { window.old = window.race; }); await tap(page, '#btCorrer');
  await page.waitForFunction(() => race !== old); await finish(page, 1); await page.waitForSelector('#fim.ativa', { timeout: 15000 }); assert.equal(await page.locator('#extras .copa').count(), 0); assert.match(await page.textContent('#btDeNovo'), /Correr de novo/);
  assert.deepEqual(errors, []); await ctx.close();
});
test('CA-11 and CA-12 new stickers show at the end, the mission shows its result, and the album keeps them after a reload', async () => {
  const { ctx, page, errors } = await open('vruuum-3d', 390, 844); await tap(page, '#btCorrer'); await page.waitForFunction(() => window.race); const mission = await page.evaluate(() => race.missao && race.missao.txt); assert.ok(mission && mission.length > 6);
  await finish(page, 1); await page.waitForSelector('#fim.ativa', { timeout: 15000 }); const n = await page.locator('#extras .nova').count(); assert.ok(n >= 3, 'worlds, first place, no crash: ' + n); assert.ok((await page.textContent('#extras .missao')).includes(mission));
  await tap(page, '#btAlbumFim'); await page.waitForSelector('#album:not([hidden])'); assert.equal(await page.locator('#album .fig.tem').count(), n); await tap(page, '#albumFechar'); await page.waitForSelector('#album', { state: 'hidden' }); assert.ok(await page.isVisible('#fim'));
  await page.reload(); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); await tap(page, '#btEntrar'); await page.waitForSelector('#menu.ativa'); await tap(page, '#btAlbum'); assert.equal(await page.locator('#album .fig.tem').count(), n); assert.deepEqual(errors, []); await ctx.close();
});
test('CA-13 the album in three languages and three screens: 24 stickers, reachable, closes with the cross, the keys and Back', async () => {
  for (const [w, h, lang, title] of [[360, 740, 'pt', 'Álbum'], [640, 360, 'en', 'Album'], [1280, 720, 'es', 'Álbum']]) {
    const { ctx, page, errors } = await open('vruuum-3d', w, h, lang, { 'vruuum.album': '{"praia":1,"looping":1}' }); const say = w + '×' + h; await tap(page, '#btAlbum'); assert.ok((await page.textContent('#album h2')).includes(title));
    assert.equal(await page.locator('#album .fig').count(), 24); assert.equal(await page.locator('#album .fig.tem').count(), 2);
    const r = await page.evaluate(() => { const box = document.querySelector('#album .figs'), out = []; [...box.children].forEach(f => { f.scrollIntoView({ block: 'nearest' }); const q = f.getBoundingClientRect(), b = box.getBoundingClientRect(), x = document.getElementById('albumFechar').getBoundingClientRect(); if (q.left < -0.5 || q.right > innerWidth + 0.5 || q.top < b.top - 1 || q.bottom > innerHeight + 0.5 || f.scrollWidth > f.clientWidth + 1 || !f.textContent.trim() || (q.right > x.left && q.left < x.right && q.top < x.bottom && q.bottom > x.top)) out.push(f.textContent); }); return out; });
    assert.deepEqual(r, [], say); await page.keyboard.press('Escape'); await page.waitForSelector('#album', { state: 'hidden' }); assert.ok(await page.isVisible('#menu'), say);
    await tap(page, '#btAlbum'); await page.waitForTimeout(400); await page.goBack({ waitUntil: 'commit' }).catch(() => {}); await page.waitForSelector('#album', { state: 'hidden', timeout: 5000 }); assert.ok(await page.isVisible('#menu'), say + ' Back closes only the album');
    await tap(page, '#btAlbum'); await tap(page, '#albumFechar'); await page.waitForSelector('#album', { state: 'hidden' }); assert.deepEqual(errors, []); await ctx.close();
  }
  const { ctx, page } = await open('vruuum', 780, 360); assert.equal(await page.locator('#btAlbum, #album, [data-rivais="copa"]').count(), 0); await ctx.close();
});
test('CA-13 the new button of the menu covers nothing, and at the end the button to go on is in sight with the podium', async () => {
  for (const [w, h] of [[360, 740], [390, 844], [780, 360], [1280, 720]]) {
    const { ctx, page } = await open('vruuum-3d', w, h); await page.waitForTimeout(400); const bad = await page.evaluate(() => { const r = q => [...document.querySelectorAll(q)].filter(e => e.offsetParent).map(e => { const g = document.createRange(); g.selectNodeContents(e); const b = /logo|nome|rotulo/.test(e.className) ? g.getBoundingClientRect() : e.getBoundingClientRect(); const m = /logo/.test(e.className) ? 5 : 0; /* the empty space of the line above and below the letters */ return [e.id || e.className || e.textContent, { left: b.left, right: b.right, top: b.top + m, bottom: b.bottom - m }]; }), l = r('.faixa button, .bolinhas button, .bolinho-nav, #menu .logo, #menu .etapa-nome, #menu .rotulo, #menu .opcao'), out = []; l.forEach(([n, a], i) => l.slice(i + 1).forEach(([m, b]) => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(n + ' × ' + m); })); return out; });
    assert.deepEqual(bad, [], w + '×' + h); await tap(page, '[data-rivais="copa"]'); await tap(page, '#btCorrer'); await finish(page, 1); await page.waitForSelector('#fim.ativa', { timeout: 15000 }); await page.waitForTimeout(150);
    const r = await page.evaluate(() => { const b = document.getElementById('btDeNovo').getBoundingClientRect(), p = document.getElementById('podio').getBoundingClientRect(); return { button: b.top >= 0 && b.bottom <= innerHeight, podium: p.top >= 0 && p.top < innerHeight * 0.5 && p.bottom <= b.top + 1, focus: document.activeElement.id }; }); assert.deepEqual(r, { button: true, podium: true, focus: 'btDeNovo' }, w + '×' + h); await ctx.close();
  }
});
