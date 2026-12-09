// Perspective wheel carrossel.js (games with several mini-games inside: Jogoteca, TIJOLAÇO; contract at the top of the file).
// Run from the repository root: node --test teste/carrossel.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const PAGE = '<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>' +
  '#roda{position:relative;height:300px} .item{position:absolute;left:50%;top:50%;width:120px;height:120px;background:#fc0}</style></head><body>' +
  '<div id="roda">' + [0, 1, 2, 3, 4].map((i) => '<button class="item" id="i' + i + '">' + i + '</button>').join('') + '</div>' +
  '<script src="/carrossel.js"></script><script>' +
  'window.vistos = []; window.ligado = true;' +
  'window.roda = BolinhoCarrossel.criar({ caixa: document.getElementById("roda"), itens: [].slice.call(document.querySelectorAll(".item")),' +
  ' ligado: function () { return window.ligado; }, inicial: 0, aoMudar: function (i) { window.vistos.push(i); } });' +
  '</script></body></html>';

async function open(browser, op) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 800 } }, op || {}));
  const pg = await ctx.newPage();
  await pg.route('http://kids.test/**', (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: PAGE });
    return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(root, 'carrossel.js'), 'utf8') });
  });
  await pg.goto('http://kids.test/');
  return { ctx, pg };
}
const front = (pg) => pg.evaluate(() => [...document.querySelectorAll('.item')].findIndex((e) => e.classList.contains('roda-frente')));

test('the wheel turns by itself one step every 3 s, in a loop, and says which item came to the front', async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  try {
    const { ctx, pg } = await open(b);
    assert.ok(await pg.evaluate(() => document.getElementById('roda').classList.contains('roda-3d')));
    assert.equal(await front(pg), 0);
    assert.equal(await pg.getAttribute('#i2', 'aria-hidden'), 'true', 'items at the back are hidden from screen readers');
    await pg.waitForFunction(() => window.vistos.length >= 1, null, { timeout: 6000 });
    assert.deepEqual(await pg.evaluate(() => window.vistos), [1]);
    await pg.evaluate(() => window.roda.ir(4));
    await pg.waitForFunction(() => document.getElementById('i4').classList.contains('roda-frente'));
    await pg.waitForFunction(() => window.vistos.includes(0), null, { timeout: 6000 });
    assert.equal(await pg.evaluate(() => window.vistos.at(-1)), 0, 'after the last comes the first');
    await ctx.close();
  } finally { await b.close(); }
});

test('a touch stops the turning; touching an item at the back brings it to the front', async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  try {
    const { ctx, pg } = await open(b);
    const box = await pg.locator('#i1').boundingBox();
    await pg.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await pg.waitForFunction(() => document.getElementById('i1').classList.contains('roda-frente'));
    assert.deepEqual(await pg.evaluate(() => window.vistos), [1]);
    await pg.waitForTimeout(3600);
    assert.equal(await front(pg), 1, 'no more turning by itself after a touch');
    await ctx.close();
  } finally { await b.close(); }
});

test('"reduce motion": no turning by itself; off the mode (ligado false) the items go back to the page', async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  try {
    const { ctx, pg } = await open(b, { reducedMotion: 'reduce' });
    await pg.waitForTimeout(3600);
    assert.deepEqual(await pg.evaluate(() => window.vistos), []);
    assert.equal(await front(pg), 0);
    await pg.evaluate(() => { window.ligado = false; window.roda.conferir(); });
    assert.ok(!(await pg.evaluate(() => document.getElementById('roda').classList.contains('roda-3d'))));
    assert.equal(await pg.evaluate(() => document.getElementById('i0').style.transform), '');
    assert.equal(await pg.getAttribute('#i2', 'aria-hidden'), null);
    await ctx.close();
  } finally { await b.close(); }
});
