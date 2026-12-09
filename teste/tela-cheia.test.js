// Full screen on phones and tablets: tela-cheia.js (the shelf: first touch asks for full screen) and telacheia.js (every
// game: the small "Tela inteira" tab on the left edge). Run from the repository root: node --test teste/tela-cheia.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const PAGE = '<!doctype html><html lang="pt-BR"><head><meta name="viewport" content="width=device-width"></head>' +
  '<body style="margin:0;height:100vh"><button class="bc-inst" style="position:absolute;top:0;right:0;width:80px;height:40px">i</button><main style="height:100%"></main></body></html>';

// records every full screen request instead of asking the browser (and says yes, like a phone does); optional fake display mode (installed app)
function spy(displayMode) {
  return `(() => {
    window.__pedidos = [];
    Element.prototype.requestFullscreen = function (op) { window.__pedidos.push(op || null); return Promise.resolve(); };
    if (${JSON.stringify(displayMode || '')}) {
      const real = window.matchMedia.bind(window);
      window.matchMedia = (q) => /display-mode: ${displayMode || 'x'}/.test(q) ? { matches: true, addEventListener() {} } : real(q);
    }
  })()`;
}
async function open(browser, ctxOp, file, displayMode) {
  const ctx = await browser.newContext(ctxOp);
  const pg = await ctx.newPage();
  await pg.addInitScript(spy(displayMode));
  await pg.route('http://kids.test/**', (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: PAGE.replace('</body>', '<script src="/' + file + '"></script></body>') });
    return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(root, u.pathname.slice(1)), 'utf8') });
  });
  await pg.goto('http://kids.test/');
  return { ctx, pg };
}
const PHONE = { viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true };
const DESK = { viewport: { width: 1280, height: 800 } };

test('tela-cheia.js (shelf): the first touch asks for full screen once; not on a computer, on Silk or as an installed app', async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  try {
    let x = await open(b, PHONE, 'tela-cheia.js');
    await x.pg.tap('.bc-inst');
    assert.deepEqual(await x.pg.evaluate(() => window.__pedidos), [], 'the install button does not ask');
    await x.pg.tap('main');
    assert.deepEqual(await x.pg.evaluate(() => window.__pedidos), [{ navigationUI: 'hide' }]);
    await x.ctx.close();

    for (const [name, op, mode] of [['computer', DESK], ['Silk (Fire tablet)', Object.assign({ userAgent: 'Mozilla/5.0 (Linux; Android 9; KFTRWI) AppleWebKit/537.36 (KHTML, like Gecko) Silk/120 Safari/537.36' }, PHONE)], ['installed app', PHONE, 'standalone']]) {
      x = await open(b, op, 'tela-cheia.js', mode);
      if (op.hasTouch) await x.pg.tap('main'); else await x.pg.click('main');
      assert.deepEqual(await x.pg.evaluate(() => window.__pedidos), [], name + ': does not ask');
      await x.ctx.close();
    }
  } finally { await b.close(); }
});

test('telacheia.js (games): the "Tela inteira" tab shows on a touch screen, speaks the page language, asks on tap; none on a computer or as an app', async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  try {
    let x = await open(b, PHONE, 'telacheia.js');
    await x.pg.waitForSelector('.tela-inteira-bt', { state: 'visible' });
    assert.equal((await x.pg.textContent('.tela-inteira-bt .t')), 'Tela inteira');
    await x.pg.evaluate(() => { document.documentElement.lang = 'en'; });
    await x.pg.waitForFunction(() => document.querySelector('.tela-inteira-bt .t').textContent === 'Full screen');
    await x.pg.evaluate(() => { document.documentElement.lang = 'es'; });
    await x.pg.waitForFunction(() => document.querySelector('.tela-inteira-bt').getAttribute('aria-label') === 'Pantalla completa');
    await x.pg.tap('.tela-inteira-bt');
    assert.deepEqual(await x.pg.evaluate(() => window.__pedidos), [{ navigationUI: 'hide' }]);
    assert.equal(await x.pg.evaluate(() => typeof window.SolverTelaInteira.pedir), 'function');
    await x.ctx.close();

    for (const [name, op, mode] of [['computer', DESK], ['installed app', PHONE, 'standalone']]) {
      x = await open(b, op, 'telacheia.js', mode);
      await x.pg.waitForTimeout(200);
      assert.equal(await x.pg.locator('.tela-inteira-bt:visible').count(), 0, name + ': no tab');
      await x.ctx.close();
    }
  } finally { await b.close(); }
});

test('both files exist once, with distinct jobs written at the top', () => {
  assert.match(fs.readFileSync(path.join(root, 'tela-cheia.js'), 'utf8'), /Usado pela estante/);
  assert.match(fs.readFileSync(path.join(root, 'telacheia.js'), 'utf8'), /todos os jogos/);
});
