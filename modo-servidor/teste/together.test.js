// Two guests play together through the host phone, with nothing else within reach (spec docs/specs/modo-servidor.md, RN-13, CA-11).
const test = require('node:test'), assert = require('node:assert'), { open } = require('./guest-util.js');
let H; test.before(async () => { H = await open(); }); test.after(async () => { if (H) await H.close(); });
test('CA-11 Batalha Naval: one creates the match, the other enters with the code, and both are in it', async () => {
  const a = await (await H.guest()).newPage(), b = await (await H.guest()).newPage(), errors = []; for (const p of [a, b]) p.on('pageerror', (e) => errors.push(e.message));
  for (const p of [a, b]) { await p.goto(H.base + '/kids/batalha-naval/'); assert.ok(!(await p.isVisible('#btPerto')), '"Jogar pertinho" needs the camera'); await p.click('#btAmigos'); }
  await a.fill('#nome', 'Ana'); await b.fill('#nome', 'Beto'); await a.click('#btCriar');
  await a.waitForFunction(() => /^[A-Z]{6}$/.test(document.querySelector('#salaCodigo').textContent.trim()), null, { timeout: 8000 }); const code = (await a.textContent('#salaCodigo')).trim();
  await b.fill('#codigo', code); await b.click('#btEntrar');
  await a.waitForFunction(() => /Beto/.test(document.body.innerText), null, { timeout: 8000 }); await b.waitForFunction(() => /Ana/.test(document.body.innerText), null, { timeout: 8000 });
  assert.deepStrictEqual(errors, []);
});
