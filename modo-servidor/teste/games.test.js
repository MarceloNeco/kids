// A guest's browser opens the shelf and every game from the real server of the host app, at a network address that is NOT secure
// (spec docs/specs/modo-servidor.md, RN-6, CA-3). Never 127.0.0.1: browsers treat it as secure and hide what a guest would meet.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright'), { start } = require('./server-util.js'), { bundle } = require('../bundle.js');
const root = path.join(__dirname, '../..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'host-games-'));
const ip = Object.values(os.networkInterfaces()).flat().filter((i) => i.family === 'IPv4' && !i.internal).map((i) => i.address)[0];
const pixel = [path.join(root, 'motor-pixel'), path.join(root, '../motor-pixel')].find((d) => fs.existsSync(path.join(d, '1.0/libs')));
let s, browser, base;
test.before(async () => {
  assert.ok(ip, 'this machine has no network address besides 127.0.0.1'); assert.ok(pixel, 'put a copy of motor-pixel at the root or beside the repository');
  bundle({ root, pixel, out: path.join(tmp, 'www') }); s = await start(path.join(tmp, 'www')); base = 'http://' + ip + ':' + s.port; browser = await chromium.launch();
});
test.after(async () => { if (browser) await browser.close(); if (s) s.stop(); fs.rmSync(tmp, { recursive: true, force: true }); });
async function guest() {
  const ctx = await browser.newContext({ viewport: { width: 384, height: 730 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => localStorage.setItem('bolinho:novidades-ocultas', '["*"]'));
  ctx.away = []; await ctx.route((u) => u.origin !== base, (r) => { ctx.away.push(r.request().url()); return r.abort(); }); return ctx;
}
// the games in sight on the shelf, as a guest sees them
const cards = (pg) => pg.evaluate(() => [...document.querySelectorAll('.card')].filter((c) => getComputedStyle(c).display !== 'none').map((c) => ({ id: c.dataset.jogo, url: c.querySelector('.c-jogar').getAttribute('href') })));

test('CA-3 the shelf of a guest: no game that cannot be played, no offer to keep games on the device, no error', async () => {
  const ctx = await guest(), pg = await ctx.newPage(), errors = []; pg.on('pageerror', (e) => errors.push(e.message));
  await pg.goto(base + '/kids/'); await pg.waitForSelector('.filtros .f-todos'); await pg.waitForFunction(() => document.documentElement.getAttribute('data-dgo-desligados')); await pg.waitForTimeout(500);
  assert.strictEqual(await pg.evaluate(() => isSecureContext), false, 'the test must be on an address that is not secure');
  const ids = (await cards(pg)).map((c) => c.id);
  for (const no of ['slide', 'danca-na-sala', 'baguncolandia', 'contador-de-historias']) assert.ok(!ids.includes(no), no + ' cannot be played here');
  assert.ok(ids.includes('batalha-naval') && ids.length >= 20, 'games in sight: ' + ids);
  assert.ok(!(await pg.isVisible('#todos')), 'the panel "Guardar todos"'); assert.ok(!(await pg.locator('#pronto').count()) || !(await pg.isVisible('#pronto')), 'the badge "ready without internet"');
  assert.deepStrictEqual(errors, []); await ctx.close();
});

test('CA-3 every game in sight opens from the host: its first screen has a button, no error, and no file is missing', async () => {
  const first = await guest(), shelf = await first.newPage(); await shelf.goto(base + '/kids/'); await shelf.waitForFunction(() => document.documentElement.getAttribute('data-dgo-desligados')); await shelf.waitForTimeout(300);
  const list = await cards(shelf); await first.close(); const bad = [];
  const one = async (g) => {
    const ctx = await guest(), pg = await ctx.newPage(), said = [];
    pg.on('pageerror', (e) => said.push('error: ' + e.message.slice(0, 120))); pg.on('response', (r) => { if (r.status() >= 400 && !/\/sw\.js|versoes\.json|\.mp3$/.test(r.url())) said.push(r.status() + ' ' + new URL(r.url()).pathname); });
    try { await pg.goto(new URL(g.url, base + '/kids/').href, { timeout: 20000 }); await pg.waitForFunction(() => [...document.querySelectorAll('button, a')].some((b) => b.getClientRects().length && b.textContent.trim()), null, { timeout: 15000 }); await pg.waitForTimeout(800); } catch (e) { said.push(String(e).slice(0, 120)); }
    if (said.length) bad.push(g.id + ' → ' + [...new Set(said)].join(' | ')); await ctx.close();
  };
  for (let i = 0; i < list.length; i += 3) await Promise.all(list.slice(i, i + 3).map(one));
  assert.ok(list.length >= 20); assert.deepStrictEqual(bad, []);
});
