// The games without rooms on the 2021 LG TV (spec docs/specs/jogos-tv-antiga.md).
// From the repository root: node --test teste/old-tv-games.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const tv = require('../ferramentas/tv79.js');
const root = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const GAMES = ['aqua', 'a-garra', 'jogoteca', 'fruta-podre', 'tijolaco', 'meu-amiguinho', 'meu-amiguinho-3d', 'campo-minado', 'enigmas', 'labirinto'];
const TAG = '<script src="../old-browser.js" data-fora-do-arquivo></script>';

test('CA-1: the piece comes after the styles and before the programs, and is kept on the device', () => {
  for (const g of GAMES) {
    const html = read(g + '/index.html'), at = html.indexOf(TAG), body = html.indexOf('<body');
    assert.ok(at > body, g + ': on the page, after the content'); assert.equal(html.slice(body).match(/<script\b[^>]*\bsrc=[^>]*><\/script>/)[0], TAG, g + ': the first program');
    assert.ok(read(g + '/sw.js').includes("'../old-browser.js'"), g + ': on the list of sw.js');
  }
});

test('CA-2: the phone takes the six letters of the code of Rabiscolândia', async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/kids\//, ''); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' }[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise((k) => srv.listen(0, '127.0.0.1', k)); const b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    const pg = await ctx.newPage(); await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/rabiscolandia/'); await pg.waitForSelector('#ctrlCodigo', { state: 'attached' });
    const got = await pg.evaluate(() => { const c = document.getElementById('ctrlCodigo'); c.value = ''; for (const l of 'abcdef') { c.value += l; c.dispatchEvent(new Event('input', { bubbles: true })); } return c.value; });
    assert.equal(got, 'ABCDEF');
  } finally { await b.close(); srv.close(); }
});

test('CA-5: the star of the levels and the arrow of "start over" are drawings, not letters', () => {
  assert.ok(!/>★</.test(read('tijolaco/app.js')), 'tijolaco: the star'); assert.match(read('tijolaco/app.js'), /class="st"[^\n]*STAR/);
  const b = /<button id="btZerar"[\s\S]*?<\/button>/.exec(read('enigmas/index.html'))[0];
  assert.ok(!b.includes('↺'), 'enigmas: the arrow'); assert.match(b, /<svg [^>]*aria-hidden="true"[\s\S]*<\/svg><span data-t="Começar do zero\|Start over\|Empezar de cero">/);
});

test('CA-3 and CA-4: in a real Chromium 79 the first screens are whole, and the maze appears', async (t) => {
  if (!tv.findBrowser()) return t.skip('the old browser is not on this computer: node ferramentas/tv79.js says how to get it');
  const all = await tv.run(GAMES);
  for (const g of GAMES) { assert.deepEqual(all[g].covered, [], g + ': covered'); assert.deepEqual(all[g].glued, [], g + ': glued'); assert.deepEqual(all[g].squares, [], g + ': squares'); }
  const m = await tv.run(['labirinto'], { extra: '(async function(){var b=document.querySelector("#btJogar,.bt-jogar,#jogar");if(b)b.click();await new Promise(function(r){setTimeout(r,2500)});return Math.max.apply(0,[].map.call(document.querySelectorAll("canvas,svg"),function(c){var r=c.getBoundingClientRect();return Math.min(r.width,r.height)}))})()' });
  assert.ok(m.labirinto.extra > 400, 'the maze has a size: ' + m.labirinto.extra);
});
