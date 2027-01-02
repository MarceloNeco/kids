// Two guests play together through the host phone, with nothing else within reach (spec docs/specs/modo-servidor.md, RN-13, CA-11).
const test = require('node:test'), assert = require('node:assert'), { open } = require('./guest-util.js');
let H; test.before(async () => { H = await open(); }); test.after(async () => { if (H) await H.close(); });
test('CA-11 Batalha Naval: one creates the match, the other enters with the code, and both are in it', async () => {
  const a = await (await H.guest()).newPage(), b = await (await H.guest()).newPage(), errors = []; for (const p of [a, b]) p.on('pageerror', (e) => errors.push(e.message));
  for (const p of [a, b]) { await p.goto(H.base + '/kids/batalha-naval/'); assert.ok(!(await p.isVisible('#btPerto')), '"Jogar pertinho" needs the camera'); await p.click('#btAmigos'); }
  await a.fill('#nome', 'Ana'); await b.fill('#nome', 'Beto'); await a.click('#btCriar'); await a.click('#nivel [data-nivel="facil"]');
  await a.waitForFunction(() => /^[A-Z]{6}$/.test(document.querySelector('#salaCodigo').textContent.trim()), null, { timeout: 8000 }); const code = (await a.textContent('#salaCodigo')).trim();
  await b.fill('#codigo', code); await b.click('#btEntrar');
  await a.waitForFunction(() => /Beto/.test(document.body.innerText), null, { timeout: 8000 }); await b.waitForFunction(() => /Ana/.test(document.body.innerText), null, { timeout: 8000 });
  assert.deepStrictEqual(errors, []);
});

test('CA-11 in every game with rooms, two guests talk through the host (the rule of each page lets it)', async () => {
  const fs = require('fs'), path = require('path'), kids = path.join(H.www, 'kids'), games = fs.readdirSync(kids).filter((g) => { const f = path.join(kids, g, 'index.html'); return fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('sala-rede.js'); });
  assert.ok(games.length >= 9, 'games with rooms: ' + games); const ctx = await H.guest(), dead = [];
  // the room is opened from the page of each game, with a channel of its own
  await Promise.all(games.map(async (g) => {
    const a = await ctx.newPage(), b = await ctx.newPage(); await Promise.all([a, b].map((p) => p.goto(H.base + '/kids/' + g + '/')));
    const enter = (p) => p.evaluate((g) => { window.__got = []; return BolinhoRede.abrir({ canal: 'try-' + g, validar: (m) => m, aoReceber: (m) => window.__got.push(m), limite: 6000 }).then((r) => { window.__room = r; return 'in'; }, (e) => String(e)); }, g);
    const said = await Promise.all([enter(a), enter(b)]); if (said.join() === 'in,in') { await a.evaluate(() => { window.__room.mandar({ n: 1 }); window.__room.mandar({ n: 2 }); }); await b.waitForFunction(() => window.__got.length === 2, null, { timeout: 5000 }).catch(() => said.push('nothing came')); }
    if (said.join() !== 'in,in' || await b.evaluate(() => window.__got.map((m) => m.n).join()) !== '1,2' || await a.evaluate(() => window.__got.length)) dead.push(g + ': ' + said); await a.close(); await b.close();
  }));
  await ctx.close(); assert.deepStrictEqual(dead, []);
});
