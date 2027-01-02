// The Descida 3D card (docs/specs/descida-3d-card.md): a game that still lives in FeatureTesting, shown on the shelf as a test version.
const test = require('node:test'), assert = require('node:assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
test('CA-1 and CA-2: the card is on the shelf, leads to the game and follows the filters', async () => {
  const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids/, ''); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise((ok) => s.listen(0, ok)); const b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block' })).newPage(); await p.goto(`http://localhost:${s.address().port}/kids/`);
    const card = p.locator('[data-catalogo="estante"] .card[data-jogo="descida-3d"]'); assert.equal(await card.count(), 1); assert.match(await card.textContent(), /Slide/);
    assert.ok((await card.locator('a').evaluateAll((l) => l.map((a) => new URL(a.href).pathname))).includes('/FeatureTesting/descida-3d/'));
    const seen = (f) => p.evaluate((x) => { BolinhoCatalogo.filtrar(x); const c = document.querySelector('[data-catalogo="estante"] .card[data-jogo="descida-3d"]'); return getComputedStyle(c).display !== 'none' && !c.hidden; }, f);
    const names = await p.evaluate(() => [...document.querySelectorAll('[data-f]')].map((x) => x.getAttribute('data-f'))); assert.ok(names.includes('cam') && names.includes('off'), names.join());
    assert.equal(await seen(['cam']), true); assert.equal(await seen(['off']), false); assert.equal(await seen(['tv']), true); assert.equal(await seen(['dois']), true);
    assert.equal(await card.getAttribute('data-tv'), '?tv'); assert.equal(await card.locator('a.c-tv').evaluate((a) => new URL(a.href).search), '?tv');
  } finally { await b.close(); s.close(); }
});
test('CA-3: the card and the news of the week tell about the bicycle, in the three languages', () => {
  const all = fs.readFileSync(path.join(ROOT, 'catalogo.js'), 'utf8'), from = all.indexOf("id: 'descida-3d'"), card = all.slice(from, all.indexOf('{ id:', from + 10)); assert.ok(from > 0 && card.length > 200);
  const field = (name, text = card) => { const m = text.match(new RegExp('\\b' + name + ": '((?:[^'\\\\]|\\\\.)*)'")); assert.ok(m, 'no field ' + name); return m[1]; }, news = card.slice(card.indexOf('atualizado:'));
  for (const [lang, word] of [['texto', /bicicleta/i], ['en', /bike|bicycle/i], ['es', /bici/i]]) assert.match(field(lang), word, lang);
  for (const [lang, word] of [['pt', /bicicleta/i], ['en', /bike|bicycle/i], ['es', /bici/i]]) { const t = field(lang, news); assert.match(t, word, 'news ' + lang); assert.ok(t.length <= 180, lang + ': ' + t.length + ' letters'); }
  assert.ok(field('data', news) >= '2027-01-01', 'the date of the news is the one of the bicycle');
});

