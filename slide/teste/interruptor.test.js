// O interruptor do Slide no RootifyONE (kids/docs/specs/slide-no-kids.md, RN-10): desligado, a página fica vazia; ligado, nada muda.
import test from 'node:test'; import assert from 'node:assert/strict'; import { servir, chromium } from './util.js';
let S, B; test.before(async () => { S = await servir(); B = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); }); test.after(async () => { await B.close(); S.close(); });
async function abre(busca, recursos) { const c = await B.newContext({ viewport: { width: 360, height: 740 } }), p = await c.newPage(), ruins = []; p.on('pageerror', (e) => ruins.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') ruins.push(m.text()); });
  await c.route('**/solverone-dados/recursos/kids.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ recursos }) })); await p.goto(`http://localhost:${S.address().port}/kids/slide/${busca}`); return { p, c, ruins }; }
const some = (p) => p.waitForFunction(() => getComputedStyle(document.body).display === 'none', null, { timeout: 8000 }).then(() => true, () => false);

test('RN-10: com o interruptor desligado a página fica vazia, no celular e na TV', async () => {
  for (const busca of ['?nivel=4', '?tv&nivel=4']) { const { p, c, ruins } = await abre(busca, { slide: { ligado: false } }); assert.equal(await some(p), true, busca + ': a página continuou à vista'); assert.deepEqual(ruins, [], busca); await c.close(); }
});
test('RN-10: com o interruptor ligado, ou desligado o de outro jogo, a página abre e joga; a proteção da página não barra o pedido', async () => {
  for (const recursos of [{}, { slide: { ligado: true } }, { vruuum: { ligado: false } }]) {
    const { p, c, ruins } = await abre('?nivel=4', recursos); assert.equal(await p.evaluate(() => typeof SolverRecursos), 'object', 'o recursos.js carregou'); await p.waitForTimeout(1500); assert.notEqual(await p.evaluate(() => getComputedStyle(document.body).display), 'none');
    await p.click('#btDedo'); await p.waitForFunction(() => Descida.J.rodando && Descida.J.contagem <= 0, null, { timeout: 40000 }); assert.deepEqual(ruins, [], JSON.stringify(recursos)); await c.close();
  }
});
