// The places in 3D (places3d.js on the single stage of stage3d.js; spec mao-na-massa-3d, A1, A2, A3 and A7): the 9 places open
// with no error, the buttons are over the things and really work, one WebGL screen only, few drawings per frame, and the drawn
// place comes back if the device erases the 3D. From the repository root: node --test cozinha/teste/lugares3d.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir, comecar, noLugar, voltarVila, tem } = require('./navegador.js');

test.before(iniciar);
test.after(fechar);

const clean = e => e.filter(x => !/GL Driver|GPU stall|WebGL|CONTEXT_LOST/i.test(x));
async function open3d(vp, rec, level, flags, motion) {
  const r = await abrir(vp, { isMobile: true, hasTouch: true, reducedMotion: motion || 'reduce' }); r.pg.setDefaultTimeout(8000);
  await r.pg.goto(r.pg.url() + '&lugar3d' + (flags || '')); await r.pg.waitForFunction(() => window.Places3D && window.Cidade3D);
  await r.pg.addStyleTag({ content: '.tela-inteira-bt{display:none!important}' });
  await comecar(r.pg, level || 'medio', rec); return r;
}
async function enter(pg, id) { await noLugar(pg, id); await pg.waitForSelector('#lugar.p3d .palco3d canvas'); await pg.waitForTimeout(350); }
// every thing to pick is a button inside the scene, big enough for a finger and not under another part of the screen
const layout = pg => pg.evaluate(() => {
  const a = document.querySelector('#jogoLugar').getBoundingClientRect(), c = document.querySelector('.palco3d canvas').getBoundingClientRect(), b = document.querySelector('#cestaLugar').getBoundingClientRect(), bad = [];
  const hits = [...document.querySelectorAll('.hit:not([hidden]):not(.some3d):not(.fantasma)')];
  hits.forEach(h => { const r = h.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y); if (x < a.left || x > a.right || y < a.top || y > a.bottom || r.width < 47 || r.height < 47 || !(top === h || h.contains(top) || (top && top.classList.contains('hit')))) bad.push((h.className || h.id) + ' ' + [r.left, r.top, r.width, r.height].map(Math.round)); });
  return { bad, hits: hits.length, fills: Math.abs(c.width - a.width) < 2 && Math.abs(c.height - a.height) < 2, free: a.bottom <= b.top + 1, big: a.height / innerHeight, scroll: document.documentElement.scrollHeight - innerHeight };
});

for (const vp of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1280, height: 800 }]) {
  test('os 9 lugares em 3D ' + vp.width + '×' + vp.height + ': cena cheia, botões em cima das coisas, um palco só e poucos desenhos', { timeout: 60000 }, async () => {
    const { ctx, pg, erros } = await open3d(vp, 'salada-frutas', 'medio', '&vila3d');
    assert.ok(await pg.evaluate(() => new Promise(ok => setTimeout(() => ok(Stage3D.stats.calls), 400))) <= 120, 'desenhos por quadro na cidade');
    for (const id of ['horta', 'pomar', 'galinheiro', 'vaca', 'rio', 'mercado', 'padaria', 'feira', 'vizinha']) {
      await enter(pg, id);
      const m = await layout(pg), who = id + ' ' + JSON.stringify(m);
      assert.deepEqual(m.bad, [], 'botão fora do lugar em ' + who);
      assert.ok(m.fills && m.free, 'a cena não enche o espaço: ' + who);
      assert.ok(m.big > (vp.height < 500 ? 0.55 : 0.6), 'cena pequena: ' + who); assert.ok(m.scroll <= 1, 'a tela rola: ' + who);
      if (id === 'pomar') assert.deepEqual(await pg.evaluate(() => [...document.querySelectorAll('.fruta.hit')].filter(h => { const r = h.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) !== h; }).map(h => h.dataset.ing)), [], 'uma fruta tampa a outra');
      if (id !== 'rio' && id !== 'vizinha') assert.ok(m.hits >= 1, 'nada para tocar: ' + who);
      assert.ok(await pg.evaluate(() => Stage3D.stats.calls) <= 90, 'desenhos demais em ' + id);
      await voltarVila(pg);
    }
    assert.equal(await pg.evaluate(() => Stage3D.stats.contexts), 1, 'uma tela WebGL só');
    assert.deepEqual(clean(erros), []); await ctx.close();
  });
}

test('pegar de verdade em 3D: puxar a cenoura, achar o ovo, tirar o leite, comprar e pedir', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: 390, height: 844 }, 'bolo-cenoura', 'medio', '', 'no-preference');
  await enter(pg, 'horta');
  await pg.evaluate(() => { window.__up = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.className === 'sobe-texto') __up.push(n.textContent); }))).observe(document.body, { childList: true }); });
  const rows = await pg.locator('.planta[data-ing="cenoura"]:not(:disabled)').elementHandles(), carrot = rows[0], next = rows[1];
  await carrot.click({ force: true }); await carrot.click({ force: true }); assert.equal(await tem(pg, 'cenoura'), 0, 'ainda presa na terra');
  await carrot.click({ force: true }); assert.equal(await tem(pg, 'cenoura'), 1);
  // a second one right after: "x2!"
  await next.evaluate(b => { for (let i = 0; i < 3; i++) b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); });
  assert.equal(await tem(pg, 'cenoura'), 2); assert.deepEqual(await pg.evaluate(() => __up), ['x2!']);
  // the cook ran to the plant
  const chef = await pg.evaluate(() => Places3D.estado().chef); assert.ok(Math.abs(chef.x) > 0.05 || Math.abs(chef.z) > 0.05);
  await voltarVila(pg); await enter(pg, 'galinheiro');
  for (let i = 0; i < 3 && !(await tem(pg, 'ovo')); i++) { await pg.locator('.galinha').nth(i).click({ force: true }); await pg.waitForTimeout(450); if (await pg.locator('.ovo:not([hidden])').count()) await pg.locator('.ovo:not([hidden])').first().click({ force: true }); await pg.waitForTimeout(200); }
  assert.ok(await tem(pg, 'ovo') >= 1, 'pegou um ovo');
  await voltarVila(pg); await enter(pg, 'mercado');
  // the aisle: only the sector in front is on screen; the buttons on top go to the others
  assert.equal(await pg.locator('.abas3d button').count(), 5);
  await pg.locator('.abas3d button').nth(4).click(); await pg.waitForTimeout(900);
  assert.equal(await pg.locator('.abas3d button').nth(4).getAttribute('aria-pressed'), 'true');
  const flour = pg.locator('.produto[data-ing="farinha"]'); assert.equal(await flour.evaluate(e => e.classList.contains('some3d')), false, 'a mercearia veio para a frente');
  await flour.click({ force: true }); await pg.waitForTimeout(300);
  assert.ok(await pg.locator('.caixa:not([hidden])').count() || await tem(pg, 'farinha') >= 1, 'a farinha foi para o caixa ou para a cesta');
  await voltarVila(pg); await enter(pg, 'vizinha');
  await pg.locator('.pedido[data-ing="acucar"]').click({ force: true });
  await pg.waitForFunction(() => (Cozinha.jogo().cesta.acucar || 0) >= 1 || document.querySelector('.na-mao').innerHTML !== '');
  assert.deepEqual(clean(erros), []); await ctx.close();
});

test('vaca e rio em 3D: segurar enche o balde e o peixe fisgado vai para a cesta', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: 844, height: 390 }, 'panqueca', 'facil');
  await enter(pg, 'vaca'); const b = await pg.locator('.bt-segurar').boundingBox();
  await pg.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await pg.mouse.down(); await pg.waitForFunction(() => (Cozinha.jogo().cesta.leite || 0) >= 1 || parseFloat(document.querySelector('.leite-nivel').style.height) > 20); await pg.mouse.up();
  await voltarVila(pg); await enter(pg, 'rio');
  for (let i = 0; i < 12 && !(await tem(pg, 'peixe')); i++) { await pg.evaluate(() => document.querySelector('#btPuxar').click()); await pg.waitForTimeout(500); }
  assert.ok(await tem(pg, 'peixe') >= 1, 'pescou'); assert.deepEqual(clean(erros), []); await ctx.close();
});

test('mãozinha: aparece no Fácil depois de um tempo parado e nunca no Difícil', { timeout: 60000 }, async () => {
  for (const [level, shows] of [['facil', true], ['dificil', false]]) {
    const { ctx, pg } = await open3d({ width: 390, height: 844 }, 'bolo-cenoura', level); await enter(pg, 'horta'); await pg.waitForTimeout(1200);
    assert.equal(await pg.evaluate(() => Places3D.estado().mao), shows, level); await ctx.close();
  }
});

test('o aparelho apagou o 3D dentro da horta e não devolveu: a horta volta desenhada e dá para colher', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open3d({ width: 390, height: 844 }, 'bolo-cenoura'); await enter(pg, 'horta');
  await pg.evaluate(() => Stage3D.canvas().getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await pg.waitForFunction(() => !document.querySelector('.palco3d') && !document.querySelector('#lugar').classList.contains('p3d') && document.querySelector('.planta svg'));
  const carrot = pg.locator('.planta[data-ing="cenoura"]:not(:disabled)').first(); for (let i = 0; i < 3; i++) await carrot.click();
  assert.equal(await tem(pg, 'cenoura'), 1); assert.deepEqual(clean(erros), []); await ctx.close();
});
