// Vruuum! 2.0: the garage (wheels, stickers, spoilers). Spec: docs/specs/vruuum-fantasma-garagem.md. From the root: node --test vruuum-3d/teste/garage.test.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const G = (() => { try { return require('../garage.js'); } catch (e) { return null; } })();
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p.replace(/^\/kids/, '')); if (!f.startsWith(ROOT) || /\.(mp3|wav)$/.test(p) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/'; browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); });
after(async () => { if (browser) await browser.close(); server.close(); });
async function open(game, w, h, o) {
  o = o || {}; const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: !o.tv });
  await ctx.addInitScript(o => { localStorage.setItem('bolinho:idioma', o.lang || 'pt'); if (o.pref && !localStorage.getItem('vruuum.pref')) localStorage.setItem('vruuum.pref', JSON.stringify(o.pref)); if (o.real) window.VruuumForce3D = true;
    let m; Object.defineProperty(window, 'VruuumMotor', { configurable: true, get: () => m, set: v => { m = v; const f = v.novaCorrida; v.novaCorrida = function () { const e = f.apply(this, arguments); window.race = e; return e; }; } }); }, o);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + game + '/?teste'); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); return { ctx, page, errors };
}
const tap = (page, sel) => page.evaluate(q => document.querySelector(q).click(), sel);
async function toCar(page) { await tap(page, '#btEntrar'); await page.waitForSelector('#menu.ativa'); for (let k = 0; k < 4 && await page.getAttribute('#menu', 'data-etapa') !== '2'; k++) await tap(page, '#btProximo'); await page.waitForSelector('#menu[data-etapa="2"]'); }
const kits = id => { const can = G.fits(id), l = []; G.PARTS.forEach(p => { if (can.includes(p.id)) p.list.forEach(o => { if (o.id) l.push({ [p.id]: o.id }); }); }); return l; };

test('RN-7 RN-8 the parts: how many, names in three languages, only what fits, only what exists', () => {
  assert.deepEqual(G.PARTS.map(p => [p.id, p.list.length]), [['rodas', 6], ['adesivo', 6], ['asa', 4]]);
  G.PARTS.forEach(p => { assert.equal(p.name.length, 3); assert.equal(p.list[0].id, ''); p.list.forEach(o => { assert.equal(o.name.length, 3); o.name.forEach(n => assert.ok(n.length > 2)); }); });
  const V = require('../../vruuum/veiculos.js'), all = V.LISTA.map(v => v.id), n = part => all.filter(id => G.fits(id).includes(part)).length;
  assert.deepEqual([n('rodas'), n('adesivo'), n('asa')], [16, 7, 9]); assert.deepEqual(Object.keys(G.FIT).filter(id => !all.includes(id)), []);
  ['cavalo', 'moto', 'dino', 'toString', '', undefined].forEach(id => assert.deepEqual(G.fits(id), [], String(id)));
  assert.deepEqual(G.clean({ rodas: 'ouro', adesivo: 'nada', asa: 3, x: 1 }), { rodas: 'ouro' }); [null, 5, 'a', []].forEach(k => assert.deepEqual(G.clean(k), {}));
  assert.match(G.cap({ rodas: 'arco' }, 3.3), /^#[0-9a-f]{6}$/); assert.notEqual(G.cap({ rodas: 'arco' }, 0), G.cap({ rodas: 'arco' }, 1)); assert.equal(G.cap({}, 1), null);
  Object.values(G.ART).forEach(a => a.forEach(([o]) => o.forEach((p, k) => { const q = o[(k + 1) % o.length]; assert.ok(p[0] * q[1] - p[1] * q[0] < 0.001, 'an outline seen whole from its middle'); })));
});

test('CA-7 every part on every car: nothing loose, the sticker lies on the bodywork, the spoiler keeps to the car', async () => {
  const { ctx, page, errors } = await open('vruuum-3d', 640, 360, { real: true }); await page.waitForFunction(() => window.VruuumMundo3D && VruuumMundo3D.measure, null, { timeout: 60000 });
  const list = Object.keys(G.FIT).map(id => [id, kits(id)]), out = await page.evaluate(list => list.map(([id, kits]) => ({ id, plain: VruuumMundo3D.measure(id, 0.3), kits: kits.map(k => ({ k, m: VruuumMundo3D.measure(id, 0.3, k) })) })), list), bad = [];
  let seen = 0; out.forEach(o => o.kits.forEach(({ k, m }) => {
    const at = o.id + ' ' + JSON.stringify(k), wide = m.max[0] - m.min[0], was = o.plain.max[0] - o.plain.min[0]; seen++;
    if (m.loose > Math.max(o.plain.loose, 0.03) + 0.001) bad.push(at + ' loose ' + m.loose.toFixed(3) + ' (was ' + o.plain.loose.toFixed(3) + ')');
    if (wide > was + 0.2) bad.push(at + ' too wide ' + wide.toFixed(2) + ' was ' + was.toFixed(2));
    if (m.calls !== o.plain.calls) bad.push(at + ' another drawing call'); if (m.triangles - o.plain.triangles > 1200) bad.push(at + ' ' + (m.triangles - o.plain.triangles) + ' triangles more');
    if (!k.rodas && m.triangles <= o.plain.triangles) bad.push(at + ' nothing was added');
  }));
  assert.deepEqual(bad, []); assert.equal(seen, 16 * 5 + 7 * 5 + 9 * 3); assert.deepEqual(errors, []); await ctx.close();
});

test('CA-7 the sticker never covers the driver, nor the spoiler the whole head', async () => {
  const { ctx, page } = await open('vruuum-3d', 640, 360), bad = await page.evaluate(ids => {
    const S = 300, draw = (id, kit) => { const k = document.createElement('canvas'); k.width = k.height = S; const c = k.getContext('2d', { willReadFrequently: true }); VruuumModelos.vivo(c, id, 40, 40, S - 80, S - 80, '#2f6fe0', 0.3, 0, 0, { t: 0.4, kit, cabeca: (g, x, y, r) => { g.fillStyle = '#00ff00'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }); const d = c.getImageData(0, 0, S, S).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 1] > d[i] + 25 && d[i + 1] > d[i + 2] + 10) n++; return n; }, out = [];
    ids.forEach(([id, kits]) => { const plain = draw(id, null); kits.forEach(k => { const n = draw(id, k); if (plain > 200 && n < plain * 0.72) out.push(id + ' ' + JSON.stringify(k) + ' ' + n + ' of ' + plain); }); }); return out;
  }, Object.keys(G.FIT).filter(id => id !== 'van').map(id => [id, kits(id)]));   // the van is green too
  assert.deepEqual(bad, []); await ctx.close();
});

test('CA-8 the step of the vehicle: the parts that fit, their names, a touch changes the car, Race in sight', async () => {
  const SIZES = [[390, 844], [360, 640], [780, 360], [768, 1024], [1280, 720]], NAMES = { pt: 'Rodas', en: 'Wheels', es: 'Ruedas' };
  for (const [i, [w, h]] of SIZES.entries()) {
    const lang = ['pt', 'en', 'es'][i % 3], at = w + '×' + h + ' ' + lang, { ctx, page, errors } = await open('vruuum-3d', w, h, { lang }); await toCar(page);
    const look = () => page.evaluate(() => [...document.querySelectorAll('[data-peca]')].filter(b => b.offsetParent).map(b => ({ id: b.dataset.peca, name: b.getAttribute('aria-label'), on: b.getAttribute('aria-pressed') })));
    const choose = id => page.evaluate(id => document.querySelector('[data-veic="' + id + '"]').click(), id), sum = () => page.evaluate(() => { const s = document.createElement('canvas'), D = VruuumDesenho, c = JSON.parse(localStorage.getItem('vruuum.pref')).carros[0], real = Date.now; s.width = 280; s.height = 170; Date.now = () => 4000; D.previa(s, D.CORES[c.cor], '🐱', c.veic, null, null, c.corpo, c.kit); Date.now = real; return s.toDataURL(); });
    await choose('classico'); assert.deepEqual((await look()).map(b => b.id), ['cor', 'rodas', 'adesivo', 'asa'], at); assert.equal((await look())[1].name, NAMES[lang], at);
    let before = await sum();
    for (const [part, id] of [['rodas', 'ouro'], ['adesivo', 'coracao'], ['asa', 'alto']]) {
      await tap(page, '[data-peca="' + part + '"]'); const o = await page.evaluate(() => [...document.querySelectorAll('[data-opcao]')].filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return { id: b.dataset.opcao, name: b.getAttribute('aria-label'), w: r.width, h: r.height, x: r.left, r: r.right, y: r.bottom }; }));
      assert.deepEqual(o.map(x => x.id), G.PARTS.find(p => p.id === part).list.map(x => x.id), at); assert.deepEqual(o.map(x => x.name), G.PARTS.find(p => p.id === part).list.map(x => x.name[['pt', 'en', 'es'].indexOf(lang)]), at);
      o.forEach(x => assert.ok(x.w >= 40 && x.h >= 40 && x.x >= 0 && x.r <= w, at + ' ' + JSON.stringify(x)));
      await tap(page, '[data-opcao="' + id + '"]'); const now = await sum(); assert.notEqual(now, before, at + ' ' + part + ' changes the car'); before = now;
      assert.equal(await page.evaluate(p => JSON.parse(localStorage.getItem('vruuum.pref')).carros[0].kit[p], part), id, at);
    }
    const seen = await page.evaluate(() => { const inside = q => { const r = document.querySelector(q).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.height > 0; }; return { race: inside('#btCorrer'), scroll: document.documentElement.scrollHeight - innerHeight, options: inside('#opcoesPeca'), parts: inside('#pecas'), view: inside('#previa') }; });
    assert.ok(seen.race && seen.options && seen.parts && seen.view && seen.scroll <= 1, at + ' ' + JSON.stringify(seen));
    await choose('turismo'); assert.deepEqual((await look()).map(b => b.id), ['cor', 'rodas'], at + ' bus'); await choose('cavalo'); assert.deepEqual(await look(), [], at + ' horse'); assert.ok(await page.evaluate(() => document.querySelector('#cores').offsetParent !== null), at + ': the colours stay');
    assert.deepEqual(errors, []); await ctx.close();
  }
});

test('CA-9 the parts stay: in the race, after a reload, for each player; a broken value is ignored', async () => {
  const { ctx, page, errors } = await open('vruuum-3d', 1280, 720, { pref: { jogadores: 2, nivel: 'crianca', rivais: 'sem', carros: [{ veic: 'gt', cor: 1, piloto: 0, kit: { rodas: 'rosa', asa: '<b>' } }, { veic: 'super', cor: 2, piloto: 1, kit: 'x' }] } });
  await tap(page, '[data-jogadores="2"]'); await tap(page, '#btTvControles'); await toCar(page); await tap(page, '[data-aba="1"]');   // the game always opens with one player
  await tap(page, '[data-peca="asa"]'); await tap(page, '[data-opcao="duplo"]');
  const cars = () => page.evaluate(() => JSON.parse(localStorage.getItem('vruuum.pref')).carros.map(c => c.kit)); assert.deepEqual(await cars(), [{ rodas: 'rosa' }, { asa: 'duplo' }]);
  await page.reload(); await page.waitForFunction(() => window.VruuumDesenho && VruuumDesenho.nucleo); await tap(page, '[data-jogadores="2"]'); await tap(page, '#btTvControles'); await toCar(page); await tap(page, '#btCorrer'); await page.waitForSelector('#jogo.ativa');
  assert.deepEqual(await page.evaluate(() => VruuumDesenho.nucleo.INFO.map(i => i.kit)), [{ rodas: 'rosa' }, { asa: 'duplo' }]); assert.deepEqual(errors, []); await ctx.close();
});

test('CA-9 the parts travel in the duel, and only what looks like parts', () => {
  const D = require('../../vruuum/duelo.js'), hi = { t: 'oi', id: 'abcdefgh', nome: 'A', veic: 'gt', cor: '#ff4fa3' };
  assert.equal(D.validar({ ...hi, kit: 'ouro-estrela-alto' }).kit, 'ouro-estrela-alto'); assert.ok(!('kit' in D.validar(hi))); ['<b>', 'a-b', 5, 'x'.repeat(40)].forEach(kit => assert.ok(!('kit' in D.validar({ ...hi, kit })), String(kit)));
  assert.deepEqual(G.read('ouro-estrela-alto'), { rodas: 'ouro', adesivo: 'estrela', asa: 'alto' }); assert.deepEqual(G.read('-raio-'), { adesivo: 'raio' }); assert.deepEqual(G.read(undefined), {}); assert.equal(G.key({ adesivo: 'raio' }), '-raio-');
});

test('CA-10 the first Vruuum! has no garage', async () => {
  const { ctx, page, errors } = await open('vruuum', 390, 844, { pref: { carros: [{ veic: 'classico', cor: 0, piloto: 0, kit: { rodas: 'ouro', asa: 'alto' } }, { veic: 'gt', cor: 1, piloto: 1 }] } }); await toCar(page);
  const r = await page.evaluate(() => { const D = VruuumDesenho, pic = kit => { const c = document.createElement('canvas'), real = Date.now; c.width = 280; c.height = 170; Date.now = () => 4000; D.previa(c, '#ff4fa3', '🐱', 'classico', null, null, 'menina', kit); Date.now = real; return c.toDataURL(); }; return { parts: document.querySelectorAll('[data-peca],[data-opcao],[data-rivais="fantasma"]').length, same: pic({ rodas: 'ouro', asa: 'alto' }) === pic(undefined), G: typeof VruuumGaragem }; });
  assert.deepEqual(r, { parts: 0, same: true, G: 'undefined' }); assert.deepEqual(errors, []); await ctx.close();
});
