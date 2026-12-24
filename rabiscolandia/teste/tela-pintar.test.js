// The painting screen: every color in sight, named buttons, the drawing as big as before — spec docs/specs/tela-de-pintar.md, CA-1 to CA-8
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const http = require('http');
const fs = require('fs');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]).replace(/^\/kids/, '').replace(/\/$/, '/index.html'), f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
let browser, base;
before(async () => { await new Promise(ok => server.listen(0, ok)); base = 'http://localhost:' + server.address().port + '/kids/rabiscolandia/?teste'; browser = await chromium.launch(); });
after(async () => { await browser.close(); server.close(); });

async function open(run, opt = {}) {
  const ctx = await browser.newContext({ viewport: opt.size || { width: 412, height: 860 }, hasTouch: true, isMobile: true, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: opt.calm ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(e.message));
  await pg.addInitScript(lang => {
    Element.prototype.requestFullscreen = () => Promise.resolve();
    localStorage.setItem('rabiscolandia.pref', JSON.stringify({ musica: false, efeitos: false, voz: false, tour: { livre: 1, colorir: 1, numeros: 1 } }));
    if (lang) localStorage.setItem('bolinho:idioma', lang);
  }, opt.lang);
  await pg.goto(base); await pg.click('#btEntrar'); await pg.waitForSelector('#menu.ativa');
  try { await run(pg); assert.deepEqual(errors, []); } finally { await ctx.close(); }
}
const page = async (pg, id, mode = 'colorir') => { await pg.evaluate(([i, m]) => DesenhoApp.abrirPagina(DesenhoPaginas.LISTA.find(p => p.id === i), m, -1), [id, mode]); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(350); };
const free = async pg => { await pg.click('#btLivre'); await pg.waitForSelector('#pintar.ativa'); await pg.waitForTimeout(350); };

// size of the coloring page on the screen in 0.1.26 (measured on 24/Dec/2026; 1024×768: what fitted, there it was cut)
const SIZES = [[360, 740, 321], [412, 780, 368], [412, 915, 368], [768, 1024, 686], [740, 360, 280], [860, 412, 327], [1024, 768, 525]];
/* what is not whole, on top and big enough: [] when everything is in sight */
const hidden = (pg, sel, min) => pg.evaluate(([sel, min]) => [...document.querySelectorAll(sel)].filter(e => e.offsetParent).map(e => {
  const r = e.getBoundingClientRect(), w = e.offsetWidth, h = e.offsetHeight, name = (e.dataset.f || e.id || e.getAttribute('aria-label') || e.className) + ' ' + Math.round(w) + '×' + Math.round(h) + ' @' + Math.round(r.x) + ',' + Math.round(r.y);
  if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) return 'outside: ' + name;
  if (Math.min(w, h) < min) return 'small: ' + name;
  for (const [fx, fy] of [[0.5, 0.5], [0.5, 0.12], [0.5, 0.88], [0.12, 0.5], [0.88, 0.5]]) { const o = document.elementFromPoint(r.x + r.width * fx, r.y + r.height * fy); if (!o || !(e === o || e.contains(o))) return 'covered or cut: ' + name; }
  return '';
}).filter(Boolean), [sel, min]);
const settled = pg => pg.waitForTimeout(5600);   // the shared "Tela inteira" tab opens for the first seconds; it is not part of this screen

for (const [w, h, before] of SIZES) test('CA-1, CA-4, CA-6: ' + w + '×' + h, () => open(async pg => {
  await free(pg); await settled(pg);
  const all = '#cores .cor, #grossuras .grossura, #ferramentas .ferramenta';
  assert.equal(await pg.locator('#cores .cor').count(), 20); assert.equal(await pg.locator('.grossura').count(), 5); assert.equal(await pg.locator('#ferramentas .ferramenta').count(), 6);
  assert.deepEqual(await hidden(pg, all + ', #topo button', 30), [], 'free drawing');
  const sheet = await pg.locator('#tela').boundingBox(); assert.ok(sheet.width * sheet.height > w * h * 0.4, 'the free sheet became too small: ' + JSON.stringify(sheet));
  for (const [id, mode, sel] of [['turma-gatinha', 'colorir', all], ['unicornio', 'colorir', all], ['gato-sorvete', 'numeros', '#paleta .num']]) {
    await page(pg, id, mode);
    assert.ok(await pg.locator(sel).count() >= 9);
    assert.deepEqual(await hidden(pg, sel + ', #flutua button, #topo button', 30), [], id + ' ' + mode);
    const p = await pg.evaluate(() => { const a = DesenhoMotor.aTela(3396, 3396), b = DesenhoMotor.aTela(4796, 4796), s = DesenhoMotor.tamanhoTela(); return { x: a.x, y: a.y, r: s.larg - b.x, b: s.alt - b.y, size: b.x - a.x }; });
    assert.ok(p.size >= before - 1, id + ' ' + mode + ': the drawing shrank from ' + before + ' to ' + p.size);
    assert.ok(Math.min(p.x, p.y, p.r, p.b) >= 0, id + ' ' + mode + ': the drawing is cut ' + JSON.stringify(p));
  }
  await page(pg, 'unicornio'); await pg.locator('#cores .cor').nth(3).click(); const o = await pg.locator('#tela').boundingBox();
  await pg.touchscreen.tap(o.x + o.width / 2, o.y + o.height / 2); await pg.click('#btVida'); await pg.waitForTimeout(900);
  assert.ok(await pg.locator('#btVideo').isVisible()); assert.deepEqual(await hidden(pg, '#topo button, #vidaFaixa button', 30), [], 'alive');
  const life = await pg.locator('#vidaFaixa').boundingBox(), bar = await pg.locator('#barra').boundingBox(); assert.ok(life.width > bar.width - 20, 'the motions must use the whole bar');
  await pg.click('#vidaPronto'); await pg.waitForTimeout(200); assert.deepEqual(await hidden(pg, all + ', #flutua button, #topo button', 30), [], 'after Done');
  const height = () => pg.evaluate(() => document.getElementById('barra').offsetHeight + 'x' + document.getElementById('barra').offsetWidth), was = await height();
  for (const c of [3, 12]) await pg.locator('#cores .cor').nth(c).click();
  assert.equal(await height(), was, 'the bar must not jump when a color is chosen');
  for (const how of ['#btVariacao', '.ferramenta[data-f="pinceis"]', '.ferramenta[data-f="adesivo"]', '.ferramenta[data-f="fundo"]', '#cores .arco']) {
    await pg.click(how); await pg.waitForTimeout(260); if (!await pg.locator('#painel').isVisible()) { await pg.click(how); await pg.waitForTimeout(260); }
    const b = await pg.locator('#painel').boundingBox();
    const nav = await pg.locator('.bolinho-nav').boundingBox(); assert.ok(b.y >= nav.y + nav.height - 0.5 || b.x >= nav.x + nav.width, how + ': panel under 🏠 🚪');
    assert.ok(b && b.x >= 0 && b.y >= 0 && b.x + b.width <= w + 0.5 && b.y + b.height <= h + 0.5 && b.height > 120 && b.width > 230, how + ': panel outside the screen or squeezed ' + JSON.stringify(b));
    await pg.click('#painelFechar'); await pg.waitForTimeout(120);
  }
}, { size: { width: w, height: h } }));

test('CA-2: on a 412×915 phone the dots are at least 40 wide', () => open(async pg => {
  await free(pg); assert.ok((await pg.locator('#cores .cor').nth(5).evaluate(e => e.offsetWidth)) >= 40);
  await page(pg, 'unicornio'); assert.ok((await pg.locator('#cores .cor').nth(5).evaluate(e => e.offsetWidth)) >= 40);
}, { size: { width: 412, height: 915 } }));

test('CA-3: every color of the game is there in each of the pages, or one almost equal', () => open(async pg => {
  const lost = await pg.evaluate(async () => {
    const out = [], rgb = c => { const m = c.match(/\d+/g); return c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : m.slice(0, 3).map(Number); };
    for (const p of DesenhoPaginas.LISTA) {
      DesenhoApp.abrirPagina(p, 'colorir', -1); await new Promise(r => setTimeout(r, 30));
      const seen = [...document.querySelectorAll('#cores .cor:not(.arco)')].map(b => rgb(b.style.backgroundColor));
      DesenhoApp.CORES.concat(p.cores).forEach(c => { const q = rgb(c); if (!seen.some(s => Math.hypot(s[0] - q[0], s[1] - q[1], s[2] - q[2]) < 34)) out.push(p.id + ' ' + c); });
      p.cores.forEach((c, i) => { if (rgb(c).join() !== seen[i].join()) out.push(p.id + ' color ' + i + ' of the page is not first'); });
    }
    return out;
  });
  assert.deepEqual(lost, []);
}));

const NAMES = { pt: ['Ajuda', 'Colinha', 'Outras cores', 'Ver tudo', 'Não sai da linha', 'Dica'], en: ['Help', 'Cheat sheet', 'Other colors', 'See all', 'Stay inside the lines', 'Hint'], es: ['Ayuda', 'Modelo', 'Otros colores', 'Ver todo', 'Sin salirse', 'Pista'] };
for (const lang of ['pt', 'en', 'es']) for (const size of [{ width: 360, height: 740 }, { width: 860, height: 412 }]) test('CA-5: names written, not cut and off the sheet in ' + lang + ' ' + size.width, () => open(async pg => {
  for (const [mode, ids] of [['colorir', ['btTour', 'btColinha', 'btVariacao', 'btAjustar', 'btLinha']], ['numeros', ['btTour', 'btColinha', 'btVariacao', 'btAjustar', null, 'btDica']]]) {
    await page(pg, 'gato-chuva', mode);
    const sheet = await pg.locator('#tela').boundingBox();
    for (const [i, id] of ids.entries()) {
      if (!id) { assert.ok(await pg.locator('#btLinha').isHidden(), 'the switch is for the coloring book'); continue; }
      const b = pg.locator('#' + id); assert.ok((await b.innerText()).includes(NAMES[lang][i]), id + ': ' + await b.innerText());
      assert.ok(await b.evaluate(e => [e, ...e.querySelectorAll('*')].every(x => x.scrollWidth <= x.clientWidth + 1 || !x.clientWidth)), id + ' name cut in ' + lang);
      const r = await b.boundingBox(); assert.ok(r.width >= 44 && r.height >= 40, id + ' too small ' + JSON.stringify(r));
      assert.ok(r.x + r.width <= sheet.x + 0.5 || r.x >= sheet.x + sheet.width - 0.5 || r.y >= sheet.y + sheet.height - 0.5 || r.y + r.height <= sheet.y + 0.5, id + ' covers the sheet');
    }
  }
}, { size, lang }));

test('CA-5: each named button does what it says', () => open(async pg => {
  await page(pg, 'gato-chuva', 'numeros'); const at = () => pg.evaluate(() => DesenhoMotor.aTela(3396, 3396).x), first = await at();
  await pg.click('#btDica'); await pg.waitForTimeout(600); assert.notEqual(Math.round(await at()), Math.round(first), 'the hint goes to a part');
  await pg.click('#btAjustar'); await pg.waitForTimeout(600); assert.ok(Math.abs(await at() - first) < 1, 'See all brings everything back');
  await page(pg, 'gato-chuva');
  await pg.click('#btColinha'); assert.ok(await pg.locator('#colinha').isVisible()); assert.equal(await pg.getAttribute('#btColinha', 'aria-pressed'), 'true');
  await pg.click('#btColinha'); assert.ok(await pg.locator('#colinha').isHidden());
  await pg.click('#btVariacao'); assert.ok(await pg.locator('#painel').isVisible()); await pg.click('#painelFechar');
  await pg.click('#btTour'); assert.ok(await pg.locator('.tour-balao').isVisible());
}));

test('CA-7: an invented color shows on the rainbow dot', () => open(async pg => {
  await free(pg); await pg.click('#cores .arco'); await pg.locator('#painel input[type=color]').fill('#123456'); await pg.click('#painelFechar'); const arc = pg.locator('#cores .arco');
  assert.equal(await arc.getAttribute('aria-pressed'), 'true'); assert.equal(await arc.locator('span').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(18, 52, 86)');
  await pg.locator('#cores .cor').nth(2).click(); assert.equal(await pg.locator('#cores .arco').getAttribute('aria-pressed'), 'false');
}));

test('CA-8: the cheat sheet gets out of the way of the finger', () => open(async pg => {
  await page(pg, 'gato-chuva'); await pg.click('#btColinha'); await pg.waitForTimeout(200);
  for (let k = 0; k < 2; k++) {
    const c = await pg.locator('#colinha').boundingBox(), x = c.x + c.width / 2, y = c.y + c.height / 2; await pg.touchscreen.tap(x, y); await pg.waitForTimeout(150);
    const d = await pg.locator('#colinha').boundingBox(); assert.ok(d.x > x || d.x + d.width < x, 'still under the finger');
    assert.ok(d.x >= 0 && d.x + d.width <= 412);
  }
}));
