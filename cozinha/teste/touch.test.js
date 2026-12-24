// Touching the things themselves, feedback and help at the right time (spec docs/specs/mao-na-massa-toque.md, A1 to A5).
const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar, fechar, abrir, comecar } = require('./navegador.js');
test.before(iniciar);
test.after(fechar);

const real = l => l.filter(e => !/GL Driver|GPU stall|WebGL/.test(e));
async function open(w, h, flags, level, rec) {
  const r = await abrir({ width: w, height: h }, { isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
  await r.pg.goto(r.pg.url() + flags); await r.pg.addStyleTag({ content: '.tela-inteira-bt{display:none!important}' }); await comecar(r.pg, level, rec); return r;
}
async function kitchen(pg, done) {
  await pg.evaluate(d => { const j = Cozinha.jogo(); j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); document.querySelector('[data-lugar="casa"]').click(); if (d) { j.cz.feitos = d; j.cz.fase = 'feito'; Cozinha.ir('mapa'); Cozinha.ir('cozinha'); } }, done);
  await pg.waitForSelector('#palco .diorama.d3 canvas', { timeout: 15000 }); await pg.waitForTimeout(300);
}
const tapZone = async (pg, id) => { const p = await pg.evaluate(z => Cozinha3D.naTela(z), id); await pg.touchscreen.tap(p.x, p.y); };

for (const [w, h] of [[390, 844], [360, 640], [844, 390], [1280, 800]]) test(`kitchen ${w}×${h}: every station can be touched`, { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(w, h, '&cozinha3d', 'medio', 'bolo-cenoura'); await kitchen(pg);
  const m = await pg.evaluate(() => {
    const b = document.querySelector('#palco').getBoundingClientRect(), ask = document.querySelector('.pergunta').getBoundingClientRect();
    return Object.keys(Cozinha3D.lugares).map(id => { const p = Cozinha3D.naTela(id); return { id, hit: Cozinha3D.lugarEm(p.x, p.y), size: Math.min(p.w, p.h), inside: p.x > b.left && p.x < b.right && p.y > b.top && p.y < b.bottom, free: !(p.x > ask.left && p.x < ask.right && p.y > ask.top && p.y < ask.bottom) }; });
  });
  assert.equal(m.length, 7);
  for (const z of m) { assert.equal(z.hit, z.id, 'tap on ' + z.id); assert.ok(z.inside && z.free, z.id + ' at sight'); assert.ok(z.size >= 40, z.id + ' size ' + z.size); }
  assert.deepEqual(await pg.evaluate(() => CozinhaDados.UTENSILIOS.map(u => u.id).filter(u => Object.values(Cozinha3D.lugares).filter(z => z.tools.includes(u)).length !== 1)), [], 'each tool in one station');
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('easy: touching the sink starts washing hands', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(390, 844, '&cozinha3d', 'facil', 'bolo-cenoura'); await kitchen(pg);
  assert.equal(await pg.evaluate(() => Cozinha3D.estado().alfinete), 'pia', 'the pin is over the sink');
  await tapZone(pg, 'pia'); await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'acao', null, { timeout: 5000 });
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('medium: the wrong station only tells; the right one with several tools lights them', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(390, 844, '&cozinha3d', 'medio', 'bolo-cenoura'); await kitchen(pg, ['lavar']);
  assert.equal(await pg.evaluate(() => Cozinha.jogo().passos.find(p => p.id === Cozinha.jogo().cz.atual).u), 'tabua');
  await tapZone(pg, 'geladeira'); await pg.waitForSelector('#aviso:not([hidden])'); assert.match(await pg.textContent('#aviso'), /geladeira/i);
  assert.deepEqual(await pg.evaluate(() => [Cozinha.jogo().erros, Cozinha.jogo().cz.errosPasso, Cozinha.jogo().cz.fase]), [0, 1, 'utensilio']);
  await tapZone(pg, 'bancada'); await pg.waitForSelector('.utensilio.longe');
  const near = await pg.evaluate(() => [...document.querySelectorAll('.utensilio:not(.longe)')].map(e => e.dataset.u)); assert.ok(near.includes('tabua') && near.length > 1, near.join());
  assert.ok(await pg.evaluate(l => l.every(u => Cozinha3D.lugares.bancada.tools.includes(u)), near));
  await pg.click('[data-u="tabua"]', { force: true }); await pg.waitForFunction(() => Cozinha.jogo().cz.fase === 'acao', null, { timeout: 5000 });
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('the basket swings for each ingredient and the place celebrates the last one', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(390, 844, '&lugar3d&devagar', 'medio', 'bolo-cenoura');
  await pg.evaluate(() => document.querySelector('[data-lugar="horta"]').click()); await pg.waitForFunction(() => window.Places3D && Places3D.estado());
  for (let i = 0; i < 3; i++) {
    const party = await pg.evaluate(() => { Cozinha.coletar('cenoura', document.querySelector('#jogoLugar')); return Places3D.estado().festa; });
    assert.equal(party, i === 2, 'party only with the last one');
    await pg.waitForSelector('#cestaLugar.balanca', { timeout: 4000 });
    if (i < 2) await pg.waitForFunction(() => !document.querySelector('#cestaLugar').classList.contains('balanca'), null, { timeout: 4000 });
  }
  assert.deepEqual(real(erros), []); await ctx.close();
});

test('the hand: not at first, comes when nothing is touched, leaves on a touch, and comes soon after a mistake', { timeout: 60000 }, async () => {
  const { ctx, pg, erros } = await open(390, 844, '&lugar3d&passo3d', 'facil', 'bolo-cenoura');
  // the wait is short in ?teste: look at the very first moment, inside the page
  const first = await pg.evaluate(() => new Promise(ok => { document.querySelector('[data-lugar="horta"]').click(); const look = () => { const e = window.Places3D && Places3D.estado(); if (e) ok(e.mao); else setTimeout(look, 5); }; look(); }));
  const hand = v => pg.waitForFunction(x => Places3D.estado().mao === x, v, { timeout: 5000 });
  assert.equal(first, false); await hand(true);
  assert.equal(await pg.evaluate(() => new Promise(ok => { document.querySelector('#jogoLugar').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); requestAnimationFrame(() => requestAnimationFrame(() => ok(Places3D.estado().mao))); })), false, 'leaves on a touch');
  const soon = await pg.evaluate(() => { Places3D.ajudar(); return Places3D.estado().quieto; }); assert.ok(soon >= 0.7, 'a mistake brings the hand closer: ' + soon);
  // the recipe step: the same rule
  await pg.evaluate(() => { Cozinha.ir('mapa'); }); await pg.evaluate(() => { const j = Cozinha.jogo(); j.precisa.forEach(x => { j.cesta[x.id] = x.q; }); document.querySelector('[data-lugar="casa"]').click(); j.cz.feitos = ['lavar']; j.cz.fase = 'feito'; Cozinha.ir('mapa'); Cozinha.ir('cozinha'); });
  await pg.evaluate(() => { const j = Cozinha.jogo(), u = j.passos.find(p => p.id === j.cz.atual).u; window.early = null; new MutationObserver(() => { if (window.early === null && document.querySelector('#palco.p3d')) window.early = document.querySelectorAll('.mao-gesto').length; }).observe(document.querySelector('#palco'), { childList: true, attributes: true }); document.querySelector('[data-u="' + u + '"]').click(); }); await pg.waitForSelector('#palco.p3d');
  assert.equal(await pg.evaluate(() => window.early), 0, 'not at first'); await pg.waitForSelector('.mao-gesto', { timeout: 5000 });
  assert.equal(await pg.evaluate(() => { document.querySelector('#palco').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return document.querySelectorAll('.mao-gesto').length; }), 0, 'leaves');
  await pg.waitForSelector('.mao-gesto', { timeout: 5000 });
  assert.deepEqual(real(erros), []); await ctx.close();
});
