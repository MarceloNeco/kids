// Inside a place, at rest, the cook does not cover what the child taps, is whole in the scene and is not smaller than before.
// At the farm and at the river he is part of the scene (he milks the cow, he fishes from the pier: `fixed`): there only "he shows"
// and "not smaller" are measured (the exception is written in the spec, L1 and L3).
// Spec docs/specs/mao-na-massa-cidade-lugares.md (L1 to L4, CA-1 to CA-3). node --test cozinha/teste/places-sight.test.js (from the root)
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir, comecar } = require('./navegador.js');

const PLACES = ['feira', 'mercado', 'padaria', 'horta', 'pomar', 'galinheiro', 'vaca', 'rio', 'vizinha'];
// how tall the cook was on the screen in 0.20.0, in points (measured with Places3D.medir before this slice)
const BEFORE = {"390x844":{"feira":186,"mercado":159,"padaria":197,"horta":124,"pomar":117,"galinheiro":130,"vaca":164,"rio":169,"vizinha":195},"844x390":{"feira":141,"mercado":117,"padaria":209,"horta":147,"pomar":122,"galinheiro":161,"vaca":150,"rio":89,"vizinha":115},"1024x768":{"feira":168,"mercado":168,"padaria":246,"horta":244,"pomar":240,"galinheiro":208,"vaca":334,"rio":172,"vizinha":224}};
const real = e => e.filter(x => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(x));
test.before(iniciar);
test.after(fechar);

const rest = async pg => { await pg.waitForFunction(() => { const m = window.Places3D && Places3D.medir(); return m && m.rest; }, null, { timeout: 15000 }); await pg.waitForTimeout(900); return pg.evaluate(() => Places3D.medir()); };
const check = (m, where, base) => {
  const bad = m.cover.filter(c => c.part > 0.10).map(c => c.what + ' ' + c.part.toFixed(2));
  if (!m.fixed) assert.deepEqual(bad, [], where + ': o cozinheiro tapa o que se toca');
  assert.ok(m.part >= 0.9, where + ': o cozinheiro aparece (' + m.part.toFixed(2) + ')');
  if (!m.fixed) assert.equal(m.cut, false, where + ': o cozinheiro inteiro dentro da cena (' + m.cook.join(',') + ' de ' + Math.round(m.w) + '×' + Math.round(m.h) + ')');
  if (base) assert.ok(m.cook[3] - m.cook[1] >= base - 2, where + ': o cozinheiro não ficou menor (' + (m.cook[3] - m.cook[1]) + ' de ' + base + ')');
};

for (const [w, h] of [[390, 844], [844, 390], [1024, 768]]) test('CA-1, CA-3 ' + w + '×' + h + ': nos 7 lugares em que ele espera, o cozinheiro não tapa o que se toca e está inteiro; nos 9, aparece e não ficou menor', { timeout: 240000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: w, height: h }, { hasTouch: true }); await pg.goto(pg.url() + '&vila3d&lugar3d');
  await comecar(pg, 'medio', 'bolo-cenoura');
  for (const id of PLACES) {
    await pg.evaluate(i => document.querySelector('[data-lugar="' + i + '"]').click(), id); await pg.waitForSelector('#lugar.ativa', { timeout: 30000 });
    check(await rest(pg), id, BEFORE[w + 'x' + h][id]);
    await pg.click('#lugar .voltar', { force: true }); await pg.waitForSelector('#mapa.ativa'); await pg.waitForTimeout(300);
  }
  assert.deepEqual(real(erros), []); await ctx.close();
});

// CA-2: after picking something, the cook goes back to his corner
for (const [w, h] of [[390, 844], [844, 390], [1024, 768]]) for (const [id, sel] of [['horta', '.planta.hit:not([disabled])'], ['pomar', '.fruta.madura:not([disabled])'], ['galinheiro', '.galinha.hit']]) test('CA-2 ' + w + '×' + h + ' ' + id + ': depois de colher, o cozinheiro volta ao seu canto', { timeout: 120000 }, async () => {
  const { ctx, pg, erros } = await abrir({ width: w, height: h }, { hasTouch: true }); await pg.goto(pg.url() + '&vila3d&lugar3d');
  await comecar(pg, 'medio', 'bolo-cenoura');
  await pg.evaluate(i => document.querySelector('[data-lugar="' + i + '"]').click(), id); await pg.waitForSelector('#lugar.ativa', { timeout: 30000 });
  const home = await rest(pg);
  // a real tap, in the middle of the thing: the cook walks there, picks and (the rule) comes back
  const spot = await pg.evaluate(s => { const r = document.querySelector('#jogoLugar ' + s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  const went = pg.waitForFunction(() => !Places3D.medir().rest, null, { timeout: 5000, polling: 30 }).then(() => true, () => false);
  await pg.mouse.click(spot[0], spot[1]); assert.equal(await went, true, 'o cozinheiro saiu do lugar para colher (senão o teste não prova nada)');
  const back = await rest(pg); check(back, id + ' depois de colher');
  assert.ok(Math.abs(back.cook[0] - home.cook[0]) <= 6 && Math.abs(back.cook[1] - home.cook[1]) <= 6, 'voltou ao mesmo canto (' + back.cook.join(',') + ' e ' + home.cook.join(',') + ')');
  assert.deepEqual(real(erros), []); await ctx.close();
});
