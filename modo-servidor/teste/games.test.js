// A guest's browser opens the shelf and every game from the real server of the host app, at a network address that is NOT secure
// (spec docs/specs/modo-servidor.md, RN-6, CA-3). Never 127.0.0.1: browsers treat it as secure and hide what a guest would meet.
const test = require('node:test'), assert = require('node:assert'), { open, cards } = require('./guest-util.js');
let H; test.before(async () => { H = await open(); }); test.after(async () => { if (H) await H.close(); });

test('CA-3 the shelf of a guest: no game that cannot be played, no offer to keep games on the device, no error', async () => {
  const ctx = await H.guest(), pg = await ctx.newPage(), errors = []; pg.on('pageerror', (e) => errors.push(e.message));
  const ids = (await cards(pg, H.base)).map((c) => c.id); await pg.waitForSelector('.filtros .f-todos');
  assert.strictEqual(await pg.evaluate(() => isSecureContext), false, 'the test must be on an address that is not secure');
  for (const no of ['slide', 'danca-na-sala', 'baguncolandia', 'contador-de-historias']) assert.ok(!ids.includes(no), no + ' cannot be played here');
  assert.ok(ids.includes('batalha-naval') && ids.length >= 20, 'games in sight: ' + ids);
  assert.ok(!(await pg.isVisible('#todos')), 'the panel "Guardar todos"'); assert.ok(!(await pg.locator('#pronto').count()) || !(await pg.isVisible('#pronto')), 'the badge "ready without internet"');
  // what a phone only gives to a secure address is not offered: installing, the camera, tilting; and nothing says the games work away from the host
  const seen = await pg.evaluate(() => [...document.querySelectorAll('.card .ic-cam, .card .ic-incl, .card .ic-off, .f-cam, .f-incl, .f-off, .c-inst, .bc-inst')].filter((e) => e.getClientRects().length).map((e) => e.className));
  assert.deepStrictEqual([...new Set(seen)], []); assert.ok(await pg.isVisible('.f-dois')); const card = '.card[data-jogo="vruuum-3d"]'; await pg.click(card + ' .c-q'); const said = await pg.innerText(card);
  assert.match(said, /Joga na TV/); assert.ok(!/Funciona sem internet|Inclinar|com o corpo/.test(said), 'the explanation of a card: ' + said);
  assert.deepStrictEqual(errors, []); await ctx.close();
});

test('CA-14 a guest on an Android is not offered the app: the box of the shelf does not show in the package', async () => {
  const ctx = await H.guest('Mozilla/5.0 (Linux; Android 14; SM-A155M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'), pg = await ctx.newPage(); await cards(pg, H.base);
  assert.strictEqual(await pg.locator('#hostApp').count(), 1, 'the piece is in the page: the measure works'); assert.ok(!(await pg.isVisible('#hostApp'))); await ctx.close();
});

test('CA-3 every game in sight opens from the host: its first screen has a button, no error, and no file is missing', async () => {
  const first = await H.guest(), list = await cards(await first.newPage(), H.base); await first.close(); const bad = [];
  const one = async (g) => {
    const ctx = await H.guest(), pg = await ctx.newPage(), said = [];
    pg.on('pageerror', (e) => said.push('error: ' + e.message.slice(0, 120))); pg.on('response', (r) => { if (r.status() >= 400 && !/\/sw\.js|versoes\.json|\.mp3$/.test(r.url())) said.push(r.status() + ' ' + new URL(r.url()).pathname); });
    try { await pg.goto(new URL(g.url, H.base + '/kids/').href, { timeout: 20000 }); await pg.waitForFunction(() => [...document.querySelectorAll('button, a')].some((b) => b.getClientRects().length && b.textContent.trim()), null, { timeout: 15000 }); await pg.waitForTimeout(800); } catch (e) { said.push(String(e).slice(0, 120)); }
    if (said.length) bad.push(g.id + ' → ' + [...new Set(said)].join(' | ')); await ctx.close();
  };
  for (let i = 0; i < list.length; i += 3) await Promise.all(list.slice(i, i + 3).map(one));
  assert.ok(list.length >= 20); assert.deepStrictEqual(bad, []);
});
