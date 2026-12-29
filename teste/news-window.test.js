// The "Novidades da semana" window (docs/specs/novidades.md): what "do not show again" hides, the order, new games that got an update.
// Run from the root: node --test teste/news-window.test.js
const test = require('node:test'), assert = require('node:assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const CATALOG = fs.readFileSync(path.join(ROOT, 'catalogo.js'), 'utf8');
const TODAY = Date.parse('2026-12-29T12:00:00');
const phrase = (t) => ({ pt: t + ' em português', en: t + ' in English', es: t + ' en español' });
// aqua: new and updated · quem-e: new, later · enigmas and labirinto: updated only
const NEWS = {
  aqua: { novo: '2026-12-24', atualizado: { data: '2026-12-25', ...phrase('Aqua um') } }, 'quem-e': { novo: '2026-12-28' },
  enigmas: { atualizado: { data: '2026-12-24', ...phrase('Enigmas um') } }, labirinto: { atualizado: { data: '2026-12-29', ...phrase('Labirinto um') } }
};
let server, browser, base;
test.before(async () => {
  server = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids/, ''); if (p.endsWith('/')) p += 'index.html';
    fs.readFile(path.join(ROOT, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(b); });
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port + '/kids/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function shelf(lang) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.addInitScript(([now, l]) => { Date.now = () => now; localStorage.setItem('bolinho:idioma', l); }, [TODAY, lang || 'pt']);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const s = { ctx, news: structuredClone(NEWS) };
  await ctx.route('**/kids/catalogo.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: CATALOG +
    `\n(function (news) { BolinhoCatalogo.jogos.forEach(function (j) { delete j.novo; delete j.atualizado; Object.assign(j, news[j.id] || {}); }); })(${JSON.stringify(s.news)});` }));
  s.page = await ctx.newPage();
  // the window opens 0.9 s after the shelf; null = it did not open
  s.open = async () => {
    await s.page.goto(base);
    if (!await s.page.waitForSelector('.nov:not([hidden])', { timeout: 2500 }).catch(() => null)) return null;
    return s.page.evaluate(() => { const ids = (c) => [...document.querySelectorAll(c + ' li a')].map((a) => a.getAttribute('data-jogo')); return { fresh: ids('.nov-novos'), updated: ids('.nov-atu') }; });
  };
  return s;
}

test('CA-1 and CA-2: "do not show again" hides everything in the window; another phrase, even on the same day, comes back alone', async () => {
  const s = await shelf(); assert.ok(await s.open(), 'the window opens');
  await s.page.click('.nov .nunca');
  assert.equal(await s.open(), null, 'nothing is left after one tap');
  Object.assign(s.news.labirinto.atualizado, phrase('Labirinto dois'));
  assert.deepEqual(await s.open(), { fresh: [], updated: ['labirinto'] }, 'an updated game');
  await s.page.click('.nov .nunca');
  assert.equal(await s.open(), null);
  Object.assign(s.news.aqua.atualizado, phrase('Aqua dois'));
  assert.deepEqual(await s.open(), { fresh: [], updated: ['aqua'] }, 'a game that is also new');
  await s.ctx.close();
});
test('CA-3: the most recent news comes first in both groups', async () => {
  const s = await shelf();
  assert.deepEqual(await s.open(), { fresh: ['quem-e', 'aqua'], updated: ['labirinto', 'enigmas'] });
  await s.ctx.close();
});
test('CA-4: a new game that got an update shows what it is and what changed', async () => {
  for (const [lang, own] of [['pt', 'texto'], ['en', 'en'], ['es', 'es']]) {
    const s = await shelf(lang); await s.open();
    const seen = await s.page.textContent('.nov-novos a[data-jogo="aqua"]'), about = await s.page.evaluate((f) => BolinhoCatalogo.jogos.find((j) => j.id === 'aqua')[f], own);
    assert.ok(seen.includes(about), lang + ': what it is'); assert.ok(seen.includes(NEWS.aqua.atualizado[lang]), lang + ': what changed');
    assert.ok(await s.page.evaluate(() => { const c = document.querySelector('.nov-c'); return c.scrollWidth <= c.clientWidth + 1; }), 'nothing scrolls sideways');
    await s.ctx.close();
  }
});
test('CA-5: Slide, which lives in another repository, tells its news too', () => {
  const w = {}; new Function('window', 'document', CATALOG)(w, { querySelectorAll: () => [] });
  assert.ok(w.BolinhoCatalogo.jogos.find((j) => j.id === 'descida-3d').atualizado);
});
test('CA-6: a list longer than the phone opens at its beginning', async () => {
  const s = await shelf(); for (const id of ['cozinha', 'vruuum', 'peluqueria', 'glub-glub', 'rabiscolandia', 'baguncolandia']) s.news[id] = { atualizado: { data: '2026-12-26', ...phrase(id) } };
  await s.open(); await s.page.waitForTimeout(400);
  const at = await s.page.evaluate(() => { const c = document.querySelector('.nov-c'); return { long: c.scrollHeight > c.clientHeight + 50, top: c.scrollTop, focus: document.activeElement.className }; });
  assert.deepEqual(at, { long: true, top: 0, focus: 'ok' });
  await s.ctx.close();
});
