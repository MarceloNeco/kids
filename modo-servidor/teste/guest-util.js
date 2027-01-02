// The package served by the real Java server at a network address, and a guest's browser that reaches nothing else.
const fs = require('fs'), os = require('os'), path = require('path'), { chromium } = require('playwright'), { start } = require('./server-util.js'), { bundle } = require('../bundle.js');
const root = path.join(__dirname, '../..');
exports.open = async function (args) {
  const ip = Object.values(os.networkInterfaces()).flat().filter((i) => i.family === 'IPv4' && !i.internal).map((i) => i.address)[0];
  const pixel = [path.join(root, 'motor-pixel'), path.join(root, '../motor-pixel')].find((d) => fs.existsSync(path.join(d, '1.0/libs')));
  if (!ip) throw new Error('this machine has no network address besides 127.0.0.1'); if (!pixel) throw new Error('put a copy of motor-pixel at the root or beside the repository');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'host-games-')); bundle({ root, pixel, out: path.join(tmp, 'www') });
  const s = await start(path.join(tmp, 'www')), base = 'http://' + ip + ':' + s.port, browser = await chromium.launch({ args: args || [] });
  return { base, www: path.join(tmp, 'www'), close: async () => { await browser.close(); s.stop(); fs.rmSync(tmp, { recursive: true, force: true }); },
    guest: async (userAgent) => { const ctx = await browser.newContext({ userAgent, viewport: { width: 384, height: 730 }, isMobile: true, hasTouch: true, locale: 'pt-BR' });
      await ctx.addInitScript(() => localStorage.setItem('bolinho:novidades-ocultas', '["*"]')); await ctx.route((u) => u.origin !== base, (r) => r.abort()); return ctx; } };
};
// the games in sight on the shelf, as a guest sees them
exports.cards = async function (pg, base) {
  await pg.goto(base + '/kids/'); await pg.waitForFunction(() => document.documentElement.getAttribute('data-dgo-desligados')); await pg.waitForTimeout(300);
  return pg.evaluate(() => [...document.querySelectorAll('.card')].filter((c) => getComputedStyle(c).display !== 'none').map((c) => ({ id: c.dataset.jogo, url: c.querySelector('.c-jogar').getAttribute('href') })));
};
