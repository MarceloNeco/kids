// How many players, then where: this device, the TV or each on their own phone. Spec: docs/specs/vruuum-quantos-e-onde.md.
// From the repository root: node --test vruuum/teste/players.test.js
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
  if (!f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch(); });
after(async () => { if (browser) await browser.close(); server.close(); });

async function context(lang, o) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, serviceWorkers: 'block', ...o });
  await ctx.addInitScript(l => { localStorage.setItem('bolinho:idioma', l); }, lang || 'pt');
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); return ctx;
}
const BIG = { viewport: { width: 1280, height: 720 }, hasTouch: false };
async function menu(ctx, game, query) {
  const page = await ctx.newPage(); page.errors = []; page.on('pageerror', e => page.errors.push(String(e)));
  await page.goto(base + game + '/?teste' + (query || '')); await page.waitForFunction(() => window.VruuumDesenho && window.VruuumMotor);
  await page.evaluate(() => { const M = window.VruuumMotor, o = M.novaCorrida; M.novaCorrida = function () { return (window.race = o.apply(this, arguments)); }; });
  await tap(page, '#btEntrar'); await page.waitForSelector('#menu.ativa'); return page;
}
const tap = (page, sel) => page.evaluate(s => document.querySelector(s).click(), sel);
const ONE = '[data-jogadores="1"]', TWO = '[data-jogadores="2"]', HERE = '[data-onde="aqui"]', TV = '[data-onde="tv"]', PHONES = '[data-onde="cel"]';
// what a person sees: the pressed options and the open panels
const state = page => page.evaluate(() => {
  const see = e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0; }, on = s => Array.from(document.querySelectorAll(s)).filter(e => see(e) && e.getAttribute('aria-pressed') === 'true');
  return { players: on('[data-jogadores]').map(e => +e.dataset.jogadores).join(), where: on('[data-onde]').map(e => e.dataset.onde).join(), panels: ['duelo', 'tvControles', 'serControle'].filter(i => see(document.getElementById(i))).join() };
});
const racers = async page => { await page.waitForSelector('#jogo.ativa', { timeout: 8000 }); return page.evaluate(() => race.jogadores.length); };
const says = (page, sel, re) => page.waitForFunction(([s, r]) => new RegExp(r).test(document.querySelector(s).textContent), [sel, re.source], { timeout: 9000 });
const NAMES = {
  pt: [['👤 1 jogador', '👥 2 jogadores'], ['📱 Neste aparelho', '📺 Na TV, com o celular de controle'], ['📺 Na TV, tela dividida', '🌐 Cada um no seu celular']],
  en: [['👤 1 player', '👥 2 players'], ['📱 On this device', '📺 On the TV, phone as the controller'], ['📺 On the TV, split screen', '🌐 Each on their own phone']],
  es: [['👤 1 jugador', '👥 2 jugadores'], ['📱 En este aparato', '📺 En la tele, con el móvil de mando'], ['📺 En la tele, pantalla dividida', '🌐 Cada uno en su móvil']]
};

for (const game of ['vruuum', 'vruuum-3d']) {
  test(game + ' CA-1 how many, then where, whole and in sight on a small phone, in the three languages', async () => {
    for (const lang of ['pt', 'en', 'es']) {
      const ctx = await context(lang), page = await menu(ctx, game);
      const row = sel => page.evaluate(s => { const foot = document.querySelector('.menu-baixo').getBoundingClientRect().top;
        return Array.from(document.querySelectorAll(s)).filter(b => b.getBoundingClientRect().width > 0).map(b => { const q = b.getBoundingClientRect(); return { name: b.textContent, ok: q.width > 100 && q.height >= 44 && q.top >= 0 && q.bottom <= foot && b.scrollWidth <= b.clientWidth + 1 }; }); }, sel);
      const check = (got, names) => { assert.deepEqual(got.map(b => b.name), names); assert.ok(got.every(b => b.ok), JSON.stringify(got)); };
      check(await row('[data-jogadores]'), NAMES[lang][0]); check(await row('[data-onde]'), NAMES[lang][1]);
      await page.click(TWO); check(await row('[data-onde]'), NAMES[lang][2]);
      assert.deepEqual(page.errors, []); await ctx.close();
    }
  });

  test(game + ' CA-2 each choice opens its own panel and only that one', async () => {
    const ctx = await context(), page = await menu(ctx, game), is = async (players, where, panels) => assert.deepEqual(await state(page), { players, where, panels });
    await is('1', 'aqui', ''); await page.click(TWO); await is('2', 'cel', 'duelo');
    await page.click(TV + ':visible'); await is('2', 'tv', 'serControle'); await page.click('#btTvControles'); await is('2', 'tv', 'tvControles');
    await page.click('#btSerControle'); await is('2', 'tv', 'serControle'); await page.click(ONE); await is('1', 'tv', 'serControle');
    await page.click(HERE); await is('1', 'aqui', ''); await page.click(TV + ':visible'); await is('1', 'tv', 'serControle');
    await page.click('[data-nivel="turbo"]'); await is('1', 'tv', 'serControle'); assert.deepEqual(page.errors, []); await ctx.close();
    const big = await context('pt', BIG), pc = await menu(big, game); await pc.click(TWO); assert.deepEqual(await state(pc), { players: '2', where: 'tv', panels: 'tvControles' });
    await tap(pc, '#btCorrer'); assert.equal(await racers(pc), 2); assert.deepEqual(pc.errors, []); await big.close();
  });

  test(game + ' CA-3 two phones in the same race, each with the whole screen', async () => {
    const ctx = await context(), a = await menu(ctx, game), b = await menu(ctx, game);
    await tap(a, TWO); await a.fill('#dueloNome', 'Ana'); await tap(a, '#btDueloCriar');
    const code = await (await a.waitForFunction(() => (/[A-Z]{6}$/.exec(document.getElementById('dueloCod').textContent) || [])[0])).jsonValue();
    await tap(b, TWO); await b.fill('#dueloNome', 'Bia'); await b.fill('#dueloCodigo', code); await tap(b, '#btDueloEntrar');
    await says(a, '#dueloStatus', /Bia/); await tap(a, '#btCorrer');
    for (const p of [a, b]) { assert.equal(await racers(p), 1); assert.deepEqual(p.errors, []); }
    assert.equal(await a.evaluate(() => race.semente), await b.evaluate(() => race.semente)); await ctx.close();
  });

  test(game + ' CA-4 the TV and one phone, then two; a phone that leaves the menu goes back to one player', async () => {
    const ctx = await context('pt', { viewport: { width: 1280, height: 720 }, hasTouch: false }), tv = await menu(ctx, game), code = async () => (await tv.textContent('#tvCod')).trim().slice(-6);
    const phone = async () => { const p = await menu(ctx, game); await tap(p, ONE); await tap(p, '[data-para="1"]' + TV); await tap(p, '#btSerControle'); await p.fill('#controleCodigo', await code()); await tap(p, '#btControleEntrar'); await p.waitForSelector('#controle.ativa'); return p; };
    await tap(tv, '[data-para="1"]' + TV); assert.equal((await state(tv)).panels, 'tvControles'); const p1 = await phone(); await says(tv, '#tvStatus', /1 ✓/);
    await tap(p1, '#ctlComecar'); assert.equal(await racers(tv), 1);
    await tap(tv, '.bolinho-nav .bn-casa'); await tv.waitForSelector('#menu.ativa');
    const p2 = await phone(); await says(tv, '#tvStatus', /1 ✓.*2 ✓/); assert.deepEqual(await state(tv), { players: '2', where: 'tv', panels: 'tvControles' });
    await p2.close(); await tv.waitForFunction(() => document.querySelector('[data-jogadores="1"]').getAttribute('aria-pressed') === 'true', null, { timeout: 15000 });
    await tap(tv, TWO); await tap(p1, '#ctlComecar'); await says(tv, '#tvStatus', /Falta o Jogador 2/); assert.equal((await state(tv)).players, '2', 'no race without the other phone');
    const p3 = await phone(); await says(tv, '#tvStatus', /1 ✓.*2 ✓/); await tap(p3, '#ctlComecar'); assert.equal(await racers(tv), 2);
    for (const p of [tv, p1, p3]) assert.deepEqual(p.errors, []); await ctx.close();
  });

  test(game + ' CA-5 racing before connecting explains what is missing instead of starting alone', async () => {
    const ctx = await context(), page = await menu(ctx, game);
    const guided = async (sel, re) => { await tap(page, '[data-ir-etapa="2"]'); await tap(page, '#btCorrer'); await says(page, sel, re); await page.waitForTimeout(400);
      assert.equal(await page.evaluate(() => !!window.race && document.getElementById('jogo').classList.contains('ativa')), false);
      const r = await page.evaluate(s => { const q = document.querySelector(s).getBoundingClientRect(); return [q.top, q.bottom, q.height, document.querySelector('.menu-baixo').getBoundingClientRect().top]; }, sel);
      assert.ok(r[2] > 0 && r[0] >= 0 && r[1] <= r[3] + 1, 'the message is in sight: ' + r); };
    await tap(page, TWO); await guided('#dueloStatus', /Criar duelo.*código/); await tap(page, '[data-para="2"]' + TV); await guided('#controleStatus', /código.*TV/);
    assert.deepEqual(page.errors, []); await ctx.close();
  });

  test(game + ' CA-8 on a phone lying down the places stay whole, side by side, and the panel opens below them', async () => {
    for (const [width, height] of [[640, 360], [568, 320]]) {
      const ctx = await context('pt', { viewport: { width, height } }), page = await menu(ctx, game);
      for (const n of [ONE, TWO]) {
        await tap(page, n); const r = await page.evaluate(() => { const box = e => { const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height, cut: e.scrollWidth > e.clientWidth + 1 }; };
          return { where: [...document.querySelectorAll('[data-onde]')].filter(b => b.offsetParent).map(box), duel: document.getElementById('duelo').hidden ? null : box(document.getElementById('duelo')), foot: document.getElementById('menuBaixo').getBoundingClientRect().top }; });
        const what = width + ' ' + n + ' ' + JSON.stringify(r); assert.equal(r.where.length, 2); assert.ok(r.where.every(b => b.w > 150 && b.h >= 44 && b.h <= 64 && !b.cut && b.b <= r.foot && Math.abs(b.t - r.where[0].t) < 1), what);
        if (n === TWO) assert.ok(r.duel && r.duel.t >= r.where[0].b && r.duel.w > 400, what);
      }
      assert.deepEqual(page.errors, []); await ctx.close();
    }
  });

  test(game + ' CA-6, CA-7 the invite opens ready; one player leaves the duel and races alone', async () => {
    const ctx = await context(), page = await menu(ctx, game, '&duelo=ABCDEF');
    assert.deepEqual(await state(page), { players: '2', where: 'cel', panels: 'duelo' }); assert.equal(await page.inputValue('#dueloCodigo'), 'ABCDEF');
    await page.fill('#dueloNome', 'Ana'); await tap(page, '#btDueloCriar'); await says(page, '#dueloCod', /[A-Z]{6}$/);
    await tap(page, ONE); assert.deepEqual(await state(page), { players: '1', where: 'aqui', panels: '' }); await tap(page, '#btCorrer'); assert.equal(await racers(page), 1);
    assert.deepEqual(page.errors, []); await ctx.close();
  });
}

test('RN-7 help, shelf and manual say the same as the menu', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), shelf = read('catalogo.js'), part = shelf.slice(shelf.indexOf("{ id: 'vruuum',"), shelf.indexOf("{ id: 'purpurina-80s'"));
  assert.doesNotMatch(part, /mesma tela|same screen|misma pantalla/); assert.match(part, /cada um no seu celular/); assert.match(part, /each on their own phone/); assert.match(part, /cada uno en su móvil/);
  const page = read('vruuum/index.html'); for (const old of ['Celulares como controle', 'Ser controle da TV', 'Cada um no seu aparelho']) assert.ok(!page.includes(old), old);
});
